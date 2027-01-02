import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createContext, useContext } from "react";
import toast from "react-hot-toast";
import { useGoogleAnalytics } from "tanstack-router-ga4";
import { ANALYTICS_EVENTS } from "@/lib/analytics";
import { useAppStore } from "@/stores/app-store";
import {
	COMMUNITY_API,
	COMMUNITY_DISABLED_STATUS,
	type CommunityAccount,
	type CommunityRequest,
	type CommunityWrite,
	type PublicationKind,
	publicationUrl,
} from "../utils/community-contract";
import { sourceKey, type TeamSource } from "../utils/public-build";
import { sameSharingVisibility } from "../utils/sharing-options";

export const COMMUNITY_QUERY = "community-loadouts";
export class CommunityDisabledError extends Error {}
export const communityQueryOptions = {
	enabled: typeof window !== "undefined",
	retry: false,
	staleTime: 0,
	gcTime: 0,
} as const;
export async function communityRequest<T>(
	command: CommunityRequest,
	signal?: AbortSignal,
): Promise<T> {
	const response = await fetch(COMMUNITY_API, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(command),
		signal,
		cache: "no-store",
	});
	if (response.status === COMMUNITY_DISABLED_STATUS)
		throw new CommunityDisabledError("Community sharing is off.");
	if (!response.ok) {
		if (response.status === 401 || response.status === 403)
			throw Error("Sign in again from Account to continue.");
		if (response.status === 409)
			throw Error(
				"This publication changed. Review the latest version and try again.",
			);
		if (response.status === 404)
			throw Error("This publication is no longer available.");
		if (response.status === 400)
			throw Error("Check the build and sharing details.");
		throw Error("Community Loadouts is unavailable. Try again later.");
	}
	return response.json() as Promise<T>;
}
type WithoutActor<T> = T extends CommunityWrite ? Omit<T, "actor"> : never;
type Command = WithoutActor<CommunityWrite>;
type WriteResult = { ok: true; id?: string; kind?: PublicationKind };

function rememberSharingVisibility(
	command: Extract<Command, { action: "publish" }>,
	account: CommunityAccount,
) {
	const { previous, build } = command;
	// Saving run details alone must not reset the defaults for future shares.
	if (previous) {
		const original = account.publications.find(
			(item) => item.id === previous.id,
		);
		if (
			!original ||
			sameSharingVisibility(original.build.sharing, build.sharing)
		)
			return;
	}
	try {
		useAppStore.getState().setLoadoutSharingVisibility(build.sharing);
	} catch {
		toast.error(
			"Published, but this browser could not save your sharing preferences.",
		);
	}
}

export function useCommunitySession() {
	const client = useQueryClient();
	const ga = useGoogleAnalytics();
	const account = useQuery({
		...communityQueryOptions,
		queryKey: [COMMUNITY_QUERY, "account"],
		queryFn: ({ signal }) =>
			communityRequest<CommunityAccount | null>({ action: "account" }, signal),
	});
	const mutation = useMutation({
		networkMode: "always",
		mutationFn: (command: CommunityWrite) =>
			communityRequest<WriteResult>(command),
		onSettled: () => client.invalidateQueries({ queryKey: [COMMUNITY_QUERY] }),
	});
	async function write(command: Command) {
		if (!account.data) {
			toast.error("Sign in from Account first.");
			return null;
		}
		const event = { action: command.action };
		ga.event(ANALYTICS_EVENTS.COMMUNITY_WRITE_ATTEMPT, event);
		try {
			const result = await mutation.mutateAsync({
				...command,
				actor: account.data.actor,
			});
			if (command.action === "publish" && result.id) {
				rememberSharingVisibility(command, account.data);
			}
			ga.event(ANALYTICS_EVENTS.COMMUNITY_WRITE_SUCCESS, event);
			return result;
		} catch (error) {
			ga.event(ANALYTICS_EVENTS.COMMUNITY_WRITE_FAILURE, event);
			toast.error(
				error instanceof Error
					? error.message
					: "Could not update Community Loadouts.",
			);
			return null;
		}
	}
	const copyLink = async (item: { kind: PublicationKind; id: string }) => {
		const url = publicationUrl(item);
		ga.event(ANALYTICS_EVENTS.COMMUNITY_SHARE_ATTEMPT, { kind: item.kind });
		try {
			await navigator.clipboard.writeText(url);
			ga.event(ANALYTICS_EVENTS.COMMUNITY_SHARE_SUCCESS, { kind: item.kind });
			toast.success("Public link copied");
		} catch {
			ga.event(ANALYTICS_EVENTS.COMMUNITY_SHARE_FAILURE, { kind: item.kind });
			window.prompt("Copy this public link", url);
		}
	};
	return {
		account: account.data,
		isLoading: account.isLoading,
		sharingDisabled: account.error instanceof CommunityDisabledError,
		hasError: account.isError,
		retry: account.refetch,
		write,
		copyLink,
		isPending: mutation.isPending,
		pendingSnapshotId:
			mutation.isPending &&
			mutation.variables.action === "publish" &&
			mutation.variables.build.run
				? mutation.variables.source_id
				: undefined,
	};
}
export const CommunityContext = createContext<ReturnType<
	typeof useCommunitySession
> | null>(null);
export const useCommunity = () => useContext(CommunityContext);
export const useOwnPublication = (source: TeamSource | null) => {
	const session = useCommunity();
	if (!source) return;
	const key = sourceKey(source);
	return session?.account?.publications.find(
		(p) => p.source_id === key.source_id && p.kind === key.kind,
	);
};

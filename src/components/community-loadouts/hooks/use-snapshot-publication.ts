import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { useAppStore } from "@/stores/app-store";
import {
	type LoadoutSnapshot,
	prepareSnapshotUpdate,
	type SnapshotUpdate,
} from "@/stores/loadout-snapshots-slice";
import { makePublicBuild } from "../utils/public-build";
import {
	DEFAULT_SHARING,
	type SharingOptions,
	sharingOptionsSchema,
} from "../utils/sharing-options";
import { useCommunity, useOwnPublication } from "./use-community";

export function useSnapshotPublication<T extends SnapshotUpdate>(
	snapshot: LoadoutSnapshot | null,
	onSubmit: (value: T) => void,
) {
	const community = useCommunity();
	const item = useOwnPublication(
		snapshot ? { snapshot, loadout: snapshot.loadout } : null,
	);
	const busy = !!snapshot && (community?.isLoading || community?.isPending);
	const sharing = useForm({
		resolver: zodResolver(sharingOptionsSchema),
		values: item?.build.sharing ?? DEFAULT_SHARING,
	});
	const sharingChanged = !!item && sharing.formState.isDirty;
	const save = async (value: T) => {
		if (busy) return;
		if (!snapshot || !item || !community) {
			onSubmit(value);
			return;
		}
		const state = useAppStore.getState();
		const prepared = prepareSnapshotUpdate(state, snapshot.id, value);
		if (!prepared) {
			toast.error("Check the selected loadout and snapshot details.");
			return;
		}
		const project = (s: LoadoutSnapshot, options: SharingOptions) =>
			makePublicBuild({ snapshot: s, loadout: s.loadout }, state, options);
		const before = project(snapshot, item.build.sharing);
		const build = project(prepared.next, sharing.getValues());
		if (!build) {
			toast.error(
				"Could not update the public snapshot. Check the team and title.",
			);
			return;
		}
		if (JSON.stringify(before) !== JSON.stringify(build)) {
			if (JSON.stringify(before) !== JSON.stringify(item.build)) {
				toast.error(
					"Your saved snapshot differs from the public copy. Review it from the snapshot list before saving.",
				);
				return;
			}
			const result = await community.write({
				action: "publish",
				source_id: snapshot.id,
				previous: { id: item.id, revision: item.revision },
				build,
			});
			if (!result) return;
			// A Drive restore or another local edit may have changed the source while the request was in flight.
			const latest = useAppStore.getState();
			if (
				latest.loadoutSnapshots[snapshot.id] !== snapshot ||
				(value.replacementLoadoutId &&
					(state.loadouts !== latest.loadouts ||
						state.charactersOwned !== latest.charactersOwned ||
						state.monsterlingsOwned !== latest.monsterlingsOwned ||
						state.artifactsOwned !== latest.artifactsOwned ||
						state.monsterlingLinkChainLevels !==
							latest.monsterlingLinkChainLevels))
			) {
				toast.error(
					"The public snapshot was updated, but your local data changed. Review the saved team before trying again.",
				);
				return;
			}
			toast.success("Public snapshot updated");
		}
		onSubmit(value);
	};

	return {
		community,
		item,
		busy,
		save,
		sharingChanged,
		control: sharing.control,
	};
}

import { useEffect, useMemo, useRef, useState } from "react";
import { useGoogleAnalytics } from "tanstack-router-ga4";
import { MutationFamilyTree } from "@/components/monster-codex/components/mutation-family-tree";
import { getMonsterlingRegion } from "@/components/monster-codex/utils/codex-browsing";
import { getMonsterlingMutationFamily } from "@/components/monster-codex/utils/mutation-family";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MONSTERLING_MUTATIONS_DATA } from "@/data/monsterling-mutations/MONSTERLING_MUTATIONS_DATA";
import {
	MONSTERLINGS_SOURCE_DATA,
	SOURCE_ID_BY_SOURCE,
} from "@/data/monsterling-sources/MONSTERLINGS_SOURCE_DATA";
import { MONSTERLINGS_DATA } from "@/data/monsterlings/MONSTERLINGS_DATA";
import { ANALYTICS_EVENTS } from "@/lib/analytics";

type CodexDetailsTab = "source" | "mutation";

type CodexDetailsFrame = {
	monsterlingId: number;
	tab: CodexDetailsTab;
	scrollLeft: number | null;
	scrollTop: number | null;
};

type CodexDetailsDialogProps = {
	monsterlingId: number | null;
	onClose: () => void;
	onMonsterlingChange?: (id: number) => void;
	onRestoreFocus?: () => void;
};

const createFrame = (monsterlingId: number): CodexDetailsFrame => ({
	monsterlingId,
	tab: "mutation",
	scrollLeft: null,
	scrollTop: null,
});

export const CodexDetailsDialog = ({
	monsterlingId,
	onClose,
	onMonsterlingChange,
	onRestoreFocus,
}: CodexDetailsDialogProps) => {
	const ga = useGoogleAnalytics();
	const mutationScrollRef = useRef<HTMLElement>(null);
	const [stack, setStack] = useState<CodexDetailsFrame[]>(() =>
		monsterlingId === null ? [] : [createFrame(monsterlingId)],
	);
	const frame = stack.at(-1);
	const frameMonsterlingId = frame?.monsterlingId;
	const monsterling = frame
		? MONSTERLINGS_DATA[frame.monsterlingId]
		: undefined;
	const family = useMemo(
		() =>
			frameMonsterlingId !== undefined
				? getMonsterlingMutationFamily(
						frameMonsterlingId,
						MONSTERLING_MUTATIONS_DATA,
					)
				: undefined,
		[frameMonsterlingId],
	);
	const hasMutation = Boolean(family?.recipes.length);

	useEffect(() => {
		if (monsterlingId === null) {
			setStack([]);
			return;
		}
		// A catalog link can reflect the current mutation without resetting its parent frames.
		setStack((current) =>
			current.at(-1)?.monsterlingId === monsterlingId
				? current
				: [createFrame(monsterlingId)],
		);
	}, [monsterlingId]);

	useEffect(() => {
		if (
			!frame ||
			frame.tab !== "mutation" ||
			!mutationScrollRef.current ||
			frame.scrollLeft === null ||
			frame.scrollTop === null
		) {
			return;
		}
		mutationScrollRef.current.scrollLeft = frame.scrollLeft;
		mutationScrollRef.current.scrollTop = frame.scrollTop;
	}, [frame]);

	const withCurrentScroll = (current: CodexDetailsFrame[]) => {
		const next = [...current];
		if (next.length === 0 || !mutationScrollRef.current) return next;
		next[next.length - 1] = {
			...next[next.length - 1],
			scrollLeft: mutationScrollRef.current.scrollLeft,
			scrollTop: mutationScrollRef.current.scrollTop,
		};
		return next;
	};

	const handleCloseOne = () => {
		const parent = stack.at(-2);
		if (!parent) {
			onClose();
			return;
		}
		setStack(stack.slice(0, -1));
		onMonsterlingChange?.(parent.monsterlingId);
	};

	const handleOpenMonsterling = (nextMonsterlingId: number) => {
		if (nextMonsterlingId === frame?.monsterlingId) return;
		setStack((current) => {
			const next = withCurrentScroll(current);
			const existingIndex = next.findIndex(
				(entry) => entry.monsterlingId === nextMonsterlingId,
			);
			if (existingIndex >= 0) return next.slice(0, existingIndex + 1);
			return [...next, createFrame(nextMonsterlingId)];
		});
		onMonsterlingChange?.(nextMonsterlingId);
		ga.event(ANALYTICS_EVENTS.CODEX_MUTATION_TREE_OPEN, {
			monsterling_id: nextMonsterlingId,
		});
	};

	const handleTabChange = (tab: string) => {
		setStack((current) => {
			const next = withCurrentScroll(current);
			if (next.length === 0) return next;
			next[next.length - 1] = {
				...next[next.length - 1],
				tab: tab as CodexDetailsTab,
			};
			return next;
		});
	};

	return (
		<Dialog
			open={monsterlingId !== null}
			onOpenChange={(isOpen) => {
				if (!isOpen) handleCloseOne();
			}}
		>
			<DialogContent
				onCloseAutoFocus={(event) => {
					if (!onRestoreFocus) return;
					event.preventDefault();
					onRestoreFocus();
				}}
				className="grid max-h-[calc(100dvh-2rem)] min-w-0 grid-rows-[minmax(0,1fr)_auto] gap-2 overflow-x-hidden border-0 bg-transparent p-0 shadow-none sm:max-w-4xl"
			>
				<div className="grid min-h-0 gap-4 overflow-x-hidden overflow-y-auto rounded-lg border bg-background p-6 shadow-lg">
					{monsterling && frame && family && (
						<>
							<DialogHeader className="pr-8">
								<div className="flex items-center gap-3 text-left">
									<img
										src={monsterling.image}
										alt=""
										width="64"
										height="64"
										className="size-16 object-contain drop-shadow-lg"
									/>
									<div>
										<DialogTitle>{monsterling.name}</DialogTitle>
										<DialogDescription>
											No. {monsterling.display_id ?? monsterling.id} ·{" "}
											{getMonsterlingRegion(monsterling.region_id).label}
										</DialogDescription>
									</div>
								</div>
							</DialogHeader>
							<div className="rounded-lg border bg-muted/30 px-3 py-2 text-sm">
								<p className="font-medium">Ability</p>
								<p className="mt-1 text-muted-foreground">
									{monsterling.ability || "No published ability available."}
								</p>
							</div>

							<Tabs
								className="min-w-0 w-full"
								value={hasMutation ? frame.tab : "source"}
								onValueChange={handleTabChange}
							>
								<TabsList
									className={
										hasMutation
											? "grid w-full grid-cols-2"
											: "grid w-full grid-cols-1"
									}
								>
									<TabsTrigger value="source">Source</TabsTrigger>
									{hasMutation && (
										<TabsTrigger
											value="mutation"
											onClick={() => handleTabChange("mutation")}
										>
											Mutation Combination
										</TabsTrigger>
									)}
								</TabsList>
								<TabsContent value="source" className="min-w-0 pt-3">
									<div className="grid w-full gap-2">
										{monsterling.source_id.map((sourceId) => (
											<details
												key={sourceId}
												className="rounded-lg border bg-card text-sm"
											>
												<summary className="cursor-pointer px-3 py-2 font-medium">
													{MONSTERLINGS_SOURCE_DATA[sourceId].label}
												</summary>
												{sourceId === SOURCE_ID_BY_SOURCE.CAPTURE && (
													<div className="border-t px-3 py-2 text-muted-foreground">
														Locations coming soon.
													</div>
												)}
											</details>
										))}
									</div>
								</TabsContent>
								{hasMutation && (
									<TabsContent
										value="mutation"
										className="min-w-0 max-w-full overflow-hidden pt-3"
									>
										{family.recipes.length === 0 ? (
											<p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
												No known mutation combinations for this Monsterling.
											</p>
										) : (
											<MutationFamilyTree
												family={family}
												selectedMonsterlingId={frame.monsterlingId}
												shouldAutoFrame={frame.scrollLeft === null}
												onSelectMonsterling={handleOpenMonsterling}
												scrollContainerRef={mutationScrollRef}
											/>
										)}
									</TabsContent>
								)}
							</Tabs>
						</>
					)}
				</div>
				{stack.length > 1 && (
					<Button
						type="button"
						variant="outline"
						className="justify-self-center bg-background/70 backdrop-blur-sm"
						onClick={onClose}
					>
						Close all modals
					</Button>
				)}
			</DialogContent>
		</Dialog>
	);
};

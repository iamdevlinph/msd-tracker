import { Fragment } from "react";
import { ChecklistItemRow } from "@/components/checklist/components/checklist-item-row";
import {
	isChecklistCompletedSectionStatus,
	isWeekendChecklistDefinition,
} from "@/components/checklist/utils/checklist";
import type { ChecklistTask } from "@/components/checklist/utils/checklist-task";
import type { ChecklistViewItem } from "@/components/checklist/utils/checklist-view";
import { SeparatorText } from "@/components/shared/separator-text";
import type { ChecklistDefinition } from "@/data/checklist/CHECKLIST_DATA";

type ChecklistListProps = {
	items: ChecklistViewItem[];
	now: number;
	onComplete: (key: string) => void;
	onUndo: (key: string) => void;
	onFullComplete: (key: string) => void;
	onFullUndo: (key: string) => void;
	onEdit: (task: ChecklistTask) => void;
	onDelete: (task: ChecklistTask) => void;
	onEditPermanentNote: (definition: ChecklistDefinition) => void;
};

export const ChecklistList = ({ items, ...props }: ChecklistListProps) => {
	const completedItems = items.filter((item) =>
		isChecklistCompletedSectionStatus(item.status),
	);
	const pendingItems = items.filter(
		(item) => !isChecklistCompletedSectionStatus(item.status),
	);
	const weekendItems = pendingItems.filter((item) =>
		isWeekendChecklistDefinition(item.definition),
	);
	const regularItems = pendingItems.filter(
		(item) => !isWeekendChecklistDefinition(item.definition),
	);
	const orderedItems = [...regularItems, ...weekendItems, ...completedItems];
	const completedIndex = regularItems.length + weekendItems.length;
	return (
		<ul aria-label="Checklist items" className="grid gap-2">
			{orderedItems.map((item, index) => (
				<Fragment key={`${item.definition.id}-${item.occurrence.startAt}`}>
					{weekendItems.length > 0 && index === regularItems.length && (
						<li>
							<SeparatorText>Weekend</SeparatorText>
						</li>
					)}
					{completedItems.length > 0 && index === completedIndex && (
						<li data-testid="checklist-completed-divider">
							<SeparatorText>Completed</SeparatorText>
						</li>
					)}
					<ChecklistItemRow item={item} {...props} />
				</Fragment>
			))}
		</ul>
	);
};

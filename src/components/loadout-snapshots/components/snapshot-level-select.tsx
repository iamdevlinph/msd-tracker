import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";

const NOT_SET = "not-set";

type SnapshotLevelSelectProps = {
	id: string;
	maxLevel: number;
	label: string;
	value: string;
	onValueChange: (value: string) => void;
	allowUnset?: boolean;
};

export const SnapshotLevelSelect = ({
	id,
	maxLevel,
	label,
	value,
	onValueChange,
	allowUnset = false,
}: SnapshotLevelSelectProps) => (
	<Select
		value={allowUnset && !value ? NOT_SET : value}
		onValueChange={(next) => onValueChange(next === NOT_SET ? "" : next)}
	>
		<SelectTrigger
			id={id}
			aria-label={label}
			className={allowUnset ? "min-w-24" : "min-w-16"}
		>
			<SelectValue placeholder="Select a level" />
		</SelectTrigger>
		<SelectContent>
			{allowUnset && <SelectItem value={NOT_SET}>Not set</SelectItem>}
			{Array.from({ length: maxLevel }, (_, index) => String(index + 1)).map(
				(level) => (
					<SelectItem key={level} value={level}>
						{level}
					</SelectItem>
				),
			)}
		</SelectContent>
	</Select>
);

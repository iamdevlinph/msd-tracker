import { type Control, Controller } from "react-hook-form";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
	DESCRIPTION_LIMIT,
	type SharingOptions,
} from "../utils/sharing-options";

const options = {
	stats: "Pinned stats",
	equipment: "Equipment",
	sanctum: "Sanctum levels",
} as const;

export const SharingFields = ({
	control,
}: {
	control: Control<SharingOptions>;
}) => (
	<>
		<Controller
			control={control}
			name="description"
			render={({ field }) => (
				<Label className="grid gap-2 text-sm font-medium">
					Public description
					<Textarea
						{...field}
						placeholder="Optional strategy or rotation"
						maxLength={DESCRIPTION_LIMIT}
						rows={2}
					/>
				</Label>
			)}
		/>
		<fieldset className="grid gap-2">
			<legend className="mb-2 text-sm font-medium">
				Include in public build
			</legend>
			<div className="flex flex-wrap gap-3">
				{(Object.keys(options) as (keyof typeof options)[]).map((key) => (
					<Controller
						key={key}
						name={key}
						control={control}
						render={({ field }) => (
							<Label className="flex items-center gap-2 text-sm">
								<Checkbox
									checked={field.value}
									onCheckedChange={field.onChange}
								/>
								{options[key]}
							</Label>
						)}
					/>
				))}
			</div>
		</fieldset>
	</>
);

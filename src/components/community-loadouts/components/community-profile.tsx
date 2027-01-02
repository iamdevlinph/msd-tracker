import { zodResolver } from "@hookform/resolvers/zod";
import { Link } from "@tanstack/react-router";
import { ShuffleIcon, UserRoundIcon } from "lucide-react";
import { customAlphabet } from "nanoid";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCommunity } from "../hooks/use-community";
import { NAME_LIMIT } from "../utils/community-contract";

const randomSuffix = customAlphabet("ABCDEFGHJKLMNPQRSTUVWXYZ23456789", 6);
const profileSchema = z.object({
	display_name: z.string().trim().min(1).max(NAME_LIMIT),
});
export const CommunityProfile = () => {
	const community = useCommunity();
	const [open, setOpen] = useState(false);
	const { control, reset, setValue, handleSubmit, formState } = useForm({
		resolver: zodResolver(profileSchema),
		mode: "onChange",
		defaultValues: { display_name: "" },
	});
	if (!community || community.isLoading || community.sharingDisabled)
		return null;
	if (community.hasError)
		return (
			<Button variant="outline" onClick={() => void community.retry()}>
				Retry sign-in check
			</Button>
		);
	if (!community.account)
		return (
			<Link
				to="/account"
				className="text-sm text-primary underline underline-offset-4"
			>
				Sign in with Google to publish or like
			</Link>
		);
	const displayName = community.account.display_name;
	return (
		<Dialog
			open={open}
			onOpenChange={(next) => {
				if (next) reset({ display_name: displayName });
				setOpen(next);
			}}
		>
			<DialogTrigger asChild>
				<Button variant="outline" className="max-w-full">
					<UserRoundIcon />
					<span className="truncate">{displayName}</span>
				</Button>
			</DialogTrigger>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>Public profile</DialogTitle>
					<DialogDescription>
						This name appears on all your shared teams. Your Google name and
						email stay private.
					</DialogDescription>
				</DialogHeader>
				<form
					className="grid gap-4"
					onSubmit={handleSubmit(async (value) => {
						if (await community.write({ action: "profile", ...value })) {
							setOpen(false);
							toast.success("Public name updated");
						}
					})}
				>
					<Controller
						control={control}
						name="display_name"
						render={({ field }) => (
							<Label className="grid gap-2 text-sm">
								Display name
								<Input {...field} maxLength={NAME_LIMIT} required />
							</Label>
						)}
					/>
					<DialogFooter>
						<Button
							variant="outline"
							type="button"
							onClick={() =>
								setValue("display_name", `Diver${randomSuffix()}`, {
									shouldValidate: true,
								})
							}
						>
							<ShuffleIcon />
							Randomize
						</Button>
						<Button
							type="submit"
							disabled={community.isPending || !formState.isValid}
						>
							Save
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
};

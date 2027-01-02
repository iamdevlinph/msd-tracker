import { z } from "zod";
export const DESCRIPTION_LIMIT = 220;
export const sharingOptionsSchema = z.object({
	description: z.string().trim().max(DESCRIPTION_LIMIT),
	stats: z.boolean(),
	equipment: z.boolean(),
	sanctum: z.boolean(),
});
export type SharingOptions = z.infer<typeof sharingOptionsSchema>;
export const DEFAULT_SHARING: SharingOptions = {
	description: "",
	stats: true,
	equipment: true,
	sanctum: true,
};

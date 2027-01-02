import { z } from "zod";
export const DESCRIPTION_LIMIT = 220;
export const sharingOptionsSchema = z.object({
	description: z.string().trim().max(DESCRIPTION_LIMIT),
	stats: z.boolean(),
	equipment: z.boolean(),
	sanctum: z.boolean(),
});
export type SharingOptions = z.infer<typeof sharingOptionsSchema>;
const visibilitySchema = sharingOptionsSchema.pick({
	stats: true,
	equipment: true,
	sanctum: true,
});
export type SharingVisibility = z.infer<typeof visibilitySchema>;
export const DEFAULT_SHARING_VISIBILITY: SharingVisibility = {
	stats: true,
	equipment: true,
	sanctum: true,
};
export const DEFAULT_SHARING: SharingOptions = {
	description: "",
	...DEFAULT_SHARING_VISIBILITY,
};

export const normalizeSharingVisibility = (value: unknown): SharingVisibility =>
	visibilitySchema.safeParse(value).data ?? DEFAULT_SHARING_VISIBILITY;

export const sameSharingVisibility = (
	a: SharingVisibility,
	b: SharingVisibility,
) =>
	a.stats === b.stats && a.equipment === b.equipment && a.sanctum === b.sanctum;

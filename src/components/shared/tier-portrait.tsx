import {
	TIER_ID_BY_TIER,
	TIERS_DATA,
	type TierId,
} from "@/data/tiers/TIERS_DATA";
import { cn } from "@/lib/utils";

export type TierPortrait = {
	portraitImg: string;
	portraitSize: number;
	tier: TierId;
	name: string;
	portraitClassName?: string;
	loading?: "lazy" | "eager";
	hideTierBg?: boolean;
};

export const TierPortrait = ({
	portraitImg,
	portraitSize,
	tier,
	name,
	portraitClassName = "",
	loading,
	hideTierBg = false, // for character portrait, we show a bg on the bottom part
}: TierPortrait) => {
	const tierImg = TIERS_DATA[tier].base;
	const tierBg: Record<TierId, string> = {
		[TIER_ID_BY_TIER.FODDER_1]:
			"linear-gradient(to bottom,  rgba(0,0,0,0) 0%,rgba(96,49,142,1) 64%)",
		[TIER_ID_BY_TIER.STANDARD_2]:
			"linear-gradient(to bottom,  rgba(0,0,0,0) 0%,rgba(96,49,142,1) 64%)",
		[TIER_ID_BY_TIER.SELECT_3]:
			"linear-gradient(to bottom,  rgba(0,0,0,0) 0%,rgba(96,49,142,1) 64%)",
		[TIER_ID_BY_TIER.CHOICE_4]:
			"linear-gradient(to bottom,  rgba(0,0,0,0) 0%,rgba(96,49,142,1) 64%)",
		[TIER_ID_BY_TIER.PRIME_5]:
			"linear-gradient(to bottom,  rgba(0,0,0,0) 0%,rgba(94,41,13,1) 64%)",
	};

	return (
		<>
			<img
				src={portraitImg}
				loading={loading}
				width={portraitSize}
				height={portraitSize}
				alt={`${name} portrait`}
				className={cn("absolute rounded-t-lg", portraitClassName)}
			/>
			<img
				src={tierImg}
				width={portraitSize}
				height={portraitSize}
				alt={`${tier} background`}
				style={{
					background: hideTierBg ? "" : tierBg[tier],
				}}
			/>
		</>
	);
};

import type { ReactNode } from "react";
import { ENTITY_CARD_SIZE } from "@/components/shared/entity-card-constants";
import { PortraitWithName } from "@/components/shared/portrait-with-name";
import { TierPortrait } from "@/components/shared/tier-portrait";
import type { MonsterCodexEntry } from "@/data/monsterlings/MONSTERLINGS_DATA";
import type { TierId } from "@/data/tiers/TIERS_DATA";

type MonsterlingCardPortraitProps = {
	monsterling: Pick<MonsterCodexEntry, "image" | "name">;
	tier: TierId;
	hideTierBg?: boolean;
	loading?: TierPortrait["loading"];
	children?: ReactNode;
	nameClassName?: string;
};

export const MonsterlingCardPortrait = ({
	monsterling,
	tier,
	hideTierBg,
	loading,
	children,
	nameClassName,
}: MonsterlingCardPortraitProps) => (
	<PortraitWithName name={monsterling.name} nameClassName={nameClassName}>
		{children}
		<TierPortrait
			tier={tier}
			portraitImg={monsterling.image}
			portraitSize={ENTITY_CARD_SIZE}
			name={monsterling.name}
			hideTierBg={hideTierBg}
			loading={loading}
		/>
	</PortraitWithName>
);

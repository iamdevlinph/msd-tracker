import { Link } from "@tanstack/react-router";
import { getMonsterlingRegion } from "@/components/monster-codex/utils/codex-browsing";
import { getMonsterlingCatalogSearch } from "@/components/monster-codex/utils/monsterling-catalog-search";
import { MonsterlingCardPortrait } from "@/components/monsterlings/components/monsterling-card-portrait";
import { ENTITY_CARD_SIZE } from "@/components/shared/entity-card-constants";
import type { MonsterCodexEntry } from "@/data/monsterlings/MONSTERLINGS_DATA";
import { TIER_ID_BY_TIER } from "@/data/tiers/TIERS_DATA";

type MonsterlingCatalogCardProps = {
	monsterling: MonsterCodexEntry;
	onOpen: (id: number, link: HTMLAnchorElement) => void;
};

export const MonsterlingCatalogCard = ({
	monsterling,
	onOpen,
}: MonsterlingCatalogCardProps) => {
	const { name, region_id } = monsterling;
	const details = getMonsterlingCatalogSearch(monsterling);
	const { label } = getMonsterlingRegion(region_id);
	return (
		<Link
			to="/monsterling-catalog"
			search={(previous) => ({ ...previous, ...details })}
			resetScroll={false}
			preload={false}
			aria-haspopup="dialog"
			aria-label={`View ${name} details, No. ${details.id}, ${label}`}
			className="group rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
			onClick={(event) => {
				if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
					return;
				onOpen(monsterling.id, event.currentTarget);
			}}
		>
			<div
				aria-hidden="true"
				className="overflow-hidden rounded-lg border bg-card transition-colors group-hover:border-primary"
				style={{ width: ENTITY_CARD_SIZE, height: ENTITY_CARD_SIZE }}
			>
				<MonsterlingCardPortrait
					monsterling={monsterling}
					tier={TIER_ID_BY_TIER.PRIME_5}
					loading="lazy"
					nameClassName="whitespace-normal leading-tight"
				/>
			</div>
			<span className="mt-1 block text-center text-xs text-muted-foreground">
				No. {details.id} · {label}
			</span>
		</Link>
	);
};

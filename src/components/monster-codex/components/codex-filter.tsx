import { toSentenceCase } from "common-utils-pkg";
import type { ReactNode, Ref } from "react";
import {
	CODEX_VIEWS,
	type CodexView,
	useCodexStore,
} from "@/components/monster-codex/store/codex-store";
import type { CodexBrowseFilters } from "@/components/monster-codex/utils/codex-browsing";
import { Button } from "@/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuCheckboxItem,
	DropdownMenuContent,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { SearchInput } from "@/components/ui/search-input";
import {
	Select,
	SelectContent,
	SelectGroup,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import {
	MONSTERLINGS_SOURCE_DATA,
	SOURCE_ID_BY_SOURCE,
} from "@/data/monsterling-sources/MONSTERLINGS_SOURCE_DATA";

export const CodexFilter = () => {
	const setCodexFilters = useCodexStore((s) => s.setCodexFilters);
	const resetCodexFilters = useCodexStore((s) => s.resetCodexFilters);
	const filters = useCodexStore((s) => s.filters);
	return (
		<CodexFilterFields
			filters={filters}
			onChange={setCodexFilters}
			onReset={resetCodexFilters}
		>
			<FieldGroup className="w-full sm:w-2/12">
				<Field>
					<FieldLabel htmlFor="filter">Filter</FieldLabel>
					<Select
						onValueChange={(view: CodexView) => setCodexFilters({ view })}
						value={filters.view}
					>
						<SelectTrigger className="" id="filter">
							<SelectValue placeholder="Select filter" />
						</SelectTrigger>
						<SelectContent className="">
							<SelectGroup>
								{CODEX_VIEWS.map((filter) => (
									<SelectItem value={filter} key={filter}>
										{toSentenceCase(filter)}
									</SelectItem>
								))}
							</SelectGroup>
						</SelectContent>
					</Select>
				</Field>
			</FieldGroup>
		</CodexFilterFields>
	);
};

type CodexFilterFieldsProps = {
	filters: CodexBrowseFilters;
	onChange: (filters: Partial<CodexBrowseFilters>) => void;
	onReset: () => void;
	searchRef?: Ref<HTMLInputElement>;
	children?: ReactNode;
};

export const CodexFilterFields = ({
	filters,
	onChange,
	onReset,
	searchRef,
	children,
}: CodexFilterFieldsProps) => {
	const { selectedSources, search } = filters;
	const sourceOptions = Object.values(MONSTERLINGS_SOURCE_DATA).filter(
		({ id }) => id !== SOURCE_ID_BY_SOURCE.ALL,
	);
	const sourceLabel =
		selectedSources.length === 0
			? "All sources"
			: selectedSources.length === 1
				? MONSTERLINGS_SOURCE_DATA[selectedSources[0]].label
				: `${selectedSources.length} sources`;

	return (
		<div className="flex flex-row gap-2 flex-wrap">
			{children}

			<FieldGroup className="w-full sm:w-44">
				<Field>
					<FieldLabel htmlFor="source">Source</FieldLabel>
					<DropdownMenu>
						<DropdownMenuTrigger asChild>
							<Button
								id="source"
								variant="outline"
								className="w-full justify-between"
							>
								{sourceLabel}
							</Button>
						</DropdownMenuTrigger>
						<DropdownMenuContent align="start" className="w-56">
							<DropdownMenuLabel>Source</DropdownMenuLabel>
							<DropdownMenuSeparator />
							<DropdownMenuCheckboxItem
								checked={selectedSources.length === 0}
								onSelect={(event) => event.preventDefault()}
								onCheckedChange={() => onChange({ selectedSources: [] })}
							>
								All sources
							</DropdownMenuCheckboxItem>
							{sourceOptions.map(({ label, id }) => (
								<DropdownMenuCheckboxItem
									key={id}
									checked={selectedSources.includes(id)}
									onSelect={(event) => event.preventDefault()}
									onCheckedChange={(checked) => {
										const next = checked
											? [...selectedSources, id]
											: selectedSources.filter((sourceId) => sourceId !== id);
										onChange({ selectedSources: next });
									}}
								>
									{label}
								</DropdownMenuCheckboxItem>
							))}
						</DropdownMenuContent>
					</DropdownMenu>
				</Field>
			</FieldGroup>

			<FieldGroup className="w-full sm:w-72">
				<Field>
					<FieldLabel htmlFor="codex-search">Search</FieldLabel>
					<SearchInput
						ref={searchRef}
						id="codex-search"
						placeholder="Monsterling name or ID"
						value={search}
						onValueChange={(value) => onChange({ search: value })}
						onFocus={(event) => event.currentTarget.select()}
						className="w-full sm:max-w-sm"
					/>
				</Field>
			</FieldGroup>

			<FieldGroup className="w-full sm:w-30 self-end">
				<Field>
					<Button
						className="w-full sm:w-auto"
						variant={"outline"}
						onClick={onReset}
					>
						Reset Filters
					</Button>
				</Field>
			</FieldGroup>
		</div>
	);
};

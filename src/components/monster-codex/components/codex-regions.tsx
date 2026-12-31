import { toTitleCase } from "common-utils-pkg";
import { Fragment } from "react";
import type { CodexBrowseFilters } from "@/components/monster-codex/utils/codex-browsing";
import { Card, CardContent } from "@/components/ui/card";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { getVisibleRegions } from "@/data/regions/REGIONS_DATA";
import { cn } from "@/lib/utils";

type CodexRegionsProps = {
	region: CodexBrowseFilters["region"];
	onChange: (filters: Partial<CodexBrowseFilters>) => void;
};

export const CodexRegions = ({
	region: selectedRegion,
	onChange,
}: CodexRegionsProps) => {
	return (
		<ScrollArea>
			<div className="flex flex-row">
				{getVisibleRegions().map((region) => {
					const regionNameTitleCase = toTitleCase(region.region);
					const regionNameWords = regionNameTitleCase.split(" ");
					return (
						<Card
							key={region.id}
							className={cn(
								"relative",
								"bg-background border-background opacity-50",
								selectedRegion === region.id &&
									"bg-card border-initial border-b-0 rounded-b-none shadow-none opacity-100",
							)}
						>
							<button
								type="button"
								aria-label={regionNameTitleCase}
								aria-pressed={selectedRegion === region.id}
								onClick={() => onChange({ region: region.id })}
								className="absolute inset-0 z-10 cursor-pointer rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
							/>
							<CardContent
								aria-hidden="true"
								className="w-32 flex flex-col justify-center items-center"
							>
								<img
									src={region.image}
									width="50"
									height="50"
									alt={`${region.region} map icon`}
								/>
								<div className="text-center break-keep whitespace-nowrap">
									{region.region === "legendary monsters"
										? regionNameWords.map((word, index) => (
												<Fragment key={word}>
													{index > 0 && <br />}
													{word}
												</Fragment>
											))
										: regionNameTitleCase}
								</div>
							</CardContent>
						</Card>
					);
				})}
			</div>
			<ScrollBar orientation="horizontal" />
		</ScrollArea>
	);
};

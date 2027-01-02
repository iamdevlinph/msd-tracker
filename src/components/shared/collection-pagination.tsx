import {
	ChevronLeftIcon,
	ChevronRightIcon,
	ChevronsLeftIcon,
	ChevronsRightIcon,
} from "lucide-react";
import { useId, useLayoutEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";

type CollectionPaginationProps = {
	label: string;
	pageSizeLabel: string;
	pageSizeOptions: readonly number[];
	page: number;
	pageCount: number;
	pageSize: number;
	isPending?: boolean;
	onPageChange: (page: number, pageSize: number) => void;
};

export const CollectionPagination = ({
	label,
	pageSizeLabel,
	pageSizeOptions,
	page,
	pageCount,
	pageSize,
	isPending = false,
	onPageChange,
}: CollectionPaginationProps) => {
	const pageSizeId = useId();
	const isFirstPage = page === 1;
	const isLastPage = page === pageCount;
	const controls = useRef<HTMLDivElement>(null);
	const anchor = useRef<{ top: number; page: number; pageSize: number } | null>(
		null,
	);

	const changePage = (nextPage: number, nextSize = pageSize) => {
		if (controls.current) {
			anchor.current = {
				top: controls.current.getBoundingClientRect().top,
				page: nextPage,
				pageSize: nextSize,
			};
		}
		onPageChange(nextPage, nextSize);
	};

	// Keep the buttons in place once the requested rows replace the old ones.
	useLayoutEffect(() => {
		const target = anchor.current;
		if (!target || isPending) return;
		anchor.current = null;
		const buttons = controls.current;
		if (!buttons || target.page !== page || target.pageSize !== pageSize)
			return;
		const shift = buttons.getBoundingClientRect().top - target.top;
		if (shift) buttons.closest("main")?.scrollBy(0, shift);
	}, [page, pageSize, isPending]);

	return (
		<div className="flex flex-wrap items-center justify-between gap-3 border-t pt-3">
			<label
				className="flex items-center gap-2 text-sm text-muted-foreground max-sm:text-xs"
				htmlFor={pageSizeId}
			>
				<span>{pageSizeLabel}</span>
				<Select
					value={pageSize.toString()}
					onValueChange={(value) => changePage(1, Number(value))}
				>
					<SelectTrigger
						id={pageSizeId}
						aria-label={pageSizeLabel}
						size="sm"
						className="max-sm:h-10!"
					>
						<SelectValue />
					</SelectTrigger>
					<SelectContent>
						{pageSizeOptions.map((option) => (
							<SelectItem key={option} value={option.toString()}>
								{option}
							</SelectItem>
						))}
					</SelectContent>
				</Select>
			</label>
			<div aria-live="polite" className="text-sm text-muted-foreground">
				Page {page} of {pageCount}
			</div>
			<ButtonGroup
				ref={controls}
				aria-label={label}
				className="ml-auto max-sm:w-full max-sm:[&>button]:h-11 max-sm:[&>button]:flex-1"
			>
				<Button
					type="button"
					variant="outline"
					size="icon"
					aria-label="First page"
					disabled={isFirstPage}
					onClick={() => changePage(1)}
				>
					<ChevronsLeftIcon />
				</Button>
				<Button
					type="button"
					variant="outline"
					size="icon"
					aria-label="Previous page"
					disabled={isFirstPage}
					onClick={() => changePage(page - 1)}
				>
					<ChevronLeftIcon />
				</Button>
				<Button
					type="button"
					variant="outline"
					size="icon"
					aria-label="Next page"
					disabled={isLastPage}
					onClick={() => changePage(page + 1)}
				>
					<ChevronRightIcon />
				</Button>
				<Button
					type="button"
					variant="outline"
					size="icon"
					aria-label="Last page"
					disabled={isLastPage}
					onClick={() => changePage(pageCount)}
				>
					<ChevronsRightIcon />
				</Button>
			</ButtonGroup>
		</div>
	);
};

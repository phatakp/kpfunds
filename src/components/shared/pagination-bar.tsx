import type { PageMeta } from "#/types/common";
import {
	Pagination,
	PaginationContent,
	PaginationEllipsis,
	PaginationItem,
	PaginationLink,
	PaginationNext,
	PaginationPrevious,
} from "@/components/ui/pagination";

type Props = {
	meta: PageMeta;
	setPage: (num: number) => void;
	nextPage: () => void;
	prevPage: () => void;
};
export function PaginationBar({ meta, setPage, nextPage, prevPage }: Props) {
	if (meta.totalPages <= 1) return;
	const hasNext = meta.page < meta.totalPages;
	const hasPrev = meta.page > 1;

	return (
		<div className="p-4 flex items-center justify-between md:justify-center gap-4 md:gap-16 w-full">
			<Pagination className="m-0 justify-start md:justify-center md:w-fit">
				<PaginationContent>
					<PaginationItem>
						<PaginationPrevious
							href="#"
							onClick={prevPage}
							isDisabled={!hasPrev}
						/>
					</PaginationItem>
					<PaginationItem className="hidden md:inline-flex">
						<PaginationLink
							href="#"
							onClick={() => setPage(1)}
							isActive={meta.page === 1}
						>
							{1}
						</PaginationLink>
					</PaginationItem>
					{meta.page < 4 &&
						[2, 3].map((p) => (
							<PaginationItem className="hidden md:inline-flex" key={p}>
								<PaginationLink
									href="#"
									onClick={() => setPage(p)}
									isActive={meta.page === p}
								>
									{p}
								</PaginationLink>
							</PaginationItem>
						))}
					{meta.totalPages > 4 && meta.page > 3 && (
						<PaginationItem className="hidden md:inline-flex">
							<PaginationEllipsis />
						</PaginationItem>
					)}
					{meta.page > 3 && (
						<PaginationItem className="hidden md:inline-flex">
							<PaginationLink
								href="#"
								onClick={() => setPage(meta.page)}
								isActive
							>
								{meta.page}
							</PaginationLink>
						</PaginationItem>
					)}
					{meta.totalPages > 4 && (
						<PaginationItem className="hidden md:inline-flex">
							<PaginationEllipsis />
						</PaginationItem>
					)}
					{meta.totalPages > 4 && (
						<PaginationItem className="hidden md:inline-flex">
							<PaginationLink
								href="#"
								onClick={() => setPage(meta.totalPages)}
								isActive={meta.page === meta.totalPages}
							>
								{meta.totalPages}
							</PaginationLink>
						</PaginationItem>
					)}
					<PaginationItem>
						<PaginationNext href="#" onClick={nextPage} isDisabled={!hasNext} />
					</PaginationItem>
				</PaginationContent>
			</Pagination>

			<div className="flex items-center gap-1  text-sm text-muted-foreground">
				Page
				<span className="text-foreground">{meta.page}</span>
				of
				<span>{meta.totalPages}</span>
			</div>
		</div>
	);
}

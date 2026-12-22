import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline';
import classNames from 'classnames';
import { FC, useMemo } from 'react';
import { useTranslation } from '../hooks/useTranslation';
import { StaticRoutes } from '../utils/routes';
import { compileStringTemplate } from '../utils/templating';
import { Button } from './Button';
import { Link } from './Link';

export interface PaginationProps {
	count: number;
	totalCount: number;
	currentPage: number;
	pages: number[];
	children?: never;
}

export const Pagination: FC<PaginationProps> = ({ count, totalCount, currentPage, pages }) => {
	const translate = useTranslation();
	const isFirstPage = useMemo(() => currentPage === 1, [currentPage]);
	const isLastPage = useMemo(() => currentPage === pages.length, [currentPage, pages]);
	const isSinglePage = useMemo(() => pages.length === 1, [pages]);
	const paginationInfoText = useMemo(
		() =>
			compileStringTemplate(translate('common.pagination.currentText'), {
				count,
				totalCount,
			}),
		[count, totalCount, translate]
	);

	return (
		<>
			<div className="bg-white border border-hairline-light px-4 py-3 font-mono sm:hidden">
				<p className="text-xs uppercase tracking-[0.08em] text-gray-500 text-center mb-3">
					{paginationInfoText}
				</p>
				{isSinglePage ? (
					<p className="text-xs uppercase tracking-[0.1em] text-center text-gray-400">
						{translate('common.pagination.noPagesAvailable')}
					</p>
				) : (
					<div className="flex flex-col gap-2.5">
						{!isFirstPage && (
							<Button
								link={{ href: `${StaticRoutes.BLOG_PAGE}/${currentPage - 1}` }}
								isDisabled={currentPage === 1}
							>
								{translate('common.pagination.previousAction')}
							</Button>
						)}
						{!isLastPage && (
							<Button
								link={{ href: `${StaticRoutes.BLOG_PAGE}/${currentPage + 1}` }}
								isDisabled={currentPage === pages.length}
							>
								{translate('common.pagination.nextAction')}
							</Button>
						)}
					</div>
				)}
			</div>
			<div className="hidden sm:flex bg-white border border-hairline-light w-full py-4 items-center justify-between px-6 font-mono">
				<div className="flex-1 flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-4 min-w-0">
					<div>
						<p className="text-xs uppercase tracking-[0.08em] text-gray-500">{paginationInfoText}</p>
					</div>
					<div className="min-w-0 max-w-full">
						{isSinglePage && (
							<p className="text-xs uppercase tracking-[0.08em] text-gray-400">
								{translate('common.pagination.noPagesAvailable')}
							</p>
						)}
						{!isSinglePage && (
							<nav
								className="relative z-0 inline-flex max-w-full overflow-x-auto -space-x-px"
								aria-label="Pagination"
							>
								<Link
									href={isFirstPage ? '#' : `${StaticRoutes.BLOG_PAGE}/${currentPage - 1}`}
									icon={<ChevronLeftIcon className="inline h-4 w-4" />}
									iconPositon="pre"
									className={classNames(
										'py-2 px-3 transition-colors relative inline-flex items-center border border-hairline-light text-xs font-bold',
										{
											'cursor-not-allowed text-gray-300': currentPage === 1,
											'text-obsidian hover:bg-paper': !isFirstPage,
										}
									)}
								>
									<span className="sr-only">{translate('common.pagination.previousAction')}</span>
								</Link>
								{pages.map((page) => (
									<a
										key={page}
										href={`${StaticRoutes.BLOG_PAGE}/${page}`}
										className={classNames(
											'relative transition-colors inline-flex items-center px-3.5 py-2 border text-xs font-bold tabular-nums',
											{
												'border-hairline-light text-obsidian hover:bg-paper':
													currentPage !== page,
												'z-10 border-sea-green-500 bg-sea-green-500 text-paper':
													currentPage === page,
											}
										)}
									>
										{String(page).padStart(2, '0')}
									</a>
								))}
								<Link
									href={isLastPage ? '#' : `${StaticRoutes.BLOG_PAGE}/${currentPage + 1}`}
									icon={<ChevronRightIcon className="inline h-4 w-4" />}
									iconPositon="post"
									className={classNames(
										'py-2 px-3 relative inline-flex items-center border border-hairline-light text-xs font-bold',
										{
											'cursor-not-allowed text-gray-300': currentPage === pages.length,
											'text-obsidian hover:bg-paper': !isLastPage,
										}
									)}
								>
									<span className="sr-only">{translate('common.pagination.nextAction')}</span>
								</Link>
							</nav>
						)}
					</div>
				</div>
			</div>
		</>
	);
};

Pagination.displayName = 'Pagination';

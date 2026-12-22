import { ArrowRightIcon, ClockIcon } from '@heroicons/react/24/outline';
import classNames from 'classnames';
import Link from 'next/link';
import type { FC } from 'react';
import { useTranslation } from '../hooks/useTranslation';
import { formatCreationDate } from '../utils/date';
import { StaticRoutes } from '../utils/routes';
import { Badge } from './Badge';
import { Image } from './Image';

export interface ArticleExcerptProps {
	image: string;
	slug: string;
	category: string;
	title: string;
	description: string;
	readingTime?: number | null;
	authorName: string;
	authorImage: string;
	creationDate?: number;
	className?: string;
}

export const ArticleExcerpt: FC<ArticleExcerptProps> = ({
	title,
	description,
	image,
	readingTime,
	category,
	authorName,
	authorImage,
	creationDate,
	slug,
	className,
}) => {
	const translate = useTranslation();

	return (
		<article
			className={classNames(
				'group h-full flex flex-col items-start border border-hairline-light bg-white text-obsidian transition-colors hover:border-obsidian',
				className
			)}
		>
			<div className="w-full h-60 lg:h-72 border-b border-hairline-light bg-obsidian overflow-hidden shrink-0">
				<Image
					preset="teaser"
					isObjectFitCover
					className="transition-transform duration-300 group-hover:scale-[1.02]"
					alt={title}
					src={image}
				/>
			</div>
			<div className="p-5 sm:p-6 md:p-7 w-full flex flex-col flex-grow">
				<div className="flex items-center justify-between gap-3 mb-4">
					<Badge>{translate(`article.category.${category}`)}</Badge>
					{readingTime && (
						<span className="font-mono text-[11px] uppercase tracking-[0.08em] text-gray-400 inline-flex items-center whitespace-nowrap shrink-0 tabular-nums leading-none">
							<ClockIcon className="w-3.5 h-3.5 mr-1 shrink-0" />
							{readingTime} MIN
						</span>
					)}
				</div>

				<h2 className="font-sans text-lg sm:text-xl font-extrabold uppercase tracking-tight text-obsidian leading-snug mb-3 break-words">
					<Link
						href={`${StaticRoutes.ARTICLE}/${slug}`}
						className="hover:text-sea-green-500 transition-colors"
					>
						{title}
					</Link>
				</h2>

				<p className="text-sm leading-relaxed text-gray-500 mb-6">{description}</p>

				<div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-3 pt-4 mt-auto w-full border-t border-dashed border-hairline-light">
					<div className="inline-flex items-center min-w-0">
						<Image
							preset="thumbnail"
							className="w-9 h-9 shrink-0 object-cover object-center border border-hairline-light"
							src={authorImage}
							alt={authorName}
						/>
						<span className="flex flex-col pl-3 min-w-0 font-mono">
							<span className="text-[11px] font-bold uppercase tracking-[0.06em] text-obsidian truncate">
								{authorName}
							</span>
							<span className="text-[10px] text-gray-400 tracking-[0.1em] tabular-nums truncate">
								{creationDate ? formatCreationDate(creationDate) : ''}
							</span>
						</span>
					</div>

					<Link
						href={`${StaticRoutes.ARTICLE}/${slug}`}
						className="shrink-0 inline-flex items-center font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-sea-green-500 hover:text-obsidian transition-colors"
					>
						Weiterlesen
						<ArrowRightIcon className="w-3.5 h-3.5 ml-1 transition-transform group-hover:translate-x-1" />
					</Link>
				</div>
			</div>
		</article>
	);
};

ArticleExcerpt.displayName = 'ArticleExcerpt';

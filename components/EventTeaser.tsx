import { ArrowRightIcon, TicketIcon } from '@heroicons/react/24/outline';
import classNames from 'classnames';
import type { FC } from 'react';
import { useTranslation } from '../hooks/useTranslation';
import { formatDate, formatDateRange } from '../utils/date';
import { getEventHref } from '../utils/routes';
import { Badge } from './Badge';
import { StaticMonogramFallback } from './artwork/StaticMonogramFallback';
import { Button } from './Button';
import { Image } from './Image';

export interface EventTeaserProps {
	image: string;
	slug: string;
	href?: string;
	category?: string;
	title: string;
	isCanceled?: boolean | null;
	description: string;
	className?: string;
	date?: string | null;
	endDate?: string | null;
	ticketingUrl?: string | null;
}

export const EventTeaser: FC<EventTeaserProps> = ({
	title,
	description,
	image,
	category,
	slug,
	href,
	date,
	endDate,
	ticketingUrl,
	className,
	isCanceled = false,
}) => {
	const translate = useTranslation();
	const showTickets = Boolean(ticketingUrl && !isCanceled);

	return (
		<article
			className={classNames('group h-full flex flex-col items-start border transition-colors', className, {
				'bg-white text-obsidian border-hairline-light hover:border-obsidian': !isCanceled,
				'bg-slightly-rose-50 text-slightly-rose-900 border-slightly-rose-500': isCanceled,
			})}
		>
			<div
				className={classNames(
					'w-full h-60 lg:h-72 relative border-b border-hairline-light overflow-hidden shrink-0',
					image ? 'bg-obsidian' : 'bg-paper'
				)}
			>
				{image ? (
					<Image
						preset="teaser"
						isObjectFitCover
						className={classNames({
							grayscale: isCanceled,
						})}
						alt={title}
						src={image}
					/>
				) : (
					<StaticMonogramFallback className="w-full h-full block" />
				)}
				{isCanceled && (
					<div role="alert" className="absolute inset-0 bg-obsidian/70 flex items-center justify-center">
						<p className="px-4 py-2 border-2 border-slightly-rose-400 bg-obsidian text-slightly-rose-400 font-mono uppercase tracking-[0.2em] text-lg font-extrabold">
							Abgesagt
						</p>
					</div>
				)}
			</div>

			<div className="p-5 sm:p-6 w-full flex flex-col flex-grow">
				{category && (
					<div className="mb-3">
						<Badge>{translate(`event.type.${category}`)}</Badge>
					</div>
				)}

				<h2
					className={classNames(
						'font-sans text-lg sm:text-xl font-extrabold uppercase tracking-tight leading-snug break-words',
						{
							'line-through opacity-70': isCanceled,
							'mb-1.5': Boolean(date),
							'mb-3': !date,
						}
					)}
				>
					{title}
				</h2>

				{date && (
					<p className="font-mono text-xs font-bold uppercase tracking-[0.08em] text-sea-green-500 tabular-nums mb-4">
						{date && endDate ? formatDateRange(date, endDate) : formatDate(date)}
					</p>
				)}

				<p
					className={classNames('text-sm leading-relaxed text-gray-500 mb-6', {
						'line-through': isCanceled,
					})}
				>
					{description}
				</p>

				<div
					className={classNames(
						'grid gap-2 pt-4 border-t border-dashed border-hairline-light mt-auto w-full',
						showTickets
							? 'grid-cols-1 min-[440px]:grid-cols-2 sm:grid-cols-1 xl:grid-cols-2'
							: 'grid-cols-1'
					)}
				>
					{showTickets && ticketingUrl && (
						<Button
							type="danger"
							className="w-full sm:w-full h-10 [&_a]:px-3"
							link={{ href: ticketingUrl, icon: <TicketIcon className="h-4 w-4 ml-2 shrink-0" /> }}
						>
							Tickets
						</Button>
					)}
					<Button
						type={isCanceled ? 'danger' : 'primary'}
						className="w-full sm:w-full h-10 [&_a]:px-3"
						link={{
							href: href || getEventHref({ slug, type: category, date }),
							icon: <ArrowRightIcon className="h-4 w-4 ml-2 shrink-0" />,
						}}
					>
						Zum Event
					</Button>
				</div>
			</div>
		</article>
	);
};

EventTeaser.displayName = 'EventTeaser';

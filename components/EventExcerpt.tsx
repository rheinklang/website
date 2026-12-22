import { ArrowRightIcon, MapPinIcon } from '@heroicons/react/24/outline';
import { FC } from 'react';
import { getEventHref } from '../utils/routes';
import { formatDate, formatDateRange } from '../utils/date';
import { useTranslation } from '../hooks/useTranslation';
import { Link } from './Link';

export interface EventExcerptProps {
	title: string;
	category: string;
	description: string;
	date: string;
	endDate?: string | null;
	location?: {
		name?: string | null;
		country?: string | null;
	} | null;
	slug: string;
	href?: string;
	className?: string;
	index?: number;
	total?: number;
}

export const EventExcerpt: FC<EventExcerptProps> = ({
	title,
	date,
	endDate,
	category,
	description,
	location,
	slug,
	href: customHref,
	index,
	total,
}) => {
	const translate = useTranslation();
	const href = customHref || getEventHref({ slug, type: category, date });

	return (
		<article className="group border-b last:border-b-0 border-hairline-light bg-white hover:bg-paper transition-colors">
			<Link
				isPureContent
				isUnstyled
				isFlex={false}
				href={href}
				className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 md:p-6"
			>
				<div className="min-w-0 flex-1">
					<div className="flex flex-nowrap items-center gap-2 mb-1.5 min-w-0">
						<span className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-sea-green-500 whitespace-nowrap shrink-0">
							{translate(`event.type.${category}`)}
						</span>
						{location?.name && (
							<span
								className="inline-flex items-center font-mono text-[10px] uppercase tracking-[0.1em] text-gray-400 min-w-0 flex-1"
								title={location.country ? `${location.name}, ${location.country}` : location.name}
							>
								<span className="mr-2 text-hairline-light shrink-0">{'//'}</span>
								<MapPinIcon className="h-3 w-3 mr-1 shrink-0" />
								<span className="truncate">
									{location.country ? `${location.name}, ${location.country}` : location.name}
								</span>
							</span>
						)}
					</div>
					<h3 className="font-sans text-lg md:text-xl font-extrabold uppercase tracking-tight text-obsidian group-hover:text-sea-green-500 transition-colors break-words">
						{title}
					</h3>
					{description && (
						<p className="text-sm text-gray-500 mt-1 line-clamp-2 max-w-2xl leading-relaxed">
							{description}
						</p>
					)}
				</div>

				<div className="flex flex-col sm:flex-row sm:flex-wrap md:flex-col md:flex-nowrap items-start sm:items-center md:items-end justify-between md:justify-center gap-2 sm:gap-x-4 sm:gap-y-1.5 md:gap-1.5 shrink-0 md:pl-6 font-mono tabular-nums w-full md:w-auto">
					<span className="text-sm md:text-base font-bold uppercase tracking-[0.06em] text-sea-green-500 whitespace-normal md:whitespace-nowrap">
						{endDate ? formatDateRange(date, endDate) : formatDate(date)}
					</span>
					<div className="flex items-center justify-between sm:justify-end gap-3 w-full sm:w-auto">
						{typeof index === 'number' && typeof total === 'number' && (
							<span className="text-[11px] tracking-[0.12em] text-gray-400 whitespace-nowrap shrink-0">
								{String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
							</span>
						)}
						<span className="inline-flex items-center text-[11px] font-bold uppercase tracking-[0.1em] text-obsidian group-hover:text-sea-green-500 whitespace-nowrap shrink-0">
							Details
							<ArrowRightIcon className="h-3.5 w-3.5 ml-1 transition-transform group-hover:translate-x-1" />
						</span>
					</div>
				</div>
			</Link>
		</article>
	);
};

EventExcerpt.displayName = 'EventExcerpt';

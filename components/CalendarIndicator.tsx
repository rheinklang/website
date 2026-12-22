import classNames from 'classnames';
import { FC, useMemo } from 'react';
import { formatDate } from '../utils/date';

export interface CalendarIndicatorProps {
	date: string;
	className?: string;
}

export const CalendarIndicator: FC<CalendarIndicatorProps> = ({ date, className }) => {
	const month = useMemo(() => formatDate(date, 'MMM'), [date]);
	const day = useMemo(() => formatDate(date, 'dd'), [date]);
	const year = useMemo(() => formatDate(date, 'yyyy'), [date]);

	return (
		<aside
			className={classNames(
				'border border-paper/25 bg-obsidian text-paper w-28 lg:w-36 font-mono tabular-nums',
				className
			)}
		>
			<data value={date} className="block text-right">
				<p className="text-4xl lg:text-5xl font-extrabold px-4 pt-4 pb-2 leading-none">{day}</p>
				<p className="border-t border-hairline px-4 py-1.5 text-xs lg:text-sm font-bold uppercase tracking-[0.14em] text-slightly-rose-400">
					{month}
				</p>
				<p className="border-t border-hairline bg-panel px-4 py-1 text-[11px] tracking-[0.14em] text-paper/65">
					{year}
				</p>
			</data>
		</aside>
	);
};

CalendarIndicator.displayName = 'CalendarIndicator';

export const TinyCalendarIndicator: FC<CalendarIndicatorProps> = ({ date, className }) => {
	const month = useMemo(() => formatDate(date, 'MMM'), [date]);
	const day = useMemo(() => formatDate(date, 'dd'), [date]);

	return (
		<aside
			className={classNames(
				'border border-hairline-light bg-obsidian text-paper w-16 font-mono tabular-nums',
				className
			)}
		>
			<data value={date} className="block text-center">
				<p className="text-2xl lg:text-3xl font-extrabold py-2.5 leading-none">{day}</p>
				<p className="border-t border-hairline bg-sea-green-500 text-slightly-rose-400 uppercase tracking-[0.14em] font-bold py-1 text-[10px]">
					{month}
				</p>
			</data>
		</aside>
	);
};

TinyCalendarIndicator.displayName = 'TinyCalendarIndicator';

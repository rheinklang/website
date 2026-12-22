import classNames from 'classnames';
import { FC, ReactElement, useMemo } from 'react';
import { useTranslation } from '../hooks/useTranslation';
import { CalendarIndicator } from './CalendarIndicator';
import { ContentConstraint } from './ContentConstraint';
import { CrosshairFrame } from './CrosshairFrame';
import { Heading } from './Heading';
import { Link } from './Link';

export interface RecommendedContentHeroProps {
	title: string | ReactElement;
	text: (string | ReactElement)[];
	label?: string;
	link?: string;
	date?: string;
	className?: string;
	isEmbeddedInSameColor?: boolean;
	image?: {
		path?: string | null;
	} | null;
}

export const RecommendedContentHero: FC<RecommendedContentHeroProps> = ({
	label,
	title,
	text,
	className,
	date,
	link = '#',
}) => {
	const translate = useTranslation();
	const labelOrDefault = useMemo(() => label || translate('common.badge.recommended'), [translate, label]);

	return (
		<ContentConstraint tag="section" useCustomYSpace className="py-8 md:py-10">
			<Link isPureContent isUnstyled isFlex={false} href={link} className="group block">
				<CrosshairFrame
					className={classNames(
						'bg-sea-green-500 text-paper border-sea-green-400/50 transition-colors group-hover:border-slightly-rose-400',
						className
					)}
				>
					<div className="flex flex-col md:flex-row items-stretch">
						<div className="flex-1 min-w-0 p-5 sm:p-6 md:p-10 lg:p-12 flex flex-col justify-center">
							<p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-slightly-rose-400 mb-3">
								{labelOrDefault}
							</p>
							<Heading level="2" className="text-paper">
								{title}
							</Heading>
							<p className="mt-3 max-w-2xl text-base md:text-lg leading-relaxed text-paper/80">{text}</p>
						</div>
						{date && (
							<div className="border-t md:border-t-0 md:border-l border-paper/20 p-6 md:p-10 flex items-center justify-start md:justify-center bg-sea-green-600/40">
								<CalendarIndicator date={date} />
							</div>
						)}
					</div>
				</CrosshairFrame>
			</Link>
		</ContentConstraint>
	);
};

RecommendedContentHero.displayName = 'RecommendedContentHero';

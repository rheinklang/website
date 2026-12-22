import classNames from 'classnames';
import { FC } from 'react';
import { Heading } from './Heading';
import { Image } from './Image';
import { Link } from './Link';

export interface EventCategoryCardProps {
	title: string;
	href: string;
	image: string;
	className?: string;
}

export const EventCategoryCard: FC<EventCategoryCardProps> = ({ title, href, image, className }) => {
	return (
		<div
			className={classNames(
				'relative group border border-hairline-light bg-obsidian overflow-hidden transition-colors hover:border-slightly-rose-400',
				className
			)}
		>
			<Link isPureContent href={href} className="block w-full relative">
				<div className="w-full h-56">
					<Image
						isObjectFitCover
						src={image}
						alt={title}
						className="opacity-70 group-hover:opacity-50 transition-opacity"
					/>
				</div>
				<div className="flex flex-col items-center justify-center p-6 absolute inset-0 bg-obsidian/45">
					<Heading level="2" className="text-paper tracking-[0.08em] text-center break-words">
						{title}
					</Heading>
				</div>
			</Link>
		</div>
	);
};

EventCategoryCard.displayName = 'EventCategoryCard';

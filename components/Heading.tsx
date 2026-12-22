import classNames from 'classnames';
import { FC, PropsWithChildren } from 'react';

export type HeadingLevel = '1' | '2' | '3' | '4' | '5' | '6';

export interface HeadingProps extends PropsWithChildren {
	level?: HeadingLevel;
	visualLevel?: HeadingLevel;
	tag?: string;
	className?: string;
}

const mapSizesToLevel: Record<HeadingLevel, string> = {
	1: 'text-2xl sm:text-3xl lg:text-4xl tracking-tight',
	2: 'text-xl sm:text-2xl tracking-tight',
	3: 'text-lg sm:text-xl tracking-tight',
	4: 'text-base sm:text-lg tracking-tight',
	5: 'text-sm sm:text-base tracking-normal',
	6: 'text-xs sm:text-sm tracking-[0.08em]',
};

export const Heading: FC<HeadingProps> = ({ children, className, tag, level = '3', visualLevel }) => {
	let Tag = `h${level}` as 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';

	if (tag) {
		Tag = tag as 'h1';
	}

	if (!visualLevel) {
		visualLevel = level;
	}

	return (
		<Tag
			className={classNames(
				'font-sans font-extrabold uppercase leading-tight break-words [overflow-wrap:anywhere] hyphens-auto',
				mapSizesToLevel[visualLevel],
				className
			)}
		>
			{children}
		</Tag>
	);
};

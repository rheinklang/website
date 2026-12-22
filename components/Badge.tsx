import classNames from 'classnames';
import type { FC, PropsWithChildren } from 'react';

export type BadgeType = 'primary' | 'secondary';

export interface BadgeProps extends PropsWithChildren {
	type?: BadgeType;
	isUppercase?: boolean;
	className?: string;
}

export const mapBadgeTypeToClass: Record<BadgeType, string> = {
	primary: 'bg-paper text-obsidian border-hairline-light',
	secondary: 'bg-obsidian text-slightly-rose-400 border-hairline',
};

export const Badge: FC<BadgeProps> = ({ children, isUppercase = true, type = 'primary', className }) => (
	<span
		className={classNames(
			'inline-flex items-center w-fit shrink-0 whitespace-nowrap leading-none py-1.5 px-2 border font-mono text-[10px] font-bold tracking-[0.14em]',
			mapBadgeTypeToClass[type],
			{
				uppercase: isUppercase,
			},
			className
		)}
	>
		{children}
	</span>
);

Badge.displayName = 'Badge';

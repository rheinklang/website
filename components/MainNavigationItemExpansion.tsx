import type { FC } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import classNames from 'classnames';
import { IconComponentLike } from '../utils/types';

export interface MainNavigationItemExpansionItemProps {
	icon?: IconComponentLike;
	title: string;
	description?: string;
	href: string;
}

export interface MainNavigationItemExpansionProps {
	className?: string;
	items?: MainNavigationItemExpansionItemProps[];
	isVisible?: boolean;
	handleClose?: () => void;
}

export const MainNavigationItemExpansion: FC<MainNavigationItemExpansionProps> = ({
	className,
	isVisible = true,
	items = [],
	handleClose,
}) => {
	const router = useRouter();

	if (items.length === 0) {
		return null;
	}

	return (
		<div
			className={classNames('lg:absolute lg:right-0 lg:top-full lg:pt-2 lg:z-50', {
				'lg:block': isVisible,
				'lg:hidden': !isVisible,
			})}
		>
			<ul
				className={classNames(
					'flex flex-col divide-y divide-hairline overflow-hidden bg-panel text-paper border-t border-hairline',
					'lg:min-w-60 lg:border lg:border-hairline lg:bg-obsidian lg:text-paper',
					className
				)}
			>
				{items.map(({ icon, href, title }) => {
					const Icon = icon;
					const active = router.asPath === href;

					return (
						<li key={title}>
							<Link
								href={href}
								className={classNames(
									'transition-colors flex items-center lg:whitespace-nowrap py-3 px-6 font-mono text-xs uppercase tracking-[0.09em]',
									{
										'text-paper/80 hover:bg-sea-green-500 hover:text-paper': !active,
										'bg-sea-green-500 text-slightly-rose-400 font-bold': active,
									}
								)}
								onClick={() => handleClose && handleClose()}
							>
								{Icon && <Icon className="mr-3 h-4 w-4 shrink-0" />}
								{title}
							</Link>
						</li>
					);
				})}
			</ul>
		</div>
	);
};

MainNavigationItemExpansion.displayName = 'MainNavigationItemExpansion';

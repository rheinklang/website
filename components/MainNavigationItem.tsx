import { FC, ReactElement, useMemo, useState } from 'react';
import { useRouter } from 'next/router';
import classNames from 'classnames';
import { ChevronDownIcon, ChevronUpIcon } from '@heroicons/react/24/outline';
import { MainNavigationItemExpansion, MainNavigationItemExpansionProps } from './MainNavigationItemExpansion';
import { Link } from './Link';

export interface MainNavigationItemProps {
	href: string;
	title: string | ReactElement;
	expansion?: MainNavigationItemExpansionProps;
	handleClose?: () => void;
}

export const MainNavigationItem: FC<MainNavigationItemProps> = ({ href, title, expansion, handleClose }) => {
	const router = useRouter();
	const isActive = useMemo(() => router.asPath !== '/' && router.asPath.startsWith(href), [router.asPath, href]);
	const [isExpanded, setIsExpanded] = useState(false);

	return (
		<div
			className="relative w-full lg:w-auto"
			onMouseOver={() => setIsExpanded(true)}
			onMouseLeave={() => setIsExpanded(false)}
		>
			<Link
				isPureContent
				href={href}
				aria-haspopup={!!expansion}
				aria-expanded={isExpanded}
				onClick={() => handleClose?.()}
				className={classNames(
					'transition-colors flex items-center justify-between h-12 lg:h-10 w-full px-4 lg:px-3.5 xl:px-4 font-mono text-xs font-bold uppercase tracking-[0.12em] lg:w-auto border whitespace-nowrap',
					'outline-none focus-visible:border-slightly-rose-400',
					{
						'bg-paper text-obsidian border-paper cursor-default': isActive,
						'border-transparent text-paper/80 hover:text-paper hover:border-hairline':
							!isActive && !isExpanded,
						'border-sea-green-400 text-paper bg-panel': !isActive && isExpanded,
					}
				)}
			>
				<span>{title}</span>
				{expansion && !isExpanded && (
					<ChevronDownIcon className="hidden lg:inline-block ml-1.5 h-3.5 w-3.5 shrink-0" />
				)}
				{expansion && isExpanded && (
					<ChevronUpIcon className="hidden lg:inline-block ml-1.5 h-3.5 w-3.5 shrink-0" />
				)}
			</Link>
			<MainNavigationItemExpansion {...expansion} handleClose={handleClose} isVisible={isExpanded} />
		</div>
	);
};

MainNavigationItem.displayName = 'MainNavigationItem';

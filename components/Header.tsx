import classNames from 'classnames';
import type { FC } from 'react';
import { useScrollPosition } from '../hooks/useScrollPosition';
import { StaticRoutes } from '../utils/routes';
import { ContentConstraint } from './ContentConstraint';
import { RawLink } from './Link';
import { MainNavigation } from './MainNavigation';
import { MarketingBanner } from './MarketingBanner';
import type { ContentProviderProps } from './utils/ContentProvider';

export interface HeaderProps {
	marketingBanner: ContentProviderProps['marketingBanner'];
	cta: ContentProviderProps['headerConfiguration']['cta'];
	festivalRedirect: ContentProviderProps['headerConfiguration']['festivalRedirect'];
}

const UX_SCROLL_POSITION_OFFSET = 200;

export const Header: FC<HeaderProps> = ({ cta, marketingBanner, festivalRedirect }) => {
	const scrollPosition = useScrollPosition();

	return (
		<header
			className={classNames(
				'z-30 w-full sticky top-0 left-0 right-0 text-paper border-b border-hairline transition-colors duration-200',
				{
					'bg-obsidian/95 backdrop-blur-md': scrollPosition > UX_SCROLL_POSITION_OFFSET,
					'bg-obsidian': scrollPosition <= UX_SCROLL_POSITION_OFFSET,
				}
			)}
		>
			{marketingBanner && <MarketingBanner {...marketingBanner} />}
			<ContentConstraint useCustomYSpace className="flex items-center justify-between h-20">
				<RawLink
					href={StaticRoutes.HOME}
					className="flex items-center text-2xl sm:text-3xl md:text-4xl h-12 shrink-0"
				>
					<span className="mt-1 font-black italic">RHEINKLANG</span>
				</RawLink>
				<MainNavigation cta={cta} festivalRedirect={festivalRedirect} />
			</ContentConstraint>
		</header>
	);
};

Header.displayName = 'Header';

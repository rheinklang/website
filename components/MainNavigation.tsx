import { FC, useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import {
	ArrowRightIcon,
	BriefcaseIcon,
	InboxIcon,
	Bars3Icon,
	MusicalNoteIcon,
	NewspaperIcon,
	LifebuoyIcon,
	UserGroupIcon,
	XMarkIcon,
	ChatBubbleLeftRightIcon,
} from '@heroicons/react/24/outline';
import classNames from 'classnames';
import { Button } from './Button';
import { MainNavigationItem, MainNavigationItemProps } from './MainNavigationItem';
import { useTranslation } from '../hooks/useTranslation';
import type { ContentProviderProps } from './utils/ContentProvider';
import { StaticRoutes } from '../utils/routes';

const getMainNavigationTree = (
	translate: ReturnType<typeof useTranslation>,
	festivalRedirect?: ContentProviderProps['headerConfiguration']['festivalRedirect']
): MainNavigationItemProps[] => [
	{
		title: 'Festival',
		href: festivalRedirect ? `${StaticRoutes.FESTIVAL}/${festivalRedirect}` : `${StaticRoutes.FESTIVAL}`,
	},
	{
		title: translate('navigation.events.title'),
		href: StaticRoutes.EVENTS,
	},
	{
		title: translate('navigation.blog.title'),
		href: `${StaticRoutes.BLOG}/page/1`,
	},
	{
		title: translate('navigation.about.title'),
		href: StaticRoutes.PORTRAIT,
		expansion: {
			items: [
				{
					title: translate('navigation.about.team'),
					href: StaticRoutes.PORTRAIT,
					icon: UserGroupIcon,
				},
				{
					title: translate('navigation.about.partners'),
					href: StaticRoutes.PARTNERS,
					icon: BriefcaseIcon,
				},
			],
		},
	},
	{
		title: translate('navigation.contact.title'),
		href: StaticRoutes.CONTACT,
		expansion: {
			items: [
				{
					title: translate('navigation.contact.eventBooking'),
					href: StaticRoutes.EVENT_INQUIRY,
					icon: InboxIcon,
				},
				{
					title: translate('navigation.contact.festivalGuestAppearance'),
					href: StaticRoutes.FESTIVAL_GUEST_APPEARANCE_INQUIRY,
					icon: MusicalNoteIcon,
				},
				{
					title: translate('navigation.contact.consulting'),
					href: StaticRoutes.CONSULTING_INQUIRY,
					icon: BriefcaseIcon,
				},
				{
					title: translate('navigation.contact.press'),
					href: StaticRoutes.PRESS_INQUIRY,
					icon: NewspaperIcon,
				},
				{
					title: translate('navigation.contact.support'),
					href: StaticRoutes.SUPPORT_INQUIRY,
					icon: LifebuoyIcon,
				},
				{
					title: 'Discord Community',
					href: StaticRoutes.DISCORD,
					icon: ChatBubbleLeftRightIcon,
				},
			],
		},
	},
];

export interface MainNavigationProps {
	festivalRedirect?: ContentProviderProps['headerConfiguration']['festivalRedirect'];
	cta?: ContentProviderProps['headerConfiguration']['cta'];
}

export const MainNavigation: FC<MainNavigationProps> = ({ cta, festivalRedirect }) => {
	const [isExpanded, setIsExpanded] = useState(false);
	const router = useRouter();
	const translate = useTranslation();
	const items = getMainNavigationTree(translate, festivalRedirect);

	const handleClose = useCallback(() => {
		setIsExpanded(false);
	}, []);

	useEffect(() => {
		router.events.on('routeChangeStart', handleClose);

		return () => {
			router.events.off('routeChangeStart', handleClose);
		};
	}, [router.events, handleClose]);

	useEffect(() => {
		if (!isExpanded) {
			return;
		}
		const previousOverflowY = document.body.style.overflowY;
		document.body.style.overflowY = 'hidden';

		return () => {
			document.body.style.overflowY = previousOverflowY;
		};
	}, [isExpanded]);

	return (
		<nav role="main" className="flex flex-row flex-nowrap items-center overflow-visible">
			<ul
				className={classNames(
					'absolute left-0 right-0 top-full overscroll-contain',
					'bg-obsidian border-hairline border-t',
					'overflow-y-auto h-[calc(100dvh-100%)]',
					'pb-32 lg:pb-0',
					'lg:h-auto lg:w-auto lg:overflow-y-visible lg:relative lg:flex lg:flex-row lg:items-center lg:gap-1 lg:border-t-0 lg:left-auto lg:right-auto lg:top-auto lg:bottom-auto lg:bg-transparent',
					{
						'hidden lg:flex': !isExpanded,
						'block opacity-100 pointer-events-auto lg:flex': isExpanded,
					}
				)}
			>
				{cta && cta.link && (
					<li>
						<div className="px-4 pt-6 pb-4 bg-obsidian border-b border-hairline sm:hidden">
							<Button
								type="danger"
								onClick={handleClose}
								link={{
									href: cta.link,
									iconPositon: 'post',
									icon: <ArrowRightIcon className="inline-block align-text-top h-4 ml-2" />,
								}}
							>
								{cta.title}
							</Button>
						</div>
					</li>
				)}
				{items.map((item) => (
					<li key={item.href} className="border-b border-hairline lg:border-b-0 flex lg:items-center">
						<MainNavigationItem {...item} handleClose={handleClose} />
					</li>
				))}
			</ul>
			{cta && cta.link && (
				<div className="z-40 hidden sm:inline-flex lg:ml-4 items-center">
					<Button
						type="danger"
						className="h-10"
						link={{
							href: cta.link,
							iconPositon: 'post',
							icon: <ArrowRightIcon className="inline-block align-text-top h-4 ml-2" />,
						}}
					>
						{cta.title}
					</Button>
				</div>
			)}
			<button
				type="button"
				aria-label={isExpanded ? 'Menü schliessen' : 'Menü öffnen'}
				aria-expanded={isExpanded}
				className={classNames(
					'cursor-pointer transition-colors p-2 ml-3 border lg:hidden flex items-center justify-center',
					{
						'bg-obsidian text-paper border-hairline hover:border-slightly-rose-400': !isExpanded,
						'bg-paper text-obsidian border-paper': isExpanded,
					}
				)}
				onClick={() => {
					setIsExpanded(!isExpanded);
				}}
			>
				{!isExpanded && <Bars3Icon className="h-6 w-6" />}
				{isExpanded && <XMarkIcon className="h-6 w-6" />}
			</button>
		</nav>
	);
};

MainNavigation.displayName = 'MainNavigation';

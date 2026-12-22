import type { FC } from 'react';
import { ArrowRightIcon } from '@heroicons/react/24/outline';
import { FooterNavigation } from './FooterNavigation';
import { ContentConstraint } from './ContentConstraint';
import { useTranslation } from '../hooks/useTranslation';
import { getEventCategoryHref, StaticExternalUrls, StaticRoutes } from '../utils/routes';
import { EventType } from '../graphql';
import { RawLink } from './Link';
import { CorporateLogo } from './static/CorporateLogo';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFacebook, faInstagram, faSoundcloud } from '@fortawesome/free-brands-svg-icons';

interface FooterProps {
	isDarkOnly?: boolean;
}

export const Footer: FC<FooterProps> = () => {
	const translate = useTranslation();

	return (
		<footer className="z-30 bg-obsidian text-paper border-t border-hairline">
			<div className="py-12 md:py-16">
				<ContentConstraint tag="section" useCustomYSpace>
					<div className="w-full grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
						<FooterNavigation
							title={translate('footer.navigationSection.events')}
							items={[
								{
									href: StaticRoutes.EVENTS,
									children: translate('navigation.events.overviewTitle'),
								},
								{
									href: getEventCategoryHref(EventType.Festival),
									children: translate('navigation.events.festivals'),
								},
								{
									href: getEventCategoryHref(EventType.Daydance),
									children: translate('navigation.events.daydances'),
								},
								{
									href: getEventCategoryHref(EventType.Cooperation),
									children: translate('navigation.events.cooperations'),
								},
								{
									href: getEventCategoryHref(EventType.Showcase),
									children: translate('navigation.events.showcases'),
								},
								{
									href: StaticRoutes.LIVESTREAM,
									children: translate('navigation.events.livestream'),
								},
							]}
						/>
						<FooterNavigation
							title={translate('footer.navigationSection.information')}
							items={[
								{
									href: `${StaticRoutes.BLOG_PAGE}/1`,
									children: translate('navigation.blog.title'),
								},
								{ href: StaticRoutes.PORTRAIT, children: translate('navigation.about.team') },
								{ href: StaticRoutes.PARTNERS, children: translate('navigation.about.partners') },
								{
									href: StaticRoutes.DATA_PROTECTION,
									children: translate('navigation.privacy.title'),
								},
								{
									href: 'https://drive.google.com/drive/folders/1g6eVXA2cW9PGQEPNkGtpA8MInt0e7olq?usp=sharing',
									children: 'Presskit',
									isStandalone: true,
									icon: (
										<ArrowRightIcon className="inline transition-all align-text-top ml-2 h-3.5 group-hover:ml-3" />
									),
								},
							]}
						/>
						<FooterNavigation
							title={translate('footer.navigationSection.services')}
							items={[
								{
									href: StaticRoutes.EVENT_INQUIRY,
									children: translate('navigation.contact.eventBooking'),
								},
								{
									href: StaticRoutes.FESTIVAL_GUEST_APPEARANCE_INQUIRY,
									children: translate('navigation.contact.festivalGuestAppearance'),
								},
								{
									href: StaticRoutes.CONSULTING_INQUIRY,
									children: translate('navigation.contact.consulting'),
								},
								{
									href: StaticRoutes.PRESS_INQUIRY,
									children: translate('navigation.contact.press'),
								},
								{
									href: StaticRoutes.SUPPORT_INQUIRY,
									children: translate('navigation.contact.support'),
								},
								{ href: '/services/settings', children: translate('navigation.services.settings') },
							]}
						/>
						<FooterNavigation
							title={translate('footer.navigationSection.externalPlatforms')}
							items={[
								{ href: StaticRoutes.DISCORD, children: 'Discord' },
								{
									href: StaticExternalUrls.FACEBOOK,
									children: 'Facebook',
									isStandalone: true,
									icon: (
										<ArrowRightIcon className="inline transition-all align-text-top ml-2 h-3.5 group-hover:ml-3" />
									),
								},
								{
									href: StaticExternalUrls.INSTAGRAM,
									children: 'Instagram',
									isStandalone: true,
									icon: (
										<ArrowRightIcon className="inline transition-all align-text-top ml-2 h-3.5 group-hover:ml-3" />
									),
								},
								{
									href: StaticExternalUrls.SOUNDCLOUD,
									children: 'Soundcloud',
									isStandalone: true,
									icon: (
										<ArrowRightIcon className="inline transition-all align-text-top ml-2 h-3.5 group-hover:ml-3" />
									),
								},
								{
									href: StaticExternalUrls.GITHUB,
									children: 'GitHub',
									isStandalone: true,
									icon: (
										<ArrowRightIcon className="inline transition-all align-text-top ml-2 h-3.5 group-hover:ml-3" />
									),
								},
								{
									href: StaticExternalUrls.UPPTIME,
									children: 'Service Status',
									isStandalone: true,
									icon: (
										<ArrowRightIcon className="inline transition-all align-text-top ml-2 h-3.5 group-hover:ml-3" />
									),
								},
							]}
						/>
					</div>
				</ContentConstraint>
			</div>
			<div data-nosnippet className="bg-panel text-paper border-t border-hairline">
				<ContentConstraint
					useCustomYSpace
					tag="section"
					className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 py-5"
				>
					<div className="flex flex-row flex-nowrap justify-start items-center gap-3">
						<RawLink href={StaticRoutes.HOME} title="Homepage">
							<CorporateLogo className="block h-8 w-8" />
						</RawLink>
						<div className="font-mono">
							<p className="text-sm font-bold uppercase tracking-[0.08em]">Rheinklang</p>
							<p className="text-xs text-gray-300">Events, consulting &amp; mehr.</p>
						</div>
					</div>
					<div>
						<ul className="flex flex-row flex-wrap gap-2 text-lg">
							<li>
								<RawLink
									href={StaticExternalUrls.INSTAGRAM}
									aria-label="Instagram"
									className="flex items-center justify-center w-9 h-9 border border-hairline text-paper/80 hover:border-slightly-rose-400 hover:text-slightly-rose-400 transition-colors"
								>
									<FontAwesomeIcon icon={faInstagram} />
								</RawLink>
							</li>
							<li>
								<RawLink
									href={StaticExternalUrls.FACEBOOK}
									aria-label="Facebook"
									className="flex items-center justify-center w-9 h-9 border border-hairline text-paper/80 hover:border-slightly-rose-400 hover:text-slightly-rose-400 transition-colors"
								>
									<FontAwesomeIcon icon={faFacebook} />
								</RawLink>
							</li>
							<li>
								<RawLink
									href={StaticExternalUrls.SOUNDCLOUD}
									aria-label="Soundcloud"
									className="flex items-center justify-center w-9 h-9 border border-hairline text-paper/80 hover:border-slightly-rose-400 hover:text-slightly-rose-400 transition-colors"
								>
									<FontAwesomeIcon icon={faSoundcloud} />
								</RawLink>
							</li>
						</ul>
					</div>
				</ContentConstraint>
			</div>
		</footer>
	);
};

Footer.displayName = 'Footer';

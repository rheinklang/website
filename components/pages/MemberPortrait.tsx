import { FC, PropsWithChildren } from 'react';
import { LinkIcon, CheckBadgeIcon, UserGroupIcon, QuestionMarkCircleIcon } from '@heroicons/react/24/outline';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
	faApple,
	faFacebook,
	faInstagram,
	faLinkedin,
	faSpotify,
	faTwitter,
	faXing,
	faSoundcloud,
	faGithub,
} from '@fortawesome/free-brands-svg-icons';

import { getTeamMemberPortrait } from '../../api/team';
import { useTranslation } from '../../hooks/useTranslation';
import { formatDate } from '../../utils/date';
import { ContentConstraint } from '../ContentConstraint';
import { CrosshairFrame } from '../CrosshairFrame';
import { Heading } from '../Heading';
import { Image } from '../Image';
import { RawLink } from '../Link';
import { Richtext } from '../Richtext';

export interface MemberPortraitPageComponentProps {
	image?: {
		path: string;
	} | null;
	name: string;
	isFounder?: boolean;
	primaryActivityArea?: string;
	favoriteDrink?: string | null;
	favoriteGenre?: string | null;
	favoriteArtist?: Awaited<ReturnType<typeof getTeamMemberPortrait>>['favoriteArtist'];
	bio?: string | null;
	entryDate?: string | null;
	everyDayJob?: Awaited<ReturnType<typeof getTeamMemberPortrait>>['everyDayJob'];
	dayOrNight?: Awaited<ReturnType<typeof getTeamMemberPortrait>>['dayOrNight'];
	links?: Awaited<ReturnType<typeof getTeamMemberPortrait>>['links'];
	age?: Awaited<ReturnType<typeof getTeamMemberPortrait>>['age'];
}

const getGuessedLinkIcon = (link: { url?: string | null; label?: string | null }) => {
	if (!link.url || !link.label) {
		return;
	}

	if (link.url.includes('instagram.com')) {
		return <FontAwesomeIcon icon={faInstagram} />;
	}

	if (link.url.includes('facebook.com')) {
		return <FontAwesomeIcon icon={faFacebook} />;
	}

	if (link.url.includes('twitter.com')) {
		return <FontAwesomeIcon icon={faTwitter} />;
	}

	if (link.url.includes('spotify.com')) {
		return <FontAwesomeIcon icon={faSpotify} />;
	}

	if (link.url.includes('music.apple.com')) {
		return <FontAwesomeIcon icon={faApple} />;
	}

	if (link.url.includes('linkedin.com')) {
		return <FontAwesomeIcon icon={faLinkedin} />;
	}

	if (link.url.includes('xing.com')) {
		return <FontAwesomeIcon icon={faXing} />;
	}

	if (link.url.includes('soundcloud.com')) {
		return <FontAwesomeIcon icon={faSoundcloud} />;
	}

	if (link.url.includes('github.com')) {
		return <FontAwesomeIcon icon={faGithub} />;
	}

	return <LinkIcon className="inline-block h-4 align-middle" />;
};

const FaqListEntry: FC<PropsWithChildren & { title: string; isVisible?: boolean }> = ({
	title,
	isVisible = true,
	children,
}) =>
	isVisible ? (
		<li className="border border-hairline-light bg-white p-5">
			<Heading level="4" visualLevel="6" className="flex flex-row items-start text-sea-green-500 mb-2">
				<QuestionMarkCircleIcon className="text-sea-green-500 inline-block h-4 w-4 mr-2 mt-0.5 shrink-0" />
				<span>{title}</span>
			</Heading>
			<span className="block text-sm md:text-base text-obsidian">{children}</span>
		</li>
	) : null;

FaqListEntry.displayName = 'FaqListEntry';

export const MemberPortraitPageComponent: FC<MemberPortraitPageComponentProps> = ({
	image,
	name,
	favoriteDrink,
	favoriteGenre,
	favoriteArtist,
	age,
	everyDayJob,
	bio,
	entryDate,
	isFounder = false,
	links,
	primaryActivityArea,
}) => {
	const translate = useTranslation();

	return (
		<div className="bg-paper text-obsidian py-12 md:py-16">
			<ContentConstraint useCustomYSpace className="max-w-5xl">
				<article className="flex flex-col gap-10">
					<CrosshairFrame className="border-hairline bg-obsidian text-paper">
						<header className="flex flex-col md:flex-row items-stretch">
							<div className="w-full md:w-64 h-72 md:h-auto shrink-0 border-b md:border-b-0 md:border-r border-hairline bg-panel">
								<Image
									isObjectFitCover
									className="object-top"
									src={image?.path || '#'}
									alt={`Portrait Bild von ${name}`}
								/>
							</div>
							<div className="p-6 md:p-10 flex flex-col justify-center">
								<p className="inline-flex items-center font-mono text-xs font-bold uppercase tracking-[0.14em] text-slightly-rose-400 mb-2">
									<span>{isFounder ? 'Mitgründer' : 'Vereinsmitglied'}</span>
									{!isFounder && <UserGroupIcon className="h-4 w-4 ml-2" />}
									{isFounder && <CheckBadgeIcon className="h-4 w-4 ml-2" />}
								</p>
								<Heading level="1" className="text-paper">
									{name}
								</Heading>
								{entryDate && (
									<p className="font-mono text-xs uppercase tracking-[0.08em] text-paper/60 mt-3 tabular-nums">
										Beigetreten am {formatDate(entryDate)}
									</p>
								)}
							</div>
						</header>
					</CrosshairFrame>

					{bio && (
						<div className="border border-hairline-light bg-white p-6 md:p-8">
							<Heading
								level="3"
								visualLevel="4"
								className="text-obsidian mb-4 pb-2 border-b border-hairline-light"
							>
								Über mich
							</Heading>
							<Richtext content={bio} className="max-w-none text-gray-500" />
						</div>
					)}

					<div>
						<Heading level="3" visualLevel="4" className="text-obsidian mb-6 pb-2 border-b border-obsidian">
							Fragen &amp; Antworten
						</Heading>
						<ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
							<FaqListEntry title="Was machst du in unserem Verein?">
								{translate(`team.roles.${primaryActivityArea}`)}
							</FaqListEntry>
							<FaqListEntry isVisible={!!everyDayJob} title="Wo findet man dich im Alltag?">
								{everyDayJob}
							</FaqListEntry>
							<FaqListEntry isVisible={!!age} title="Willst du uns dein Alter verraten?">
								{age}
							</FaqListEntry>
							<FaqListEntry isVisible={!!favoriteGenre} title="In welchem Genre fühlst du dich zuhause?">
								{favoriteGenre}
							</FaqListEntry>
							<FaqListEntry
								isVisible={!!favoriteDrink}
								title="Welches Getränk bestellst du dir an der Bar?"
							>
								{favoriteDrink}
							</FaqListEntry>
							<FaqListEntry isVisible={!!favoriteArtist} title="Welche Künstler feierst du am meisten?">
								{favoriteArtist}
							</FaqListEntry>
							<FaqListEntry
								isVisible={Array.isArray(links) && links.length > 0}
								title="Auf welchen Seiten findet man dich noch?"
							>
								<ul className="mt-2 space-y-1.5">
									{links
										?.filter((entry) => entry?.value && entry.value.label && entry.value.url)
										.map((link) => (
											<li key={link?.value?.url}>
												<RawLink
													className="inline-flex items-start py-1 max-w-full font-mono text-xs uppercase tracking-[0.08em] text-sea-green-500 hover:text-obsidian transition-colors"
													href={link?.value?.url || '#'}
												>
													<span className="inline-block w-5 mr-2 shrink-0 mt-0.5">
														{getGuessedLinkIcon({
															url: link?.value?.url,
															label: link?.value?.label,
														})}
													</span>
													<span className="min-w-0 break-words">{link?.value?.label}</span>
												</RawLink>
											</li>
										))}
								</ul>
							</FaqListEntry>
						</ul>
					</div>
				</article>
			</ContentConstraint>
		</div>
	);
};

MemberPortraitPageComponent.displayName = 'MemberPortraitPageComponent';

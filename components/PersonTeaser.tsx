import type { FC } from 'react';
import { Image } from './Image';
import { Button } from './Button';
import { StaticRoutes } from '../utils/routes';
import { StarIcon } from '@heroicons/react/24/outline';

export interface PersonTeaserProps {
	className?: string;
	image: string;
	name: string;
	role: string;
	href?: string;
	slug: string;
	description?: string;
	isActive?: boolean;
	isFounder?: boolean;
	bio?: string | null;
}

export const PersonTeaser: FC<PersonTeaserProps> = ({ bio, image, name, role, slug, isFounder = false }) => {
	return (
		<article className="h-full flex sm:flex-row flex-col border border-hairline-light bg-white transition-colors hover:border-obsidian">
			<div className="shrink-0 relative sm:w-44 w-full h-56 sm:h-auto border-b sm:border-b-0 sm:border-r border-hairline-light bg-obsidian overflow-hidden">
				<Image alt={name} src={image} isObjectFitCover className="object-top" />
				{isFounder && (
					<span className="absolute left-0 top-0 inline-flex items-center bg-obsidian text-slightly-rose-400 border-r border-b border-hairline p-1.5">
						<StarIcon className="h-3.5 w-3.5" />
					</span>
				)}
			</div>
			<div className="flex-grow min-w-0 p-5 sm:p-6 flex flex-col">
				<p className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-sea-green-500 mb-1">
					{role}
				</p>
				<h2 className="font-sans font-extrabold uppercase text-lg tracking-tight text-obsidian mb-2.5 break-words">
					{name}
				</h2>
				{bio && <p className="text-sm text-gray-500 leading-relaxed mb-5">{bio}</p>}
				<div className="mt-auto">
					<Button
						type="secondary"
						className="h-10"
						link={{ href: `${StaticRoutes.MEMBER_PORTRAIT}/${slug}` }}
					>
						Details
					</Button>
				</div>
			</div>
		</article>
	);
};

PersonTeaser.displayName = 'PersonTeaser';

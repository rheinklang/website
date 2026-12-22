import { ArrowRightIcon, StarIcon } from '@heroicons/react/24/outline';
import classNames from 'classnames';
import { FC } from 'react';
import { Button } from './Button';
import { CrosshairFrame } from './CrosshairFrame';
import { Image } from './Image';
import { RawLink } from './Link';

export interface ProfileTeaserProps {
	className?: string;
	image: string;
	name: string;
	role: string;
	href?: string;
	description?: string;
	starred?: boolean;
	isActive?: boolean;
	imageBackgroundColor?: string;
	imageMode?: 'cover' | 'contain';
}

export const ProfileTeaser: FC<ProfileTeaserProps> = ({
	className,
	image,
	name,
	role,
	href,
	description,
	starred,
	imageMode = 'cover',
	imageBackgroundColor = '#ffffff',
}) => {
	if (starred) {
		return (
			<CrosshairFrame
				className={classNames('w-full h-full border-obsidian bg-white text-obsidian', className)}
				crosshairColorClassName="bg-obsidian"
			>
				<div className="grid grid-cols-1 md:grid-cols-12 h-full">
					<div
						className={classNames(
							'md:col-span-7 min-h-[16rem] md:min-h-[20rem] border-b md:border-b-0 md:border-r border-hairline-light relative overflow-hidden',
							imageMode === 'contain' && 'flex items-center justify-center p-6 md:p-8'
						)}
						style={{ backgroundColor: imageBackgroundColor }}
					>
						<RawLink
							href={href || `#${name}`}
							className={classNames(
								imageMode === 'contain'
									? 'block w-full max-w-[560px] h-48 md:h-64'
									: 'block w-full h-full'
							)}
						>
							<Image
								preset="full"
								alt={name}
								src={image}
								isObjectFitCover={imageMode === 'cover'}
								className={classNames({
									'w-full h-full object-contain': imageMode === 'contain',
								})}
							/>
						</RawLink>
					</div>

					<div className="md:col-span-5 p-5 sm:p-6 md:p-8 flex flex-col justify-between bg-obsidian text-paper">
						<div>
							<div className="inline-flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-slightly-rose-400 mb-3">
								<StarIcon className="h-4 w-4 shrink-0" />
								<span>{role}</span>
							</div>
							<h3 className="font-sans text-xl sm:text-2xl md:text-3xl font-extrabold uppercase tracking-tight text-paper leading-tight break-words">
								{name}
							</h3>
							{description && (
								<p className="text-sm text-paper/75 mt-3 leading-relaxed break-words">{description}</p>
							)}
						</div>

						{href && (
							<div className="mt-8">
								<Button
									type="danger"
									className="w-full sm:w-auto"
									link={{ href, icon: <ArrowRightIcon className="h-4 w-4 ml-2 shrink-0" /> }}
								>
									Zur Website
								</Button>
							</div>
						)}
					</div>
				</div>
			</CrosshairFrame>
		);
	}

	return (
		<div
			className={classNames(
				'flex flex-col relative w-full mx-auto h-full border border-hairline-light bg-white text-obsidian transition-colors hover:border-obsidian',
				className
			)}
		>
			<div
				className={classNames(
					'w-full h-40 border-b border-hairline-light relative overflow-hidden',
					imageMode === 'contain' && 'flex items-center justify-center p-6'
				)}
				style={{ backgroundColor: imageBackgroundColor }}
			>
				<RawLink
					href={href || `#${name}`}
					className={classNames(imageMode === 'contain' ? 'block w-full h-28' : 'block w-full h-full')}
				>
					<Image
						alt={name}
						src={image}
						isObjectFitCover={imageMode === 'cover'}
						className={classNames({
							'w-full h-full object-contain': imageMode === 'contain',
						})}
					/>
				</RawLink>
			</div>
			<div className="p-5 flex flex-col flex-grow">
				<p className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-sea-green-500 mb-1">
					{role}
				</p>
				<p className="font-sans text-base font-extrabold uppercase tracking-tight text-obsidian break-words">
					{name}
				</p>
				{description && <p className="text-gray-500 text-xs mt-2 leading-relaxed break-words">{description}</p>}
				{href && (
					<div className="mt-auto pt-5">
						<Button
							type="secondary"
							className="w-full sm:w-full h-10"
							link={{ href, icon: <ArrowRightIcon className="h-4 w-4 ml-2 shrink-0" /> }}
						>
							Zur Website
						</Button>
					</div>
				)}
			</div>
		</div>
	);
};

ProfileTeaser.displayName = 'ProfileTeaser';

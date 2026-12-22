import classNames from 'classnames';
import type { FC, ReactElement } from 'react';
import { Badge } from './Badge';
import { DualTraceArtwork } from './artwork/DualTraceArtwork';
import { Button, ButtonProps } from './Button';
import { ButtonGroup } from './ButtonGroup';
import { ContentConstraint } from './ContentConstraint';
import { CrosshairFrame } from './CrosshairFrame';
import { Heading } from './Heading';

export interface HeroProps {
	title: string | ReactElement;
	text: (string | ReactElement)[];
	image?: string | null;
	badge?: string;
	primaryCta?: ButtonProps | null;
	secondaryCta?: ButtonProps | null;
	className?: string;
	hasFollowingContent?: boolean;
}

export const Hero: FC<HeroProps> = ({
	title,
	text,
	badge,
	className,
	hasFollowingContent = false,
	primaryCta,
	secondaryCta,
}) => {
	return (
		<article className={classNames('bg-obsidian text-paper border-b border-hairline', className)}>
			<ContentConstraint
				useCustomYSpace
				className={classNames({
					'py-10 md:py-16': !hasFollowingContent,
					'pt-10 pb-6 md:pt-16': hasFollowingContent,
				})}
			>
				<CrosshairFrame className="border-hairline bg-panel">
					<div className="grid grid-cols-1 lg:grid-cols-12">
						{/* Left CMS Copy Column */}
						<div className="lg:col-span-7 p-5 sm:p-8 md:p-12 flex flex-col justify-center border-b lg:border-b-0 lg:border-r border-hairline">
							<div>
								{badge && (
									<Badge type="secondary" className="mb-4">
										{badge}
									</Badge>
								)}
								<Heading
									level="1"
									className="text-paper text-2xl min-[375px]:text-3xl sm:text-4xl lg:text-5xl tracking-tight leading-[1.06] mb-5 break-words"
								>
									{title}
								</Heading>
								<div className="space-y-4 mb-8">
									{text.map((line, i) => (
										<p
											key={i}
											className="text-base md:text-lg leading-relaxed text-paper/75 max-w-xl"
										>
											{line}
										</p>
									))}
								</div>
							</div>
							{(primaryCta || secondaryCta) && (
								<ButtonGroup className="justify-start">
									{primaryCta && <Button type="danger" {...primaryCta} />}
									{secondaryCta && (
										<Button
											type="black"
											className="border-paper/30 hover:border-slightly-rose-400"
											{...secondaryCta}
										/>
									)}
								</ButtonGroup>
							)}
						</div>

						{/* Right Animated 14 // R II Artwork Stage */}
						<div className="lg:col-span-5 relative bg-obsidian brut-scanlines flex items-center justify-center min-h-[240px] sm:min-h-[280px] lg:min-h-[380px] p-5 sm:p-6 md:p-8 overflow-hidden">
							<DualTraceArtwork
								variant="dark"
								animate
								className="w-48 h-48 min-[375px]:w-64 min-[375px]:h-64 sm:w-72 sm:h-72 lg:w-80 lg:h-80"
							/>
						</div>
					</div>
				</CrosshairFrame>
			</ContentConstraint>
		</article>
	);
};

Hero.displayName = 'Hero';

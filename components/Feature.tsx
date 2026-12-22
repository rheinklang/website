import { ArrowRightIcon } from '@heroicons/react/24/outline';
import { FC } from 'react';
import { useTranslation } from '../hooks/useTranslation';
import { IconComponentLike } from '../utils/types';
import { Heading } from './Heading';
import { Link } from './Link';

export interface FeatureProps {
	title: string;
	text: string;
	href: string;
	icon: IconComponentLike;
}

export const Feature: FC<FeatureProps> = ({ text, title, icon, href }) => {
	const translate = useTranslation();
	const Icon = icon;

	return (
		<div className="block w-full shrink-0 basis-full">
			<div className="flex border border-hairline-light bg-white p-6 md:p-8 sm:flex-row flex-col h-full transition-colors hover:border-sea-green-500">
				<div className="w-12 h-12 sm:mr-6 sm:mb-0 mb-4 inline-flex items-center justify-center border border-hairline-light bg-paper text-obsidian shrink-0">
					<Icon className="w-6 h-6" />
				</div>
				<div className="flex-grow">
					<Heading level="2" visualLevel="4" className="text-obsidian mb-2">
						{title}
					</Heading>
					<p className="leading-relaxed text-sm md:text-base text-gray-500">{text}</p>
					<Link
						href={href}
						className="mt-4 inline-flex items-center group font-mono text-xs font-bold uppercase tracking-[0.1em] text-sea-green-500 hover:text-obsidian"
					>
						{translate('common.action.contact')}
						<ArrowRightIcon className="inline-block w-4 h-4 ml-2 transition-transform group-hover:translate-x-1" />
					</Link>
				</div>
			</div>
		</div>
	);
};

Feature.displayName = 'Feature';

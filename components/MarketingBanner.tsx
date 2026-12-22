'use client';

import { MegaphoneIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { FC, useCallback, useState, useSyncExternalStore } from 'react';
import { useTranslation } from '../hooks/useTranslation';
import { storage } from '../utils/localstorage';
import { ContentConstraint } from './ContentConstraint';
import { Link } from './Link';
import posthog from 'posthog-js';

export interface MarketingBannerProps {
	id?: string;
	link?: string | null;
	message?: string | null;
	isEnabled?: boolean;
}

const MARKETING_BANNER_STORAGE_KEY = 'marketingBannerState' as const;

const emptySubscribe = () => () => {};

export const MarketingBanner: FC<MarketingBannerProps> = ({ id, message, link, isEnabled = true }) => {
	const translate = useTranslation();
	const isHydrated = useSyncExternalStore(
		emptySubscribe,
		() => true,
		() => false
	);
	const [isDismissedState, setIsDismissedState] = useState(false);

	const handleDismiss = useCallback(() => {
		storage.set(`${MARKETING_BANNER_STORAGE_KEY}.${id}`, true);
		setIsDismissedState(true);

		posthog.capture('Marketing Banner Dismissed', {
			id,
		});
	}, [id]);

	if (!isHydrated || isDismissedState || storage.get(`${MARKETING_BANNER_STORAGE_KEY}.${id}`) === true) {
		return null;
	}

	if (!isEnabled || !id || !message) {
		return null;
	}

	return (
		<article role="banner" className="bg-sea-green-500 text-paper border-b border-sea-green-400/50">
			<ContentConstraint useCustomYSpace className="flex flex-row items-center justify-between py-2.5 gap-3">
				<div className="flex items-center justify-center shrink-0 p-1.5 border border-slightly-rose-400/50 bg-obsidian/30">
					<MegaphoneIcon className="h-3.5 w-3.5 text-slightly-rose-400" />
				</div>
				<p className="font-mono text-xs mr-auto leading-snug min-w-0 break-words">
					{message}
					{link && (
						<span
							onClick={() => {
								posthog.capture('Marketing Banner Clicked', {
									id,
								});
							}}
						>
							&nbsp;–&nbsp;
							<Link
								isPureContent
								className="w-auto font-mono text-xs font-bold uppercase tracking-[0.08em] text-slightly-rose-400 underline underline-offset-4 hover:text-paper"
								href={link}
								title={message}
							>
								{translate('common.action.learnMore')}
							</Link>
						</span>
					)}
				</p>

				<button
					type="button"
					aria-label="Banner schliessen"
					className="flex items-center justify-center shrink-0 p-2.5 -mr-1.5 text-paper/70 hover:text-slightly-rose-400 transition-colors cursor-pointer"
					onClick={handleDismiss}
				>
					<XMarkIcon className="h-4 w-4" />
				</button>
			</ContentConstraint>
		</article>
	);
};

MarketingBanner.displayName = 'MarketingBanner';

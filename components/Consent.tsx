import { CogIcon } from '@heroicons/react/24/outline';
import classNames from 'classnames';
import Cookies from 'js-cookie';
import { FC, useCallback, useState, useSyncExternalStore } from 'react';
import { useCookie } from '../hooks/useCookie';
import { useTranslation } from '../hooks/useTranslation';
import { CookieConsents, CookieValues } from '../utils/cookies';
import { Button } from './Button';
import { ConsentConfigurationDialog } from './ConsentConfigurationDialog';
import { Heading } from './Heading';
import posthog from 'posthog-js';

const quickAcceptConsents = () => {
	for (const consentKey of Object.values(CookieConsents)) {
		if (consentKey) {
			Cookies.set(consentKey, CookieValues.TRUE, { expires: 365, sameSite: 'strict' });
		}
	}
};

export interface ConsentProps {
	variant?: 'dark' | 'light';
}

const emptySubscribe = () => () => {};

export const Consent: FC<ConsentProps> = ({ variant }) => {
	const translate = useTranslation();
	const isHydrated = useSyncExternalStore(
		emptySubscribe,
		() => true,
		() => false
	);
	const [isOpen, setIsOpen] = useState<boolean>(false);
	const [isDismissed, setIsDismissed] = useState<boolean>(false);
	const { value, setCookie } = useCookie<boolean>(CookieConsents.CONSENTED, undefined, {
		expires: 365,
	});

	const handleConsented = useCallback(() => {
		setCookie(CookieValues.TRUE);
		setIsDismissed(true);
	}, [setCookie]);

	const handleSetIsOpen = useCallback((nextOpenState: boolean) => {
		setIsOpen(nextOpenState);
	}, []);

	if (!isHydrated || isDismissed || value !== undefined) {
		return null;
	}

	return (
		<section>
			<article
				className={classNames(
					'z-40 p-4 border fixed right-4 left-4 bottom-4 max-h-[85dvh] overflow-y-auto md:p-6 md:w-[400px] md:left-auto',
					{
						'bg-obsidian text-paper border-sea-green-400': variant === 'dark' || !variant,
						'bg-paper text-obsidian border-obsidian': variant === 'light',
					}
				)}
			>
				<Heading tag="p" level="5" className="pb-2 border-b border-current/20 mb-3">
					{translate('consents.request.title')}
				</Heading>
				<p className="text-xs leading-relaxed opacity-80">{translate('consents.request.text')}</p>
				<div className="pt-4 space-y-2">
					<Button
						type="secondary"
						className="w-full sm:w-full h-10"
						iconPosition="post"
						icon={<CogIcon className="inline-block align-top h-4 ml-2" />}
						onClick={() => {
							handleSetIsOpen(true);
						}}
					>
						{translate('consents.action.configure')}
					</Button>
					<div className="grid grid-cols-1 min-[380px]:grid-cols-2 gap-2">
						<Button
							type="primary"
							className="w-full sm:w-full h-10"
							onClick={() => {
								quickAcceptConsents();
								handleConsented();
								posthog.capture('Consented', {
									mode: 'all',
								});
							}}
						>
							{translate('consents.action.accept')}
						</Button>
						<Button
							type="danger"
							className="w-full sm:w-full h-10"
							onClick={() => {
								handleConsented();
								posthog.capture('Consent Rejected');
							}}
						>
							{translate('consents.action.reject')}
						</Button>
					</div>
				</div>
			</article>
			<ConsentConfigurationDialog state={[isOpen, handleSetIsOpen]} handleConsented={handleConsented} />
		</section>
	);
};

Consent.displayName = 'Consent';

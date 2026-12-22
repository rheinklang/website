import { AriaAttributes, FC, HTMLAttributes, PropsWithChildren, ReactElement, useMemo } from 'react';
import NextLink from 'next/link';
import classNames from 'classnames';
import { DEFAULT_EXTERNAL_CAMPAIGNER_PARAMS } from '../utils/campaigner';
import posthog from 'posthog-js';

export type LinkProps = PropsWithChildren<{
	href: string;
	title?: string;
	className?: string;
	icon?: ReactElement;
	iconPositon?: 'pre' | 'post';
	tabIndex?: number;
	action?: string;
	isFlex?: boolean;
	isUnstyled?: boolean;
	isPureContent?: boolean;
	isStandalone?: boolean;
	onClick?: () => void;
}> &
	Partial<AriaAttributes>;

export interface RawLinkProps extends HTMLAttributes<HTMLAnchorElement> {
	href: string;
	className?: string;
	title?: string;
	action?: string;
	utmParams?: URLSearchParams;
}

const trackExternalLinkLeap = (url: string, title: string) => {
	posthog.capture('Externa Link Leap', {
		url,
		title,
		source: window.location.href,
	});
};

const PROTOCOL_SCHEME_REGEX = /^[a-z][a-z0-9+.-]*:/i;
const HTTP_PROTOCOL_REGEX = /^https?:\/\//i;

const isInternalHref = (href: string): boolean => {
	if (!href || href.startsWith('/') || href.startsWith('#')) {
		return true;
	}
	return !PROTOCOL_SCHEME_REGEX.test(href);
};

const isHttpHref = (href: string): boolean => HTTP_PROTOCOL_REGEX.test(href);

const appendUtmParams = (href: string, utmParams: URLSearchParams): string => {
	if (!isHttpHref(href)) {
		return href;
	}

	try {
		const url = new URL(href);
		utmParams.forEach((value, key) => {
			if (!url.searchParams.has(key)) {
				url.searchParams.set(key, value);
			}
		});
		return url.toString();
	} catch {
		const separator = href.includes('?') ? '&' : '?';
		return `${href}${separator}${utmParams.toString()}`;
	}
};

export const RawLink: FC<RawLinkProps> = ({
	href,
	title,
	className,
	children,
	action,
	utmParams = DEFAULT_EXTERNAL_CAMPAIGNER_PARAMS,
	...nativeHtmlAttributes
}) => {
	const isInternal = useMemo(() => isInternalHref(href), [href]);
	const isHttp = useMemo(() => isHttpHref(href), [href]);

	if (isInternal) {
		return (
			<NextLink href={href} className={className} title={title} {...nativeHtmlAttributes}>
				{children}
			</NextLink>
		);
	}

	return (
		<a
			{...nativeHtmlAttributes}
			data-action={action}
			rel={isHttp ? 'noopener noreferrer' : undefined}
			target={isHttp ? '_blank' : undefined}
			href={appendUtmParams(href, utmParams)}
			title={title}
			className={className}
			onClick={() => {
				trackExternalLinkLeap(href, `${children}`);
			}}
		>
			{children}
		</a>
	);
};

RawLink.displayName = 'RawLink';

export const Link: FC<LinkProps> = ({
	children,
	href,
	className,
	icon,
	title,
	tabIndex,
	action,
	iconPositon = 'post',
	isFlex = true,
	isUnstyled = false,
	isPureContent = false,
	isStandalone = false,
	...ariaAttributes
}) => {
	const isInternal = useMemo(() => isInternalHref(href), [href]);
	const isHttp = useMemo(() => isHttpHref(href), [href]);

	const content = (
		<>
			{isPureContent && (
				<>
					{icon && iconPositon === 'pre' && icon}
					{children}
					{icon && iconPositon === 'post' && icon}
				</>
			)}

			{!isPureContent && (
				<span className="inline-flex items-center">
					{icon && iconPositon === 'pre' && icon}
					{children}
					{icon && iconPositon === 'post' && icon}
				</span>
			)}
		</>
	);

	if (isInternal) {
		return (
			<NextLink
				href={href}
				className={classNames(
					{
						'transition group cursor-pointer': isUnstyled === false,
						'inline-flex items-center': isFlex,
						'transition-colors hover:text-sea-green-300': isStandalone,
					},
					className
				)}
				title={title}
				tabIndex={tabIndex}
				{...ariaAttributes}
			>
				{content}
			</NextLink>
		);
	}

	const utmParams = new URLSearchParams();
	utmParams.append('utm_source', 'rheinklang-website');
	utmParams.append('utm_medium', 'link');
	utmParams.append('utm_campaign', 'referral');

	const { onClick, ...restAriaAttributes } = ariaAttributes;

	return (
		<a
			className={classNames(
				{
					'transition group cursor-pointer': isUnstyled === false,
					'inline-flex items-center': isFlex,
					'transition-colors hover:text-sea-green-300': isStandalone,
				},
				className
			)}
			data-action={action}
			rel={isHttp ? 'noopener noreferrer' : undefined}
			target={isHttp ? '_blank' : undefined}
			href={appendUtmParams(href, utmParams)}
			title={title}
			tabIndex={tabIndex}
			{...restAriaAttributes}
			onClick={() => {
				trackExternalLinkLeap(href, `${children}`);
				onClick?.();
			}}
		>
			{content}
		</a>
	);
};

Link.displayName = 'Link';

import type { EventHandler, FC, MouseEvent, PropsWithChildren, ReactElement } from 'react';
import classNames from 'classnames';
import { Link, LinkProps } from './Link';
import { ArrowPathIcon } from '@heroicons/react/24/outline';

export type ButtonType = 'primary' | 'secondary' | 'black' | 'danger';

export interface ButtonProps extends PropsWithChildren {
	type?: ButtonType;
	icon?: ReactElement;
	id?: string;
	iconPosition?: 'pre' | 'post';
	link?: LinkProps;
	className?: string;
	fullWidth?: boolean;
	isDisabled?: boolean;
	isLoading?: boolean;
	onClick?: EventHandler<MouseEvent<HTMLButtonElement>>;
}

const mapButtonTypeToStyle: Record<ButtonType, string> = {
	primary:
		'bg-sea-green-500 text-paper border-sea-green-400 hover:bg-sea-green-600 hover:border-slightly-rose-400 active:bg-sea-green-700',
	danger: 'bg-slightly-rose-400 text-obsidian border-slightly-rose-400 hover:bg-slightly-rose-300 hover:border-slightly-rose-300 active:bg-slightly-rose-500',
	secondary: 'bg-paper text-obsidian border-obsidian hover:bg-obsidian hover:text-paper active:bg-panel',
	black: 'bg-obsidian text-paper border-hairline hover:bg-sea-green-500 hover:border-sea-green-400 active:bg-sea-green-700',
};

const EXPLICIT_WIDTH_REGEX = /\b(?:sm:|md:|lg:|xl:|2xl:)?w-/;

export const Button: FC<ButtonProps> = ({
	children,
	className,
	icon,
	link,
	id,
	fullWidth,
	onClick,
	isDisabled = false,
	isLoading = false,
	type = 'primary',
	iconPosition = 'pre',
}) => {
	const hasExplicitWidth = className ? EXPLICIT_WIDTH_REGEX.test(className) : false;
	const widthClasses =
		fullWidth === true
			? 'w-full'
			: fullWidth === false
				? 'w-full sm:w-auto'
				: hasExplicitWidth
					? undefined
					: 'w-full sm:w-auto';

	const baseClasses = classNames(
		'group transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slightly-rose-400 font-mono text-xs font-bold uppercase tracking-[0.12em] min-h-11 py-2 px-3.5 sm:px-5 border flex items-center justify-center text-center leading-snug',
		widthClasses,
		mapButtonTypeToStyle[type],
		{
			'cursor-pointer': !isLoading && !isDisabled,
			'cursor-not-allowed opacity-50': isLoading || isDisabled,
		},
		className
	);

	if (link && !isDisabled && !isLoading) {
		return (
			<Link
				{...link}
				isPureContent
				isUnstyled
				isFlex={false}
				icon={link.icon ?? icon}
				iconPositon={link.iconPositon ?? (link.icon ? 'post' : iconPosition)}
				className={classNames(baseClasses, link.className)}
			>
				{children || link.children}
			</Link>
		);
	}

	const labelIcon = link?.icon ?? icon;
	const labelIconPosition = link?.iconPositon ?? (link?.icon ? 'post' : iconPosition);

	return (
		<button
			id={id}
			type="button"
			disabled={isDisabled || isLoading}
			className={baseClasses}
			onClick={(ev) => {
				if (!isLoading && !isDisabled && onClick) {
					onClick(ev);
				}
			}}
		>
			{!isLoading && (
				<span className="inline-flex items-center justify-center text-center leading-snug">
					{labelIcon && labelIconPosition === 'pre' && labelIcon}
					{children || link?.children}
					{labelIcon && labelIconPosition === 'post' && labelIcon}
				</span>
			)}

			{isLoading && <ArrowPathIcon className="animate-spin h-5 w-5" />}
		</button>
	);
};

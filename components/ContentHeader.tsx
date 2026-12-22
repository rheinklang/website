import classNames from 'classnames';
import { FC, PropsWithChildren, ReactElement } from 'react';
import { ContentConstraint } from './ContentConstraint';
import { Heading } from './Heading';

export type ContentHeaderVariant = 'light' | 'petrol' | 'dark';

export interface ContentHeaderProps extends PropsWithChildren {
	title: ReactElement | string;
	text?: ReactElement | string;
	variant?: ContentHeaderVariant;
	className?: string;
	constraintClassName?: string;
}

const mapVariantToContainerStyle: Record<ContentHeaderVariant, string> = {
	light: 'bg-white text-obsidian border-hairline-light',
	petrol: 'bg-sea-green-500 text-paper border-sea-green-400/40',
	dark: 'bg-obsidian text-paper border-hairline',
};

const mapVariantToHeadingStyle: Record<ContentHeaderVariant, string> = {
	light: 'text-obsidian',
	petrol: 'text-paper',
	dark: 'text-paper',
};

const mapVariantToTextStyle: Record<ContentHeaderVariant, string> = {
	light: 'text-gray-400',
	petrol: 'text-paper/80',
	dark: 'text-gray-300',
};

export const ContentHeader: FC<ContentHeaderProps> = ({
	title,
	text,
	variant = 'light',
	children,
	className,
	constraintClassName,
}) => {
	return (
		<div className={classNames('py-7 sm:py-9 border-b', mapVariantToContainerStyle[variant], className)}>
			<ContentConstraint
				useCustomYSpace
				className={classNames(
					'flex flex-col md:flex-row items-start! md:items-center! justify-between gap-4',
					constraintClassName
				)}
			>
				<div className="min-w-0">
					<Heading level="1" className={mapVariantToHeadingStyle[variant]}>
						{title}
					</Heading>
					{text && (
						<p
							className={classNames(
								'mt-2 text-sm sm:text-base max-w-2xl leading-relaxed',
								mapVariantToTextStyle[variant]
							)}
						>
							{text}
						</p>
					)}
				</div>
				{children && <div className="shrink-0">{children}</div>}
			</ContentConstraint>
		</div>
	);
};

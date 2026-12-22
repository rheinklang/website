import classNames from 'classnames';
import { FC, PropsWithChildren } from 'react';

export interface ButtonGroupProps extends PropsWithChildren {
	className?: string;
}

export const ButtonGroup: FC<ButtonGroupProps> = ({ className, children }) => (
	<div className={classNames('flex justify-center flex-col sm:flex-row gap-3 sm:gap-4', className)}>{children}</div>
);

ButtonGroup.displayName = 'ButtonGroup';

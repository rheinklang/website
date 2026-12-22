import classNames from 'classnames';
import type { FC, PropsWithChildren } from 'react';

export interface CrosshairFrameProps extends PropsWithChildren {
	className?: string;
	crosshairColorClassName?: string;
	as?: 'div' | 'section' | 'article';
}

export const CrosshairFrame: FC<CrosshairFrameProps> = ({
	children,
	className,
	crosshairColorClassName = 'bg-slightly-rose-400',
	as: Tag = 'div',
}) => {
	const corners = [
		'-top-[5px] -left-[5px]',
		'-top-[5px] -right-[5px]',
		'-bottom-[5px] -left-[5px]',
		'-bottom-[5px] -right-[5px]',
	];

	return (
		<Tag className={classNames('relative border', className)}>
			{corners.map((pos) => (
				<span
					key={pos}
					aria-hidden="true"
					className={classNames('pointer-events-none absolute z-10 h-[9px] w-[9px]', pos)}
				>
					<span className={classNames('absolute top-[4px] left-0 h-px w-[9px]', crosshairColorClassName)} />
					<span className={classNames('absolute top-0 left-[4px] h-[9px] w-px', crosshairColorClassName)} />
				</span>
			))}
			{children}
		</Tag>
	);
};

CrosshairFrame.displayName = 'CrosshairFrame';

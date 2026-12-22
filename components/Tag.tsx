import classNames from 'classnames';
import { FC } from 'react';

export interface TagProps {
	title: string;
	prefix?: string;
	className?: string;
}

export const Tag: FC<TagProps> = ({ className, title, prefix }) => (
	<span
		className={classNames(
			'inline-flex items-center uppercase py-1 px-2 border border-hairline-light font-mono text-[10px] font-bold tracking-[0.12em] bg-white text-obsidian',
			className
		)}
	>
		{prefix && <span className="bg-sea-green-500 text-paper px-1.5 py-0.5 mr-2">{prefix}</span>}
		<span>{title}</span>
	</span>
);

Tag.displayName = 'Tag';

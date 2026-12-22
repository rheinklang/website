import { Children, FC, Fragment, PropsWithChildren } from 'react';
import { HomeIcon } from '@heroicons/react/24/outline';
import classNames from 'classnames';
import { BreadcrumbItem } from './BreadcrumbItem';

export interface BreadcrumbProps extends PropsWithChildren {
	theme?: 'default' | 'black';
}

export const Breadcrumb: FC<BreadcrumbProps> = ({ children, theme = 'default' }) => {
	const childrenArray = Children.toArray(children);

	const childrenWithSeparator = childrenArray.map((child, index) => {
		if (index !== childrenArray.length - 1) {
			return (
				<Fragment key={index}>
					{child}
					<span aria-hidden="true" className="text-paper/30 font-mono text-[10px]">
						{'//'}
					</span>
				</Fragment>
			);
		}
		return child;
	});

	return (
		<div
			className={classNames(
				'breadcrumb font-mono text-[11px] uppercase tracking-[0.12em] overflow-x-auto hidden md:block border-b',
				{
					'bg-panel text-paper/75 border-hairline': theme === 'default',
					'bg-obsidian text-paper/75 border-hairline': theme === 'black',
				}
			)}
		>
			<nav aria-label="breadcrumb" className="container mx-auto px-4 md:px-5 py-2.5">
				<ol className="flex items-center space-x-2.5">
					<BreadcrumbItem href="/">
						<span className="inline-flex items-center text-paper/55 hover:text-paper transition-colors">
							<HomeIcon className="h-3.5 w-3.5" />
						</span>
					</BreadcrumbItem>
					<span aria-hidden="true" className="text-paper/30 font-mono text-[10px]">
						{'//'}
					</span>

					{childrenWithSeparator}
				</ol>
			</nav>
		</div>
	);
};

Breadcrumb.displayName = 'Breadcrumb';

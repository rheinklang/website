import Link from 'next/link';
import { FC, PropsWithChildren } from 'react';

export interface BreadcrumbItemProps extends PropsWithChildren {
	href?: string;
	isCurrent?: boolean;
}

export const BreadcrumbItem: FC<BreadcrumbItemProps> = ({ href, children, isCurrent = false }) => {
	return (
		<li aria-current={isCurrent ? 'page' : undefined} className="whitespace-nowrap">
			{isCurrent ? (
				<span className="text-paper font-bold cursor-default">{children}</span>
			) : href ? (
				<Link href={href} className="text-paper/55 hover:text-paper transition-colors">
					{children}
				</Link>
			) : (
				<span className="text-paper/55 cursor-default">{children}</span>
			)}
		</li>
	);
};

BreadcrumbItem.displayName = 'BreadcrumbItem';

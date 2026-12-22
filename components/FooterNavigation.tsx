import type { FC } from 'react';
import { Heading } from './Heading';
import { Link, LinkProps } from './Link';

export interface FooterNavigationProps {
	title: string;
	items: LinkProps[];
}

export const FooterNavigation: FC<FooterNavigationProps> = ({ title, items = [] }) => {
	return (
		<div className="w-full">
			<Heading
				level="3"
				visualLevel="6"
				className="mb-4 pb-2 border-b border-hairline uppercase text-gray-300 tracking-[0.14em] text-xs"
			>
				{title}
			</Heading>
			<nav aria-label={title}>
				<ul className="space-y-0.5">
					{items.map((item) => (
						<li key={item.href}>
							<Link
								isStandalone
								isPureContent
								{...item}
								className="py-1.5 inline-flex font-mono text-xs uppercase tracking-[0.07em] text-paper/75 hover:text-slightly-rose-400"
							/>
						</li>
					))}
				</ul>
			</nav>
		</div>
	);
};

FooterNavigation.displayName = 'FooterNavigation';

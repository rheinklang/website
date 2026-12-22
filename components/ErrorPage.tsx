import { FC } from 'react';
import { Button } from './Button';
import { ContentConstraint } from './ContentConstraint';
import { CrosshairFrame } from './CrosshairFrame';

export interface ErrorPageProps {
	statusCode: number;
	title: string;
	message: string;
	isRetryable?: boolean;
}

export const ErrorPage: FC<ErrorPageProps> = ({ message, statusCode, title }) => (
	<section className="py-14 sm:py-24 md:py-36 bg-obsidian text-paper border-b border-hairline">
		<ContentConstraint tag="article" useCustomYSpace className="max-w-2xl">
			<CrosshairFrame className="border-hairline bg-panel p-5 sm:p-8 md:p-12 text-center">
				<h1 className="font-mono text-2xl sm:text-3xl md:text-5xl font-extrabold uppercase tracking-tight mb-4 break-words">
					{title}
				</h1>
				<p className="text-base md:text-lg text-paper/75 mb-8">{message}</p>
				<div className="flex justify-center">
					<Button type="danger" link={{ href: '/' }}>
						Zur Startseite
					</Button>
				</div>
			</CrosshairFrame>
		</ContentConstraint>
	</section>
);

ErrorPage.displayName = 'ErrorPage';

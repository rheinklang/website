import classNames from 'classnames';
import type { FC } from 'react';
import { Heading } from '../Heading';

export interface SubmissionNotificationProps {
	title: string;
	text: string;
	type?: 'success' | 'error';
}

export const SubmissionNotification: FC<SubmissionNotificationProps> = ({ title, text, type }) => (
	<div
		className={classNames('border py-4 px-6', {
			'bg-slightly-rose-50 border-slightly-rose-700 text-slightly-rose-900': type === 'error',
			'bg-paper border-sea-green-500 text-obsidian': type === 'success',
		})}
	>
		<Heading level="6" className="mb-1">
			{title}
		</Heading>
		<p className="text-sm">{text}</p>
	</div>
);

SubmissionNotification.displayName = 'SubmissionNotification';

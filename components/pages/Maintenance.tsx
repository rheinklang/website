import { FC } from 'react';
import { StaticExternalUrls } from '../../utils/routes';
import { Button } from '../Button';
import { ButtonGroup } from '../ButtonGroup';
import { ContentConstraint } from '../ContentConstraint';
import { CrosshairFrame } from '../CrosshairFrame';
import { Heading } from '../Heading';

export interface MaintenancePageProps {
	title?: string | null;
	description?: string | null;
}

export const MaintenancePage: FC<MaintenancePageProps> = ({ title, description }) => (
	<div className="bg-obsidian text-paper min-h-dvh">
		<ContentConstraint useCustomYSpace className="min-h-dvh flex items-center justify-center py-12">
			<CrosshairFrame className="border-hairline bg-panel p-5 sm:p-8 md:p-12 text-center max-w-xl w-full">
				<Heading level="1" visualLevel="2" className="text-paper mb-4 break-words">
					{title || 'Aktuell finden Wartungsarbeiten statt'}
				</Heading>
				<p className="text-base md:text-lg text-paper/75 mb-8">
					{description || 'Bitte versuche es später nochmals'}
				</p>
				<ButtonGroup>
					<Button type="danger" link={{ href: StaticExternalUrls.FACEBOOK }}>
						Facebook
					</Button>
					<Button type="primary" link={{ href: StaticExternalUrls.INSTAGRAM }}>
						Instagram
					</Button>
				</ButtonGroup>
			</CrosshairFrame>
		</ContentConstraint>
	</div>
);

MaintenancePage.displayName = 'MaintenancePage';

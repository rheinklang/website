import { useApolloClient } from '@apollo/client/react';
import { FC } from 'react';
import { Button } from '../Button';
import { ConsentConfiguration } from '../ConsentConfiguration';
import { ContentConstraint } from '../ContentConstraint';
import { Heading } from '../Heading';
import posthog from 'posthog-js';

export const Settings: FC = () => {
	const client = useApolloClient();

	return (
		<div className="py-12 text-paper bg-obsidian border-b border-hairline">
			<ContentConstraint useCustomYSpace className="space-y-12">
				<section>
					<Heading level="2" visualLevel="3" className="mb-6 text-paper">
						Datenschutz
					</Heading>
					<div className="w-full p-4 sm:p-6 md:p-8 text-obsidian bg-paper border border-hairline md:w-2/3 xl:w-1/2">
						<ConsentConfiguration
							handleConsented={() => {
								posthog.capture('Update Consent', {
									source: 'settings',
								});
							}}
						/>
					</div>
				</section>
				<section className="pt-8 border-t border-hairline">
					<Heading level="2" visualLevel="3" className="mb-6 text-paper">
						Experimentell
					</Heading>
					<Button
						isDisabled={!client || !client.cache}
						type="danger"
						onClick={() => {
							if (client && client.cache) {
								client.resetStore();

								posthog.capture('Reset Cache Store');

								window.location.reload();
							}
						}}
					>
						Cache löschen &amp; neu laden
					</Button>
				</section>
				{process.env.NEXT_PUBLIC_ENABLE_STAGING_INDICATOR && (
					<section className="pt-8 border-t border-hairline">
						<Heading level="2" visualLevel="3" className="mb-6 text-paper">
							Metainformationen zur Fehlerbehebung
						</Heading>
						<div className="font-mono text-xs leading-6">
							<p className="mb-3 flex flex-wrap items-center gap-2">
								<strong className="uppercase tracking-[0.1em] text-paper/70 shrink-0">Build ID:</strong>
								<code className="px-2 py-1 text-xs text-slightly-rose-400 border border-hairline bg-panel break-all">
									{process.env.CONFIG_BUILD_ID}
								</code>
							</p>
						</div>
					</section>
				)}
			</ContentConstraint>
		</div>
	);
};

Settings.displayName = 'Settings';

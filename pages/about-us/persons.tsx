import type { NextPage } from 'next';
import { useRouter } from 'next/router';
import { getTeamMembersList } from '../../api/team';
import { getPortraitPage } from '../../api/pages';
import { ContentConstraint } from '../../components/ContentConstraint';
import { ContentHeader } from '../../components/ContentHeader';
import { PageLayout } from '../../components/layouts/PageLayout';
import { ContentProvider, getContextualContentProviderFetcher } from '../../components/utils/ContentProvider';
import { ErrorBoundary } from '../../components/utils/ErrorBoundary';
import { useTranslation } from '../../hooks/useTranslation';
import { PersonTeaser } from '../../components/PersonTeaser';

export async function getStaticProps() {
	const teamMembers = await getTeamMembersList();
	const pageData = await getPortraitPage();

	const getContentProviderProps = getContextualContentProviderFetcher('portrait');
	const contentProviderProps = await getContentProviderProps();

	return {
		props: {
			contentProviderProps,
			pageData,
			teamMembers,
		},
	};
}

const AboutUsPersonsPage: NextPage<Awaited<ReturnType<typeof getStaticProps>>['props']> = ({
	contentProviderProps,
	teamMembers,
	pageData,
}) => {
	const router = useRouter();
	const translate = useTranslation(contentProviderProps.translations);

	return (
		<ErrorBoundary route={router.asPath}>
			<ContentProvider {...contentProviderProps}>
				<PageLayout
					marketingBanner={contentProviderProps.marketingBanner}
					cta={contentProviderProps.headerConfiguration.cta}
					festivalRedirect={contentProviderProps.headerConfiguration.festivalRedirect}
				>
					<ContentHeader title={pageData.title} text={pageData.description || undefined} />
					<div className="bg-paper py-12 lg:py-16">
						<ContentConstraint useCustomYSpace>
							<div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
								{teamMembers
									.filter((member) => member.isActive === true)
									.map((member) => (
										<PersonTeaser
											key={member.fullName}
											name={member.fullName}
											role={member.role || ''}
											slug={member.slug_slug}
											description={translate(`team.roles.${member.primaryActivityArea}`)}
											image={member.image!.path}
											isActive={member.isActive}
											isFounder={member.isFounder}
											bio={member.excerpt}
										/>
									))}
							</div>
						</ContentConstraint>
					</div>
				</PageLayout>
			</ContentProvider>
		</ErrorBoundary>
	);
};

AboutUsPersonsPage.displayName = 'AboutUsPersonsPage';

export default AboutUsPersonsPage;

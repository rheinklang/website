import { NextPage } from 'next';
import { getPrivacyPageData } from '../../../api/privacy';
import { ContentConstraint } from '../../../components/ContentConstraint';
import { ContentHeader } from '../../../components/ContentHeader';
import { PageLayout } from '../../../components/layouts/PageLayout';
import { Richtext, richtextWithIdMarksXSSFilter } from '../../../components/Richtext';
import { ContentProvider, getContextualContentProviderFetcher } from '../../../components/utils/ContentProvider';
import { useHashScroller } from '../../../hooks/useHashScroller';
import { useTranslation } from '../../../hooks/useTranslation';

export async function getStaticProps() {
	const getContentProviderProps = getContextualContentProviderFetcher('privacy-data-protection');
	const contentProviderProps = await getContentProviderProps();
	const pageData = await getPrivacyPageData();

	return {
		props: {
			contentProviderProps,
			pageData,
		},
	};
}

const PrivacyPage: NextPage<Awaited<ReturnType<typeof getStaticProps>>['props']> = ({
	contentProviderProps,
	pageData,
}) => {
	const translate = useTranslation(contentProviderProps.translations);

	useHashScroller();

	return (
		<ContentProvider {...contentProviderProps}>
			<PageLayout
				cta={contentProviderProps.headerConfiguration.cta}
				marketingBanner={contentProviderProps.marketingBanner}
				festivalRedirect={contentProviderProps.headerConfiguration.festivalRedirect}
			>
				<ContentHeader
					constraintClassName="lg:max-w-5xl"
					title={translate('navigation.privacy.title')}
					text={translate('navigation.privacy.text')}
				/>
				<div className="bg-paper py-12 md:py-16">
					<ContentConstraint useCustomYSpace className="lg:max-w-5xl">
						<div className="border border-hairline-light bg-white p-4 sm:p-6 md:p-10">
							<Richtext
								as="article"
								filter={richtextWithIdMarksXSSFilter}
								content={pageData.content}
								className="max-w-none prose-headings:font-mono prose-headings:uppercase prose-a:text-sea-green-500"
							/>
						</div>
					</ContentConstraint>
				</div>
			</PageLayout>
		</ContentProvider>
	);
};

PrivacyPage.displayName = 'PrivacyPage';

export default PrivacyPage;

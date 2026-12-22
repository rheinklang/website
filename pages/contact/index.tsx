import { BriefcaseIcon, InboxIcon, MusicalNoteIcon, NewspaperIcon, LifebuoyIcon } from '@heroicons/react/24/outline';
import type { NextPage } from 'next';
import { useRouter } from 'next/router';
import { ContentConstraint } from '../../components/ContentConstraint';
import { ContentHeader } from '../../components/ContentHeader';
import { Feature } from '../../components/Feature';
import { PageLayout } from '../../components/layouts/PageLayout';
import { ContentProvider, getContextualContentProviderFetcher } from '../../components/utils/ContentProvider';
import { ErrorBoundary } from '../../components/utils/ErrorBoundary';
import { useTranslation } from '../../hooks/useTranslation';
import { StaticRoutes } from '../../utils/routes';

export async function getStaticProps() {
	const getContentProviderProps = getContextualContentProviderFetcher('contactIndex');
	const contentProviderProps = await getContentProviderProps();

	return {
		props: {
			contentProviderProps,
		},
	};
}

const ContactLandingPage: NextPage<Awaited<ReturnType<typeof getStaticProps>>['props']> = ({
	contentProviderProps,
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
					<ContentHeader title={translate('navigation.contact.title')} />
					<div className="bg-paper py-12 lg:py-16">
						<ContentConstraint useCustomYSpace className="lg:max-w-4xl">
							<div className="flex flex-col gap-4">
								<Feature
									title={translate('forms.eventBooking.title')}
									text={translate('forms.eventBooking.text')}
									href={StaticRoutes.EVENT_INQUIRY}
									icon={InboxIcon}
								/>
								<Feature
									title={translate('forms.guestAppearanceSubmission.title')}
									text={translate('forms.guestAppearanceSubmission.text')}
									href={StaticRoutes.FESTIVAL_GUEST_APPEARANCE_INQUIRY}
									icon={MusicalNoteIcon}
								/>
								<Feature
									title={translate('forms.consulting.title')}
									text={translate('forms.consulting.text')}
									href={StaticRoutes.CONSULTING_INQUIRY}
									icon={BriefcaseIcon}
								/>
								<Feature
									title={translate('forms.pressInquiry.title')}
									text={translate('forms.pressInquiry.text')}
									href={StaticRoutes.PRESS_INQUIRY}
									icon={NewspaperIcon}
								/>
								<Feature
									title={translate('forms.support.title')}
									text={translate('forms.support.text')}
									href={StaticRoutes.SUPPORT_INQUIRY}
									icon={LifebuoyIcon}
								/>
							</div>
						</ContentConstraint>
					</div>
				</PageLayout>
			</ContentProvider>
		</ErrorBoundary>
	);
};

ContactLandingPage.displayName = 'ContactLandingPage';

export default ContactLandingPage;

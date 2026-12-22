import { client, MarketingBannerDocument } from '../graphql';

export const getMarketingBanner = async () => {
	const result = await client.query({
		query: MarketingBannerDocument,
	});

	const banner = result.data?.marketingBannerSingleton;

	if (!banner || !banner.isEnabled) {
		return null;
	}

	return banner;
};

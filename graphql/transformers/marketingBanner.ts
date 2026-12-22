import type { ApolloClient } from '@apollo/client';
import { MarketingBannerQuery } from '../compiled/collection';

export const transformMarketingBanner = (queryResult: ApolloClient.QueryResult<MarketingBannerQuery>) => {
	const banner = queryResult.data?.marketingBannerSingleton;

	if (!banner || !banner.isEnabled) {
		return null;
	}

	return banner;
};

import type { ApolloClient } from '@apollo/client';
import { HeaderConfigurationQuery } from '../compiled/collection';

export const transformHeaderConfiguration = (queryResult: ApolloClient.QueryResult<HeaderConfigurationQuery>) => {
	return queryResult.data!.headerConfigurationSingleton;
};

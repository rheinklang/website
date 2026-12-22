import { client, HeaderConfigurationDocument, HeaderConfigurationQuery } from '../graphql';

export const getHeaderConfiguration = async () => {
	const result = await client.query({
		query: HeaderConfigurationDocument,
	});

	return result.data!.headerConfigurationSingleton;
};

import { client, CurrentMaintenanceInfoDocument, CurrentMaintenanceInfoQuery } from '../graphql';

export const getCurrentMaintenance = async () => {
	const result = await client.query({
		query: CurrentMaintenanceInfoDocument,
	});

	return result.data!.maintenanceConfigurationSingleton;
};

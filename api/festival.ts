import {
	client,
	EventsPreviewDocument,
	EventsPreviewQuery,
	AllEventSlugsQuery,
	AllEventSlugsDocument,
	EventByFilterQuery,
	EventByFilterDocument,
	EventOverviewQuery,
	EventOverviewDocument,
	EventsByCategoryOverviewDocument,
	EventsByCategoryOverviewQuery,
	FestivalDetailQueryQuery,
	FestivalDetailQueryDocument,
	FestivalYearsQueryQuery,
	FestivalYearsQueryDocument,
	FestivalOverviewQueryQuery,
	FestivalOverviewQueryDocument,
} from '../graphql';
import { nonNullish } from '../utils/filter';

export const getFestivalYears = async () => {
	const result = await client.query({
		query: FestivalYearsQueryDocument,
	});

	return result
		.data!.festivalsCollection.filter(nonNullish)
		.map((entry) => entry.year)
		.sort((a, b) => Number(b) - Number(a));
};

export const getFestivalsOverview = async () => {
	const result = await client.query({
		query: FestivalOverviewQueryDocument,
	});

	return result.data!.festivalsCollection.filter(nonNullish).sort((a, b) => Number(b.year) - Number(a.year));
};

export const getFestivalByYear = async (year: string) => {
	const result = await client.query({
		query: FestivalDetailQueryDocument,
		variables: {
			filter: { year },
		},
	});

	return result.data!.festivalsCollection.filter(nonNullish)[0];
};

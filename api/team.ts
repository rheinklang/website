import {
	FullTeamMembersDocument,
	FullTeamMembersQuery,
	client,
	SingleMemberPortraitQuery,
	SingleMemberPortraitDocument,
	MemberPortraitSlugsQuery,
	MemberPortraitSlugsDocument,
} from '../graphql';
import { nonNullish } from '../utils/filter';

export const getTeamMembersList = async () => {
	const result = await client.query({
		query: FullTeamMembersDocument,
	});

	return result
		.data!.teamMembersCollection.filter(nonNullish)
		.sort((a, b) => a.fullName.localeCompare(b.fullName))
		.sort((a, b) => (a.isFounder && !b.isFounder ? -1 : 1))
		.sort((a, b) => (a.isActive && !b.isActive ? -1 : 1));
};

export const getTeamMemberPortraitSlugs = async () => {
	const result = await client.query({
		query: MemberPortraitSlugsDocument,
	});

	return result.data!.teamMembersCollection.filter(nonNullish).map((member) => member.slug_slug);
};

export const getTeamMemberPortrait = async (slug: string) => {
	const result = await client.query({
		query: SingleMemberPortraitDocument,
		variables: {
			filter: {
				slug_slug: slug,
			},
		},
	});

	return result.data!.teamMembersCollection.filter(nonNullish)[0];
};

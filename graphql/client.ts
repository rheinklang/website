import { ApolloClient, ApolloLink, CombinedGraphQLErrors, HttpLink, InMemoryCache } from '@apollo/client';
import { print } from 'graphql';

import { RetryLink } from '@apollo/client/link/retry';
import { ErrorLink } from '@apollo/client/link/error';
import { Logger } from '../utils/logger';

if (!process.env.NEXT_PUBLIC_CMS_GRAPHQL_API_URL) {
	throw new Error('CMS_GRAPHQL_API_URL environment variable is not defined');
}

declare module '@apollo/client' {
	namespace ApolloClient {
		namespace DeclareDefaultOptions {
			interface WatchQuery {
				errorPolicy: 'ignore';
			}
			interface Query {
				errorPolicy: 'all';
			}
		}
	}
}

let sharedApolloClientInstance: ApolloClient | undefined;

const defaultOptions: ApolloClient.DefaultOptions.Input = {
	watchQuery: {
		fetchPolicy: 'no-cache',
		errorPolicy: 'ignore',
	},
	query: {
		fetchPolicy: process.env.NODE_ENV === 'development' ? 'no-cache' : 'cache-first',
		errorPolicy: 'all',
	},
};

const consoleDebugLink = new ApolloLink((operation, forward) => {
	if (process.env.NODE_ENV !== 'production' && process.env.DEBUG_GRAPHQL_CLIENT === 'true') {
		console.log(`Variables: ${JSON.stringify(operation.variables)}`);
		console.log(`Query`, print(operation.query));
	}

	return forward(operation);
});

export function createApolloClient() {
	const logger = new Logger('Apollo');

	const connectionLink = new HttpLink({
		uri: process.env.NEXT_PUBLIC_CMS_GRAPHQL_API_URL,
		headers: {
			'Cockpit-Token': `${process.env.NEXT_PUBLIC_CMS_API_TOKEN}`,
		},
	});

	const retryLink = new RetryLink({
		attempts: {
			max: 5,
			retryIf: (_error, _operation) => {
				// TODO: Filter error types for retry
				return true;
			},
		},
		delay: {
			initial: 500,
			max: 10 * 1000,
			jitter: true,
		},
	});

	const errorLink = new ErrorLink(({ error, operation, forward }) => {
		if (CombinedGraphQLErrors.is(error)) {
			for (const err of error.errors) {
				switch (err.extensions?.code) {
					case 'UNAUTHENTICATED':
						break;
					default:
						return forward(operation);
				}
			}
		} else if (error) {
			logger.error(error, {
				level: 'error',
				context: `${operation.operationName}`,
				data: {
					operationContext: operation.getContext(),
				},
			});
		}
	});

	return new ApolloClient({
		defaultOptions,
		ssrMode: typeof window === 'undefined',
		link: ApolloLink.from([consoleDebugLink, errorLink, retryLink, connectionLink]),
		cache: new InMemoryCache({}),
		devtools: {
			enabled: process.env.NODE_ENV !== 'production',
		},
	});
}

export const client = sharedApolloClientInstance ?? createApolloClient();

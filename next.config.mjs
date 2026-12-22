import { v5, validate } from 'uuid';
import withBundleAnalyzer from '@next/bundle-analyzer';

const BUILD_ID_NAMESPACE = process.env.BUILD_ID_NAMESPACE;

if (!BUILD_ID_NAMESPACE) {
	throw new Error('BUILD_ID_NAMESPACE environment variable is not defined');
}

if (!validate(BUILD_ID_NAMESPACE)) {
	throw new Error('BUILD_ID_NAMESPACE is not a valid UUID');
}

const buildId = v5(`${Date.now()}`, BUILD_ID_NAMESPACE);

/** @type {import('next').NextConfig} */
const nextConfig = {
	reactStrictMode: true,
	output: 'export',
	// server related settings
	poweredByHeader: false,
	trailingSlash: false,
	// module settings
	transpilePackages: ['@apollo/client', 'graphql'],
	images: {
		loader: 'custom',
	},
	// build settings
	compress: true,
	distDir: 'build',
	experimental: {
		largePageDataBytes: 256 * 100000, // 256kb
		cpus: 2,
		staticGenerationMaxConcurrency: 2,
	},
	env: {
		CONFIG_BUILD_ID: buildId,
	},
	generateBuildId: async () => buildId,
};

export default withBundleAnalyzer({
	enabled: process.env.ANALYZE === 'true',
})(nextConfig);

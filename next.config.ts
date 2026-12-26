import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'

const mediaHostname = (() => {
  try {
    return process.env.S3_ENDPOINT ? new URL(process.env.S3_ENDPOINT).hostname : null
  } catch {
    return null
  }
})()

const nextConfig: NextConfig = {
  // Fonts and logo that the share image route reads from disk at runtime.
  outputFileTracingIncludes: {
    '/og/[section]/[slug]': ['./src/assets/**/*'],
  },
  images: {
    remotePatterns: mediaHostname
      ? [{ protocol: 'https', hostname: mediaHostname, pathname: '/**' }]
      : [],
  },
}

export default withPayload(nextConfig)

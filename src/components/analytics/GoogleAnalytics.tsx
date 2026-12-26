import Script from 'next/script'

import { googleAnalyticsID } from '@/lib/site'

/** Loads only when NEXT_PUBLIC_GA_ID is set. The privacy page mentions the service under the same condition. */
export function GoogleAnalytics() {
  if (!googleAnalyticsID) return null

  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${googleAnalyticsID}`} strategy="afterInteractive" />
      <Script id="google-analytics" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${googleAnalyticsID}');`}
      </Script>
    </>
  )
}

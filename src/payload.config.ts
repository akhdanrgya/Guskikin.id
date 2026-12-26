import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'path'
import { buildConfig } from 'payload'
import { en } from 'payload/i18n/en'
import { id } from 'payload/i18n/id'
import { fileURLToPath } from 'url'
import sharp from 'sharp'
import { s3Storage } from '@payloadcms/storage-s3'

import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { Files } from './collections/Files'
import { Posts } from './collections/Posts'
import { News } from './collections/News'
import { Categories } from './collections/Categories'
import { Tags } from './collections/Tags'
import { Authors } from './collections/Authors'
import { Dawuh } from './collections/Dawuh'
import { Khazanah } from './collections/Khazanah'
import { Events } from './collections/Events'
import { MediaContents } from './collections/MediaContents'
import { Scholars } from './collections/Scholars'
import { CommunityPosts } from './collections/CommunityPosts'
import { Pages } from './collections/Pages'
import { Subscribers } from './collections/Subscribers'

import { SiteSettings } from './globals/SiteSettings'
import { Header } from './globals/Header'
import { Footer } from './globals/Footer'
import { Homepage } from './globals/Homepage'
import { analyticsEndpoints } from './lib/analytics'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const storage = {
  bucket: process.env.S3_BUCKET || '',
  config: {
    credentials: {
      accessKeyId: process.env.S3_ACCESS_KEY_ID || '',
      secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || '',
    },
    endpoint: process.env.S3_ENDPOINT || '',
    region: process.env.S3_REGION || 'auto',
  },
}

export default buildConfig({
  admin: {
    user: Users.slug,
    components: {
      beforeDashboard: [
        '/components/admin/AnalyticsDashboard',
        '/components/admin/AdminDashboardHero',
      ],
      beforeLogin: ['/components/admin/AuthIntro'],
      beforeNavLinks: ['/components/admin/AdminNavBrand'],
      graphics: {
        Icon: '/components/admin/AdminIcon',
        Logo: '/components/admin/AuthLogo',
      },
    },
    importMap: {
      baseDir: path.resolve(dirname),
    },
    meta: {
      titleSuffix: '— guskikin.id',
    },
  },
  collections: [
    Users,
    Media,
    Files,
    Posts,
    News,
    Categories,
    Tags,
    Authors,
    Dawuh,
    Khazanah,
    Events,
    MediaContents,
    Scholars,
    CommunityPosts,
    Pages,
    Subscribers,
  ],
  endpoints: analyticsEndpoints,
  globals: [SiteSettings, Header, Footer, Homepage],
  i18n: {
    fallbackLanguage: 'id',
    supportedLanguages: { en, id },
  },
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URI || '',
    },
    // The visitor statistics tables are created by a migration, not by a collection. Without this,
    // the schema sync of `pnpm dev` drops them.
    tablesFilter: ['!gk_analytics_*'],
  }),
  sharp,
  plugins: [
    s3Storage({
      ...storage,
      collections: {
        media: true,
      },
    }),
    // Recordings exceed the 4.5 MB request limit on Vercel, so the browser exchanges them with the
    // bucket directly. Uploading needs a CORS rule on the bucket that allows PUT from the site.
    s3Storage({
      ...storage,
      clientUploads: true,
      collections: {
        files: { signedDownloads: true },
      },
    }),
  ],
})

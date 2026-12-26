import { type MigrateUpArgs, sql } from '@payloadcms/db-postgres'

/**
 * Adds audio and PDF uploads, newsletter subscribers, and tags on news. Every operation is
 * additive and idempotent, because `pnpm dev` may already have pushed the same schema.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS "files" (
      "id" serial PRIMARY KEY NOT NULL,
      "title" varchar NOT NULL,
      "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
      "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
      "url" varchar,
      "thumbnail_u_r_l" varchar,
      "filename" varchar,
      "mime_type" varchar,
      "filesize" numeric,
      "width" numeric,
      "height" numeric,
      "focal_x" numeric,
      "focal_y" numeric
    );

    CREATE TABLE IF NOT EXISTS "subscribers" (
      "id" serial PRIMARY KEY NOT NULL,
      "email" varchar NOT NULL,
      "consented_at" timestamp(3) with time zone NOT NULL,
      "source" varchar,
      "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
      "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
    );

    -- Tables in the public schema can be reached through Supabase's own API. Email addresses must
    -- only be readable through the application, which owns this table and is not affected.
    ALTER TABLE "subscribers" ENABLE ROW LEVEL SECURITY;

    ALTER TABLE "news_rels" ADD COLUMN IF NOT EXISTS "tags_id" integer;
    ALTER TABLE "_news_v_rels" ADD COLUMN IF NOT EXISTS "tags_id" integer;
    ALTER TABLE "media_contents" ADD COLUMN IF NOT EXISTS "audio_file_id" integer;
    ALTER TABLE "media_contents" ADD COLUMN IF NOT EXISTS "downloadable_document_id" integer;
    ALTER TABLE "payload_locked_documents_rels" ADD COLUMN IF NOT EXISTS "files_id" integer;
    ALTER TABLE "payload_locked_documents_rels" ADD COLUMN IF NOT EXISTS "subscribers_id" integer;

    DO $$ BEGIN
      IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'news_rels_tags_fk') THEN
        ALTER TABLE "news_rels" ADD CONSTRAINT "news_rels_tags_fk" FOREIGN KEY ("tags_id") REFERENCES "public"."tags"("id") ON DELETE cascade ON UPDATE no action;
      END IF;
      IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = '_news_v_rels_tags_fk') THEN
        ALTER TABLE "_news_v_rels" ADD CONSTRAINT "_news_v_rels_tags_fk" FOREIGN KEY ("tags_id") REFERENCES "public"."tags"("id") ON DELETE cascade ON UPDATE no action;
      END IF;
      IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'media_contents_audio_file_id_files_id_fk') THEN
        ALTER TABLE "media_contents" ADD CONSTRAINT "media_contents_audio_file_id_files_id_fk" FOREIGN KEY ("audio_file_id") REFERENCES "public"."files"("id") ON DELETE set null ON UPDATE no action;
      END IF;
      IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'media_contents_downloadable_document_id_files_id_fk') THEN
        ALTER TABLE "media_contents" ADD CONSTRAINT "media_contents_downloadable_document_id_files_id_fk" FOREIGN KEY ("downloadable_document_id") REFERENCES "public"."files"("id") ON DELETE set null ON UPDATE no action;
      END IF;
      IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'payload_locked_documents_rels_files_fk') THEN
        ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_files_fk" FOREIGN KEY ("files_id") REFERENCES "public"."files"("id") ON DELETE cascade ON UPDATE no action;
      END IF;
      IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'payload_locked_documents_rels_subscribers_fk') THEN
        ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_subscribers_fk" FOREIGN KEY ("subscribers_id") REFERENCES "public"."subscribers"("id") ON DELETE cascade ON UPDATE no action;
      END IF;
    END $$;

    CREATE INDEX IF NOT EXISTS "files_updated_at_idx" ON "files" USING btree ("updated_at");
    CREATE INDEX IF NOT EXISTS "files_created_at_idx" ON "files" USING btree ("created_at");
    CREATE UNIQUE INDEX IF NOT EXISTS "files_filename_idx" ON "files" USING btree ("filename");
    CREATE UNIQUE INDEX IF NOT EXISTS "subscribers_email_idx" ON "subscribers" USING btree ("email");
    CREATE INDEX IF NOT EXISTS "subscribers_updated_at_idx" ON "subscribers" USING btree ("updated_at");
    CREATE INDEX IF NOT EXISTS "subscribers_created_at_idx" ON "subscribers" USING btree ("created_at");
    CREATE INDEX IF NOT EXISTS "news_rels_tags_id_idx" ON "news_rels" USING btree ("tags_id");
    CREATE INDEX IF NOT EXISTS "_news_v_rels_tags_id_idx" ON "_news_v_rels" USING btree ("tags_id");
    CREATE INDEX IF NOT EXISTS "media_contents_audio_file_idx" ON "media_contents" USING btree ("audio_file_id");
    CREATE INDEX IF NOT EXISTS "media_contents_downloadable_document_idx" ON "media_contents" USING btree ("downloadable_document_id");
    CREATE INDEX IF NOT EXISTS "payload_locked_documents_rels_files_id_idx" ON "payload_locked_documents_rels" USING btree ("files_id");
    CREATE INDEX IF NOT EXISTS "payload_locked_documents_rels_subscribers_id_idx" ON "payload_locked_documents_rels" USING btree ("subscribers_id");

    -- Undated records used to sort above everything else and never showed a date.
    UPDATE "posts" SET "published_at" = "created_at" WHERE "published_at" IS NULL AND "_status" = 'published';
    UPDATE "news" SET "published_at" = "created_at" WHERE "published_at" IS NULL AND "_status" = 'published';
    UPDATE "media_contents" SET "published_at" = "created_at" WHERE "published_at" IS NULL;
  `)
}

/** Intentionally non-destructive: rolling back must never remove uploads or subscribers. */
export async function down(): Promise<void> {
  return Promise.resolve()
}

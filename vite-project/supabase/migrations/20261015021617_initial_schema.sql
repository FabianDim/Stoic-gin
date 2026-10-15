ALTER TABLE "public"."contacts"
  ADD COLUMN "message" text;

COMMENT ON COLUMN "public"."contacts"."email" IS '[SENSITIVE]';


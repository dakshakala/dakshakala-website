import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "payload_mcp_api_keys" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"user_id" integer NOT NULL,
  	"label" varchar,
  	"description" varchar,
  	"pages_find" boolean DEFAULT false,
  	"pages_create" boolean DEFAULT false,
  	"pages_update" boolean DEFAULT false,
  	"pages_delete" boolean DEFAULT false,
  	"posts_find" boolean DEFAULT false,
  	"posts_create" boolean DEFAULT false,
  	"posts_update" boolean DEFAULT false,
  	"posts_delete" boolean DEFAULT false,
  	"faqs_find" boolean DEFAULT false,
  	"faqs_create" boolean DEFAULT false,
  	"faqs_update" boolean DEFAULT false,
  	"faqs_delete" boolean DEFAULT false,
  	"media_find" boolean DEFAULT false,
  	"media_update" boolean DEFAULT false,
  	"categories_find" boolean DEFAULT false,
  	"categories_create" boolean DEFAULT false,
  	"categories_update" boolean DEFAULT false,
  	"categories_delete" boolean DEFAULT false,
  	"art_forms_find" boolean DEFAULT false,
  	"art_forms_create" boolean DEFAULT false,
  	"art_forms_update" boolean DEFAULT false,
  	"art_forms_delete" boolean DEFAULT false,
  	"masters_find" boolean DEFAULT false,
  	"masters_create" boolean DEFAULT false,
  	"masters_update" boolean DEFAULT false,
  	"masters_delete" boolean DEFAULT false,
  	"artworks_find" boolean DEFAULT false,
  	"artworks_create" boolean DEFAULT false,
  	"artworks_update" boolean DEFAULT false,
  	"artworks_delete" boolean DEFAULT false,
  	"materials_find" boolean DEFAULT false,
  	"materials_create" boolean DEFAULT false,
  	"materials_update" boolean DEFAULT false,
  	"materials_delete" boolean DEFAULT false,
  	"courses_find" boolean DEFAULT false,
  	"courses_create" boolean DEFAULT false,
  	"courses_update" boolean DEFAULT false,
  	"courses_delete" boolean DEFAULT false,
  	"batches_find" boolean DEFAULT false,
  	"batches_create" boolean DEFAULT false,
  	"batches_update" boolean DEFAULT false,
  	"batches_delete" boolean DEFAULT false,
  	"discount_codes_find" boolean DEFAULT false,
  	"discount_codes_create" boolean DEFAULT false,
  	"discount_codes_update" boolean DEFAULT false,
  	"discount_codes_delete" boolean DEFAULT false,
  	"enrolments_find" boolean DEFAULT false,
  	"enrolments_create" boolean DEFAULT false,
  	"enrolments_update" boolean DEFAULT false,
  	"assignments_find" boolean DEFAULT false,
  	"assignments_create" boolean DEFAULT false,
  	"assignments_update" boolean DEFAULT false,
  	"certificates_find" boolean DEFAULT false,
  	"certificates_create" boolean DEFAULT false,
  	"certificates_update" boolean DEFAULT false,
  	"student_files_find" boolean DEFAULT false,
  	"orders_find" boolean DEFAULT false,
  	"orders_update" boolean DEFAULT false,
  	"users_find" boolean DEFAULT false,
  	"header_find" boolean DEFAULT false,
  	"header_update" boolean DEFAULT false,
  	"footer_find" boolean DEFAULT false,
  	"footer_update" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"enable_a_p_i_key" boolean,
  	"api_key" varchar,
  	"api_key_index" varchar
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "payload_mcp_api_keys_id" integer;
  ALTER TABLE "payload_preferences_rels" ADD COLUMN "payload_mcp_api_keys_id" integer;
  ALTER TABLE "payload_mcp_api_keys" ADD CONSTRAINT "payload_mcp_api_keys_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "payload_mcp_api_keys_user_idx" ON "payload_mcp_api_keys" USING btree ("user_id");
  CREATE INDEX "payload_mcp_api_keys_updated_at_idx" ON "payload_mcp_api_keys" USING btree ("updated_at");
  CREATE INDEX "payload_mcp_api_keys_created_at_idx" ON "payload_mcp_api_keys" USING btree ("created_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_payload_mcp_api_keys_fk" FOREIGN KEY ("payload_mcp_api_keys_id") REFERENCES "public"."payload_mcp_api_keys"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_payload_mcp_api_keys_fk" FOREIGN KEY ("payload_mcp_api_keys_id") REFERENCES "public"."payload_mcp_api_keys"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_payload_mcp_api_keys_id_idx" ON "payload_locked_documents_rels" USING btree ("payload_mcp_api_keys_id");
  CREATE INDEX "payload_preferences_rels_payload_mcp_api_keys_id_idx" ON "payload_preferences_rels" USING btree ("payload_mcp_api_keys_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "payload_mcp_api_keys" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "payload_mcp_api_keys" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_payload_mcp_api_keys_fk";
  
  ALTER TABLE "payload_preferences_rels" DROP CONSTRAINT "payload_preferences_rels_payload_mcp_api_keys_fk";
  
  DROP INDEX "payload_locked_documents_rels_payload_mcp_api_keys_id_idx";
  DROP INDEX "payload_preferences_rels_payload_mcp_api_keys_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "payload_mcp_api_keys_id";
  ALTER TABLE "payload_preferences_rels" DROP COLUMN "payload_mcp_api_keys_id";`)
}

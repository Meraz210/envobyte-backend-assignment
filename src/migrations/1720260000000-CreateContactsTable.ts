import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateContactsTable1720260000000 implements MigrationInterface {
  name = 'CreateContactsTable1720260000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "contacts" (
        "id" SERIAL PRIMARY KEY,
        "name" character varying(100) NOT NULL,
        "email" character varying NOT NULL,
        "phone" character varying(20),
        "is_favorite" boolean NOT NULL DEFAULT false,
        "personal_note" text,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "UQ_contacts_email" UNIQUE ("email")
      )
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_contacts_is_favorite"
      ON "contacts" ("is_favorite")
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_contacts_name_email_phone"
      ON "contacts" ("name", "email", "phone")
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP INDEX IF EXISTS "IDX_contacts_name_email_phone"');
    await queryRunner.query('DROP INDEX IF EXISTS "IDX_contacts_is_favorite"');
    await queryRunner.query('DROP TABLE IF EXISTS "contacts"');
  }
}

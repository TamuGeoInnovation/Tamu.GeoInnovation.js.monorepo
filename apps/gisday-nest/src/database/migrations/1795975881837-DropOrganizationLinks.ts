import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Drops `organization_links` (#2097), a table txgisday.org's production database has that no migration creates and no
 * code reads: production's schema had drifted from the migrations. A database built from the migrations (UCGIS's, a
 * local one) has no such table, so `up()` drops it only where it exists. Its foreign keys were never made by a
 * migration, so their names are not known here: each one on the table is found and dropped by name first.
 *
 * `down()` puts the table back empty, with the columns #2097 records (`guid`, `label`, `url`, `organizationGuid`,
 * `created`, `updated`) and a foreign key to `organizations`. Their types follow the other tables' (#2097 does not give
 * production's); nothing reads the table, so it only has to exist.
 */
export class DropOrganizationLinks1795975881837 implements MigrationInterface {
  name = 'DropOrganizationLinks1795975881837';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            IF OBJECT_ID(N'organization_links', N'U') IS NOT NULL
            BEGIN
                DECLARE @drop nvarchar(max) = N'';
                SELECT @drop = @drop + N'ALTER TABLE "organization_links" DROP CONSTRAINT ' + QUOTENAME("name") + N';'
                FROM sys.foreign_keys
                WHERE "parent_object_id" = OBJECT_ID(N'organization_links');
                EXEC sp_executesql @drop;
                DROP TABLE "organization_links";
            END
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            CREATE TABLE "organization_links" (
                "updated" datetimeoffset NOT NULL CONSTRAINT "DF_organization_links_updated" DEFAULT SYSDATETIMEOFFSET(),
                "created" datetimeoffset NOT NULL CONSTRAINT "DF_organization_links_created" DEFAULT SYSDATETIMEOFFSET(),
                "guid" nvarchar(255) NOT NULL,
                "label" nvarchar(255),
                "url" nvarchar(255),
                "organizationGuid" nvarchar(255),
                CONSTRAINT "PK_organization_links" PRIMARY KEY ("guid")
            )
        `);
    await queryRunner.query(`
            ALTER TABLE "organization_links"
            ADD CONSTRAINT "FK_organization_links_organization" FOREIGN KEY ("organizationGuid") REFERENCES "organizations"("guid") ON DELETE CASCADE ON UPDATE NO ACTION
        `);
  }
}

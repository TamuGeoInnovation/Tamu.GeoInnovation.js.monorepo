import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Drops `sessions_filter_backfill` (#3300), the record TickPastSessionsFilters1795477533912 (#1836) kept of each
 * organization it ticked, so that its `down()` could undo only its own ticks. The API never reads it. #1836's migration
 * is in the production builds of 24 November (`prod-2026-11-24` and `prod-2026-11-24-2`), and the maintainer decided on
 * 29 November that no rollback past it is wanted, so the record goes.
 *
 * `down()` puts the table back as #1836's migration made it, empty: what it held is only needed to undo #1836, and once
 * this has run, #1836's `down()` would find nothing to put back and leave every organization as it is.
 */
export class DropSessionsFilterBackfill1795975881836 implements MigrationInterface {
  name = 'DropSessionsFilterBackfill1795975881836';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            DROP TABLE "sessions_filter_backfill"
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            CREATE TABLE "sessions_filter_backfill" (
                "placeGuid" nvarchar(255) NOT NULL,
                "before" nvarchar(max),
                "after" nvarchar(max) NOT NULL,
                CONSTRAINT "PK_sessions_filter_backfill" PRIMARY KEY ("placeGuid")
            )
        `);
  }
}

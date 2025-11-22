PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_closet_items` (
	`id` text PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))) NOT NULL,
	`title` text NOT NULL,
	`description` text,
	`images` text NOT NULL,
	`season` text DEFAULT 'all' NOT NULL,
	`tags` text,
	`is_public` integer DEFAULT true NOT NULL,
	`like_count` integer DEFAULT 0 NOT NULL,
	`save_count` integer DEFAULT 0 NOT NULL,
	`source_platform` text,
	`source_date` text,
	`source_link` text,
	`created_at` integer DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` integer DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
INSERT INTO `__new_closet_items`("id", "title", "description", "images", "season", "tags", "is_public", "like_count", "save_count", "source_platform", "source_date", "source_link", "created_at", "updated_at") SELECT "id", "title", "description", "images", "season", "tags", "is_public", "like_count", "save_count", "source_platform", "source_date", "source_link", "created_at", "updated_at" FROM `closet_items`;--> statement-breakpoint
DROP TABLE `closet_items`;--> statement-breakpoint
ALTER TABLE `__new_closet_items` RENAME TO `closet_items`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE INDEX `closet_items_season_idx` ON `closet_items` (`season`);--> statement-breakpoint
CREATE INDEX `closet_items_public_idx` ON `closet_items` (`is_public`);--> statement-breakpoint
CREATE INDEX `closet_items_created_at_idx` ON `closet_items` (`created_at`);
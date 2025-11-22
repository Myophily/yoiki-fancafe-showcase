CREATE TABLE `announcements` (
	`id` text PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))) NOT NULL,
	`title` text NOT NULL,
	`content` text NOT NULL,
	`is_pinned` integer DEFAULT false NOT NULL,
	`created_at` integer DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` integer DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE INDEX `announcements_is_pinned_idx` ON `announcements` (`is_pinned`);--> statement-breakpoint
CREATE INDEX `announcements_updated_at_idx` ON `announcements` (`updated_at`);
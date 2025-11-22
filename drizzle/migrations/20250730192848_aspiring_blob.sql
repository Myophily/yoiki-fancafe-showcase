DROP TABLE `todos`;--> statement-breakpoint
DROP TABLE `user_activity`;--> statement-breakpoint
DROP INDEX `saved_items_user_post_unique`;--> statement-breakpoint
DROP INDEX `saved_items_user_closet_unique`;--> statement-breakpoint
CREATE UNIQUE INDEX `saved_items_user_post_unique` ON `saved_items` (`user_id`,`post_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `saved_items_user_closet_unique` ON `saved_items` (`user_id`,`closet_item_id`);--> statement-breakpoint
CREATE INDEX `closet_items_public_season_created_idx` ON `closet_items` (`is_public`,`season`,`created_at`);--> statement-breakpoint
CREATE INDEX `comments_post_parent_created_idx` ON `comments` (`post_id`,`parent_comment_id`,`created_at`);--> statement-breakpoint
CREATE INDEX `comments_closet_parent_created_idx` ON `comments` (`closet_item_id`,`parent_comment_id`,`created_at`);--> statement-breakpoint
CREATE INDEX `posts_status_type_created_idx` ON `posts` (`status`,`type`,`created_at`);--> statement-breakpoint
CREATE INDEX `posts_pinned_created_idx` ON `posts` (`is_pinned`,`created_at`);--> statement-breakpoint
CREATE INDEX `reports_status_created_idx` ON `reports` (`status`,`created_at`);
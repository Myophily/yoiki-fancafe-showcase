PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_likes` (
	`id` text PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))) NOT NULL,
	`user_id` text NOT NULL,
	`post_id` text,
	`closet_item_id` text,
	`comment_id` text,
	`created_at` integer DEFAULT CURRENT_TIMESTAMP NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`post_id`) REFERENCES `posts`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`closet_item_id`) REFERENCES `closet_items`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`comment_id`) REFERENCES `comments`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
INSERT INTO `__new_likes`("user_id", "post_id", "closet_item_id", "comment_id", "created_at") SELECT "user_id", "post_id", "closet_item_id", "comment_id", "created_at" FROM `likes`;--> statement-breakpoint
DROP TABLE `likes`;--> statement-breakpoint
ALTER TABLE `__new_likes` RENAME TO `likes`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE INDEX `likes_user_idx` ON `likes` (`user_id`);--> statement-breakpoint
CREATE INDEX `likes_post_idx` ON `likes` (`post_id`);--> statement-breakpoint
CREATE INDEX `likes_closet_item_idx` ON `likes` (`closet_item_id`);--> statement-breakpoint
CREATE INDEX `likes_comment_idx` ON `likes` (`comment_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `likes_user_post_unique` ON `likes` (`user_id`,`post_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `likes_user_closet_unique` ON `likes` (`user_id`,`closet_item_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `likes_user_comment_unique` ON `likes` (`user_id`,`comment_id`);
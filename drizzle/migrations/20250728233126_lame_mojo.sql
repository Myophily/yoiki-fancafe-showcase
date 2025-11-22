PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_announcements` (
	`id` text PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))) NOT NULL,
	`title` text NOT NULL,
	`content` text NOT NULL,
	`is_pinned` integer DEFAULT false NOT NULL,
	`created_at` integer DEFAULT (cast(strftime('%s', 'now') as int)) NOT NULL,
	`updated_at` integer DEFAULT (cast(strftime('%s', 'now') as int)) NOT NULL
);
--> statement-breakpoint
INSERT INTO `__new_announcements`("id", "title", "content", "is_pinned", "created_at", "updated_at") SELECT "id", "title", "content", "is_pinned", "created_at", "updated_at" FROM `announcements`;--> statement-breakpoint
DROP TABLE `announcements`;--> statement-breakpoint
ALTER TABLE `__new_announcements` RENAME TO `announcements`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE INDEX `announcements_is_pinned_idx` ON `announcements` (`is_pinned`);--> statement-breakpoint
CREATE INDEX `announcements_updated_at_idx` ON `announcements` (`updated_at`);--> statement-breakpoint
CREATE TABLE `__new_closet_item_details` (
	`id` text PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))) NOT NULL,
	`closet_item_id` text NOT NULL,
	`name` text NOT NULL,
	`category` text NOT NULL,
	`brand` text,
	`description` text,
	`image` text,
	`purchase_link` text,
	`is_discontinued` integer DEFAULT false NOT NULL,
	`price` text,
	`color` text,
	`size` text,
	`material` text,
	`created_at` integer DEFAULT (cast(strftime('%s', 'now') as int)) NOT NULL,
	`updated_at` integer DEFAULT (cast(strftime('%s', 'now') as int)) NOT NULL,
	FOREIGN KEY (`closet_item_id`) REFERENCES `closet_items`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
INSERT INTO `__new_closet_item_details`("id", "closet_item_id", "name", "category", "brand", "description", "image", "purchase_link", "is_discontinued", "price", "color", "size", "material", "created_at", "updated_at") SELECT "id", "closet_item_id", "name", "category", "brand", "description", "image", "purchase_link", "is_discontinued", "price", "color", "size", "material", "created_at", "updated_at" FROM `closet_item_details`;--> statement-breakpoint
DROP TABLE `closet_item_details`;--> statement-breakpoint
ALTER TABLE `__new_closet_item_details` RENAME TO `closet_item_details`;--> statement-breakpoint
CREATE INDEX `closet_item_details_closet_item_idx` ON `closet_item_details` (`closet_item_id`);--> statement-breakpoint
CREATE INDEX `closet_item_details_category_idx` ON `closet_item_details` (`category`);--> statement-breakpoint
CREATE INDEX `closet_item_details_brand_idx` ON `closet_item_details` (`brand`);--> statement-breakpoint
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
	`created_at` integer DEFAULT (cast(strftime('%s', 'now') as int)) NOT NULL,
	`updated_at` integer DEFAULT (cast(strftime('%s', 'now') as int)) NOT NULL
);
--> statement-breakpoint
INSERT INTO `__new_closet_items`("id", "title", "description", "images", "season", "tags", "is_public", "like_count", "save_count", "source_platform", "source_date", "source_link", "created_at", "updated_at") SELECT "id", "title", "description", "images", "season", "tags", "is_public", "like_count", "save_count", "source_platform", "source_date", "source_link", "created_at", "updated_at" FROM `closet_items`;--> statement-breakpoint
DROP TABLE `closet_items`;--> statement-breakpoint
ALTER TABLE `__new_closet_items` RENAME TO `closet_items`;--> statement-breakpoint
CREATE INDEX `closet_items_season_idx` ON `closet_items` (`season`);--> statement-breakpoint
CREATE INDEX `closet_items_public_idx` ON `closet_items` (`is_public`);--> statement-breakpoint
CREATE INDEX `closet_items_created_at_idx` ON `closet_items` (`created_at`);--> statement-breakpoint
CREATE TABLE `__new_comments` (
	`id` text PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))) NOT NULL,
	`content` text NOT NULL,
	`author_id` text NOT NULL,
	`post_id` text,
	`closet_item_id` text,
	`parent_comment_id` text,
	`is_edited` integer DEFAULT false NOT NULL,
	`like_count` integer DEFAULT 0 NOT NULL,
	`created_at` integer DEFAULT (cast(strftime('%s', 'now') as int)) NOT NULL,
	`updated_at` integer DEFAULT (cast(strftime('%s', 'now') as int)) NOT NULL,
	FOREIGN KEY (`author_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`post_id`) REFERENCES `posts`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`closet_item_id`) REFERENCES `closet_items`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`parent_comment_id`) REFERENCES `comments`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
INSERT INTO `__new_comments`("id", "content", "author_id", "post_id", "closet_item_id", "parent_comment_id", "is_edited", "like_count", "created_at", "updated_at") SELECT "id", "content", "author_id", "post_id", "closet_item_id", "parent_comment_id", "is_edited", "like_count", "created_at", "updated_at" FROM `comments`;--> statement-breakpoint
DROP TABLE `comments`;--> statement-breakpoint
ALTER TABLE `__new_comments` RENAME TO `comments`;--> statement-breakpoint
CREATE INDEX `comments_author_idx` ON `comments` (`author_id`);--> statement-breakpoint
CREATE INDEX `comments_post_idx` ON `comments` (`post_id`);--> statement-breakpoint
CREATE INDEX `comments_closet_item_idx` ON `comments` (`closet_item_id`);--> statement-breakpoint
CREATE INDEX `comments_parent_idx` ON `comments` (`parent_comment_id`);--> statement-breakpoint
CREATE INDEX `comments_created_at_idx` ON `comments` (`created_at`);--> statement-breakpoint
CREATE TABLE `__new_likes` (
	`id` text PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))) NOT NULL,
	`user_id` text NOT NULL,
	`post_id` text,
	`closet_item_id` text,
	`comment_id` text,
	`created_at` integer DEFAULT (cast(strftime('%s', 'now') as int)) NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`post_id`) REFERENCES `posts`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`closet_item_id`) REFERENCES `closet_items`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`comment_id`) REFERENCES `comments`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
INSERT INTO `__new_likes`("id", "user_id", "post_id", "closet_item_id", "comment_id", "created_at") SELECT "id", "user_id", "post_id", "closet_item_id", "comment_id", "created_at" FROM `likes`;--> statement-breakpoint
DROP TABLE `likes`;--> statement-breakpoint
ALTER TABLE `__new_likes` RENAME TO `likes`;--> statement-breakpoint
CREATE INDEX `likes_user_idx` ON `likes` (`user_id`);--> statement-breakpoint
CREATE INDEX `likes_post_idx` ON `likes` (`post_id`);--> statement-breakpoint
CREATE INDEX `likes_closet_item_idx` ON `likes` (`closet_item_id`);--> statement-breakpoint
CREATE INDEX `likes_comment_idx` ON `likes` (`comment_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `likes_user_post_unique` ON `likes` (`user_id`,`post_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `likes_user_closet_unique` ON `likes` (`user_id`,`closet_item_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `likes_user_comment_unique` ON `likes` (`user_id`,`comment_id`);--> statement-breakpoint
CREATE TABLE `__new_posts` (
	`id` text PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))) NOT NULL,
	`title` text NOT NULL,
	`content` text NOT NULL,
	`excerpt` text,
	`type` text DEFAULT 'post' NOT NULL,
	`status` text DEFAULT 'draft' NOT NULL,
	`is_pinned` integer DEFAULT false NOT NULL,
	`author_id` text NOT NULL,
	`tags` text,
	`view_count` integer DEFAULT 0 NOT NULL,
	`like_count` integer DEFAULT 0 NOT NULL,
	`comment_count` integer DEFAULT 0 NOT NULL,
	`created_at` integer DEFAULT (cast(strftime('%s', 'now') as int)) NOT NULL,
	`updated_at` integer DEFAULT (cast(strftime('%s', 'now') as int)) NOT NULL,
	FOREIGN KEY (`author_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
INSERT INTO `__new_posts`("id", "title", "content", "excerpt", "type", "status", "is_pinned", "author_id", "tags", "view_count", "like_count", "comment_count", "created_at", "updated_at") SELECT "id", "title", "content", "excerpt", "type", "status", "is_pinned", "author_id", "tags", "view_count", "like_count", "comment_count", "created_at", "updated_at" FROM `posts`;--> statement-breakpoint
DROP TABLE `posts`;--> statement-breakpoint
ALTER TABLE `__new_posts` RENAME TO `posts`;--> statement-breakpoint
CREATE INDEX `posts_author_idx` ON `posts` (`author_id`);--> statement-breakpoint
CREATE INDEX `posts_type_idx` ON `posts` (`type`);--> statement-breakpoint
CREATE INDEX `posts_status_idx` ON `posts` (`status`);--> statement-breakpoint
CREATE INDEX `posts_created_at_idx` ON `posts` (`created_at`);--> statement-breakpoint
CREATE TABLE `__new_reports` (
	`id` text PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))) NOT NULL,
	`target_type` text NOT NULL,
	`target_id` text NOT NULL,
	`reason` text NOT NULL,
	`description` text,
	`reporter_id` text NOT NULL,
	`status` text DEFAULT 'pending' NOT NULL,
	`reviewer_id` text,
	`review_notes` text,
	`created_at` integer DEFAULT (cast(strftime('%s', 'now') as int)) NOT NULL,
	`reviewed_at` integer,
	FOREIGN KEY (`reporter_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`reviewer_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
INSERT INTO `__new_reports`("id", "target_type", "target_id", "reason", "description", "reporter_id", "status", "reviewer_id", "review_notes", "created_at", "reviewed_at") SELECT "id", "target_type", "target_id", "reason", "description", "reporter_id", "status", "reviewer_id", "review_notes", "created_at", "reviewed_at" FROM `reports`;--> statement-breakpoint
DROP TABLE `reports`;--> statement-breakpoint
ALTER TABLE `__new_reports` RENAME TO `reports`;--> statement-breakpoint
CREATE INDEX `reports_target_idx` ON `reports` (`target_type`,`target_id`);--> statement-breakpoint
CREATE INDEX `reports_reporter_idx` ON `reports` (`reporter_id`);--> statement-breakpoint
CREATE INDEX `reports_status_idx` ON `reports` (`status`);--> statement-breakpoint
CREATE INDEX `reports_created_at_idx` ON `reports` (`created_at`);--> statement-breakpoint
CREATE TABLE `__new_saved_items` (
	`id` text PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))) NOT NULL,
	`user_id` text NOT NULL,
	`post_id` text,
	`closet_item_id` text,
	`collection` text DEFAULT 'default' NOT NULL,
	`created_at` integer DEFAULT (cast(strftime('%s', 'now') as int)) NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`post_id`) REFERENCES `posts`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`closet_item_id`) REFERENCES `closet_items`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
INSERT INTO `__new_saved_items`("id", "user_id", "post_id", "closet_item_id", "collection", "created_at") SELECT "id", "user_id", "post_id", "closet_item_id", "collection", "created_at" FROM `saved_items`;--> statement-breakpoint
DROP TABLE `saved_items`;--> statement-breakpoint
ALTER TABLE `__new_saved_items` RENAME TO `saved_items`;--> statement-breakpoint
CREATE INDEX `saved_items_user_idx` ON `saved_items` (`user_id`);--> statement-breakpoint
CREATE INDEX `saved_items_post_idx` ON `saved_items` (`post_id`);--> statement-breakpoint
CREATE INDEX `saved_items_closet_item_idx` ON `saved_items` (`closet_item_id`);--> statement-breakpoint
CREATE INDEX `saved_items_collection_idx` ON `saved_items` (`collection`);--> statement-breakpoint
CREATE INDEX `saved_items_user_post_unique` ON `saved_items` (`user_id`,`post_id`);--> statement-breakpoint
CREATE INDEX `saved_items_user_closet_unique` ON `saved_items` (`user_id`,`closet_item_id`);--> statement-breakpoint
CREATE TABLE `__new_similar_items` (
	`id` text PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))) NOT NULL,
	`original_item_id` text NOT NULL,
	`name` text NOT NULL,
	`brand` text NOT NULL,
	`purchase_link` text NOT NULL,
	`image` text,
	`price` text,
	`description` text,
	`created_at` integer DEFAULT (cast(strftime('%s', 'now') as int)) NOT NULL,
	FOREIGN KEY (`original_item_id`) REFERENCES `closet_item_details`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
INSERT INTO `__new_similar_items`("id", "original_item_id", "name", "brand", "purchase_link", "image", "price", "description", "created_at") SELECT "id", "original_item_id", "name", "brand", "purchase_link", "image", "price", "description", "created_at" FROM `similar_items`;--> statement-breakpoint
DROP TABLE `similar_items`;--> statement-breakpoint
ALTER TABLE `__new_similar_items` RENAME TO `similar_items`;--> statement-breakpoint
CREATE INDEX `similar_items_original_item_idx` ON `similar_items` (`original_item_id`);--> statement-breakpoint
CREATE TABLE `__new_site_settings` (
	`id` text PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))) NOT NULL,
	`key` text NOT NULL,
	`value` text,
	`type` text DEFAULT 'string' NOT NULL,
	`description` text,
	`is_public` integer DEFAULT false NOT NULL,
	`updated_by` text,
	`created_at` integer DEFAULT (cast(strftime('%s', 'now') as int)) NOT NULL,
	`updated_at` integer DEFAULT (cast(strftime('%s', 'now') as int)) NOT NULL,
	FOREIGN KEY (`updated_by`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
INSERT INTO `__new_site_settings`("id", "key", "value", "type", "description", "is_public", "updated_by", "created_at", "updated_at") SELECT "id", "key", "value", "type", "description", "is_public", "updated_by", "created_at", "updated_at" FROM `site_settings`;--> statement-breakpoint
DROP TABLE `site_settings`;--> statement-breakpoint
ALTER TABLE `__new_site_settings` RENAME TO `site_settings`;--> statement-breakpoint
CREATE INDEX `site_settings_public_idx` ON `site_settings` (`is_public`);--> statement-breakpoint
CREATE INDEX `site_settings_updated_at_idx` ON `site_settings` (`updated_at`);--> statement-breakpoint
CREATE UNIQUE INDEX `site_settings_key_unique` ON `site_settings` (`key`);--> statement-breakpoint
CREATE TABLE `__new_todos` (
	`id` text PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))) NOT NULL,
	`title` text NOT NULL,
	`description` text,
	`completed` integer DEFAULT false NOT NULL,
	`priority` text DEFAULT 'medium' NOT NULL,
	`due_date` integer,
	`user_id` text NOT NULL,
	`category` text,
	`tags` text,
	`created_at` integer DEFAULT (cast(strftime('%s', 'now') as int)) NOT NULL,
	`updated_at` integer DEFAULT (cast(strftime('%s', 'now') as int)) NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
INSERT INTO `__new_todos`("id", "title", "description", "completed", "priority", "due_date", "user_id", "category", "tags", "created_at", "updated_at") SELECT "id", "title", "description", "completed", "priority", "due_date", "user_id", "category", "tags", "created_at", "updated_at" FROM `todos`;--> statement-breakpoint
DROP TABLE `todos`;--> statement-breakpoint
ALTER TABLE `__new_todos` RENAME TO `todos`;--> statement-breakpoint
CREATE INDEX `todos_user_idx` ON `todos` (`user_id`);--> statement-breakpoint
CREATE INDEX `todos_completed_idx` ON `todos` (`completed`);--> statement-breakpoint
CREATE INDEX `todos_priority_idx` ON `todos` (`priority`);--> statement-breakpoint
CREATE INDEX `todos_due_date_idx` ON `todos` (`due_date`);--> statement-breakpoint
CREATE INDEX `todos_created_at_idx` ON `todos` (`created_at`);--> statement-breakpoint
CREATE TABLE `__new_user_activity` (
	`id` text PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))) NOT NULL,
	`user_id` text NOT NULL,
	`action` text NOT NULL,
	`target_type` text NOT NULL,
	`target_id` text NOT NULL,
	`metadata` text,
	`ip_address` text,
	`user_agent` text,
	`created_at` integer DEFAULT (cast(strftime('%s', 'now') as int)) NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
INSERT INTO `__new_user_activity`("id", "user_id", "action", "target_type", "target_id", "metadata", "ip_address", "user_agent", "created_at") SELECT "id", "user_id", "action", "target_type", "target_id", "metadata", "ip_address", "user_agent", "created_at" FROM `user_activity`;--> statement-breakpoint
DROP TABLE `user_activity`;--> statement-breakpoint
ALTER TABLE `__new_user_activity` RENAME TO `user_activity`;--> statement-breakpoint
CREATE INDEX `user_activity_user_idx` ON `user_activity` (`user_id`);--> statement-breakpoint
CREATE INDEX `user_activity_action_idx` ON `user_activity` (`action`);--> statement-breakpoint
CREATE INDEX `user_activity_target_idx` ON `user_activity` (`target_type`,`target_id`);--> statement-breakpoint
CREATE INDEX `user_activity_created_at_idx` ON `user_activity` (`created_at`);--> statement-breakpoint
CREATE TABLE `__new_users` (
	`id` text PRIMARY KEY NOT NULL,
	`email` text NOT NULL,
	`username` text,
	`display_name` text,
	`profile_image` text,
	`bio` text,
	`role` text DEFAULT 'user' NOT NULL,
	`is_active` integer DEFAULT true NOT NULL,
	`created_at` integer DEFAULT (cast(strftime('%s', 'now') as int)) NOT NULL,
	`updated_at` integer DEFAULT (cast(strftime('%s', 'now') as int)) NOT NULL
);
--> statement-breakpoint
INSERT INTO `__new_users`("id", "email", "username", "display_name", "profile_image", "bio", "role", "is_active", "created_at", "updated_at") SELECT "id", "email", "username", "display_name", "profile_image", "bio", "role", "is_active", "created_at", "updated_at" FROM `users`;--> statement-breakpoint
DROP TABLE `users`;--> statement-breakpoint
ALTER TABLE `__new_users` RENAME TO `users`;--> statement-breakpoint
CREATE UNIQUE INDEX `users_email_unique` ON `users` (`email`);--> statement-breakpoint
CREATE UNIQUE INDEX `users_username_unique` ON `users` (`username`);--> statement-breakpoint
CREATE INDEX `email_idx` ON `users` (`email`);--> statement-breakpoint
CREATE INDEX `username_idx` ON `users` (`username`);
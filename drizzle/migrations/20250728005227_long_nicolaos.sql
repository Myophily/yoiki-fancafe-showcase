CREATE TABLE `closet_item_details` (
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
	`created_at` integer DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` integer DEFAULT CURRENT_TIMESTAMP NOT NULL,
	FOREIGN KEY (`closet_item_id`) REFERENCES `closet_items`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `closet_item_details_closet_item_idx` ON `closet_item_details` (`closet_item_id`);--> statement-breakpoint
CREATE INDEX `closet_item_details_category_idx` ON `closet_item_details` (`category`);--> statement-breakpoint
CREATE INDEX `closet_item_details_brand_idx` ON `closet_item_details` (`brand`);--> statement-breakpoint
CREATE TABLE `similar_items` (
	`id` text PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))) NOT NULL,
	`original_item_id` text NOT NULL,
	`name` text NOT NULL,
	`brand` text NOT NULL,
	`purchase_link` text NOT NULL,
	`image` text,
	`price` text,
	`description` text,
	`created_at` integer DEFAULT CURRENT_TIMESTAMP NOT NULL,
	FOREIGN KEY (`original_item_id`) REFERENCES `closet_item_details`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `similar_items_original_item_idx` ON `similar_items` (`original_item_id`);--> statement-breakpoint
ALTER TABLE `closet_items` ADD `source_platform` text;--> statement-breakpoint
ALTER TABLE `closet_items` ADD `source_date` text;--> statement-breakpoint
ALTER TABLE `closet_items` ADD `source_link` text;
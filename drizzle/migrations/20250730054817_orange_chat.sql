PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_similar_items` (
	`id` text PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))) NOT NULL,
	`original_item_id` text NOT NULL,
	`name` text NOT NULL,
	`brand` text NOT NULL,
	`purchase_link` text,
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
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE INDEX `similar_items_original_item_idx` ON `similar_items` (`original_item_id`);
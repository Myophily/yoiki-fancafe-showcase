CREATE TABLE `affiliate_inquiries` (
	`id` text PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))) NOT NULL,
	`closet_item_detail_id` text NOT NULL,
	`user_id` text NOT NULL,
	`item_name` text NOT NULL,
	`message` text NOT NULL,
	`status` text DEFAULT 'pending' NOT NULL,
	`admin_response` text,
	`responded_by` text,
	`responded_at` integer,
	`created_at` integer DEFAULT (cast(strftime('%s', 'now') as int)) NOT NULL,
	`updated_at` integer DEFAULT (cast(strftime('%s', 'now') as int)) NOT NULL,
	FOREIGN KEY (`closet_item_detail_id`) REFERENCES `closet_item_details`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`responded_by`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `affiliate_inquiries_closet_item_detail_idx` ON `affiliate_inquiries` (`closet_item_detail_id`);--> statement-breakpoint
CREATE INDEX `affiliate_inquiries_user_idx` ON `affiliate_inquiries` (`user_id`);--> statement-breakpoint
CREATE INDEX `affiliate_inquiries_status_idx` ON `affiliate_inquiries` (`status`);--> statement-breakpoint
CREATE INDEX `affiliate_inquiries_created_at_idx` ON `affiliate_inquiries` (`created_at`);
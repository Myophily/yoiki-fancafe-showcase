import { sql } from 'drizzle-orm';
import { integer, sqliteTable, text, blob, primaryKey, index, unique } from 'drizzle-orm/sqlite-core';

// Users table for authentication and profile data
export const users = sqliteTable('users', {
  id: text('id').primaryKey(), // Using Clerk user ID
  email: text('email').notNull().unique(),
  username: text('username').unique(),
  displayName: text('display_name'),
  profileImage: text('profile_image'),
  bio: text('bio'),
  role: text('role', { enum: ['admin', 'moderator', 'user'] }).default('user').notNull(),
  isActive: integer('is_active', { mode: 'boolean' }).default(true).notNull(),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`(cast(strftime('%s', 'now') as int))`).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).default(sql`(cast(strftime('%s', 'now') as int))`).notNull(),
}, (table) => ({
  emailIdx: index('email_idx').on(table.email),
  usernameIdx: index('username_idx').on(table.username),
}));

// Posts table for community posts and courses (announcements moved to separate table)
export const posts = sqliteTable('posts', {
  id: text('id').primaryKey().default(sql`(lower(hex(randomblob(16))))`),
  title: text('title').notNull(),
  content: text('content').notNull(),
  excerpt: text('excerpt'),
  type: text('type', { enum: ['post', 'course'] }).default('post').notNull(),
  status: text('status', { enum: ['draft', 'published', 'archived'] }).default('draft').notNull(),
  isPinned: integer('is_pinned', { mode: 'boolean' }).default(false).notNull(),
  authorId: text('author_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  tags: text('tags'), // JSON string of tags array
  viewCount: integer('view_count').default(0).notNull(),
  likeCount: integer('like_count').default(0).notNull(),
  commentCount: integer('comment_count').default(0).notNull(),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`(cast(strftime('%s', 'now') as int))`).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).default(sql`(cast(strftime('%s', 'now') as int))`).notNull(),
}, (table) => ({
  authorIdx: index('posts_author_idx').on(table.authorId),
  typeIdx: index('posts_type_idx').on(table.type),
  statusIdx: index('posts_status_idx').on(table.status),
  createdAtIdx: index('posts_created_at_idx').on(table.createdAt),
  // Composite indexes for common query patterns
  statusTypeCreatedIdx: index('posts_status_type_created_idx').on(table.status, table.type, table.createdAt),
  pinnedCreatedIdx: index('posts_pinned_created_idx').on(table.isPinned, table.createdAt),
}));

// Separate announcements table
export const announcements = sqliteTable('announcements', {
  id: text('id').primaryKey().default(sql`(lower(hex(randomblob(16))))`),
  title: text('title').notNull(),
  content: text('content').notNull(),
  isPinned: integer('is_pinned', { mode: 'boolean' }).default(false).notNull(),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`(cast(strftime('%s', 'now') as int))`).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).default(sql`(cast(strftime('%s', 'now') as int))`).notNull(),
}, (table) => ({
  isPinnedIdx: index('announcements_is_pinned_idx').on(table.isPinned),
  updatedAtIdx: index('announcements_updated_at_idx').on(table.updatedAt),
}));

// Closet items for fashion sharing
export const closetItems = sqliteTable('closet_items', {
  id: text('id').primaryKey().default(sql`(lower(hex(randomblob(16))))`),
  title: text('title').notNull(),
  description: text('description'),
  images: text('images').notNull(), // JSON string of image URLs array
  season: text('season', { enum: ['spring', 'summer', 'fall', 'winter', 'all'] }).default('all').notNull(),
  tags: text('tags'), // JSON string of tags array
  isPublic: integer('is_public', { mode: 'boolean' }).default(true).notNull(),
  likeCount: integer('like_count').default(0).notNull(),
  saveCount: integer('save_count').default(0).notNull(),
  // Source information fields
  sourcePlatform: text('source_platform'), // e.g., "YouTube", "Instagram", "TikTok"
  sourceDate: text('source_date'), // ISO date string
  sourceLink: text('source_link'), // URL to original content
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`(cast(strftime('%s', 'now') as int))`).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).default(sql`(cast(strftime('%s', 'now') as int))`).notNull(),
}, (table) => ({
  seasonIdx: index('closet_items_season_idx').on(table.season),
  isPublicIdx: index('closet_items_public_idx').on(table.isPublic),
  createdAtIdx: index('closet_items_created_at_idx').on(table.createdAt),
  // Composite indexes for common filtering patterns
  publicSeasonCreatedIdx: index('closet_items_public_season_created_idx').on(table.isPublic, table.season, table.createdAt),
}));

// Individual clothing items within a closet outfit
export const closetItemDetails = sqliteTable('closet_item_details', {
  id: text('id').primaryKey().default(sql`(lower(hex(randomblob(16))))`),
  closetItemId: text('closet_item_id').notNull().references(() => closetItems.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  category: text('category', { 
    enum: ['상의', '하의', '신발', '아우터', '원피스', '액세서리', '가방', '모자', '기타'] 
  }).notNull(),
  brand: text('brand'),
  description: text('description'),
  image: text('image'), // Single image URL for this specific item
  purchaseLink: text('purchase_link'),
  isDiscontinued: integer('is_discontinued', { mode: 'boolean' }).default(false).notNull(),
  price: text('price'),
  color: text('color'),
  size: text('size'),
  material: text('material'),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`(cast(strftime('%s', 'now') as int))`).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).default(sql`(cast(strftime('%s', 'now') as int))`).notNull(),
}, (table) => ({
  closetItemIdx: index('closet_item_details_closet_item_idx').on(table.closetItemId),
  categoryIdx: index('closet_item_details_category_idx').on(table.category),
  brandIdx: index('closet_item_details_brand_idx').on(table.brand),
}));

// Alternative/similar items for discontinued products
export const similarItems = sqliteTable('similar_items', {
  id: text('id').primaryKey().default(sql`(lower(hex(randomblob(16))))`),
  originalItemId: text('original_item_id').notNull().references(() => closetItemDetails.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  brand: text('brand').notNull(),
  purchaseLink: text('purchase_link'),
  image: text('image'),
  price: text('price'),
  description: text('description'),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`(cast(strftime('%s', 'now') as int))`).notNull(),
}, (table) => ({
  originalItemIdx: index('similar_items_original_item_idx').on(table.originalItemId),
}));


// Comments table for posts and closet items
export const comments: any = sqliteTable('comments', {
  id: text('id').primaryKey().default(sql`(lower(hex(randomblob(16))))`),
  content: text('content').notNull(),
  authorId: text('author_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  postId: text('post_id').references(() => posts.id, { onDelete: 'cascade' }),
  closetItemId: text('closet_item_id').references(() => closetItems.id, { onDelete: 'cascade' }),
  parentCommentId: text('parent_comment_id').references((): any => comments.id, { onDelete: 'cascade' }),
  isEdited: integer('is_edited', { mode: 'boolean' }).default(false).notNull(),
  likeCount: integer('like_count').default(0).notNull(),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`(cast(strftime('%s', 'now') as int))`).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).default(sql`(cast(strftime('%s', 'now') as int))`).notNull(),
}, (table): any => ({
  authorIdx: index('comments_author_idx').on(table.authorId),
  postIdx: index('comments_post_idx').on(table.postId),
  closetItemIdx: index('comments_closet_item_idx').on(table.closetItemId),
  parentIdx: index('comments_parent_idx').on(table.parentCommentId),
  createdAtIdx: index('comments_created_at_idx').on(table.createdAt),
  // Composite indexes for nested comment queries
  postParentCreatedIdx: index('comments_post_parent_created_idx').on(table.postId, table.parentCommentId, table.createdAt),
  closetParentCreatedIdx: index('comments_closet_parent_created_idx').on(table.closetItemId, table.parentCommentId, table.createdAt),
}));

// Likes table for posts, closet items, and comments
export const likes = sqliteTable('likes', {
  id: text('id').primaryKey().default(sql`(lower(hex(randomblob(16))))`),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  postId: text('post_id').references(() => posts.id, { onDelete: 'cascade' }),
  closetItemId: text('closet_item_id').references(() => closetItems.id, { onDelete: 'cascade' }),
  commentId: text('comment_id').references(() => comments.id, { onDelete: 'cascade' }),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`(cast(strftime('%s', 'now') as int))`).notNull(),
}, (table) => ({
  userIdx: index('likes_user_idx').on(table.userId),
  postIdx: index('likes_post_idx').on(table.postId),
  closetItemIdx: index('likes_closet_item_idx').on(table.closetItemId),
  commentIdx: index('likes_comment_idx').on(table.commentId),
  // Unique constraints to prevent duplicate likes
  postLikeUnique: unique('likes_user_post_unique').on(table.userId, table.postId),
  closetLikeUnique: unique('likes_user_closet_unique').on(table.userId, table.closetItemId),
  commentLikeUnique: unique('likes_user_comment_unique').on(table.userId, table.commentId),
}));

// Saved items table for bookmarking posts and closet items
export const savedItems = sqliteTable('saved_items', {
  id: text('id').primaryKey().default(sql`(lower(hex(randomblob(16))))`),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  postId: text('post_id').references(() => posts.id, { onDelete: 'cascade' }),
  closetItemId: text('closet_item_id').references(() => closetItems.id, { onDelete: 'cascade' }),
  collection: text('collection').default('default').notNull(), // For organizing saved items
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`(cast(strftime('%s', 'now') as int))`).notNull(),
}, (table) => ({
  userIdx: index('saved_items_user_idx').on(table.userId),
  postIdx: index('saved_items_post_idx').on(table.postId),
  closetItemIdx: index('saved_items_closet_item_idx').on(table.closetItemId),
  collectionIdx: index('saved_items_collection_idx').on(table.collection),
  userPostUnique: unique('saved_items_user_post_unique').on(table.userId, table.postId),
  userClosetUnique: unique('saved_items_user_closet_unique').on(table.userId, table.closetItemId),
}));

// Reports table for content moderation
export const reports = sqliteTable('reports', {
  id: text('id').primaryKey().default(sql`(lower(hex(randomblob(16))))`),
  targetType: text('target_type', { 
    enum: ['post', 'closet_item', 'comment', 'user', 'general'] 
  }).notNull(),
  targetId: text('target_id').notNull(),
  reason: text('reason', { 
    enum: ['spam', 'harassment', 'inappropriate_content', 'copyright_violation', 'fake_information', 'other'] 
  }).notNull(),
  description: text('description'),
  reporterId: text('reporter_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  status: text('status', { 
    enum: ['pending', 'reviewing', 'resolved', 'dismissed'] 
  }).default('pending').notNull(),
  reviewerId: text('reviewer_id').references(() => users.id),
  reviewNotes: text('review_notes'),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`(cast(strftime('%s', 'now') as int))`).notNull(),
  reviewedAt: integer('reviewed_at', { mode: 'timestamp' }),
}, (table) => ({
  targetIdx: index('reports_target_idx').on(table.targetType, table.targetId),
  reporterIdx: index('reports_reporter_idx').on(table.reporterId),
  statusIdx: index('reports_status_idx').on(table.status),
  createdAtIdx: index('reports_created_at_idx').on(table.createdAt),
  // Composite index for admin dashboard queries
  statusCreatedIdx: index('reports_status_created_idx').on(table.status, table.createdAt),
}));


// Affiliate inquiries table for managing purchase link requests
export const affiliateInquiries = sqliteTable('affiliate_inquiries', {
  id: text('id').primaryKey().default(sql`(lower(hex(randomblob(16))))`),
  closetItemDetailId: text('closet_item_detail_id').notNull().references(() => closetItemDetails.id, { onDelete: 'cascade' }),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  itemName: text('item_name').notNull(),
  message: text('message').notNull(),
  status: text('status', { 
    enum: ['pending', 'in_progress', 'responded', 'closed'] 
  }).default('pending').notNull(),
  adminResponse: text('admin_response'),
  respondedBy: text('responded_by').references(() => users.id),
  respondedAt: integer('responded_at', { mode: 'timestamp' }),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`(cast(strftime('%s', 'now') as int))`).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).default(sql`(cast(strftime('%s', 'now') as int))`).notNull(),
}, (table) => ({
  closetItemDetailIdx: index('affiliate_inquiries_closet_item_detail_idx').on(table.closetItemDetailId),
  userIdx: index('affiliate_inquiries_user_idx').on(table.userId),
  statusIdx: index('affiliate_inquiries_status_idx').on(table.status),
  createdAtIdx: index('affiliate_inquiries_created_at_idx').on(table.createdAt),
}));

// Site settings table for configuration data
export const siteSettings = sqliteTable('site_settings', {
  id: text('id').primaryKey().default(sql`(lower(hex(randomblob(16))))`),
  key: text('key').notNull(),
  value: text('value'),
  type: text('type', { enum: ['string', 'number', 'boolean', 'json'] }).default('string').notNull(),
  description: text('description'),
  isPublic: integer('is_public', { mode: 'boolean' }).default(false).notNull(),
  updatedBy: text('updated_by').references(() => users.id),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`(cast(strftime('%s', 'now') as int))`).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).default(sql`(cast(strftime('%s', 'now') as int))`).notNull(),
}, (table) => ({
  keyIdx: unique('site_settings_key_unique').on(table.key),
  isPublicIdx: index('site_settings_public_idx').on(table.isPublic),
  updatedAtIdx: index('site_settings_updated_at_idx').on(table.updatedAt),
}));

// Notifications table for real-time user notifications
export const notifications = sqliteTable('notifications', {
  id: text('id').primaryKey().default(sql`(lower(hex(randomblob(16))))`),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  type: text('type', { 
    enum: ['POST_LIKE', 'POST_COMMENT', 'COMMENT_REPLY', 'WARDROBE_NEW', 'ANNOUNCEMENT', 'SYSTEM_ALERT', 'MODERATION_ACTION', 'AFFILIATE_RESPONSE', 'REPORT_STATUS_UPDATE'] 
  }).notNull(),
  title: text('title').notNull(),
  message: text('message').notNull(),
  data: text('data'), // JSON string for additional notification data
  isRead: integer('is_read', { mode: 'boolean' }).default(false).notNull(),
  actionUrl: text('action_url'), // URL to navigate when notification is clicked
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`(cast(strftime('%s', 'now') as int))`).notNull(),
}, (table) => ({
  userIdx: index('notifications_user_idx').on(table.userId),
  typeIdx: index('notifications_type_idx').on(table.type),
  isReadIdx: index('notifications_read_idx').on(table.isRead),
  createdAtIdx: index('notifications_created_at_idx').on(table.createdAt),
  // Composite indexes for common query patterns
  userReadCreatedIdx: index('notifications_user_read_created_idx').on(table.userId, table.isRead, table.createdAt),
  userTypeCreatedIdx: index('notifications_user_type_created_idx').on(table.userId, table.type, table.createdAt),
}));

// Notification preferences table for user-specific notification settings
export const notificationPreferences = sqliteTable('notification_preferences', {
  id: text('id').primaryKey().default(sql`(lower(hex(randomblob(16))))`),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  type: text('type', { 
    enum: ['POST_LIKE', 'POST_COMMENT', 'COMMENT_REPLY', 'WARDROBE_NEW', 'ANNOUNCEMENT', 'SYSTEM_ALERT', 'MODERATION_ACTION', 'AFFILIATE_RESPONSE', 'REPORT_STATUS_UPDATE'] 
  }).notNull(),
  enabled: integer('enabled', { mode: 'boolean' }).default(true).notNull(),
  inApp: integer('in_app', { mode: 'boolean' }).default(true).notNull(),
  email: integer('email', { mode: 'boolean' }).default(false).notNull(), // For future email notifications
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`(cast(strftime('%s', 'now') as int))`).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).default(sql`(cast(strftime('%s', 'now') as int))`).notNull(),
}, (table) => ({
  userIdx: index('notification_preferences_user_idx').on(table.userId),
  typeIdx: index('notification_preferences_type_idx').on(table.type),
  // Unique constraint to prevent duplicate preferences for same user/type
  userTypeUnique: unique('notification_preferences_user_type_unique').on(table.userId, table.type),
}));

// Type exports for TypeScript
export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Post = typeof posts.$inferSelect;
export type NewPost = typeof posts.$inferInsert;
export type Announcement = typeof announcements.$inferSelect;
export type NewAnnouncement = typeof announcements.$inferInsert;
export type ClosetItem = typeof closetItems.$inferSelect;
export type NewClosetItem = typeof closetItems.$inferInsert;
export type ClosetItemDetail = typeof closetItemDetails.$inferSelect;
export type NewClosetItemDetail = typeof closetItemDetails.$inferInsert;
export type SimilarItem = typeof similarItems.$inferSelect;
export type NewSimilarItem = typeof similarItems.$inferInsert;
export type Comment = typeof comments.$inferSelect;
export type NewComment = typeof comments.$inferInsert;
export type Like = typeof likes.$inferSelect;
export type NewLike = typeof likes.$inferInsert;
export type SavedItem = typeof savedItems.$inferSelect;
export type NewSavedItem = typeof savedItems.$inferInsert;
export type Report = typeof reports.$inferSelect;
export type NewReport = typeof reports.$inferInsert;
export type AffiliateInquiry = typeof affiliateInquiries.$inferSelect;
export type NewAffiliateInquiry = typeof affiliateInquiries.$inferInsert;
export type SiteSetting = typeof siteSettings.$inferSelect;
export type NewSiteSetting = typeof siteSettings.$inferInsert;
export type Notification = typeof notifications.$inferSelect;
export type NewNotification = typeof notifications.$inferInsert;
export type NotificationPreference = typeof notificationPreferences.$inferSelect;
export type NewNotificationPreference = typeof notificationPreferences.$inferInsert;
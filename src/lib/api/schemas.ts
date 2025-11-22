import { z } from 'zod';

/**
 * Common validation schemas for API endpoints
 */

// Basic types
export const IdSchema = z.string().min(1, 'ID is required');
export const EmailSchema = z.string().email('Invalid email format');
export const UrlSchema = z.string().url('Invalid URL format');
export const DateTimeSchema = z.string().datetime('Invalid datetime format');

// Pagination schema
export const PaginationSchema = z.object({
  page: z.number().int().min(1).default(1),
  limit: z.number().int().min(1).max(100).default(20),
  sortBy: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

// Query parameter schema for lists
export const ListQuerySchema = PaginationSchema.extend({
  search: z.string().optional(),
  category: z.string().optional(),
  tags: z.array(z.string()).optional(),
});


/**
 * Post Schemas
 */
export const CreatePostSchema = z.object({
  title: z.string().min(1, 'Title is required').max(255, 'Title too long'),
  content: z.string().min(1, 'Content is required'),
  excerpt: z.string().max(500, 'Excerpt too long').optional(),
  type: z.enum(['post', 'announcement', 'course']).default('post'),
  status: z.enum(['draft', 'published', 'archived']).default('draft'),
  isPinned: z.boolean().default(false),
  tags: z.array(z.string().max(30, 'Tag too long')).max(10, 'Too many tags').optional(),
});

export const UpdatePostSchema = CreatePostSchema.partial();

export const PostQuerySchema = ListQuerySchema.extend({
  type: z.enum(['post', 'announcement', 'course']).optional(),
  status: z.enum(['draft', 'published', 'archived']).optional(),
  authorId: IdSchema.optional(),
  isPinned: z.boolean().optional(),
});

/**
 * Closet Item Schemas
 */
export const CreateClosetItemSchema = z.object({
  title: z.string().min(1, 'Title is required').max(255, 'Title too long'),
  description: z.string().max(1000, 'Description too long').optional(),
  images: z.array(UrlSchema).min(1, 'At least one image is required').max(5, 'Too many images'),
  category: z.enum([
    'outfit', 'top', 'bottom', 'dress', 'outerwear', 
    'shoes', 'accessories', 'bag', 'jewelry'
  ]),
  season: z.enum(['spring', 'summer', 'fall', 'winter', 'all']).default('all'),
  brand: z.string().max(50, 'Brand name too long').optional(),
  price: z.string().max(20, 'Price text too long').optional(),
  purchaseUrl: UrlSchema.optional(),
  tags: z.array(z.string().max(30, 'Tag too long')).max(10, 'Too many tags').optional(),
  isPublic: z.boolean().default(true),
});

export const UpdateClosetItemSchema = CreateClosetItemSchema.partial();

export const ClosetItemQuerySchema = ListQuerySchema.extend({
  category: z.enum([
    'outfit', 'top', 'bottom', 'dress', 'outerwear', 
    'shoes', 'accessories', 'bag', 'jewelry'
  ]).optional(),
  season: z.enum(['spring', 'summer', 'fall', 'winter', 'all']).optional(),
  ownerId: IdSchema.optional(),
  isPublic: z.boolean().optional(),
  brand: z.string().optional(),
});

/**
 * Comment Schemas
 */
export const CreateCommentSchema = z.object({
  content: z.string().min(1, 'Content is required').max(1000, 'Comment too long'),
  postId: IdSchema.optional(),
  closetItemId: IdSchema.optional(),
  parentCommentId: IdSchema.optional(),
}).refine(
  (data) => data.postId || data.closetItemId,
  {
    message: 'Comment must be associated with either a post or closet item',
    path: ['postId'],
  }
);

export const UpdateCommentSchema = z.object({
  content: z.string().min(1, 'Content is required').max(1000, 'Comment too long'),
});

export const CommentQuerySchema = ListQuerySchema.extend({
  postId: IdSchema.optional(),
  closetItemId: IdSchema.optional(),
  authorId: IdSchema.optional(),
});

/**
 * User Schemas
 */
export const UpdateUserProfileSchema = z.object({
  username: z.string().min(3, 'Username must be at least 3 characters').max(50, 'Username too long').optional(),
  displayName: z.string().max(100, 'Display name too long').optional(),
  bio: z.string().max(500, 'Bio too long').optional(),
  profileImage: UrlSchema.optional(),
});

export const UserQuerySchema = ListQuerySchema.extend({
  role: z.enum(['admin', 'moderator', 'user']).optional(),
  isActive: z.boolean().optional(),
});

/**
 * Like Schemas
 */
export const LikeActionSchema = z.object({
  targetType: z.enum(['post', 'closetItem', 'comment']),
  targetId: IdSchema,
});

/**
 * Saved Item Schemas
 */
export const SaveItemSchema = z.object({
  postId: IdSchema.optional(),
  closetItemId: IdSchema.optional(),
  collection: z.string().max(50, 'Collection name too long').default('default'),
}).refine(
  (data) => data.postId || data.closetItemId,
  {
    message: 'Must specify either postId or closetItemId',
    path: ['postId'],
  }
);

export const SavedItemQuerySchema = ListQuerySchema.extend({
  collection: z.string().optional(),
  type: z.enum(['post', 'closetItem']).optional(),
});

/**
 * Activity Schemas
 */
export const ActivityQuerySchema = ListQuerySchema.extend({
  action: z.enum(['view', 'like', 'comment', 'save', 'share', 'create', 'update', 'delete']).optional(),
  targetType: z.enum(['post', 'closet_item', 'comment', 'user']).optional(),
  userId: IdSchema.optional(),
});

/**
 * Search Schemas
 */
export const GlobalSearchSchema = z.object({
  query: z.string().min(1, 'Search query is required').max(100, 'Query too long'),
  type: z.enum(['all', 'posts', 'closetItems', 'users']).default('all'),
  filters: z.object({
    category: z.string().optional(),
    tags: z.array(z.string()).optional(),
    dateRange: z.object({
      from: DateTimeSchema.optional(),
      to: DateTimeSchema.optional(),
    }).optional(),
  }).optional(),
}).merge(PaginationSchema);

/**
 * File Upload Schemas
 */
export const FileUploadSchema = z.object({
  type: z.enum(['image', 'avatar']),
  maxSize: z.number().default(5 * 1024 * 1024), // 5MB default
  allowedTypes: z.array(z.string()).default(['image/jpeg', 'image/png', 'image/webp']),
});

/**
 * Admin Schemas
 */
export const AdminUserUpdateSchema = z.object({
  role: z.enum(['admin', 'moderator', 'user']).optional(),
  isActive: z.boolean().optional(),
});

export const AdminPostModerationSchema = z.object({
  action: z.enum(['approve', 'reject', 'flag']),
  reason: z.string().max(500, 'Reason too long').optional(),
});

/**
 * Type exports for TypeScript
 */

export type CreatePostInput = z.infer<typeof CreatePostSchema>;
export type UpdatePostInput = z.infer<typeof UpdatePostSchema>;
export type PostQueryInput = z.infer<typeof PostQuerySchema>;

export type CreateClosetItemInput = z.infer<typeof CreateClosetItemSchema>;
export type UpdateClosetItemInput = z.infer<typeof UpdateClosetItemSchema>;
export type ClosetItemQueryInput = z.infer<typeof ClosetItemQuerySchema>;

export type CreateCommentInput = z.infer<typeof CreateCommentSchema>;
export type UpdateCommentInput = z.infer<typeof UpdateCommentSchema>;
export type CommentQueryInput = z.infer<typeof CommentQuerySchema>;

export type UpdateUserProfileInput = z.infer<typeof UpdateUserProfileSchema>;
export type UserQueryInput = z.infer<typeof UserQuerySchema>;

export type LikeActionInput = z.infer<typeof LikeActionSchema>;
export type SaveItemInput = z.infer<typeof SaveItemSchema>;
export type SavedItemQueryInput = z.infer<typeof SavedItemQuerySchema>;

export type ActivityQueryInput = z.infer<typeof ActivityQuerySchema>;
export type GlobalSearchInput = z.infer<typeof GlobalSearchSchema>;
export type FileUploadInput = z.infer<typeof FileUploadSchema>;

export type AdminUserUpdateInput = z.infer<typeof AdminUserUpdateSchema>;
export type AdminPostModerationInput = z.infer<typeof AdminPostModerationSchema>;
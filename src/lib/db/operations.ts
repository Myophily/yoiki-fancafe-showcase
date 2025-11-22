import { eq, and, or, desc, asc, count, like, gte, lte, isNull, isNotNull, sql, inArray } from 'drizzle-orm';
import { getDb, posts, closetItems, closetItemDetails, similarItems, users, comments, likes, savedItems, reports, announcements, affiliateInquiries, notifications, notificationPreferences } from './index';
import { extractFirstImageFromHTML, extractImagesFromHTMLWithLimit } from '@/lib/images';
import { createClerkClient } from '@clerk/nextjs/server';
import type { 
  NewPost, NewClosetItem, NewClosetItemDetail, NewSimilarItem, NewComment, NewLike, NewSavedItem, NewReport, NewAnnouncement, NewAffiliateInquiry, NewNotification, NewNotificationPreference
} from './schema';


/**
 * Post Operations
 */
export const postOperations = {
  // Get posts with filtering and pagination
  async getPosts(filters?: {
    type?: 'post' | 'course';
    status?: 'draft' | 'published' | 'archived';
    authorId?: string;
    search?: string;
    tags?: string[];
    popular?: boolean;
    limit?: number;
    offset?: number;
  }) {
    const db = await getDb();
    const conditions = [];

    if (filters?.type) {
      conditions.push(eq(posts.type, filters.type));
    }
    if (filters?.status) {
      conditions.push(eq(posts.status, filters.status));
    }
    if (filters?.authorId) {
      conditions.push(eq(posts.authorId, filters.authorId));
    }
    if (filters?.search) {
      conditions.push(
        or(
          like(posts.title, `%${filters.search}%`),
          like(posts.content, `%${filters.search}%`)
        )!
      );
    }

    let query = db
      .select({
        id: posts.id,
        title: posts.title,
        content: posts.content,
        excerpt: posts.excerpt,
        type: posts.type,
        status: posts.status,
        isPinned: posts.isPinned,
        authorId: posts.authorId,
        tags: posts.tags,
        viewCount: posts.viewCount,
        likeCount: posts.likeCount,
        commentCount: posts.commentCount,
        createdAt: posts.createdAt,
        updatedAt: posts.updatedAt,
        author: {
          id: users.id,
          displayName: users.displayName,
          username: users.username,
          profileImage: users.profileImage,
        },
      })
      .from(posts)
      .leftJoin(users, eq(posts.authorId, users.id))
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(
        desc(posts.isPinned), 
        filters?.popular 
          ? desc(sql`(${posts.likeCount} + ${posts.commentCount} + ${posts.viewCount} / 10)`)
          : desc(posts.createdAt)
      );

    if (filters?.limit) {
      query = query.limit(filters.limit) as any;
    }
    if (filters?.offset) {
      query = query.offset(filters.offset) as any;
    }

    const results = await query;
    
    // Extract thumbnails from post content and add to results
    return results.map(post => {
      const firstImage = extractFirstImageFromHTML(post.content);
      return {
        ...post,
        images: firstImage ? [firstImage] : []
      };
    });
  },

  // Get a single post by ID
  async getPostById(postId: string) {
    const db = await getDb();
    const [post] = await db
      .select({
        id: posts.id,
        title: posts.title,
        content: posts.content,
        excerpt: posts.excerpt,
        type: posts.type,
        status: posts.status,
        isPinned: posts.isPinned,
        authorId: posts.authorId,
        tags: posts.tags,
        viewCount: posts.viewCount,
        likeCount: posts.likeCount,
        commentCount: posts.commentCount,
        createdAt: posts.createdAt,
        updatedAt: posts.updatedAt,
        author: {
          id: users.id,
          displayName: users.displayName,
          username: users.username,
          profileImage: users.profileImage,
        },
      })
      .from(posts)
      .leftJoin(users, eq(posts.authorId, users.id))
      .where(eq(posts.id, postId))
      .limit(1);
    
    if (!post) return null;
    
    // Extract thumbnails from post content
    const firstImage = extractFirstImageFromHTML(post.content);
    return {
      ...post,
      images: firstImage ? [firstImage] : []
    };
  },

  // Create a new post
  async createPost(postData: NewPost) {
    const db = await getDb();
    const [post] = await db.insert(posts).values(postData).returning();
    return post;
  },

  // Increment view count
  async incrementViewCount(postId: string) {
    const db = await getDb();
    const [updatedPost] = await db
      .update(posts)
      .set({ 
        viewCount: sql`${posts.viewCount} + 1`,
        updatedAt: new Date()
      })
      .where(eq(posts.id, postId))
      .returning();
    return updatedPost;
  },

  // Update a post (with authorization check)
  async updatePost(postId: string, userId: string, updates: Partial<NewPost>, userRole?: string) {
    const db = await getDb();
    
    // Get the post first to check ownership
    const [existingPost] = await db
      .select({ authorId: posts.authorId })
      .from(posts)
      .where(eq(posts.id, postId))
      .limit(1);

    if (!existingPost) {
      throw new Error('Post not found');
    }

    // Check if user can edit (owner or admin/moderator)
    const canEdit = existingPost.authorId === userId || 
                   userRole === 'admin' || userRole === 'moderator';
    
    if (!canEdit) {
      throw new Error('Unauthorized to edit this post');
    }

    const updateData = { ...updates, updatedAt: new Date() };

    const [updatedPost] = await db
      .update(posts)
      .set(updateData)
      .where(eq(posts.id, postId))
      .returning();

    return updatedPost;
  },

  // Delete a post (with authorization check)
  async deletePost(postId: string, userId: string, userRole?: string) {
    const db = await getDb();
    
    // Get the post first to check ownership
    const [existingPost] = await db
      .select({ authorId: posts.authorId })
      .from(posts)
      .where(eq(posts.id, postId))
      .limit(1);

    if (!existingPost) {
      throw new Error('Post not found');
    }

    // Check if user can delete (owner or admin/moderator)
    const canDelete = existingPost.authorId === userId || 
                     userRole === 'admin' || userRole === 'moderator';
    
    if (!canDelete) {
      throw new Error('Unauthorized to delete this post');
    }

    const [deletedPost] = await db
      .delete(posts)
      .where(eq(posts.id, postId))
      .returning();
    return deletedPost;
  },
};

/**
 * Announcement Operations
 */
export const announcementOperations = {
  // Get announcements with filtering and pagination
  async getAnnouncements(filters?: {
    limit?: number;
    offset?: number;
    prioritizeRecency?: boolean;
  }) {
    const db = await getDb();
    
    let query = db
      .select({
        id: announcements.id,
        title: announcements.title,
        content: announcements.content,
        isPinned: announcements.isPinned,
        createdAt: announcements.createdAt,
        updatedAt: announcements.updatedAt,
      })
      .from(announcements);
    
    // If prioritizeRecency is true, order only by updatedAt (most recent first)
    // Otherwise, order by isPinned first, then updatedAt
    if (filters?.prioritizeRecency) {
      query = query.orderBy(desc(announcements.updatedAt));
    } else {
      query = query.orderBy(desc(announcements.isPinned), desc(announcements.updatedAt));
    }

    if (filters?.limit) {
      query = query.limit(filters.limit) as any;
    }
    if (filters?.offset) {
      query = query.offset(filters.offset) as any;
    }

    return await query;
  },

  // Get most recent announcement for home page
  async getMostRecentAnnouncement() {
    const db = await getDb();
    
    const [announcement] = await db
      .select({
        id: announcements.id,
        title: announcements.title,
        content: announcements.content,
        isPinned: announcements.isPinned,
        createdAt: announcements.createdAt,
        updatedAt: announcements.updatedAt,
      })
      .from(announcements)
      .orderBy(desc(announcements.updatedAt))
      .limit(1);

    return announcement || null;
  },

  // Get a single announcement by ID
  async getAnnouncementById(announcementId: string) {
    const db = await getDb();
    const [announcement] = await db
      .select({
        id: announcements.id,
        title: announcements.title,
        content: announcements.content,
        isPinned: announcements.isPinned,
        createdAt: announcements.createdAt,
        updatedAt: announcements.updatedAt,
      })
      .from(announcements)
      .where(eq(announcements.id, announcementId))
      .limit(1);
    return announcement;
  },

  // Create a new announcement
  async createAnnouncement(announcementData: NewAnnouncement) {
    const db = await getDb();
    const [announcement] = await db.insert(announcements).values(announcementData).returning();
    return announcement;
  },

  // Update an announcement
  async updateAnnouncement(announcementId: string, updates: Partial<NewAnnouncement>) {
    const db = await getDb();
    const [updatedAnnouncement] = await db
      .update(announcements)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(announcements.id, announcementId))
      .returning();
    return updatedAnnouncement;
  },

  // Delete an announcement
  async deleteAnnouncement(announcementId: string) {
    const db = await getDb();
    const [deletedAnnouncement] = await db
      .delete(announcements)
      .where(eq(announcements.id, announcementId))
      .returning();
    return deletedAnnouncement;
  },
};

/**
 * Closet Item Operations
 */
export const closetOperations = {
  // Get closet items with filtering
  async getClosetItems(filters?: {
    season?: string;
    isPublic?: boolean;
    search?: string;
    limit?: number;
    offset?: number;
  }) {
    const db = await getDb();
    const conditions = [];

    if (filters?.season) {
      // Handle multiple seasons (comma-separated) with OR logic
      const seasons = filters.season.split(',').map(s => s.trim()).filter(Boolean);
      if (seasons.length === 1) {
        conditions.push(eq(closetItems.season, seasons[0] as any));
      } else if (seasons.length > 1) {
        conditions.push(inArray(closetItems.season, seasons as any));
      }
    }
    if (filters?.isPublic !== undefined) {
      conditions.push(eq(closetItems.isPublic, filters.isPublic));
    }
    if (filters?.search) {
      conditions.push(
        or(
          like(closetItems.title, `%${filters.search}%`),
          like(closetItems.description, `%${filters.search}%`)
        )!
      );
    }

    let query = db
      .select({
        id: closetItems.id,
        title: closetItems.title,
        description: closetItems.description,
        images: closetItems.images,
        season: closetItems.season,
        tags: closetItems.tags,
        isPublic: closetItems.isPublic,
        likeCount: closetItems.likeCount,
        saveCount: closetItems.saveCount,
        sourcePlatform: closetItems.sourcePlatform,
        sourceDate: closetItems.sourceDate,
        sourceLink: closetItems.sourceLink,
        createdAt: closetItems.createdAt,
        updatedAt: closetItems.updatedAt,
      })
      .from(closetItems)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(closetItems.createdAt));

    if (filters?.limit) {
      query = query.limit(filters.limit) as any;
    }
    if (filters?.offset) {
      query = query.offset(filters.offset) as any;
    }

    const results = await query;
    
    // Parse JSON fields back to arrays
    return results.map(item => {
      const parsedImages = item.images ? JSON.parse(item.images) : [];
      return {
        ...item,
        images: parsedImages,
        image: parsedImages[0] || '', // Set the first image as the thumbnail
        tags: item.tags ? JSON.parse(item.tags) : [],
        likes: item.likeCount || 0, // Map likeCount to likes for compatibility with ClosetItem interface
      };
    });
  },

  // Create a new closet item
  async createClosetItem(itemData: NewClosetItem) {
    const db = await getDb();
    const [item] = await db.insert(closetItems).values(itemData).returning();
    return item;
  },

  // Get a single closet item with full details including individual clothing items
  async getClosetItemWithDetails(id: string) {
    const db = await getDb();
    
    // Get the main closet item
    const [item] = await db
      .select({
        id: closetItems.id,
        title: closetItems.title,
        description: closetItems.description,
        images: closetItems.images,
        season: closetItems.season,
        tags: closetItems.tags,
        isPublic: closetItems.isPublic,
        likeCount: closetItems.likeCount,
        saveCount: closetItems.saveCount,
        sourcePlatform: closetItems.sourcePlatform,
        sourceDate: closetItems.sourceDate,
        sourceLink: closetItems.sourceLink,
        createdAt: closetItems.createdAt,
        updatedAt: closetItems.updatedAt,
      })
      .from(closetItems)
      .where(eq(closetItems.id, id))
      .limit(1);

    if (!item) {
      return null;
    }

    // Get all individual clothing items for this outfit
    const detailItems = await db
      .select()
      .from(closetItemDetails)
      .where(eq(closetItemDetails.closetItemId, id))
      .orderBy(asc(closetItemDetails.createdAt));

    // Get similar items for any discontinued items
    const itemsWithSimilar = await Promise.all(
      detailItems.map(async (detailItem) => {
        if (detailItem.isDiscontinued) {
          const similar = await db
            .select()
            .from(similarItems)
            .where(eq(similarItems.originalItemId, detailItem.id));
          return { ...detailItem, similarItems: similar };
        }
        return { ...detailItem, similarItems: [] };
      })
    );

    // Parse JSON fields and structure the response
    return {
      ...item,
      images: item.images ? JSON.parse(item.images) : [],
      tags: item.tags ? JSON.parse(item.tags) : [],
      likes: item.likeCount || 0,
      items: {
        all: itemsWithSimilar
      },
      source: item.sourcePlatform ? {
        platform: item.sourcePlatform,
        date: item.sourceDate,
        link: item.sourceLink
      } : null
    };
  },

  // Add individual clothing items to a closet item
  async addClosetItemDetail(detailData: NewClosetItemDetail) {
    const db = await getDb();
    const [detail] = await db.insert(closetItemDetails).values(detailData).returning();
    return detail;
  },

  // Update a closet item detail (with authorization check)
  async updateClosetItemDetail(detailId: string, userId: string, updates: Partial<NewClosetItemDetail>, userRole?: string) {
    const db = await getDb();
    
    // Get the detail item to check ownership through closet item
    const [existingDetail] = await db
      .select({
        id: closetItemDetails.id,
        closetItemId: closetItemDetails.closetItemId,
      })
      .from(closetItemDetails)
      .where(eq(closetItemDetails.id, detailId));
    
    if (!existingDetail) {
      return null;
    }

    // Check if user can edit (admin/moderator can edit any item)
    const canEdit = userRole === 'admin' || userRole === 'moderator';
    
    if (!canEdit) {
      throw new Error('Unauthorized to edit closet item details');
    }

    const [updatedDetail] = await db
      .update(closetItemDetails)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(closetItemDetails.id, detailId))
      .returning();
    return updatedDetail;
  },

  // Delete a closet item detail (with authorization check)
  async deleteClosetItemDetail(detailId: string, userId: string, userRole?: string) {
    const db = await getDb();
    
    // Get the detail item to check ownership through closet item
    const [existingDetail] = await db
      .select({
        id: closetItemDetails.id,
        closetItemId: closetItemDetails.closetItemId,
      })
      .from(closetItemDetails)
      .where(eq(closetItemDetails.id, detailId));
    
    if (!existingDetail) {
      return null;
    }

    // Check if user can delete (admin/moderator can delete any item)
    const canDelete = userRole === 'admin' || userRole === 'moderator';
    
    if (!canDelete) {
      throw new Error('Unauthorized to delete closet item details');
    }

    const [deletedDetail] = await db
      .delete(closetItemDetails)
      .where(eq(closetItemDetails.id, detailId))
      .returning();
    return deletedDetail;
  },

  // Add similar item for a discontinued product
  async addSimilarItem(similarData: NewSimilarItem) {
    const db = await getDb();
    const [similar] = await db.insert(similarItems).values(similarData).returning();
    return similar;
  },

  // Update a similar item (with authorization check)
  async updateSimilarItem(similarItemId: string, userId: string, updates: Partial<NewSimilarItem>, userRole?: string) {
    const db = await getDb();
    
    // Get the similar item to check if it exists
    const [existingSimilarItem] = await db
      .select({
        id: similarItems.id,
        originalItemId: similarItems.originalItemId,
      })
      .from(similarItems)
      .where(eq(similarItems.id, similarItemId));
    
    if (!existingSimilarItem) {
      return null;
    }

    // Check if user can edit (admin/moderator can edit any similar item)
    const canEdit = userRole === 'admin' || userRole === 'moderator';
    
    if (!canEdit) {
      throw new Error('Unauthorized to edit similar items');
    }

    const [updatedSimilarItem] = await db
      .update(similarItems)
      .set(updates)
      .where(eq(similarItems.id, similarItemId))
      .returning();
    return updatedSimilarItem;
  },

  // Delete a similar item (with authorization check)
  async deleteSimilarItem(similarItemId: string, userId: string, userRole?: string) {
    const db = await getDb();
    
    // Get the similar item to check if it exists
    const [existingSimilarItem] = await db
      .select({
        id: similarItems.id,
        originalItemId: similarItems.originalItemId,
      })
      .from(similarItems)
      .where(eq(similarItems.id, similarItemId));
    
    if (!existingSimilarItem) {
      return null;
    }

    // Check if user can delete (admin/moderator can delete any similar item)
    const canDelete = userRole === 'admin' || userRole === 'moderator';
    
    if (!canDelete) {
      throw new Error('Unauthorized to delete similar items');
    }

    const [deletedSimilarItem] = await db
      .delete(similarItems)
      .where(eq(similarItems.id, similarItemId))
      .returning();
    return deletedSimilarItem;
  },

  // Update closet item with source information
  async updateClosetItemSource(id: string, sourceData: {
    sourcePlatform?: string;
    sourceDate?: string;
    sourceLink?: string;
  }) {
    const db = await getDb();
    const [updated] = await db
      .update(closetItems)
      .set({ ...sourceData, updatedAt: new Date() })
      .where(eq(closetItems.id, id))
      .returning();
    return updated;
  },

  // Get discontinued closet item details for admin dropdown
  async getDiscontinuedItems() {
    const db = await getDb();
    
    const discontinuedItems = await db
      .select({
        id: closetItemDetails.id,
        name: closetItemDetails.name,
        category: closetItemDetails.category,
        brand: closetItemDetails.brand,
        image: closetItemDetails.image,
        createdAt: closetItemDetails.createdAt,
        closetItem: {
          id: closetItems.id,
          title: closetItems.title,
          images: closetItems.images,
        },
      })
      .from(closetItemDetails)
      .innerJoin(closetItems, eq(closetItemDetails.closetItemId, closetItems.id))
      .where(eq(closetItemDetails.isDiscontinued, true))
      .orderBy(desc(closetItemDetails.createdAt));

    // Parse JSON fields and format for dropdown
    return discontinuedItems.map(item => ({
      ...item,
      closetItem: {
        ...item.closetItem,
        images: item.closetItem.images ? JSON.parse(item.closetItem.images) : [],
      }
    }));
  },

  // Update a closet item (with authorization check)
  async updateClosetItem(closetItemId: string, userId: string, updates: Partial<NewClosetItem>, userRole?: string) {
    const db = await getDb();
    
    // Check if user can edit (admin/moderator can edit any closet item)
    const canEdit = userRole === 'admin' || userRole === 'moderator';
    
    if (!canEdit) {
      throw new Error('Unauthorized to edit closet items');
    }

    const [updatedClosetItem] = await db
      .update(closetItems)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(closetItems.id, closetItemId))
      .returning();
    return updatedClosetItem;
  },

  // Delete a closet item (with authorization check)
  async deleteClosetItem(closetItemId: string, userId: string, userRole?: string) {
    const db = await getDb();
    
    // Check if user can delete (admin/moderator can delete any closet item)
    const canDelete = userRole === 'admin' || userRole === 'moderator';
    
    if (!canDelete) {
      throw new Error('Unauthorized to delete closet items');
    }

    const [deletedClosetItem] = await db
      .delete(closetItems)
      .where(eq(closetItems.id, closetItemId))
      .returning();
    return deletedClosetItem;
  },
};

/**
 * User Operations
 */
export const userOperations = {
  // Create or sync user from Clerk
  async syncUser(clerkUser: {
    id: string;
    email: string;
    username?: string;
    displayName?: string;
    profileImage?: string;
  }) {
    try {
      const db = await getDb();
      
      // Try to update existing user first
      const [existingUser] = await db
        .select()
        .from(users)
        .where(eq(users.id, clerkUser.id))
        .limit(1);

      if (existingUser) {
        // Update existing user
        const [updatedUser] = await db
          .update(users)
          .set({
            email: clerkUser.email,
            username: clerkUser.username,
            displayName: clerkUser.displayName,
            profileImage: clerkUser.profileImage,
            updatedAt: new Date(),
          })
          .where(eq(users.id, clerkUser.id))
          .returning();
        return updatedUser;
      } else {
        // Create new user
        const [newUser] = await db
          .insert(users)
          .values({
            id: clerkUser.id,
            email: clerkUser.email,
            username: clerkUser.username,
            displayName: clerkUser.displayName,
            profileImage: clerkUser.profileImage,
            role: 'user',
          })
          .returning();
        return newUser;
      }
    } catch (error) {
      console.error('❌ Database error in syncUser:', error);
      throw error;
    }
  },

  // Get user profile by ID
  async getUserProfile(userId: string) {
    const db = await getDb();
    const [user] = await db
      .select({
        id: users.id,
        email: users.email,
        username: users.username,
        displayName: users.displayName,
        profileImage: users.profileImage,
        bio: users.bio,
        role: users.role,
        isActive: users.isActive,
        createdAt: users.createdAt,
        updatedAt: users.updatedAt,
      })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);
    return user;
  },

  // Update user profile
  async updateUserProfile(userId: string, updates: {
    displayName?: string;
    bio?: string;
  }) {
    const db = await getDb();
    const [updatedUser] = await db
      .update(users)
      .set({
        ...updates,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId))
      .returning();
    return updatedUser;
  },

  // Get user statistics
  async getUserStats(userId: string) {
    const db = await getDb();
    
    const [postCount] = await db
      .select({ count: sql`count(*)`.mapWith(Number) })
      .from(posts)
      .where(and(eq(posts.authorId, userId), eq(posts.status, 'published')));

    const [closetItemCount] = await db
      .select({ count: sql`count(*)`.mapWith(Number) })
      .from(closetItems)
      .where(eq(closetItems.isPublic, true));

    const [commentCount] = await db
      .select({ count: sql`count(*)`.mapWith(Number) })
      .from(comments)
      .where(eq(comments.authorId, userId));

    const [likesReceived] = await db
      .select({ count: sql`count(*)`.mapWith(Number) })
      .from(likes)
      .leftJoin(posts, eq(likes.postId, posts.id))
      .where(eq(posts.authorId, userId));

    return {
      posts: postCount.count,
      closetItems: closetItemCount.count,
      comments: commentCount.count,
      likesReceived: likesReceived.count,
    };
  },

  // Update user role (admin only operation)
  async updateUserRole(userId: string, newRole: 'admin' | 'moderator' | 'user', updatedBy: string) {
    const db = await getDb();
    
    // Verify the updater has permission to change roles
    const [updater] = await db
      .select({ role: users.role })
      .from(users)
      .where(eq(users.id, updatedBy))
      .limit(1);
    
    if (!updater || (updater.role !== 'admin' && newRole !== 'user')) {
      throw new Error('권한이 없습니다. 관리자만 역할을 변경할 수 있습니다.');
    }
    
    const [updatedUser] = await db
      .update(users)
      .set({
        role: newRole,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId))
      .returning();
    
    return updatedUser;
  },

  // Get user role from database
  async getUserRole(userId: string) {
    const db = await getDb();
    const [user] = await db
      .select({ role: users.role })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);
    
    return user?.role || 'user';
  },

  // Check if user exists in database
  async userExists(userId: string) {
    const db = await getDb();
    const [user] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);
    
    return !!user;
  },

  // Sync user role with Clerk metadata (for consistency)
  async syncRoleWithClerk(userId: string, clerkUpdateFn?: (role: string) => Promise<void>) {
    try {
      const userRole = await this.getUserRole(userId);
      
      if (clerkUpdateFn) {
        // Map database role to Clerk role format
        const clerkRole = userRole === 'user' ? 'general' : userRole;
        await clerkUpdateFn(clerkRole);
      }
      
      return userRole;
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.error('Failed to sync role with Clerk:', error);
      }
      throw error;
    }
  },

  // Comprehensive profile sync with conflict resolution
  async syncProfileWithClerk(userId: string, clerkData: {
    email?: string;
    username?: string;
    displayName?: string;
    profileImage?: string;
  }, options: {
    strategy?: 'clerk-wins' | 'database-wins' | 'merge';
    updateClerk?: boolean;
  } = { strategy: 'merge', updateClerk: false }) {
    const db = await getDb();
    
    try {
      // Get current database user
      const currentUser = await this.getUserProfile(userId);
      
      if (!currentUser) {
        // User doesn't exist, create new user
        return this.syncUser({
          id: userId,
          email: clerkData.email || '',
          username: clerkData.username,
          displayName: clerkData.displayName,
          profileImage: clerkData.profileImage,
        });
      }

      // Determine what to update based on strategy
      let updates: any = {};
      
      switch (options.strategy) {
        case 'clerk-wins':
          // Clerk data overrides database
          updates = {
            ...clerkData,
            updatedAt: new Date(),
          };
          break;
          
        case 'database-wins':
          // Keep database data, only update if database field is empty
          updates = {
            email: currentUser.email || clerkData.email,
            username: currentUser.username || clerkData.username,
            displayName: currentUser.displayName || clerkData.displayName,
            profileImage: currentUser.profileImage || clerkData.profileImage,
            updatedAt: new Date(),
          };
          break;
          
        case 'merge':
        default:
          // Merge with preference for non-empty values
          updates = {
            email: clerkData.email || currentUser.email,
            username: clerkData.username || currentUser.username,
            displayName: clerkData.displayName || currentUser.displayName,
            // For profile image, prefer database Base64 over Clerk URL
            profileImage: currentUser.profileImage || clerkData.profileImage,
            updatedAt: new Date(),
          };
          break;
      }

      // Update database
      const [updatedUser] = await db
        .update(users)
        .set(updates)
        .where(eq(users.id, userId))
        .returning();

      return updatedUser;
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.error('Profile sync failed:', error);
      }
      throw error;
    }
  },

  // Get profile differences between Clerk and database
  async getProfileDifferences(userId: string, clerkData: {
    email?: string;
    username?: string;
    displayName?: string;
    profileImage?: string;
  }) {
    const databaseUser = await this.getUserProfile(userId);
    
    if (!databaseUser) {
      return {
        needsSync: true,
        differences: {
          email: clerkData.email,
          username: clerkData.username,
          displayName: clerkData.displayName,
          profileImage: clerkData.profileImage,
        },
        isNewUser: true,
      };
    }

    const differences: any = {};
    let needsSync = false;

    if (clerkData.email && clerkData.email !== databaseUser.email) {
      differences.email = { clerk: clerkData.email, database: databaseUser.email };
      needsSync = true;
    }

    if (clerkData.username && clerkData.username !== databaseUser.username) {
      differences.username = { clerk: clerkData.username, database: databaseUser.username };
      needsSync = true;
    }

    if (clerkData.displayName && clerkData.displayName !== databaseUser.displayName) {
      differences.displayName = { clerk: clerkData.displayName, database: databaseUser.displayName };
      needsSync = true;
    }

    // For profile image, only flag difference if database doesn't have one
    if (clerkData.profileImage && !databaseUser.profileImage) {
      differences.profileImage = { clerk: clerkData.profileImage, database: null };
      needsSync = true;
    }

    return {
      needsSync,
      differences,
      isNewUser: false,
    };
  },

  // Update last sync timestamp
  async updateLastSync(userId: string) {
    const db = await getDb();
    await db
      .update(users)
      .set({ updatedAt: new Date() })
      .where(eq(users.id, userId));
  },

  // Get all user IDs for broadcasting notifications
  async getAllUserIds() {
    const db = await getDb();
    const userList = await db
      .select({ id: users.id })
      .from(users);
    return userList.map(user => user.id);
  },

  // Get users by role for role-based notifications
  async getUsersByRole(role: 'admin' | 'moderator' | 'user') {
    const db = await getDb();
    const userList = await db
      .select({ id: users.id, displayName: users.displayName, email: users.email })
      .from(users)
      .where(eq(users.role, role));
    return userList;
  },

  // Get users by multiple roles (e.g., both admin and moderator)
  async getUsersByRoles(roles: ('admin' | 'moderator' | 'user')[]) {
    const db = await getDb();
    const userList = await db
      .select({ id: users.id, displayName: users.displayName, email: users.email })
      .from(users)
      .where(inArray(users.role, roles));
    return userList;
  },

  // Helper function to sync database profile changes to Clerk
  async syncProfileToClerk(userId: string, updates: {
    displayName?: string;
    profileImage?: string;
  }) {
    try {
      const clerkClient = createClerkClient({
        secretKey: process.env.CLERK_SECRET_KEY,
      });

      const clerkUpdates: any = {};

      // Map displayName to Clerk's firstName/lastName format
      if (updates.displayName) {
        const nameParts = updates.displayName.trim().split(' ');
        if (nameParts.length === 1) {
          clerkUpdates.firstName = nameParts[0];
          clerkUpdates.lastName = null;
        } else {
          clerkUpdates.firstName = nameParts[0];
          clerkUpdates.lastName = nameParts.slice(1).join(' ');
        }
      }

      // Only sync profile image if it's a base64 data URL (user-uploaded)
      // Skip Clerk URLs to avoid circular updates
      if (updates.profileImage && updates.profileImage.startsWith('data:')) {
        // For profile images, we'll let Clerk handle this through the frontend
        // since the backend SDK requires a File object
      }

      // Only update Clerk if we have changes to sync
      if (Object.keys(clerkUpdates).length > 0) {
        await clerkClient.users.updateUser(userId, clerkUpdates);
      }

      return { success: true };
    } catch (error) {
      console.error('Failed to sync profile to Clerk:', error);
      // Don't throw error - this is a secondary operation
      return { success: false, error: error instanceof Error ? error.message : String(error) };
    }
  },
};


/**
 * Comment Operations
 */
export const commentOperations = {
  // Get comments for a post or closet item with nested replies
  async getComments(targetType: 'post' | 'closetItem', targetId: string, filters?: {
    parentId?: string;
    limit?: number;
    offset?: number;
  }) {
    const db = await getDb();
    
    // If requesting a specific parent's replies, return flat structure (for nested replies)
    if (filters?.parentId) {
      const conditions = [];
      if (targetType === 'post') {
        conditions.push(eq(comments.postId, targetId));
      } else {
        conditions.push(eq(comments.closetItemId, targetId));
      }
      conditions.push(eq(comments.parentCommentId, filters.parentId));
      
      let query = db
        .select({
          id: comments.id,
          content: comments.content,
          authorId: comments.authorId,
          postId: comments.postId,
          closetItemId: comments.closetItemId,
          parentCommentId: comments.parentCommentId,
          isEdited: comments.isEdited,
          likeCount: comments.likeCount,
          createdAt: comments.createdAt,
          updatedAt: comments.updatedAt,
          author: {
            id: users.id,
            displayName: users.displayName,
            username: users.username,
            profileImage: users.profileImage,
          },
        })
        .from(comments)
        .leftJoin(users, eq(comments.authorId, users.id))
        .where(and(...conditions))
        .orderBy(desc(comments.createdAt));
        
      if (filters?.limit) {
        query = query.limit(filters.limit) as any;
      }
      if (filters?.offset) {
        query = query.offset(filters.offset) as any;
      }
      return await query;
    }
    
    // For top-level comments, fetch with nested replies
    const conditions = [];
    if (targetType === 'post') {
      conditions.push(eq(comments.postId, targetId));
    } else {
      conditions.push(eq(comments.closetItemId, targetId));
    }
    conditions.push(isNull(comments.parentCommentId));
    
    // First, get top-level comments
    let topLevelQuery = db
      .select({
        id: comments.id,
        content: comments.content,
        authorId: comments.authorId,
        postId: comments.postId,
        closetItemId: comments.closetItemId,
        parentCommentId: comments.parentCommentId,
        isEdited: comments.isEdited,
        likeCount: comments.likeCount,
        createdAt: comments.createdAt,
        updatedAt: comments.updatedAt,
        author: {
          id: users.id,
          displayName: users.displayName,
          username: users.username,
          profileImage: users.profileImage,
        },
      })
      .from(comments)
      .leftJoin(users, eq(comments.authorId, users.id))
      .where(and(...conditions))
      .orderBy(desc(comments.createdAt));
      
    if (filters?.limit) {
      topLevelQuery = topLevelQuery.limit(filters.limit) as any;
    }
    if (filters?.offset) {
      topLevelQuery = topLevelQuery.offset(filters.offset) as any;
    }
    
    const topLevelComments = await topLevelQuery;
    
    // For each top-level comment, fetch its replies
    const commentsWithReplies = await Promise.all(
      topLevelComments.map(async (comment) => {
        const replyConditions = [];
        if (targetType === 'post') {
          replyConditions.push(eq(comments.postId, targetId));
        } else {
          replyConditions.push(eq(comments.closetItemId, targetId));
        }
        replyConditions.push(eq(comments.parentCommentId, comment.id));
        
        const replies = await db
          .select({
            id: comments.id,
            content: comments.content,
            authorId: comments.authorId,
            postId: comments.postId,
            closetItemId: comments.closetItemId,
            parentCommentId: comments.parentCommentId,
            isEdited: comments.isEdited,
            likeCount: comments.likeCount,
            createdAt: comments.createdAt,
            updatedAt: comments.updatedAt,
            author: {
              id: users.id,
              displayName: users.displayName,
              username: users.username,
              profileImage: users.profileImage,
            },
          })
          .from(comments)
          .leftJoin(users, eq(comments.authorId, users.id))
          .where(and(...replyConditions))
          .orderBy(comments.createdAt); // Replies in chronological order
        
        return {
          ...comment,
          replies: replies
        };
      })
    );
    
    return commentsWithReplies;
  },

  // Create a new comment
  async createComment(commentData: NewComment) {
    const db = await getDb();
    const [comment] = await db.insert(comments).values(commentData).returning();

    // Update comment count on the target (post or closet item)
    if (comment.postId) {
      await db
        .update(posts)
        .set({ 
          commentCount: sql`${posts.commentCount} + 1`,
          updatedAt: new Date()
        })
        .where(eq(posts.id, comment.postId));
    } else if (comment.closetItemId) {
      await db
        .update(closetItems)
        .set({ 
          updatedAt: new Date()
        })
        .where(eq(closetItems.id, comment.closetItemId));
    }

    return comment;
  },

  // Update a comment (with authorization check)
  async updateComment(commentId: string, userId: string, content: string, userRole?: string) {
    const db = await getDb();
    
    // Get the comment first to check ownership
    const [existingComment] = await db
      .select({ authorId: comments.authorId })
      .from(comments)
      .where(eq(comments.id, commentId))
      .limit(1);

    if (!existingComment) {
      throw new Error('Comment not found');
    }

    // Check if user can edit (owner or admin/moderator)
    const canEdit = existingComment.authorId === userId || 
                   userRole === 'admin' || userRole === 'moderator';
    
    if (!canEdit) {
      throw new Error('Unauthorized to edit this comment');
    }

    const [updatedComment] = await db
      .update(comments)
      .set({ 
        content,
        isEdited: true,
        updatedAt: new Date()
      })
      .where(eq(comments.id, commentId))
      .returning();
    return updatedComment;
  },

  // Soft delete a comment (mark as deleted, keep for integrity)
  async deleteComment(commentId: string, userId: string, userRole?: string) {
    const db = await getDb();
    
    // Get the comment first to check ownership and get target info
    const [comment] = await db
      .select()
      .from(comments)
      .where(eq(comments.id, commentId))
      .limit(1);

    if (!comment) {
      throw new Error('Comment not found');
    }

    // Check if user can delete (owner or admin/moderator)
    const canDelete = comment.authorId === userId || 
                     userRole === 'admin' || userRole === 'moderator';
    
    if (!canDelete) {
      throw new Error('Unauthorized to delete this comment');
    }

    // Soft delete by updating content
    const [deletedComment] = await db
      .update(comments)
      .set({ 
        content: '[삭제된 댓글입니다]',
        updatedAt: new Date()
      })
      .where(eq(comments.id, commentId))
      .returning();

    // Decrease comment count on the target
    if (comment.postId) {
      await db
        .update(posts)
        .set({ 
          commentCount: sql`${posts.commentCount} - 1`,
          updatedAt: new Date()
        })
        .where(eq(posts.id, comment.postId));
    }

    return deletedComment;
  },

  // Get comment replies (nested comments)
  async getCommentReplies(parentCommentId: string, filters?: {
    limit?: number;
    offset?: number;
  }) {
    return this.getComments('post', '', { 
      parentId: parentCommentId,
      ...filters 
    });
  },

  // Get comments by user
  async getUserComments(userId: string, filters?: {
    limit?: number;
    offset?: number;
  }) {
    const db = await getDb();
    
    let query = db
      .select({
        id: comments.id,
        content: comments.content,
        authorId: comments.authorId,
        postId: comments.postId,
        closetItemId: comments.closetItemId,
        parentCommentId: comments.parentCommentId,
        isEdited: comments.isEdited,
        likeCount: comments.likeCount,
        createdAt: comments.createdAt,
        updatedAt: comments.updatedAt,
        post: {
          id: posts.id,
          title: posts.title,
        },
      })
      .from(comments)
      .leftJoin(posts, eq(comments.postId, posts.id))
      .where(eq(comments.authorId, userId))
      .orderBy(desc(comments.createdAt));

    if (filters?.limit) {
      query = query.limit(filters.limit) as any;
    }
    if (filters?.offset) {
      query = query.offset(filters.offset) as any;
    }

    return await query;
  },
};

/**
 * Admin Operations
 */
export const adminOperations = {
  // Get all reports with filtering
  async getReports(filters?: {
    status?: 'pending' | 'reviewing' | 'resolved' | 'dismissed';
    targetType?: 'post' | 'closet_item' | 'comment' | 'user';
    reviewerId?: string;
    limit?: number;
    offset?: number;
  }) {
    const db = await getDb();
    const conditions = [];

    if (filters?.status) {
      conditions.push(eq(reports.status, filters.status));
    }
    if (filters?.targetType) {
      conditions.push(eq(reports.targetType, filters.targetType));
    }
    if (filters?.reviewerId) {
      conditions.push(eq(reports.reviewerId, filters.reviewerId));
    }

    let query = db
      .select({
        id: reports.id,
        targetType: reports.targetType,
        targetId: reports.targetId,
        reason: reports.reason,
        description: reports.description,
        reporterId: reports.reporterId,
        status: reports.status,
        reviewerId: reports.reviewerId,
        reviewNotes: reports.reviewNotes,
        createdAt: reports.createdAt,
        reviewedAt: reports.reviewedAt,
        reporter: {
          id: users.id,
          displayName: users.displayName,
          username: users.username,
        },
        // Include parent post/closet IDs for comments
        parentPostId: comments.postId,
        parentClosetId: comments.closetItemId,
      })
      .from(reports)
      .leftJoin(users, eq(reports.reporterId, users.id))
      .leftJoin(comments, and(
        eq(reports.targetType, 'comment'),
        eq(reports.targetId, comments.id)
      ))
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(reports.createdAt));

    if (filters?.limit) {
      query = query.limit(filters.limit) as any;
    }
    if (filters?.offset) {
      query = query.offset(filters.offset) as any;
    }

    return await query;
  },

  // Create a new report
  async createReport(reportData: NewReport) {
    const db = await getDb();
    
    try {
      const [report] = await db.insert(reports).values(reportData).returning();
      return report;
    } catch (error) {
      console.error('Database insert error:', error);
      throw error;
    }
  },

  // Handle report action (resolve, dismiss, review, etc.)
  async handleReport(reportId: string, reviewerId: string, action: 'review' | 'resolve' | 'dismiss', reviewNotes?: string, deleteContent?: boolean) {
    const db = await getDb();
    
    // First get the report to understand what content to delete
    const [report] = await db
      .select()
      .from(reports)
      .where(eq(reports.id, reportId))
      .limit(1);
    
    if (!report) {
      throw new Error('Report not found');
    }
    
    // If deleteContent is true and action is resolve, delete the reported content
    if (deleteContent && action === 'resolve') {
      try {
        if (report.targetType === 'post') {
          await postOperations.deletePost(report.targetId, reviewerId, 'admin');
        } else if (report.targetType === 'comment') {
          await commentOperations.deleteComment(report.targetId, reviewerId, 'admin');
        } else if (report.targetType === 'closet_item') {
          // For closet items, we can soft delete or handle differently
          await db
            .update(closetItems)
            .set({ 
              status: 'deleted',
              updatedAt: new Date()
            })
            .where(eq(closetItems.id, report.targetId));
        }
      } catch (error) {
        if (process.env.NODE_ENV === 'development') {
          console.error('Failed to delete reported content:', error);
        }
        throw new Error('콘텐츠 삭제에 실패했습니다');
      }
    }
    
    const updateData: any = {
      reviewerId,
      reviewNotes,
    };

    if (action === 'review') {
      updateData.status = 'reviewing';
    } else if (action === 'resolve') {
      updateData.status = 'resolved';
      updateData.reviewedAt = new Date();
    } else if (action === 'dismiss') {
      updateData.status = 'dismissed';
      updateData.reviewedAt = new Date();
    }

    const [updatedReport] = await db
      .update(reports)
      .set(updateData)
      .where(eq(reports.id, reportId))
      .returning();
    return updatedReport;
  },

  // Get admin analytics/statistics
  async getAnalytics() {
    const db = await getDb();

    const [totalUsers] = await db.select({ count: sql`count(*)`.mapWith(Number) }).from(users);
    const [totalPosts] = await db.select({ count: sql`count(*)`.mapWith(Number) }).from(posts);
    const [totalClosetItems] = await db.select({ count: sql`count(*)`.mapWith(Number) }).from(closetItems);
    const [totalComments] = await db.select({ count: sql`count(*)`.mapWith(Number) }).from(comments);
    const [pendingReports] = await db
      .select({ count: sql`count(*)`.mapWith(Number) })
      .from(reports)
      .where(eq(reports.status, 'pending'));

    // Recent activity
    const recentPosts = await db
      .select({
        id: posts.id,
        title: posts.title,
        authorId: posts.authorId,
        createdAt: posts.createdAt,
        type: posts.type,
      })
      .from(posts)
      .orderBy(desc(posts.createdAt))
      .limit(5);

    return {
      counts: {
        users: totalUsers.count,
        posts: totalPosts.count,
        closetItems: totalClosetItems.count,
        comments: totalComments.count,
        pendingReports: pendingReports.count,
      },
      recentActivity: {
        posts: recentPosts,
      },
    };
  },

  // Check if user is admin or moderator
  async checkAdminAccess(userId: string) {
    const db = await getDb();
    const [user] = await db
      .select({ role: users.role })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);
    
    return user && (user.role === 'admin' || user.role === 'moderator');
  },

  // Check if user is admin only (excludes moderators)
  async checkAdminOnlyAccess(userId: string) {
    const db = await getDb();
    const [user] = await db
      .select({ role: users.role })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);
    
    return user && user.role === 'admin';
  },

  // Check if user is moderator or higher
  async checkModeratorAccess(userId: string) {
    const db = await getDb();
    const [user] = await db
      .select({ role: users.role })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);
    
    return user && (user.role === 'admin' || user.role === 'moderator');
  },
};

/**
 * Search Operations
 */
export const searchOperations = {
  // Search across posts, closet items, and users
  async searchAll(query: string, filters?: {
    type?: 'posts' | 'closet' | 'users' | 'all';
    limit?: number;
    offset?: number;
  }) {
    const db = await getDb();
    const searchTerm = `%${query}%`;
    const results: any = {
      posts: [],
      closetItems: [],
      users: [],
    };

    if (!filters?.type || filters.type === 'posts' || filters.type === 'all') {
      results.posts = await db
        .select({
          id: posts.id,
          title: posts.title,
          content: posts.content,
          excerpt: posts.excerpt,
          type: posts.type,
          authorId: posts.authorId,
          viewCount: posts.viewCount,
          likeCount: posts.likeCount,
          commentCount: posts.commentCount,
          createdAt: posts.createdAt,
          author: {
            id: users.id,
            displayName: users.displayName,
            username: users.username,
            profileImage: users.profileImage,
          },
        })
        .from(posts)
        .leftJoin(users, eq(posts.authorId, users.id))
        .where(
          and(
            eq(posts.status, 'published'),
            or(
              like(posts.title, searchTerm),
              like(posts.content, searchTerm),
              like(posts.tags, searchTerm)
            )
          )
        )
        .orderBy(desc(posts.createdAt))
        .limit(filters?.limit || 10);
    }

    if (!filters?.type || filters.type === 'closet' || filters.type === 'all') {
      results.closetItems = await db
        .select({
          id: closetItems.id,
          title: closetItems.title,
          description: closetItems.description,
          images: closetItems.images,
          season: closetItems.season,
          likeCount: closetItems.likeCount,
          saveCount: closetItems.saveCount,
          createdAt: closetItems.createdAt,
        })
        .from(closetItems)
        .where(
          and(
            eq(closetItems.isPublic, true),
            or(
              like(closetItems.title, searchTerm),
              like(closetItems.description, searchTerm),
              like(closetItems.tags, searchTerm)
            )
          )
        )
        .orderBy(desc(closetItems.createdAt))
        .limit(filters?.limit || 10);
    }

    if (!filters?.type || filters.type === 'users' || filters.type === 'all') {
      results.users = await db
        .select({
          id: users.id,
          username: users.username,
          displayName: users.displayName,
          profileImage: users.profileImage,
          bio: users.bio,
          createdAt: users.createdAt,
        })
        .from(users)
        .where(
          and(
            eq(users.isActive, true),
            or(
              like(users.username, searchTerm),
              like(users.displayName, searchTerm),
              like(users.bio, searchTerm)
            )
          )
        )
        .orderBy(desc(users.createdAt))
        .limit(filters?.limit || 10);
    }

    // Extract thumbnails from post content
    if (results.posts && results.posts.length > 0) {
      results.posts = results.posts.map((post: any) => {
        const firstImage = extractFirstImageFromHTML(post.content);
        return {
          ...post,
          images: firstImage ? [firstImage] : []
        };
      });
    }

    return results;
  },

  // Search posts specifically
  async searchPosts(query: string, filters?: {
    category?: string;
    authorId?: string;
    limit?: number;
    offset?: number;
  }) {
    const db = await getDb();
    const searchTerm = `%${query}%`;
    const conditions = [
      eq(posts.status, 'published'),
      or(
        like(posts.title, searchTerm),
        like(posts.content, searchTerm),
        like(posts.tags, searchTerm)
      )
    ];

    if (filters?.category) {
      conditions.push(eq(posts.type, filters.category as any));
    }
    if (filters?.authorId) {
      conditions.push(eq(posts.authorId, filters.authorId));
    }

    let query_db = db
      .select({
        id: posts.id,
        title: posts.title,
        content: posts.content,
        excerpt: posts.excerpt,
        type: posts.type,
        authorId: posts.authorId,
        viewCount: posts.viewCount,
        likeCount: posts.likeCount,
        commentCount: posts.commentCount,
        createdAt: posts.createdAt,
        author: {
          id: users.id,
          displayName: users.displayName,
          username: users.username,
          profileImage: users.profileImage,
        },
      })
      .from(posts)
      .leftJoin(users, eq(posts.authorId, users.id))
      .where(and(...conditions))
      .orderBy(desc(posts.createdAt));

    if (filters?.limit) {
      query_db = query_db.limit(filters.limit);
    }
    if (filters?.offset) {
      query_db = query_db.offset(filters.offset);
    }

    const results = await query_db;
    
    // Extract thumbnails from post content and add to results
    return results.map(post => {
      const firstImage = extractFirstImageFromHTML(post.content);
      return {
        ...post,
        images: firstImage ? [firstImage] : []
      };
    });
  },

  // Search closet items specifically
  async searchClosetItems(query: string, filters?: {
    season?: string;
    limit?: number;
    offset?: number;
  }) {
    const db = await getDb();
    const searchTerm = `%${query}%`;
    const conditions = [
      eq(closetItems.isPublic, true),
      or(
        like(closetItems.title, searchTerm),
        like(closetItems.description, searchTerm),
        like(closetItems.tags, searchTerm)
      )
    ];

    if (filters?.season) {
      // Handle multiple seasons (comma-separated) with OR logic
      const seasons = filters.season.split(',').map(s => s.trim()).filter(Boolean);
      if (seasons.length === 1) {
        conditions.push(eq(closetItems.season, seasons[0] as any));
      } else if (seasons.length > 1) {
        conditions.push(inArray(closetItems.season, seasons as any));
      }
    }

    let query_db = db
      .select({
        id: closetItems.id,
        title: closetItems.title,
        description: closetItems.description,
        images: closetItems.images,
        season: closetItems.season,
        likeCount: closetItems.likeCount,
        saveCount: closetItems.saveCount,
        createdAt: closetItems.createdAt,
      })
      .from(closetItems)
      .where(and(...conditions))
      .orderBy(desc(closetItems.createdAt));

    if (filters?.limit) {
      query_db = query_db.limit(filters.limit);
    }
    if (filters?.offset) {
      query_db = query_db.offset(filters.offset);
    }

    return await query_db;
  },
};

/**
 * Like Operations
 */
export const likeOperations = {
  // Toggle like on a post/closet item/comment
  async toggleLike(userId: string, targetType: 'post' | 'closetItem' | 'comment', targetId: string) {
    const db = await getDb();
    
    // Check if like exists
    const existingLike = await db
      .select()
      .from(likes)
      .where(and(
        eq(likes.userId, userId),
        targetType === 'post' ? eq(likes.postId, targetId) : isNull(likes.postId),
        targetType === 'closetItem' ? eq(likes.closetItemId, targetId) : isNull(likes.closetItemId),
        targetType === 'comment' ? eq(likes.commentId, targetId) : isNull(likes.commentId)
      ))
      .limit(1);

    if (existingLike.length > 0) {
      // Remove like
      await db
        .delete(likes)
        .where(and(
          eq(likes.userId, userId),
          targetType === 'post' ? eq(likes.postId, targetId) : isNull(likes.postId),
          targetType === 'closetItem' ? eq(likes.closetItemId, targetId) : isNull(likes.closetItemId),
          targetType === 'comment' ? eq(likes.commentId, targetId) : isNull(likes.commentId)
        ));
      return { action: 'unliked', liked: false };
    } else {
      // Add like
      const likeData: NewLike = {
        userId,
        postId: targetType === 'post' ? targetId : null,
        closetItemId: targetType === 'closetItem' ? targetId : null,
        commentId: targetType === 'comment' ? targetId : null,
      };
      
      await db.insert(likes).values(likeData);
      return { action: 'liked', liked: true };
    }
  },

  // Check if user has liked an item
  async hasUserLiked(userId: string, targetType: 'post' | 'closetItem' | 'comment', targetId: string) {
    const db = await getDb();
    
    const like = await db
      .select()
      .from(likes)
      .where(and(
        eq(likes.userId, userId),
        targetType === 'post' ? eq(likes.postId, targetId) : isNull(likes.postId),
        targetType === 'closetItem' ? eq(likes.closetItemId, targetId) : isNull(likes.closetItemId),
        targetType === 'comment' ? eq(likes.commentId, targetId) : isNull(likes.commentId)
      ))
      .limit(1);

    return like.length > 0;
  },

  // Get user's likes grouped by type
  async getUserLikes(userId: string) {
    const db = await getDb();
    
    const userLikes = await db
      .select({
        postId: likes.postId,
        closetItemId: likes.closetItemId,
        commentId: likes.commentId,
        createdAt: likes.createdAt,
      })
      .from(likes)
      .where(eq(likes.userId, userId));

    return {
      posts: userLikes.filter(like => like.postId).map(like => like.postId).filter(Boolean),
      closetItems: userLikes.filter(like => like.closetItemId).map(like => like.closetItemId).filter(Boolean),
      comments: userLikes.filter(like => like.commentId).map(like => like.commentId).filter(Boolean),
    };
  },
};

/**
 * Save Operations
 */
export const saveOperations = {
  // Toggle save on a post/closet item
  async toggleSave(userId: string, targetType: 'post' | 'closetItem', targetId: string, collection = 'default') {
    const db = await getDb();
    
    // Check if save exists
    const existingSave = await db
      .select()
      .from(savedItems)
      .where(and(
        eq(savedItems.userId, userId),
        targetType === 'post' ? eq(savedItems.postId, targetId) : isNull(savedItems.postId),
        targetType === 'closetItem' ? eq(savedItems.closetItemId, targetId) : isNull(savedItems.closetItemId)
      ))
      .limit(1);

    if (existingSave.length > 0) {
      // Remove save
      await db
        .delete(savedItems)
        .where(and(
          eq(savedItems.userId, userId),
          targetType === 'post' ? eq(savedItems.postId, targetId) : isNull(savedItems.postId),
          targetType === 'closetItem' ? eq(savedItems.closetItemId, targetId) : isNull(savedItems.closetItemId)
        ));

      // Update save count for closet items
      if (targetType === 'closetItem') {
        await db
          .update(closetItems)
          .set({ saveCount: sql`${closetItems.saveCount} - 1` })
          .where(eq(closetItems.id, targetId));
      }

      return { action: 'unsaved', saved: false };
    } else {
      // Add save
      const saveData: NewSavedItem = {
        userId,
        collection,
        postId: targetType === 'post' ? targetId : null,
        closetItemId: targetType === 'closetItem' ? targetId : null,
      };
      
      await db.insert(savedItems).values(saveData);

      // Update save count for closet items
      if (targetType === 'closetItem') {
        await db
          .update(closetItems)
          .set({ saveCount: sql`${closetItems.saveCount} + 1` })
          .where(eq(closetItems.id, targetId));
      }

      return { action: 'saved', saved: true };
    }
  },

  // Check if user has saved an item
  async hasUserSaved(userId: string, targetType: 'post' | 'closetItem', targetId: string) {
    const db = await getDb();
    
    const save = await db
      .select()
      .from(savedItems)
      .where(and(
        eq(savedItems.userId, userId),
        targetType === 'post' ? eq(savedItems.postId, targetId) : isNull(savedItems.postId),
        targetType === 'closetItem' ? eq(savedItems.closetItemId, targetId) : isNull(savedItems.closetItemId)
      ))
      .limit(1);

    return save.length > 0;
  },

  // Get user's saves grouped by type
  async getUserSaves(userId: string) {
    const db = await getDb();
    
    const userSaves = await db
      .select({
        postId: savedItems.postId,
        closetItemId: savedItems.closetItemId,
        collection: savedItems.collection,
        createdAt: savedItems.createdAt,
      })
      .from(savedItems)
      .where(eq(savedItems.userId, userId));

    return {
      posts: userSaves.filter(save => save.postId).map(save => save.postId).filter(Boolean),
      closetItems: userSaves.filter(save => save.closetItemId).map(save => save.closetItemId).filter(Boolean),
    };
  },

  // Get saved posts with full data
  async getSavedPosts(userId: string, filters?: {
    collection?: string;
    limit?: number;
    offset?: number;
  }) {
    const db = await getDb();
    const conditions = [eq(savedItems.userId, userId), isNotNull(savedItems.postId)];

    if (filters?.collection) {
      conditions.push(eq(savedItems.collection, filters.collection));
    }

    let query = db
      .select({
        id: posts.id,
        title: posts.title,
        content: posts.content,
        excerpt: posts.excerpt,
        type: posts.type,
        authorId: posts.authorId,
        viewCount: posts.viewCount,
        likeCount: posts.likeCount,
        commentCount: posts.commentCount,
        createdAt: posts.createdAt,
        savedAt: savedItems.createdAt,
        collection: savedItems.collection,
        author: {
          id: users.id,
          displayName: users.displayName,
          username: users.username,
          profileImage: users.profileImage,
        },
      })
      .from(savedItems)
      .innerJoin(posts, eq(savedItems.postId, posts.id))
      .leftJoin(users, eq(posts.authorId, users.id))
      .where(and(...conditions))
      .orderBy(desc(savedItems.createdAt));

    if (filters?.limit) {
      query = query.limit(filters.limit) as any;
    }
    if (filters?.offset) {
      query = query.offset(filters.offset) as any;
    }

    return await query;
  },

  // Get saved closet items with full data
  async getSavedClosetItems(userId: string, filters?: {
    collection?: string;
    season?: string;
    limit?: number;
    offset?: number;
  }) {
    const db = await getDb();
    const conditions = [eq(savedItems.userId, userId), isNotNull(savedItems.closetItemId)];

    if (filters?.collection) {
      conditions.push(eq(savedItems.collection, filters.collection));
    }

    let query = db
      .select({
        id: closetItems.id,
        title: closetItems.title,
        description: closetItems.description,
        images: closetItems.images,
        season: closetItems.season,
        tags: closetItems.tags,
        likeCount: closetItems.likeCount,
        saveCount: closetItems.saveCount,
        createdAt: closetItems.createdAt,
        savedAt: savedItems.createdAt,
        collection: savedItems.collection,
      })
      .from(savedItems)
      .innerJoin(closetItems, eq(savedItems.closetItemId, closetItems.id))
      .where(and(...conditions))
      .orderBy(desc(savedItems.createdAt));

    // Apply additional filters after the join
    if (filters?.season) {
      query = query.where(and(
        ...conditions,
        eq(closetItems.season, filters.season as any)
      )) as any;
    }

    if (filters?.limit) {
      query = query.limit(filters.limit) as any;
    }
    if (filters?.offset) {
      query = query.offset(filters.offset) as any;
    }

    const results = await query;
    
    // Parse JSON fields back to arrays
    return results.map(item => ({
      ...item,
      images: item.images ? JSON.parse(item.images) : [],
      tags: item.tags ? JSON.parse(item.tags) : [],
    }));
  },

  // Get user's collections
  async getUserCollections(userId: string) {
    const db = await getDb();
    
    const collections = await db
      .select({
        collection: savedItems.collection,
        count: sql`count(*)`.mapWith(Number),
      })
      .from(savedItems)
      .where(eq(savedItems.userId, userId))
      .groupBy(savedItems.collection)
      .orderBy(savedItems.collection);

    return collections.map(c => ({
      name: c.collection,
      count: c.count,
    }));
  },
};

/**
 * Affiliate Inquiry Operations
 */
export const affiliateInquiryOperations = {
  // Get affiliate inquiries with filtering (admin only)
  async getAffiliateInquiries(filters?: {
    status?: 'pending' | 'in_progress' | 'responded' | 'closed';
    userId?: string;
    limit?: number;
    offset?: number;
  }) {
    const db = await getDb();
    const conditions = [];

    if (filters?.status) {
      conditions.push(eq(affiliateInquiries.status, filters.status));
    }
    if (filters?.userId) {
      conditions.push(eq(affiliateInquiries.userId, filters.userId));
    }

    let query = db
      .select({
        id: affiliateInquiries.id,
        closetItemDetailId: affiliateInquiries.closetItemDetailId,
        userId: affiliateInquiries.userId,
        itemName: affiliateInquiries.itemName,
        message: affiliateInquiries.message,
        status: affiliateInquiries.status,
        adminResponse: affiliateInquiries.adminResponse,
        respondedBy: affiliateInquiries.respondedBy,
        respondedAt: affiliateInquiries.respondedAt,
        createdAt: affiliateInquiries.createdAt,
        updatedAt: affiliateInquiries.updatedAt,
        // Join with users to get user info
        user: {
          id: users.id,
          email: users.email,
          displayName: users.displayName,
          username: users.username,
        },
        // Join with closet item details to get item info
        itemDetail: {
          id: closetItemDetails.id,
          name: closetItemDetails.name,
          category: closetItemDetails.category,
          brand: closetItemDetails.brand,
        },
      })
      .from(affiliateInquiries)
      .leftJoin(users, eq(affiliateInquiries.userId, users.id))
      .leftJoin(closetItemDetails, eq(affiliateInquiries.closetItemDetailId, closetItemDetails.id))
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(affiliateInquiries.createdAt));

    if (filters?.limit) {
      query = query.limit(filters.limit) as any;
    }
    if (filters?.offset) {
      query = query.offset(filters.offset) as any;
    }

    return await query;
  },

  // Create a new affiliate inquiry
  async createAffiliateInquiry(inquiryData: NewAffiliateInquiry) {
    const db = await getDb();
    const [inquiry] = await db.insert(affiliateInquiries).values(inquiryData).returning();
    return inquiry;
  },

  // Check if user has pending inquiry for item
  async hasPendingInquiry(userId: string, closetItemDetailId: string) {
    const db = await getDb();
    const existing = await db
      .select({ id: affiliateInquiries.id })
      .from(affiliateInquiries)
      .where(
        and(
          eq(affiliateInquiries.userId, userId),
          eq(affiliateInquiries.closetItemDetailId, closetItemDetailId),
          eq(affiliateInquiries.status, 'pending')
        )
      )
      .limit(1);
    
    return existing.length > 0;
  },

  // Update inquiry status (admin only)
  async updateInquiryStatus(
    inquiryId: string, 
    status: 'pending' | 'in_progress' | 'responded' | 'closed',
    respondedBy?: string,
    adminResponse?: string
  ) {
    const db = await getDb();
    
    const updateData: any = { status };
    
    if (status === 'responded' || status === 'closed') {
      updateData.respondedAt = new Date();
    }
    if (respondedBy) {
      updateData.respondedBy = respondedBy;
    }
    if (adminResponse) {
      updateData.adminResponse = adminResponse;
    }

    const [updatedInquiry] = await db
      .update(affiliateInquiries)
      .set(updateData)
      .where(eq(affiliateInquiries.id, inquiryId))
      .returning();
    
    return updatedInquiry;
  },

  // Get single inquiry by ID
  async getInquiryById(inquiryId: string) {
    const db = await getDb();
    
    const inquiry = await db
      .select({
        id: affiliateInquiries.id,
        closetItemDetailId: affiliateInquiries.closetItemDetailId,
        userId: affiliateInquiries.userId,
        itemName: affiliateInquiries.itemName,
        message: affiliateInquiries.message,
        status: affiliateInquiries.status,
        adminResponse: affiliateInquiries.adminResponse,
        respondedBy: affiliateInquiries.respondedBy,
        respondedAt: affiliateInquiries.respondedAt,
        createdAt: affiliateInquiries.createdAt,
        updatedAt: affiliateInquiries.updatedAt,
        user: {
          id: users.id,
          email: users.email,
          displayName: users.displayName,
          username: users.username,
        },
        itemDetail: {
          id: closetItemDetails.id,
          name: closetItemDetails.name,
          category: closetItemDetails.category,
          brand: closetItemDetails.brand,
        },
      })
      .from(affiliateInquiries)
      .leftJoin(users, eq(affiliateInquiries.userId, users.id))
      .leftJoin(closetItemDetails, eq(affiliateInquiries.closetItemDetailId, closetItemDetails.id))
      .where(eq(affiliateInquiries.id, inquiryId))
      .limit(1);

    return inquiry[0] || null;
  },
};

/**
 * Notification Operations
 */
export const notificationOperations = {
  // Create a new notification
  async createNotification(notificationData: NewNotification) {
    const db = await getDb();
    const [notification] = await db
      .insert(notifications)
      .values(notificationData)
      .returning();
    return notification;
  },

  // Get notifications for a user with pagination
  async getUserNotifications(userId: string, filters?: {
    isRead?: boolean;
    type?: string;
    limit?: number;
    offset?: number;
  }) {
    const db = await getDb();
    const conditions = [eq(notifications.userId, userId)];

    if (filters?.isRead !== undefined) {
      conditions.push(eq(notifications.isRead, filters.isRead));
    }
    if (filters?.type) {
      conditions.push(eq(notifications.type, filters.type as any));
    }

    const query = db
      .select({
        id: notifications.id,
        userId: notifications.userId,
        type: notifications.type,
        title: notifications.title,
        message: notifications.message,
        data: notifications.data,
        isRead: notifications.isRead,
        actionUrl: notifications.actionUrl,
        createdAt: notifications.createdAt,
      })
      .from(notifications)
      .where(and(...conditions))
      .orderBy(desc(notifications.createdAt));

    if (filters?.limit) {
      query.limit(filters.limit);
    }
    if (filters?.offset) {
      query.offset(filters.offset);
    }

    return await query;
  },

  // Get unread notification count for a user
  async getUnreadCount(userId: string) {
    const db = await getDb();
    const [result] = await db
      .select({ count: sql`count(*)`.mapWith(Number) })
      .from(notifications)
      .where(and(eq(notifications.userId, userId), eq(notifications.isRead, false)));
    return result.count;
  },

  // Mark notification as read
  async markAsRead(notificationId: string) {
    const db = await getDb();
    const [updatedNotification] = await db
      .update(notifications)
      .set({ isRead: true })
      .where(eq(notifications.id, notificationId))
      .returning();
    return updatedNotification;
  },

  // Mark all notifications as read for a user
  async markAllAsRead(userId: string) {
    const db = await getDb();
    const updatedNotifications = await db
      .update(notifications)
      .set({ isRead: true })
      .where(and(eq(notifications.userId, userId), eq(notifications.isRead, false)))
      .returning();
    return updatedNotifications;
  },

  // Delete notification
  async deleteNotification(notificationId: string) {
    const db = await getDb();
    const [deletedNotification] = await db
      .delete(notifications)
      .where(eq(notifications.id, notificationId))
      .returning();
    return deletedNotification;
  },

  // Delete old notifications (cleanup)
  async deleteOldNotifications(olderThanDays: number = 30) {
    const db = await getDb();
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - olderThanDays);
    
    const deletedNotifications = await db
      .delete(notifications)
      .where(lte(notifications.createdAt, cutoffDate))
      .returning();
    return deletedNotifications;
  },

  // Get notification by ID
  async getNotificationById(notificationId: string) {
    const db = await getDb();
    const [notification] = await db
      .select()
      .from(notifications)
      .where(eq(notifications.id, notificationId))
      .limit(1);
    return notification;
  },
  // Clean up user notifications to keep only the most recent ones
  async cleanupUserNotifications(userId: string, maxNotifications: number = 30) {
    const db = await getDb();
    
    // Count total notifications for the user
    const [countResult] = await db
      .select({ count: sql`count(*)`.mapWith(Number) })
      .from(notifications)
      .where(eq(notifications.userId, userId));
    
    const totalNotifications = countResult.count;
    
    if (totalNotifications <= maxNotifications) {
      return { deleted: 0, remaining: totalNotifications };
    }
    
    // Get notifications to delete (oldest ones beyond the limit)
    const notificationsToDelete = totalNotifications - maxNotifications;
    
    const oldestNotifications = await db
      .select({ id: notifications.id })
      .from(notifications)
      .where(eq(notifications.userId, userId))
      .orderBy(asc(notifications.createdAt))
      .limit(notificationsToDelete);
    
    if (oldestNotifications.length > 0) {
      const idsToDelete = oldestNotifications.map(n => n.id);
      const deletedNotifications = await db
        .delete(notifications)
        .where(and(
          eq(notifications.userId, userId),
          inArray(notifications.id, idsToDelete)
        ))
        .returning();
      
      return { 
        deleted: deletedNotifications.length, 
        remaining: totalNotifications - deletedNotifications.length 
      };
    }
    
    return { deleted: 0, remaining: totalNotifications };
  },
  // Delete all notifications for a user
  async deleteAllUserNotifications(userId: string) {
    const db = await getDb();
    const deletedNotifications = await db
      .delete(notifications)
      .where(eq(notifications.userId, userId))
      .returning();
    return deletedNotifications.length;
  },
};

/**
 * Notification Preferences Operations
 */
export const notificationPreferencesOperations = {
  // Get user notification preferences
  async getUserPreferences(userId: string) {
    const db = await getDb();
    const preferences = await db
      .select()
      .from(notificationPreferences)
      .where(eq(notificationPreferences.userId, userId));
    return preferences;
  },

  // Create or update notification preference
  async upsertPreference(preferenceData: NewNotificationPreference) {
    const db = await getDb();
    
    // Check if preference already exists
    const [existing] = await db
      .select()
      .from(notificationPreferences)
      .where(and(
        eq(notificationPreferences.userId, preferenceData.userId),
        eq(notificationPreferences.type, preferenceData.type)
      ))
      .limit(1);

    if (existing) {
      // Update existing preference
      const [updated] = await db
        .update(notificationPreferences)
        .set({
          enabled: preferenceData.enabled,
          inApp: preferenceData.inApp,
          email: preferenceData.email,
          updatedAt: new Date(),
        })
        .where(eq(notificationPreferences.id, existing.id))
        .returning();
      return updated;
    } else {
      // Create new preference
      const [created] = await db
        .insert(notificationPreferences)
        .values(preferenceData)
        .returning();
      return created;
    }
  },

  // Update multiple preferences for a user
  async updateUserPreferences(userId: string, preferences: Array<{
    type: string;
    enabled: boolean;
    inApp: boolean;
    email: boolean;
  }>) {
    const db = await getDb();
    const results = [];

    for (const pref of preferences) {
      const result = await this.upsertPreference({
        userId,
        type: pref.type as any,
        enabled: pref.enabled,
        inApp: pref.inApp,
        email: pref.email,
      });
      results.push(result);
    }

    return results;
  },

  // Check if user has preference enabled for a notification type
  async isPreferenceEnabled(userId: string, type: string) {
    const db = await getDb();
    const [preference] = await db
      .select()
      .from(notificationPreferences)
      .where(and(
        eq(notificationPreferences.userId, userId),
        eq(notificationPreferences.type, type as any)
      ))
      .limit(1);

    // Default to enabled if no preference is set
    return preference ? preference.enabled : true;
  },

  // Initialize default preferences for a new user
  async initializeDefaultPreferences(userId: string) {
    const db = await getDb();
    const defaultTypes = [
      'POST_LIKE', 'POST_COMMENT', 'COMMENT_REPLY', 'CLOSET_LIKE', 'CLOSET_COMMENT', 'WARDROBE_NEW',
      'ANNOUNCEMENT', 'SYSTEM_ALERT', 'MODERATION_ACTION', 
      'AFFILIATE_RESPONSE', 'REPORT_STATUS_UPDATE'
    ];

    const preferences = defaultTypes.map(type => ({
      userId,
      type: type as any,
      enabled: true,
      inApp: true,
      email: false, // Email disabled by default
    }));

    const created = await db
      .insert(notificationPreferences)
      .values(preferences)
      .returning();
    
    return created;
  },
};
// Core Data Models for Yoiki Closet Dream

export interface User {
  id: string;
  username: string;
  email?: string;
  avatar?: string;
  displayName?: string;
  joinedAt: Date;
  isVerified?: boolean;
  role?: UserRole;
}

export type UserRole = 'general' | 'admin' | 'moderator';

export interface Post {
  id: number;
  title: string;
  content?: string;
  author?: {
    id: string;
    displayName?: string;
    username?: string;
    profileImage?: string;
  };
  authorId?: string;
  timeAgo?: string;
  createdAt?: Date;
  updatedAt?: Date;
  views?: number;
  likes?: number;
  comments?: Comment[] | number;
  viewCount?: number;
  likeCount?: number;
  commentCount?: number;
  isPopular?: boolean;
  category?: PostCategory;
  tags?: string[];
  images?: string[];
  status?: PostStatus;
}

export interface ClosetItem {
  id: number;
  title: string;
  image: string;
  images?: string[];
  description?: string;
  tags: string[];
  likes: number;
  authorId?: string;
  author?: string;
  season?: Season;
  style?: FashionStyle;
  sourcePlatform?: string;
  sourceDate?: string;
  sourceLink?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface Comment {
  id: number;
  postId: number;
  content: string;
  author: string | {
    id: string;
    displayName?: string;
    username?: string;
    profileImage?: string;
  };
  authorId?: string;
  timeAgo: string;
  createdAt?: Date;
  likes?: number;
  replies?: Comment[];
  parentId?: number;
}

export interface Announcement {
  id: number;
  title: string;
  content?: string;
  isPinned: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Course {
  id: number;
  title: string;
  description?: string;
  thumbnail?: string;
  duration?: string;
  level?: CourseLevel;
  instructor?: string;
  tags?: string[];
  enrollmentCount?: number;
  rating?: number;
  createdAt?: Date;
}

export interface Report {
  id: string;
  targetId: string;
  targetType: ReportTargetType;
  reason: ReportReason;
  description?: string;
  reporterId?: string;
  status?: ReportStatus;
  createdAt: Date;
  reviewedAt?: Date;
  reviewerId?: string;
}

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  data?: string; // JSON string for additional notification data
  isRead: boolean;
  actionUrl?: string;
  createdAt: Date;
}

export interface NotificationPreference {
  id: string;
  userId: string;
  type: NotificationType;
  enabled: boolean;
  inApp: boolean;
  email: boolean; // For future email notifications
  createdAt: Date;
  updatedAt: Date;
}

// Enums and Union Types

export type PostCategory = 
  | 'general'
  | 'fashion'
  | 'beauty'
  | 'lifestyle'
  | 'fanart'
  | 'discussion'
  | 'question'
  | 'announcement';

export type PostStatus = 
  | 'published' 
  | 'draft' 
  | 'archived' 
  | 'deleted';

export type Season = 
  | 'spring' 
  | 'summer' 
  | 'fall' 
  | 'winter' 
  | 'all';

export type FashionStyle = 
  | 'casual'
  | 'formal'
  | 'street'
  | 'vintage'
  | 'minimalist'
  | 'romantic'
  | 'sporty'
  | 'bohemian';

export type AnnouncementPriority = 
  | 'low' 
  | 'medium' 
  | 'high' 
  | 'urgent';

export type CourseLevel = 
  | 'beginner' 
  | 'intermediate' 
  | 'advanced';

export type ReportTargetType = 
  | 'post' 
  | 'comment' 
  | 'user' 
  | 'closet-item';

export type ReportReason = 
  | 'spam'
  | 'harassment'
  | 'inappropriate-content'
  | 'copyright-violation'
  | 'fake-information'
  | 'other';

export type ReportStatus = 
  | 'pending' 
  | 'reviewing' 
  | 'resolved' 
  | 'dismissed';

export type NotificationType = 
  | 'POST_LIKE'
  | 'POST_COMMENT' 
  | 'COMMENT_REPLY'
  | 'WARDROBE_NEW'
  | 'ANNOUNCEMENT'
  | 'SYSTEM_ALERT'
  | 'MODERATION_ACTION'
  | 'AFFILIATE_RESPONSE'
  | 'REPORT_STATUS_UPDATE';

// API Response Types

export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
  timestamp: Date;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export interface ErrorResponse {
  error: string;
  message: string;
  statusCode: number;
  timestamp: Date;
}

export interface SearchResponse {
  data: {
    posts: Post[];
    closetItems: ClosetItem[];
    users: User[];
  };
  query: string;
  type: string;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
  success: boolean;
  timestamp: Date;
}

// Form Types

export interface CreatePostForm {
  title: string;
  content: string;
  category: PostCategory;
  tags?: string[];
  images?: File[];
}

export interface CreateClosetItemForm {
  title: string;
  description?: string;
  images: File[];
  tags: string[];
  season: Season;
  style?: FashionStyle;
  sourcePlatform?: string;
  sourceDate?: string;
  sourceLink?: string;
}

export interface CreateCommentForm {
  postId: number;
  content: string;
  parentId?: number;
}

export interface ReportForm {
  targetId: string;
  targetType: ReportTargetType;
  reason: ReportReason;
  description?: string;
}

export interface CreateNotificationForm {
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  data?: Record<string, any>;
  actionUrl?: string;
}

export interface NotificationPreferencesForm {
  preferences: Record<NotificationType, {
    enabled: boolean;
    inApp: boolean;
    email: boolean;
  }>;
}

// UI Component Props

export interface PostCardProps {
  post: Post;
  showActions?: boolean;
  compact?: boolean;
}

export interface ClosetCardProps {
  item: ClosetItem;
  showActions?: boolean;
}

export interface CommentProps {
  comment: Comment;
  showReplies?: boolean;
  onReply?: (commentId: number) => void;
}

export interface NotificationItemProps {
  notification: Notification;
  onMarkAsRead?: (notificationId: string) => void;
  onAction?: (actionUrl: string) => void;
}

export interface NotificationBellProps {
  unreadCount?: number;
  onOpen?: () => void;
}

export interface NotificationDropdownProps {
  notifications: Notification[];
  isOpen: boolean;
  onClose: () => void;
  onMarkAsRead: (notificationId: string) => void;
  onMarkAllAsRead: () => void;
}

// Filter and Search Types

export interface PostFilters {
  category?: PostCategory;
  author?: string;
  dateRange?: {
    start: Date;
    end: Date;
  };
  tags?: string[];
  sortBy?: 'latest' | 'popular' | 'views' | 'likes';
}

export interface ClosetFilters {
  season?: Season;
  style?: FashionStyle;
  tags?: string[];
  sortBy?: 'latest' | 'popular' | 'likes';
}

export interface SearchQuery {
  query: string;
  type?: 'posts' | 'closet' | 'users' | 'all';
  filters?: PostFilters | ClosetFilters;
}

// Utility Types

export type WithId<T> = T & { id: number | string };
export type WithTimestamps<T> = T & {
  createdAt: Date;
  updatedAt: Date;
};
export type Partial<T> = {
  [P in keyof T]?: T[P];
};
export type Optional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;
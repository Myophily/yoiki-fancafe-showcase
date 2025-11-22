import type { UserRole } from "@/types";

// User role configuration
export const USER_ROLES: Record<UserRole, string> = {
  general: '일반 사용자',
  moderator: '관리자',  
  admin: '최고 관리자'
};

// Role hierarchy (higher number = more permissions)
export const ROLE_HIERARCHY: Record<UserRole, number> = {
  general: 1,
  moderator: 2,
  admin: 3
};

/**
 * Map database role to UserRole type
 */
export function mapDatabaseRole(dbRole: string): UserRole {
  switch (dbRole) {
    case 'admin':
      return 'admin';
    case 'moderator':
      return 'moderator';
    case 'user':
    default:
      return 'general';
  }
}

/**
 * Map UserRole to database role string
 */
export function mapUserRoleToDb(userRole: UserRole): string {
  switch (userRole) {
    case 'admin':
      return 'admin';
    case 'moderator':
      return 'moderator';
    case 'general':
    default:
      return 'user';
  }
}

/**
 * Get user role with database priority
 * First checks database role, falls back to Clerk metadata
 */
export function getUserRole(userOrClaims: any, databaseRole?: string): UserRole {
  // Database role takes precedence
  if (databaseRole) {
    return mapDatabaseRole(databaseRole);
  }
  
  // Fall back to Clerk metadata
  const clerkRole = userOrClaims?.publicMetadata?.role || userOrClaims?.metadata?.role;
  return (clerkRole as UserRole) || 'general';
}

/**
 * Get user role from Clerk metadata only (for fallback scenarios)
 */
export function getClerkRole(userOrClaims: any): UserRole {
  const role = userOrClaims?.publicMetadata?.role || userOrClaims?.metadata?.role;
  return (role as UserRole) || 'general';
}

/**
 * Check if user has required role or higher
 */
export function hasRole(userRole: UserRole, requiredRole: UserRole): boolean {
  return ROLE_HIERARCHY[userRole] >= ROLE_HIERARCHY[requiredRole];
}

/**
 * Check if user is admin
 */
export function isAdmin(userRole: UserRole): boolean {
  return userRole === 'admin';
}

/**
 * Check if user is moderator or higher
 */
export function isModerator(userRole: UserRole): boolean {
  return hasRole(userRole, 'moderator');
}

/**
 * Validate role assignment permissions
 * Only admins can assign admin/moderator roles
 * Moderators can only assign general roles
 */
export function canAssignRole(assignerRole: UserRole, targetRole: UserRole): boolean {
  // Only admins can assign admin roles
  if (targetRole === 'admin') {
    return assignerRole === 'admin';
  }
  
  // Only admins can assign moderator roles
  if (targetRole === 'moderator') {
    return assignerRole === 'admin';
  }
  
  // Moderators and admins can assign general roles
  return hasRole(assignerRole, 'moderator');
}

/**
 * Content permission utilities
 */

/**
 * Check if user can edit content (posts, comments, closet items, announcements, closet item details, similar items)
 */
export function canEditContent(
  userRole: UserRole, 
  userId: string, 
  contentAuthorId: string, 
  contentType: 'post' | 'comment' | 'closet' | 'closet_item_detail' | 'similar_item' | 'announcement'
): boolean {
  // Users can edit their own content (except announcements, closet items, closet item details, and similar items)
  if (contentType !== 'announcement' && contentType !== 'closet' && contentType !== 'closet_item_detail' && contentType !== 'similar_item' && userId === contentAuthorId) {
    return true;
  }
  
  // Only admins can edit announcements
  if (contentType === 'announcement') {
    return isAdmin(userRole);
  }
  
  // Only admins can edit closet items
  if (contentType === 'closet') {
    return isAdmin(userRole);
  }
  
  // Only admins can edit closet item details
  if (contentType === 'closet_item_detail') {
    return isAdmin(userRole);
  }
  
  // Only admins can edit similar items
  if (contentType === 'similar_item') {
    return isAdmin(userRole);
  }
  
  // Admins and moderators can edit any other content (posts, comments)
  return hasRole(userRole, 'moderator');
}

/**
 * Check if user can delete content (posts, comments, closet items, announcements, closet item details, similar items)
 */
export function canDeleteContent(
  userRole: UserRole, 
  userId: string, 
  contentAuthorId: string, 
  contentType: 'post' | 'comment' | 'closet' | 'closet_item_detail' | 'similar_item' | 'announcement'
): boolean {
  // Users can delete their own content (except announcements, closet items, closet item details, and similar items)
  if (contentType !== 'announcement' && contentType !== 'closet' && contentType !== 'closet_item_detail' && contentType !== 'similar_item' && userId === contentAuthorId) {
    return true;
  }
  
  // Only admins can delete announcements
  if (contentType === 'announcement') {
    return isAdmin(userRole);
  }
  
  // Only admins can delete closet items
  if (contentType === 'closet') {
    return isAdmin(userRole);
  }
  
  // Only admins can delete closet item details
  if (contentType === 'closet_item_detail') {
    return isAdmin(userRole);
  }
  
  // Only admins can delete similar items
  if (contentType === 'similar_item') {
    return isAdmin(userRole);
  }
  
  // Admins and moderators can delete any other content (posts, comments)
  return hasRole(userRole, 'moderator');
}

/**
 * Check if user can moderate content (admin/moderator actions)
 */
export function canModerateContent(userRole: UserRole): boolean {
  return hasRole(userRole, 'moderator');
}

/**
 * Check if user can create announcements
 */
export function canCreateAnnouncement(userRole: UserRole): boolean {
  return isAdmin(userRole);
}

/**
 * Check if user can manage closet items (upload, edit, delete)
 */
export function canManageClosetItems(userRole: UserRole): boolean {
  return isAdmin(userRole);
}

/**
 * Check if user can manage closet item details
 */
export function canManageClosetItemDetails(userRole: UserRole): boolean {
  return isAdmin(userRole);
}

/**
 * Check if user can manage similar items
 */
export function canManageSimilarItems(userRole: UserRole): boolean {
  return isAdmin(userRole);
}

/**
 * Check if user can manage affiliate inquiries
 */
export function canManageAffiliateInquiries(userRole: UserRole): boolean {
  return isAdmin(userRole);
}

// Server-side utilities are moved to server-auth.ts
'use client';

import { ReactNode } from 'react';
import { 
  hasRole, 
  canEditContent, 
  canDeleteContent, 
  canModerateContent, 
  canCreateAnnouncement,
  canManageClosetItems,
  canManageClosetItemDetails,
  canManageSimilarItems,
  canManageAffiliateInquiries
} from '@/lib/auth';
import { UserRole } from '@/types';

interface PermissionGuardProps {
  children: ReactNode;
  fallback?: ReactNode;
  
  // Role-based permissions
  requiredRole?: UserRole;
  
  // Content-specific permissions
  contentPermission?: {
    type: 'edit' | 'delete';
    contentType: 'post' | 'comment' | 'closet' | 'announcement';
    contentAuthorId: string;
  };
  
  // Feature-specific permissions
  feature?: 'moderate' | 'createAnnouncement';
  
  // Current user context
  currentUserId?: string;
  currentUserRole?: UserRole;
}

export function PermissionGuard({
  children,
  fallback = null,
  requiredRole,
  contentPermission,
  feature,
  currentUserId,
  currentUserRole = 'general'
}: PermissionGuardProps) {
  // Check role-based permission
  if (requiredRole && !hasRole(currentUserRole, requiredRole)) {
    return <>{fallback}</>;
  }

  // Check content-specific permission
  if (contentPermission && currentUserId) {
    const { type, contentType, contentAuthorId } = contentPermission;
    
    let hasPermission = false;
    if (type === 'edit') {
      hasPermission = canEditContent(
        currentUserRole,
        currentUserId,
        contentAuthorId,
        contentType
      );
    } else if (type === 'delete') {
      hasPermission = canDeleteContent(
        currentUserRole,
        currentUserId,
        contentAuthorId,
        contentType
      );
    }
    
    if (!hasPermission) {
      return <>{fallback}</>;
    }
  }

  // Check feature-specific permission
  if (feature) {
    let hasPermission = false;
    
    switch (feature) {
      case 'moderate':
        hasPermission = canModerateContent(currentUserRole);
        break;
      case 'createAnnouncement':
        hasPermission = canCreateAnnouncement(currentUserRole);
        break;
    }
    
    if (!hasPermission) {
      return <>{fallback}</>;
    }
  }

  return <>{children}</>;
}

// Convenience components for common use cases
export function AdminOnly({ 
  children, 
  fallback = null, 
  currentUserRole = 'general' 
}: {
  children: ReactNode;
  fallback?: ReactNode;
  currentUserRole?: UserRole;
}) {
  return (
    <PermissionGuard
      requiredRole="admin"
      currentUserRole={currentUserRole}
      fallback={fallback}
    >
      {children}
    </PermissionGuard>
  );
}

export function ModeratorOnly({ 
  children, 
  fallback = null, 
  currentUserRole = 'general' 
}: {
  children: ReactNode;
  fallback?: ReactNode;
  currentUserRole?: UserRole;
}) {
  return (
    <PermissionGuard
      requiredRole="moderator"
      currentUserRole={currentUserRole}
      fallback={fallback}
    >
      {children}
    </PermissionGuard>
  );
}

export function ContentOwnerOnly({ 
  children, 
  fallback = null,
  contentAuthorId,
  currentUserId,
  currentUserRole = 'general' 
}: {
  children: ReactNode;
  fallback?: ReactNode;
  contentAuthorId: string;
  currentUserId?: string;
  currentUserRole?: UserRole;
}) {
  // Show content if user is the owner or has moderator+ role
  const isOwner = currentUserId === contentAuthorId;
  const isModerator = hasRole(currentUserRole, 'moderator');
  
  if (!isOwner && !isModerator) {
    return <>{fallback}</>;
  }
  
  return <>{children}</>;
}

// Hook for checking permissions in components
export function usePermissions(
  currentUserId?: string,
  currentUserRole: UserRole = 'general'
) {
  return {
    isAdmin: hasRole(currentUserRole, 'admin'),
    isModerator: hasRole(currentUserRole, 'moderator'),
    canModerate: canModerateContent(currentUserRole),
    canCreateAnnouncements: canCreateAnnouncement(currentUserRole),
    canManageCloset: canManageClosetItems(currentUserRole),
    canManageClosetDetails: canManageClosetItemDetails(currentUserRole),
    canManageSimilar: canManageSimilarItems(currentUserRole),
    canManageAffiliate: canManageAffiliateInquiries(currentUserRole),
    
    // Helper functions for content permissions
    canEdit: (contentType: 'post' | 'comment' | 'closet' | 'announcement', authorId: string) => 
      currentUserId ? canEditContent(currentUserRole, currentUserId, authorId, contentType) : false,
    
    canDelete: (contentType: 'post' | 'comment' | 'closet' | 'announcement', authorId: string) => 
      currentUserId ? canDeleteContent(currentUserRole, currentUserId, authorId, contentType) : false,
  };
}
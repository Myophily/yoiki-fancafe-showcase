'use client';

import { useAuth } from '@/hooks/useAuth';
import type { UserRole } from '@/types';
import { Skeleton } from '@/components/ui/skeleton';

interface RoleGuardProps {
  children: React.ReactNode;
  requiredRole: UserRole;
  fallback?: React.ReactNode;
  showLoading?: boolean;
}

/**
 * Component that renders children only if user has required role
 */
export function RoleGuard({ 
  children, 
  requiredRole, 
  fallback = null,
  showLoading = true 
}: RoleGuardProps) {
  const { hasRole, isLoaded } = useAuth();
  
  // Show loading skeleton while checking auth
  if (!isLoaded && showLoading) {
    return <Skeleton className="h-8 w-32" />;
  }
  
  // Render children if user has required role
  if (hasRole(requiredRole)) {
    return <>{children}</>;
  }
  
  // Render fallback or nothing
  return <>{fallback}</>;
}

/**
 * Admin-only component wrapper
 */
export function AdminOnly({ children, fallback }: { 
  children: React.ReactNode; 
  fallback?: React.ReactNode;
}) {
  return (
    <RoleGuard requiredRole="admin" fallback={fallback}>
      {children}
    </RoleGuard>
  );
}

/**
 * Moderator+ component wrapper  
 */
export function ModeratorOnly({ children, fallback }: { 
  children: React.ReactNode; 
  fallback?: React.ReactNode;
}) {
  return (
    <RoleGuard requiredRole="moderator" fallback={fallback}>
      {children}
    </RoleGuard>
  );
}

/**
 * Admin-only component wrapper (excludes moderators)
 */
export function AdminOnlyAccess({ children, fallback }: { 
  children: React.ReactNode; 
  fallback?: React.ReactNode;
}) {
  return (
    <RoleGuard requiredRole="admin" fallback={fallback}>
      {children}
    </RoleGuard>
  );
}

/**
 * Moderator+ component wrapper (includes moderators and admins)
 */
export function ModeratorAccess({ children, fallback }: { 
  children: React.ReactNode; 
  fallback?: React.ReactNode;
}) {
  return (
    <RoleGuard requiredRole="moderator" fallback={fallback}>
      {children}
    </RoleGuard>
  );
}
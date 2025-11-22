import { useUser } from '@clerk/nextjs';
import { useCallback } from 'react';
import {
  trackUserInteraction,
  trackContentEvent,
  trackSearch,
  trackFanActivity,
  trackAuth,
  setUserProperties,
} from '@/lib/analytics';

/**
 * Custom hook for easy analytics tracking throughout the application
 * Provides convenient methods for tracking common user interactions
 */
export function useAnalytics() {
  const { user } = useUser();

  // Get user role from Clerk metadata
  const getUserRole = useCallback((): 'admin' | 'moderator' | 'user' => {
    const role = user?.publicMetadata?.role as string;
    if (role === 'admin' || role === 'moderator') {
      return role;
    }
    return 'user';
  }, [user]);

  // Track when user likes content
  const trackLike = useCallback((contentType: 'post' | 'closet' | 'course' | 'announcement', contentId: string, contentTitle?: string) => {
    trackUserInteraction({
      action: 'like',
      content_type: contentType,
      content_id: contentId,
      content_title: contentTitle,
      user_role: getUserRole(),
    });

    // Also track as fan activity for closet items
    if (contentType === 'closet') {
      trackFanActivity('outfit_like', {
        content_id: contentId,
        content_title: contentTitle,
      });
    }
  }, [getUserRole]);

  // Track when user saves content
  const trackSave = useCallback((contentType: 'post' | 'closet' | 'course' | 'announcement', contentId: string, contentTitle?: string) => {
    trackUserInteraction({
      action: 'save',
      content_type: contentType,
      content_id: contentId,
      content_title: contentTitle,
      user_role: getUserRole(),
    });

    // Track as fan activity for style saves
    if (contentType === 'closet') {
      trackFanActivity('style_save', {
        content_id: contentId,
        content_title: contentTitle,
      });
    }
  }, [getUserRole]);

  // Track when user comments
  const trackComment = useCallback((contentType: 'post' | 'closet' | 'course' | 'announcement', contentId: string, contentTitle?: string) => {
    trackUserInteraction({
      action: 'comment',
      content_type: contentType,
      content_id: contentId,
      content_title: contentTitle,
      user_role: getUserRole(),
    });
  }, [getUserRole]);

  // Track when user shares content
  const trackShare = useCallback((contentType: 'post' | 'closet' | 'course' | 'announcement', contentId: string, platform: string, contentTitle?: string) => {
    trackUserInteraction({
      action: 'share',
      content_type: contentType,
      content_id: contentId,
      content_title: contentTitle,
      user_role: getUserRole(),
    });
  }, [getUserRole]);

  // Track content creation
  const trackContentCreate = useCallback((contentType: 'post' | 'closet' | 'course' | 'announcement', contentCategory?: string) => {
    trackContentEvent({
      action: 'create',
      content_type: contentType,
      content_category: contentCategory,
      user_role: getUserRole(),
    });

    // Track as fan activity for community posts
    if (contentType === 'post') {
      trackFanActivity('community_post', {
        content_category: contentCategory,
      });
    }
  }, [getUserRole]);

  // Track content viewing
  const trackContentView = useCallback((contentType: 'post' | 'closet' | 'course' | 'announcement', contentId: string, contentCategory?: string) => {
    trackContentEvent({
      action: 'view',
      content_type: contentType,
      content_id: contentId,
      content_category: contentCategory,
      user_role: getUserRole(),
    });
  }, [getUserRole]);

  // Track search behavior
  const trackSearchAction = useCallback((searchTerm: string, searchType: 'posts' | 'closets' | 'courses' | 'users' | 'general', resultsCount?: number) => {
    trackSearch({
      action: 'search',
      search_term: searchTerm,
      search_type: searchType,
      results_count: resultsCount,
    });
  }, []);

  // Track authentication events
  const trackAuthAction = useCallback((action: 'login' | 'logout' | 'signup') => {
    trackAuth(action, 'clerk');
    
    // Set user properties after login
    if (action === 'login' && user) {
      setUserProperties({
        user_id: user.id,
        user_role: getUserRole(),
        registration_date: user.createdAt?.toISOString() || new Date().toISOString(),
      });
    }
  }, [user, getUserRole]);

  // Track course completion
  const trackCourseComplete = useCallback((courseId: string, courseTitle: string) => {
    trackFanActivity('course_complete', {
      course_id: courseId,
      course_title: courseTitle,
    });
  }, []);

  // Initialize user properties when user logs in
  const initializeUserTracking = useCallback(() => {
    if (user) {
      setUserProperties({
        user_id: user.id,
        user_role: getUserRole(),
        registration_date: user.createdAt?.toISOString() || new Date().toISOString(),
      });
    }
  }, [user, getUserRole]);

  return {
    // Content interactions
    trackLike,
    trackSave,
    trackComment,
    trackShare,
    
    // Content management
    trackContentCreate,
    trackContentView,
    
    // Search and discovery
    trackSearchAction,
    
    // Authentication
    trackAuthAction,
    
    // Fan community specific
    trackCourseComplete,
    
    // User management
    initializeUserTracking,
    
    // User info
    user,
    userRole: getUserRole(),
  };
}
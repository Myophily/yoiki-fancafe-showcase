import { getExternalServicesConfig, isDevelopment } from './env';

// Google Analytics event types for Yoiki Fan Cafe
interface AnalyticsEvent {
  action: string;
  category: string;
  label?: string;
  value?: number;
  custom_parameters?: Record<string, any>;
}

// User interaction events specific to fan community
interface UserInteractionEvent {
  action: 'like' | 'comment' | 'share' | 'save' | 'report';
  content_type: 'post' | 'closet' | 'course' | 'announcement';
  content_id: string;
  content_title?: string;
  user_role?: string;
}

// Content events for fan cafe analytics
interface ContentEvent {
  action: 'view' | 'create' | 'edit' | 'delete';
  content_type: 'post' | 'closet' | 'course' | 'announcement' | 'comment';
  content_id?: string;
  content_category?: string;
  user_role?: string;
}

// Community navigation events
interface NavigationEvent {
  action: 'navigate';
  page_location: string;
  page_title: string;
  section: 'community' | 'closet' | 'course' | 'profile' | 'admin' | 'home';
}

// Search events for content discovery
interface SearchEvent {
  action: 'search';
  search_term: string;
  search_type: 'posts' | 'closets' | 'courses' | 'users' | 'general';
  results_count?: number;
}

// Helper to check if analytics is enabled and gtag is available
function isAnalyticsReady(): boolean {
  const { analytics } = getExternalServicesConfig();
  return (
    analytics.enabled &&
    !isDevelopment() &&
    typeof window !== 'undefined' &&
    typeof window.gtag === 'function'
  );
}

// Base function to send events to Google Analytics
function sendAnalyticsEvent(event: AnalyticsEvent): void {
  if (!isAnalyticsReady()) {
    return;
  }

  try {
    window.gtag('event', event.action, {
      event_category: event.category,
      event_label: event.label,
      value: event.value,
      ...event.custom_parameters,
    });
  } catch (error) {
    console.error('Analytics tracking error:', error);
  }
}

// Track user interactions (likes, comments, shares, etc.)
export function trackUserInteraction(event: UserInteractionEvent): void {
  sendAnalyticsEvent({
    action: event.action,
    category: 'user_interaction',
    label: `${event.content_type}_${event.action}`,
    custom_parameters: {
      content_type: event.content_type,
      content_id: event.content_id,
      content_title: event.content_title,
      user_role: event.user_role,
      fan_activity: true,
    },
  });
}

// Track content-related events
export function trackContentEvent(event: ContentEvent): void {
  sendAnalyticsEvent({
    action: event.action,
    category: 'content',
    label: `${event.content_type}_${event.action}`,
    custom_parameters: {
      content_type: event.content_type,
      content_id: event.content_id,
      content_category: event.content_category,
      user_role: event.user_role,
    },
  });
}

// Track page navigation in App Router
export function trackPageView(event: NavigationEvent): void {
  if (!isAnalyticsReady()) {
    if (isDevelopment()) {
      // Page view tracked in development mode
    }
    return;
  }

  try {
    window.gtag('config', getExternalServicesConfig().analytics.measurementId, {
      page_title: event.page_title,
      page_location: event.page_location,
      custom_map: {
        custom_dimension_3: event.section,
      },
    });

    // Also send as an event for better tracking
    sendAnalyticsEvent({
      action: 'page_view',
      category: 'navigation',
      label: event.section,
      custom_parameters: {
        page_title: event.page_title,
        page_location: event.page_location,
        community_section: event.section,
      },
    });
  } catch (error) {
    console.error('Page view tracking error:', error);
  }
}

// Track search behavior
export function trackSearch(event: SearchEvent): void {
  sendAnalyticsEvent({
    action: 'search',
    category: 'content_discovery',
    label: event.search_type,
    custom_parameters: {
      search_term: event.search_term,
      search_type: event.search_type,
      results_count: event.results_count,
    },
  });
}

// Track user engagement timing
export function trackEngagement(timeOnPage: number, scrollDepth: number): void {
  sendAnalyticsEvent({
    action: 'engagement',
    category: 'user_behavior',
    value: Math.round(timeOnPage),
    custom_parameters: {
      engagement_time_msec: timeOnPage,
      scroll_depth: Math.round(scrollDepth),
    },
  });
}

// Track file downloads (images, documents, etc.)
export function trackDownload(fileName: string, fileType: string): void {
  sendAnalyticsEvent({
    action: 'file_download',
    category: 'content_interaction',
    label: fileType,
    custom_parameters: {
      file_name: fileName,
      file_type: fileType,
    },
  });
}

// Track social media shares
export function trackShare(platform: string, contentType: string, contentId: string): void {
  sendAnalyticsEvent({
    action: 'share',
    category: 'social_interaction',
    label: platform,
    custom_parameters: {
      share_platform: platform,
      content_type: contentType,
      content_id: contentId,
    },
  });
}

// Track error events for debugging
export function trackError(errorType: string, errorMessage: string, errorLocation?: string): void {
  sendAnalyticsEvent({
    action: 'exception',
    category: 'technical',
    label: errorType,
    custom_parameters: {
      description: errorMessage,
      fatal: false,
      error_location: errorLocation,
    },
  });
}

// Track user authentication events
export function trackAuth(action: 'login' | 'logout' | 'signup', method?: string): void {
  sendAnalyticsEvent({
    action: action,
    category: 'authentication',
    label: method || 'clerk',
    custom_parameters: {
      method: method || 'clerk',
    },
  });
}

// Track custom fan cafe events
export function trackFanActivity(
  activity: 'outfit_like' | 'style_save' | 'course_complete' | 'community_post',
  details?: Record<string, any>
): void {
  sendAnalyticsEvent({
    action: activity,
    category: 'fan_community',
    label: activity,
    custom_parameters: {
      fan_engagement: true,
      ...details,
    },
  });
}

// Set user properties for segmentation
export function setUserProperties(properties: {
  user_id?: string;
  user_role?: 'admin' | 'moderator' | 'user';
  registration_date?: string;
  preferred_content?: string;
}): void {
  if (!isAnalyticsReady()) {
    return;
  }

  try {
    window.gtag('config', getExternalServicesConfig().analytics.measurementId, {
      user_id: properties.user_id,
      custom_map: {
        custom_dimension_1: properties.user_role,
      },
    });

    // Set additional user properties
    window.gtag('set', 'user_properties', {
      user_role: properties.user_role,
      registration_date: properties.registration_date,
      preferred_content: properties.preferred_content,
      community_member: true,
    });
  } catch (error) {
    console.error('User properties setting error:', error);
  }
}

// Track performance metrics
export function trackPerformance(metric: string, value: number, unit?: string): void {
  sendAnalyticsEvent({
    action: 'performance_metric',
    category: 'technical',
    label: metric,
    value: Math.round(value),
    custom_parameters: {
      metric_name: metric,
      metric_value: value,
      metric_unit: unit || 'ms',
    },
  });
}

// Consent management for privacy compliance
export function updateAnalyticsConsent(hasConsent: boolean): void {
  if (!isAnalyticsReady()) {
    return;
  }

  try {
    window.gtag('consent', 'update', {
      analytics_storage: hasConsent ? 'granted' : 'denied',
      ad_storage: 'denied', // Always deny ad storage for privacy
      functionality_storage: hasConsent ? 'granted' : 'denied',
      personalization_storage: 'denied', // Deny personalization for privacy
      security_storage: 'granted', // Always allow security storage
    });
  } catch (error) {
    console.error('Consent update error:', error);
  }
}

// Initialize consent defaults (should be called before GA loads)
export function initializeConsent(): void {
  if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
    try {
      window.gtag('consent', 'default', {
        analytics_storage: 'denied',
        ad_storage: 'denied',
        functionality_storage: 'denied',
        personalization_storage: 'denied',
        security_storage: 'granted',
        wait_for_update: 500,
      });
    } catch (error) {
      console.error('Consent initialization error:', error);
    }
  }
}
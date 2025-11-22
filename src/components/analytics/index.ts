// Analytics components for easy importing
export { default as GoogleAnalytics } from './GoogleAnalytics';
export { default as PageViewTracker } from './PageViewTracker';
export { default as PageViewTrackerWrapper } from './PageViewTrackerWrapper';
export { default as ConsentBanner } from './ConsentBanner';

// Re-export analytics utilities
export * from '@/lib/analytics';

// Re-export analytics hook
export { useAnalytics } from '@/hooks/useAnalytics';
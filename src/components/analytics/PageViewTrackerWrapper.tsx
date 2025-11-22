'use client';

import { Suspense } from 'react';
import PageViewTracker from './PageViewTracker';

// Fallback component for when PageViewTracker is loading
function PageViewTrackerFallback() {
  // This component doesn't render anything, just like PageViewTracker
  return null;
}

// Wrapper component with Suspense boundary for useSearchParams
export default function PageViewTrackerWrapper() {
  return (
    <Suspense fallback={<PageViewTrackerFallback />}>
      <PageViewTracker />
    </Suspense>
  );
}
"use client";

/**
 * Proper logout utility that uses Clerk's session.remove() method
 * to invalidate HttpOnly cookies without triggering Server Actions
 */

// Extend Window interface to include Clerk
declare global {
  interface Window {
    Clerk?: {
      session?: {
        remove(): Promise<any>;
      };
      loaded?: boolean;
    };
  }
}

/**
 * Wait for Clerk to be loaded and available
 */
async function waitForClerk(maxWaitTime = 5000): Promise<boolean> {
  const startTime = Date.now();
  
  while (Date.now() - startTime < maxWaitTime) {
    if (window.Clerk && window.Clerk.loaded && window.Clerk.session) {
      return true;
    }
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  
  return false;
}

/**
 * Clear accessible Clerk-related storage (fallback cleanup)
 */
function clearAccessibleClerkData() {
  try {
    // Clear accessible localStorage entries
    const localStorageKeys = Object.keys(localStorage);
    localStorageKeys.forEach(key => {
      if (key.includes('clerk') || key.includes('__clerk')) {
        localStorage.removeItem(key);
      }
    });

    // Clear accessible sessionStorage entries
    const sessionStorageKeys = Object.keys(sessionStorage);
    sessionStorageKeys.forEach(key => {
      if (key.includes('clerk') || key.includes('__clerk')) {
        sessionStorage.removeItem(key);
      }
    });

    // Clear accessible cookies (not HttpOnly ones)
    const accessibleCookies = ['__session', '__clerk_uat'];
    accessibleCookies.forEach(cookieName => {
      document.cookie = `${cookieName}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
      document.cookie = `${cookieName}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=${window.location.hostname}`;
      document.cookie = `${cookieName}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=.${window.location.hostname}`;
    });
  } catch (error) {
    console.warn('Error clearing accessible Clerk data:', error);
  }
}

/**
 * Proper logout using Clerk's session.remove() method
 */
export async function manualLogout(redirectUrl: string = '/') {
  try {
    // Wait for Clerk to be available
    const clerkReady = await waitForClerk();
    
    if (clerkReady && window.Clerk?.session) {
      // Use Clerk's proper session removal method
      // This invalidates HttpOnly cookies on the server
      await window.Clerk.session.remove();
    } else {
      console.warn('Clerk not available, falling back to manual cleanup');
      // Fallback: clear what we can access
      clearAccessibleClerkData();
    }
    
    // Small delay to ensure session removal completes
    await new Promise(resolve => setTimeout(resolve, 200));
    
    // Navigate to redirect URL
    window.location.href = redirectUrl;
    
  } catch (error) {
    console.error('Logout error:', error);
    
    // Fallback: clear accessible data and navigate
    clearAccessibleClerkData();
    
    // Still navigate to ensure user experience
    window.location.href = redirectUrl;
  }
}

/**
 * Safe logout that preserves user preferences
 */
export async function safeLogout(redirectUrl: string = '/') {
  try {
    // Save non-sensitive user preferences before logout
    const theme = localStorage.getItem('theme');
    const language = localStorage.getItem('language');
    const preferences = localStorage.getItem('preferences');
    
    // Perform proper logout
    await manualLogout(redirectUrl);
    
    // Note: The navigation in manualLogout will prevent this code from running
    // But if for some reason it doesn't navigate, restore preferences
    if (theme) localStorage.setItem('theme', theme);
    if (language) localStorage.setItem('language', language);
    if (preferences) localStorage.setItem('preferences', preferences);
    
  } catch (error) {
    console.error('Safe logout error:', error);
    // Fallback to basic logout
    manualLogout(redirectUrl);
  }
}
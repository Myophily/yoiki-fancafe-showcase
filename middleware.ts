import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import { getUserRole, hasRole } from '@/lib/auth';

// Define route matchers for different protection levels
const isPublicRoute = createRouteMatcher([
  '/',
  '/community',
  '/community/(.*)', // Allow individual community posts for non-logged-in users
  '/closet',
  '/closet/(.*)',
  '/course',
  '/announcements',
  '/post/(.*)',
  '/search', // Allow search functionality for non-logged-in users
  '/profile/(.*)', // Allow viewing user profiles for non-logged-in users
  '/sign-in(.*)',
  '/sign-up(.*)',
  '/api/posts(.*)',
  '/api/closet(.*)',
  '/api/announcements(.*)',
  '/api/courses(.*)',
  '/api/search(.*)',
  '/api/comments(.*)', // Allow comment viewing for non-logged-in users
  '/api/settings', // Allow settings for YouTube video access
  '/api/users/sync', // Allow sync route for user creation
  '/api/users/(.*)/profile', // Allow user profile viewing for non-logged-in users
  '/api/users/(.*)/posts', // Allow user posts viewing for non-logged-in users
]);

const isAdminRoute = createRouteMatcher(['/admin(.*)']);

export default clerkMiddleware(async (auth, req) => {
  const { userId, sessionClaims, redirectToSignIn } = await auth();


  // Allow public routes
  if (isPublicRoute(req)) {
    return NextResponse.next();
  }

  // Require authentication for all non-public routes
  if (!userId) {
    return redirectToSignIn();
  }

  // Protect admin routes with role-based access
  if (isAdminRoute(req)) {
    // Use the same role detection logic as the rest of the app
    const userRole = getUserRole(sessionClaims);
    
    // Only allow moderator and admin roles to access admin routes
    if (!hasRole(userRole, 'moderator')) {
      const url = new URL('/', req.url);
      return NextResponse.redirect(url);
    }
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    // Always run for API routes
    '/(api|trpc)(.*)',
  ],
};

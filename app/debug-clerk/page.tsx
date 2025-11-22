'use client';

import { useAuth, useUser } from '@clerk/nextjs';
import { Card, CardContent } from '@/components/ui/card';
import Layout from '@/components/layout/Layout';

export default function DebugClerk() {
  const { isLoaded, isSignedIn, userId } = useAuth();
  const { user } = useUser();

  return (
    <Layout>
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl font-bold mb-6">Clerk Debug Information</h1>
        
        <Card className="mb-4">
          <CardContent className="p-6">
            <h2 className="text-lg font-semibold mb-4">Authentication Status</h2>
            <div className="space-y-2 text-sm">
              <p><strong>Is Loaded:</strong> {isLoaded ? '✅ Yes' : '❌ No'}</p>
              <p><strong>Is Signed In:</strong> {isSignedIn ? '✅ Yes' : '❌ No'}</p>
              <p><strong>User ID:</strong> {userId || 'None'}</p>
            </div>
          </CardContent>
        </Card>

        <Card className="mb-4">
          <CardContent className="p-6">
            <h2 className="text-lg font-semibold mb-4">Environment Variables</h2>
            <div className="space-y-2 text-sm">
              <p><strong>Publishable Key:</strong> {process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ? '✅ Set' : '❌ Missing'}</p>
              <p><strong>Sign In URL:</strong> {process.env.NEXT_PUBLIC_CLERK_SIGN_IN_URL || '/sign-in'}</p>
              <p><strong>Sign Up URL:</strong> {process.env.NEXT_PUBLIC_CLERK_SIGN_UP_URL || '/sign-up'}</p>
            </div>
          </CardContent>
        </Card>

        {user && (
          <Card>
            <CardContent className="p-6">
              <h2 className="text-lg font-semibold mb-4">User Information</h2>
              <div className="space-y-2 text-sm">
                <p><strong>ID:</strong> {user.id}</p>
                <p><strong>Email:</strong> {user.primaryEmailAddress?.emailAddress}</p>
                <p><strong>First Name:</strong> {user.firstName}</p>
                <p><strong>Username:</strong> {user.username}</p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </Layout>
  );
}
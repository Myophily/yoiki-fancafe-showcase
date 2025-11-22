import { NextRequest, NextResponse } from 'next/server';
import { verifyWebhook } from '@clerk/nextjs/webhooks';
import { userOperations } from '@/lib/db/operations';

// Use edge runtime for Cloudflare Pages compatibility
export const runtime = 'edge';

export async function POST(request: NextRequest) {
  try {
    // Verify the webhook signature
    const evt = await verifyWebhook(request);

    // Extract event data
    const eventType = evt.type;
    const eventData = evt.data;

    // Handle different event types
    switch (eventType) {
      case 'user.created':
        await handleUserCreated(eventData);
        break;

      case 'user.updated':
        await handleUserUpdated(eventData);
        break;

      case 'user.deleted':
        await handleUserDeleted(eventData);
        break;

      default:
        break;
    }

    return new Response('Webhook processed successfully', { status: 200 });
  } catch (err) {
    console.error('Error processing webhook:', err);
    return new Response('Error processing webhook', { status: 400 });
  }
}

/**
 * Handle user creation events
 */
async function handleUserCreated(userData: any) {
  try {
    const email = userData.email_addresses?.find(
      (e: any) => e.id === userData.primary_email_address_id
    )?.email_address;

    if (!email) {
      console.error('No email found for user:', userData.id);
      return;
    }

    const syncData = {
      id: userData.id,
      email: email,
      username: userData.username || undefined,
      displayName: userData.first_name && userData.last_name 
        ? `${userData.first_name} ${userData.last_name}`.trim()
        : userData.first_name || userData.last_name || undefined,
      profileImage: userData.image_url || undefined,
    };

    await userOperations.syncUser(syncData);
  } catch (error) {
    console.error('Failed to handle user.created webhook:', error);
    throw error;
  }
}

/**
 * Handle user update events - this is the key function for profile sync
 */
async function handleUserUpdated(userData: any) {
  try {
    const email = userData.email_addresses?.find(
      (e: any) => e.id === userData.primary_email_address_id
    )?.email_address;

    if (!email) {
      console.error('No email found for user:', userData.id);
      return;
    }

    // Check if user exists in database
    const existingUser = await userOperations.getUserProfile(userData.id);
    
    if (!existingUser) {
      // If user doesn't exist, create them
      await handleUserCreated(userData);
      return;
    }

    // Prepare sync data with updated information from Clerk
    const syncData = {
      id: userData.id,
      email: email,
      username: userData.username || undefined,
      displayName: userData.first_name && userData.last_name 
        ? `${userData.first_name} ${userData.last_name}`.trim()
        : userData.first_name || userData.last_name || undefined,
      profileImage: userData.image_url || undefined,
    };

    // Use the enhanced sync function with merge strategy
    // This preserves database-specific fields like bio while updating Clerk fields
    await userOperations.syncProfileWithClerk(userData.id, syncData, {
      strategy: 'clerk-wins', // Clerk data takes precedence for image/name updates
      updateClerk: false, // Don't update Clerk (this webhook came from Clerk)
    });
  } catch (error) {
    console.error('Failed to handle user.updated webhook:', error);
    throw error;
  }
}

/**
 * Handle user deletion events
 */
async function handleUserDeleted(userData: any) {
  try {
    // For user deletion, we might want to soft-delete or deactivate rather than hard delete
    // to preserve post/comment relationships
    const existingUser = await userOperations.getUserProfile(userData.id);
    
    if (existingUser) {
      // Soft delete by deactivating the user
      await userOperations.updateUserProfile(userData.id, {
        displayName: '[삭제된 사용자]',
      });
    }
  } catch (error) {
    console.error('Failed to handle user.deleted webhook:', error);
    // Don't throw error for deletion failures to avoid webhook retries
  }
}
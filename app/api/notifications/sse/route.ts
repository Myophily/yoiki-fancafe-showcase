import { currentUser } from '@clerk/nextjs/server';

// Use edge runtime for Cloudflare Pages compatibility
export const runtime = 'edge';

export async function GET() {
  try {
    // Authenticate user
    const user = await currentUser();
    if (!user) {
      console.warn('🔐 SSE: Unauthorized access attempt');
      return new Response('Unauthorized', { status: 401 });
    }

    // Create TextEncoder for converting strings to bytes (required for Cloudflare Edge Runtime)
    const encoder = new TextEncoder();

    // Store interval reference outside ReadableStream for proper cleanup
    let heartbeatInterval: NodeJS.Timeout | null = null;

    // Create readable stream for SSE following Cloudflare Workers pattern
    const stream = new ReadableStream({
      start(controller) {
        // Send initial connection message
        const connectMessage = {
          type: 'connected',
          message: '알림 연결이 설정되었습니다',
          timestamp: new Date().toISOString(),
          userId: user.id
        };
        
        try {
          // Encode string to bytes for Cloudflare Edge Runtime compatibility
          const messageData = `data: ${JSON.stringify(connectMessage)}\n\n`;
          controller.enqueue(encoder.encode(messageData));
        } catch (error) {
          console.error(`❌ SSE: Failed to send connection message to user ${user.id}:`, error);
          controller.error(error);
          return;
        }

        // Set up heartbeat to keep connection alive and prevent Cloudflare timeout
        heartbeatInterval = setInterval(() => {
          try {
            const heartbeatMessage = {
              type: 'heartbeat',
              timestamp: new Date().toISOString()
            };
            const heartbeatData = `data: ${JSON.stringify(heartbeatMessage)}\n\n`;
            controller.enqueue(encoder.encode(heartbeatData));
          } catch (error) {
            console.error(`❌ SSE: Failed to send heartbeat to user ${user.id}:`, error);
            if (heartbeatInterval) {
              clearInterval(heartbeatInterval);
              heartbeatInterval = null;
            }
            controller.error(error);
          }
        }, 30000); // Send heartbeat every 30 seconds
      },

      cancel() {
        // Clean up heartbeat interval
        if (heartbeatInterval) {
          clearInterval(heartbeatInterval);
          heartbeatInterval = null;
        }
      }
    });

    // Return SSE response with proper headers for Cloudflare compatibility
    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET',
        'Access-Control-Allow-Headers': 'Cache-Control',
        'X-Accel-Buffering': 'no', // Prevent proxy buffering
      },
    });
  } catch (error) {
    console.error('❌ SSE: Connection error:', error);
    return new Response(
      JSON.stringify({ 
        error: 'Internal Server Error', 
        message: 'Failed to establish SSE connection',
        timestamp: new Date().toISOString()
      }), 
      { 
        status: 500,
        headers: {
          'Content-Type': 'application/json',
        }
      }
    );
  }
}
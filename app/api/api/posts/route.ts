// Proxy for /api/api/posts -> /api/posts
// This handles the duplicate /api prefix issue in the deployed code

// Import the actual handlers from the correct location
import { GET, POST } from '../../posts/route';

// Use same runtime as original
export const runtime = 'edge';

// Re-export the handlers - they will handle the requests identically
export { GET, POST };
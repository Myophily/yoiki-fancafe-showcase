// Proxy for /api/api/closet -> /api/closet
// This handles the duplicate /api prefix issue in the deployed code

// Import the actual handlers from the correct location
import { GET, POST } from '../../closet/route';

// Use same runtime as original
export const runtime = 'edge';

// Re-export the handlers - they will handle the requests identically
export { GET, POST };
// Proxy for /api/api/settings -> /api/settings
// This handles the duplicate /api prefix issue in the deployed code

// Import the actual handlers from the correct location
import { GET, PUT } from '../../settings/route';

// Use same runtime as original
export const runtime = 'edge';

// Re-export the handlers - they will handle the requests identically
export { GET, PUT };
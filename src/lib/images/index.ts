/**
 * Image utilities entry point
 */

export * from './base64';
export * from './extraction';

// Re-export common functions for convenience
export {
  validateBase64Image,
  processBase64Image,
  fileToBase64,
  base64ToBlob,
  validateBase64Images,
  formatFileSize,
  getImageInfo
} from './base64';

export {
  extractImagesFromHTML,
  extractFirstImageFromHTML,
  extractImagesFromHTMLWithLimit,
  hasImagesInHTML,
  generateThumbnailFromBase64,
  extractImageMetadata,
  cleanInvalidImagesFromHTML
} from './extraction';

// Default image validation options for the app
export const YOIKI_IMAGE_OPTIONS = {
  maxSizeBytes: 2 * 1024 * 1024, // 2MB
  allowedTypes: ['image/jpeg', 'image/png', 'image/webp'],
  maxWidth: 1920,
  maxHeight: 1080,
};

// Specific options for profile images
export const PROFILE_IMAGE_OPTIONS = {
  maxSizeBytes: 1 * 1024 * 1024, // 1MB
  allowedTypes: ['image/jpeg', 'image/png', 'image/webp'],
  maxWidth: 512,
  maxHeight: 512,
};
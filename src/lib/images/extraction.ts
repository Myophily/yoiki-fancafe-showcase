/**
 * Image Extraction Utilities
 * For extracting base64 images from HTML content and generating thumbnails
 */

import { validateBase64Image } from './base64';

/**
 * Extract all base64 images from HTML content
 */
export function extractImagesFromHTML(htmlContent: string): string[] {
  if (!htmlContent) return [];

  // Regex to match img tags with base64 src
  const imgRegex = /<img[^>]*src="(data:image\/[^"]+)"[^>]*>/gi;
  const images: string[] = [];
  let match;

  while ((match = imgRegex.exec(htmlContent)) !== null) {
    const base64String = match[1];
    
    // Validate the extracted base64 image
    const validation = validateBase64Image(base64String);
    if (validation.isValid) {
      images.push(base64String);
    }
  }

  return images;
}

/**
 * Extract the first valid base64 image from HTML content for thumbnail
 */
export function extractFirstImageFromHTML(htmlContent: string): string | null {
  const images = extractImagesFromHTML(htmlContent);
  return images.length > 0 ? images[0] : null;
}

/**
 * Extract multiple base64 images from HTML content up to a limit
 */
export function extractImagesFromHTMLWithLimit(htmlContent: string, limit: number = 5): string[] {
  const images = extractImagesFromHTML(htmlContent);
  return images.slice(0, limit);
}

/**
 * Check if HTML content contains any images
 */
export function hasImagesInHTML(htmlContent: string): boolean {
  if (!htmlContent) return false;
  
  const imgRegex = /<img[^>]*src="data:image\/[^"]*"[^>]*>/i;
  return imgRegex.test(htmlContent);
}

/**
 * Generate a simple thumbnail by using the original image
 */
export function generateThumbnailFromBase64(base64String: string, maxSize: number = 200): string {
  return base64String;
}

/**
 * Extract image metadata from HTML content
 */
export function extractImageMetadata(htmlContent: string): Array<{
  src: string;
  alt?: string;
  title?: string;
  width?: string;
  height?: string;
}> {
  if (!htmlContent) return [];

  const imgRegex = /<img[^>]*>/gi;
  const metadata: Array<{
    src: string;
    alt?: string;
    title?: string;
    width?: string;
    height?: string;
  }> = [];
  
  let match;
  while ((match = imgRegex.exec(htmlContent)) !== null) {
    const imgTag = match[0];
    
    // Extract src attribute
    const srcMatch = imgTag.match(/src="([^"]+)"/i);
    if (!srcMatch || !srcMatch[1].startsWith('data:image/')) continue;
    
    const src = srcMatch[1];
    
    // Validate the base64 image
    const validation = validateBase64Image(src);
    if (!validation.isValid) continue;

    // Extract other attributes
    const altMatch = imgTag.match(/alt="([^"]+)"/i);
    const titleMatch = imgTag.match(/title="([^"]+)"/i);
    const widthMatch = imgTag.match(/width="([^"]+)"/i);
    const heightMatch = imgTag.match(/height="([^"]+)"/i);

    metadata.push({
      src,
      alt: altMatch?.[1],
      title: titleMatch?.[1],
      width: widthMatch?.[1],
      height: heightMatch?.[1],
    });
  }

  return metadata;
}

/**
 * Clean HTML content by removing invalid images
 */
export function cleanInvalidImagesFromHTML(htmlContent: string): string {
  if (!htmlContent) return htmlContent;

  return htmlContent.replace(/<img[^>]*src="(data:image\/[^"]+)"[^>]*>/gi, (match, base64String) => {
    const validation = validateBase64Image(base64String);
    return validation.isValid ? match : '';
  });
}
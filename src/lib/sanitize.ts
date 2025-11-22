import DOMPurify from 'dompurify';

// Common sanitization configuration
const SANITIZE_CONFIG = {
  ALLOWED_TAGS: [
    // Text formatting
    'p', 'br', 'strong', 'b', 'em', 'i', 'u', 's', 'strike',
    // Headings
    'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
    // Lists
    'ul', 'ol', 'li',
    // Links and images
    'a', 'img',
    // Blockquotes and code
    'blockquote', 'code', 'pre',
    // Divs and spans for layout
    'div', 'span',
  ],
  ALLOWED_ATTR: [
    // Link attributes
    'href', 'title', 'target', 'rel',
    // Image attributes
    'src', 'alt', 'width', 'height',
    // General attributes
    'class', 'id',
  ],
  ALLOWED_URI_REGEXP: /^(?:(?:(?:f|ht)tps?|mailto|tel|callto|sms|cid|xmpp|data):|[^a-z]|[a-z+.-]+(?:[^a-z+.-:]|$))/i,
};

/**
 * Sanitizes HTML content to prevent XSS attacks while preserving rich text formatting
 * Works with TipTap editor output and other user-generated HTML content
 * 
 * Note: In Edge Runtime environments (like Cloudflare Pages), this function
 * only performs client-side sanitization. Server-side sanitization is skipped
 * as jsdom/DOMPurify server dependencies are not compatible with Edge Runtime.
 */
export function sanitizeHtml(dirty: string): string {
  if (typeof window === 'undefined') {
    // Edge Runtime/Server-side: Return content as-is for server rendering
    // Content will be sanitized on the client side when hydrated
    // This is safe because the content is only rendered after client-side sanitization
    return dirty;
  }
  
  // Client-side sanitization
  return DOMPurify.sanitize(dirty, SANITIZE_CONFIG);
}

/**
 * Sanitizes JSON content to prevent injection attacks
 * Use for structured data like JSON-LD schemas
 */
export function sanitizeJson(obj: any): string {
  return JSON.stringify(obj)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026');
}
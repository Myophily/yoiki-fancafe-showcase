/**
 * Base64 Image Handling Utilities
 * For storing and processing images as Base64 strings in the database
 */

export interface ImageValidationOptions {
  maxSizeBytes?: number; // Default: 2MB
  allowedTypes?: string[]; // Default: ['image/jpeg', 'image/png', 'image/webp']
  maxWidth?: number;
  maxHeight?: number;
}

export interface ProcessedImage {
  base64: string;
  mimeType: string;
  originalSize: number;
  compressedSize: number;
  width: number;
  height: number;
}

const DEFAULT_OPTIONS: Required<ImageValidationOptions> = {
  maxSizeBytes: 2 * 1024 * 1024, // 2MB
  allowedTypes: ['image/jpeg', 'image/png', 'image/webp'],
  maxWidth: 1920,
  maxHeight: 1080,
};

/**
 * Validate Base64 image string
 */
export function validateBase64Image(
  base64String: string,
  options: ImageValidationOptions = {}
): { isValid: boolean; error?: string; mimeType?: string; size?: number } {
  const opts = { ...DEFAULT_OPTIONS, ...options };

  try {
    // Check if it's a valid base64 string
    if (!base64String.startsWith('data:image/')) {
      return { isValid: false, error: '유효한 이미지 형식이 아닙니다' };
    }

    // Extract MIME type
    const mimeTypeMatch = base64String.match(/data:([^;]+);base64,/);
    if (!mimeTypeMatch) {
      return { isValid: false, error: '이미지 형식을 확인할 수 없습니다' };
    }

    const mimeType = mimeTypeMatch[1];
    if (!opts.allowedTypes.includes(mimeType)) {
      return { 
        isValid: false, 
        error: `지원하지 않는 이미지 형식입니다. 지원 형식: ${opts.allowedTypes.join(', ')}` 
      };
    }

    // Calculate file size (Base64 string is ~33% larger than binary)
    const base64Data = base64String.split(',')[1];
    const sizeInBytes = (base64Data.length * 3) / 4;
    
    if (sizeInBytes > opts.maxSizeBytes) {
      const maxSizeMB = (opts.maxSizeBytes / (1024 * 1024)).toFixed(1);
      return { 
        isValid: false, 
        error: `이미지 크기가 너무 큽니다. 최대 크기: ${maxSizeMB}MB` 
      };
    }

    return { isValid: true, mimeType, size: sizeInBytes };
  } catch (error) {
    return { isValid: false, error: '이미지 검증 중 오류가 발생했습니다' };
  }
}

/**
 * Compress and process Base64 image
 */
export async function processBase64Image(
  base64String: string,
  options: ImageValidationOptions = {}
): Promise<ProcessedImage> {
  const opts = { ...DEFAULT_OPTIONS, ...options };
  
  // Validate first
  const validation = validateBase64Image(base64String, options);
  if (!validation.isValid) {
    throw new Error(validation.error);
  }

  const mimeType = validation.mimeType!;
  const originalSize = validation.size!;

  // For client-side processing, we'll return the image as-is for now
  // In a real implementation, you might want to use canvas for compression
  return {
    base64: base64String,
    mimeType,
    originalSize,
    compressedSize: originalSize,
    width: 0, // Would need image processing library to get actual dimensions
    height: 0,
  };
}

/**
 * Convert File to Base64 string (client-side)
 */
export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('파일을 Base64로 변환할 수 없습니다'));
      }
    };
    reader.onerror = () => reject(new Error('파일 읽기 중 오류가 발생했습니다'));
    reader.readAsDataURL(file);
  });
}

/**
 * Convert Base64 to Blob for download
 */
export function base64ToBlob(base64String: string): Blob {
  const [header, data] = base64String.split(',');
  const mimeType = header.match(/data:([^;]+);base64/)?.[1] || 'image/jpeg';
  
  const byteCharacters = atob(data);
  const byteArrays = [];
  
  for (let offset = 0; offset < byteCharacters.length; offset += 1024) {
    const slice = byteCharacters.slice(offset, offset + 1024);
    const byteNumbers = new Array(slice.length);
    
    for (let i = 0; i < slice.length; i++) {
      byteNumbers[i] = slice.charCodeAt(i);
    }
    
    byteArrays.push(new Uint8Array(byteNumbers));
  }
  
  return new Blob(byteArrays, { type: mimeType });
}

/**
 * Generate thumbnail from Base64 image
 */
export async function generateThumbnail(
  base64String: string,
  maxSize: number = 200
): Promise<string> {
  // This would require canvas manipulation in a real implementation
  // For now, return the original image
  return base64String;
}

/**
 * Batch validate multiple Base64 images
 */
export function validateBase64Images(
  base64Images: string[],
  options: ImageValidationOptions = {}
): { valid: string[]; invalid: Array<{ index: number; error: string }> } {
  const valid: string[] = [];
  const invalid: Array<{ index: number; error: string }> = [];

  base64Images.forEach((image, index) => {
    const validation = validateBase64Image(image, options);
    if (validation.isValid) {
      valid.push(image);
    } else {
      invalid.push({ index, error: validation.error! });
    }
  });

  return { valid, invalid };
}

/**
 * Format file size for display
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

/**
 * Get image info from Base64 string
 */
export function getImageInfo(base64String: string): {
  mimeType: string;
  size: number;
  sizeFormatted: string;
} | null {
  const validation = validateBase64Image(base64String);
  if (!validation.isValid) {
    return null;
  }
  
  return {
    mimeType: validation.mimeType!,
    size: validation.size!,
    sizeFormatted: formatFileSize(validation.size!),
  };
}
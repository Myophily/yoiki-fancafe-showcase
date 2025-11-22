import imageCompression from 'browser-image-compression';

export interface ImageCompressionOptions {
  maxSizeMB?: number;
  maxWidthOrHeight?: number;
  quality?: number;
  useWebWorker?: boolean;
  preserveExif?: boolean;
}

export interface ValidationResult {
  isValid: boolean;
  error?: string;
}

export interface ImageMetadata {
  originalSize: number;
  compressedSize: number;
  format: string;
  width: number;
  height: number;
}

const DEFAULT_COMPRESSION_OPTIONS: Required<ImageCompressionOptions> = {
  maxSizeMB: 0.5,
  maxWidthOrHeight: 1920,
  quality: 0.8,
  useWebWorker: true,
  preserveExif: false,
};

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_FILE_SIZE_MB = 2;

export const validateImageFile = (file: File): ValidationResult => {
  if (!file) {
    return { isValid: false, error: '파일이 선택되지 않았습니다.' };
  }

  if (!ALLOWED_MIME_TYPES.includes(file.type)) {
    return { 
      isValid: false, 
      error: 'JPEG, PNG, WebP 형식의 이미지만 업로드 가능합니다.' 
    };
  }

  const fileSizeMB = file.size / (1024 * 1024);
  if (fileSizeMB > MAX_FILE_SIZE_MB) {
    return { 
      isValid: false, 
      error: `파일 크기는 ${MAX_FILE_SIZE_MB}MB 이하여야 합니다. (현재: ${fileSizeMB.toFixed(2)}MB)` 
    };
  }

  return { isValid: true };
};

export const validateBase64Image = (base64String: string): ValidationResult => {
  if (!base64String) {
    return { isValid: false, error: 'Base64 문자열이 비어있습니다.' };
  }

  const base64Regex = /^data:image\/(jpeg|jpg|png|webp);base64,/;
  if (!base64Regex.test(base64String)) {
    return { 
      isValid: false, 
      error: '올바른 Base64 이미지 형식이 아닙니다.' 
    };
  }

  try {
    const sizeInBytes = (base64String.length * 3) / 4;
    const sizeInMB = sizeInBytes / (1024 * 1024);
    
    if (sizeInMB > MAX_FILE_SIZE_MB) {
      return { 
        isValid: false, 
        error: `Base64 이미지 크기는 ${MAX_FILE_SIZE_MB}MB 이하여야 합니다. (현재: ${sizeInMB.toFixed(2)}MB)` 
      };
    }
  } catch (error) {
    return { isValid: false, error: 'Base64 문자열 크기를 계산할 수 없습니다.' };
  }

  return { isValid: true };
};

export const compressImage = async (
  file: File,
  options: ImageCompressionOptions = {},
  onProgress?: (progress: number) => void
): Promise<File> => {
  const validation = validateImageFile(file);
  if (!validation.isValid) {
    throw new Error(validation.error);
  }

  const compressionOptions = {
    ...DEFAULT_COMPRESSION_OPTIONS,
    ...options,
    onProgress,
  };

  try {
    const compressedFile = await imageCompression(file, compressionOptions);
    return compressedFile;
  } catch (error) {
    throw new Error(`이미지 압축 중 오류가 발생했습니다: ${error instanceof Error ? error.message : '알 수 없는 오류'}`);
  }
};

export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = () => {
      const result = reader.result as string;
      const validation = validateBase64Image(result);
      
      if (!validation.isValid) {
        reject(new Error(validation.error));
        return;
      }
      
      resolve(result);
    };
    
    reader.onerror = () => {
      reject(new Error('파일을 Base64로 변환하는 중 오류가 발생했습니다.'));
    };
    
    reader.readAsDataURL(file);
  });
};

export const base64ToBlob = (base64String: string): Blob => {
  const validation = validateBase64Image(base64String);
  if (!validation.isValid) {
    throw new Error(validation.error);
  }

  try {
    const [header, data] = base64String.split(',');
    const mimeType = header.match(/data:([^;]+)/)?.[1] || 'image/jpeg';
    
    const binaryString = atob(data);
    const bytes = new Uint8Array(binaryString.length);
    
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    
    return new Blob([bytes], { type: mimeType });
  } catch (error) {
    throw new Error('Base64를 Blob으로 변환하는 중 오류가 발생했습니다.');
  }
};

export const downloadBase64Image = (base64String: string, filename: string = 'image'): void => {
  try {
    const blob = base64ToBlob(base64String);
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    URL.revokeObjectURL(url);
  } catch (error) {
    throw new Error('이미지 다운로드 중 오류가 발생했습니다.');
  }
};

export const getImageMetadata = async (file: File): Promise<ImageMetadata> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    
    img.onload = () => {
      const metadata: ImageMetadata = {
        originalSize: file.size,
        compressedSize: file.size,
        format: file.type,
        width: img.naturalWidth,
        height: img.naturalHeight,
      };
      
      URL.revokeObjectURL(url);
      resolve(metadata);
    };
    
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('이미지 메타데이터를 가져올 수 없습니다.'));
    };
    
    img.src = url;
  });
};

export const compressAndEncodeImage = async (
  file: File,
  options: ImageCompressionOptions = {},
  onProgress?: (progress: number) => void
): Promise<{ base64: string; metadata: ImageMetadata }> => {
  try {
    const originalMetadata = await getImageMetadata(file);
    
    const compressedFile = await compressImage(file, options, (progress) => {
      onProgress?.(progress * 0.8);
    });
    
    onProgress?.(85);
    
    const base64 = await fileToBase64(compressedFile);
    
    onProgress?.(95);
    
    const finalMetadata: ImageMetadata = {
      ...originalMetadata,
      compressedSize: compressedFile.size,
    };
    
    onProgress?.(100);
    
    return { base64, metadata: finalMetadata };
  } catch (error) {
    throw new Error(`이미지 처리 중 오류가 발생했습니다: ${error instanceof Error ? error.message : '알 수 없는 오류'}`);
  }
};

export const calculateBase64Size = (base64String: string): number => {
  if (!base64String) return 0;
  
  try {
    const [, data] = base64String.split(',');
    return (data.length * 3) / 4;
  } catch {
    return 0;
  }
};

export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

export const isBase64Image = (str: string): boolean => {
  if (!str || typeof str !== 'string') return false;
  return /^data:image\/(jpeg|jpg|png|webp);base64,/.test(str);
};

let memoryUsage = 0;
const MAX_MEMORY_USAGE_MB = 50;

export const trackMemoryUsage = (base64String: string, operation: 'add' | 'remove'): void => {
  const sizeInBytes = calculateBase64Size(base64String);
  const sizeInMB = sizeInBytes / (1024 * 1024);
  
  if (operation === 'add') {
    memoryUsage += sizeInMB;
    
    if (memoryUsage > MAX_MEMORY_USAGE_MB) {
      console.warn(`Base64 이미지 메모리 사용량이 높습니다: ${memoryUsage.toFixed(2)}MB`);
    }
  } else {
    memoryUsage = Math.max(0, memoryUsage - sizeInMB);
  }
};

export const getCurrentMemoryUsage = (): number => memoryUsage;

export const clearMemoryTracking = (): void => {
  memoryUsage = 0;
};
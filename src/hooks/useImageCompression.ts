import { useState, useCallback, useRef } from 'react';
import { 
  compressAndEncodeImage, 
  ImageCompressionOptions, 
  ImageMetadata,
  trackMemoryUsage
} from '@/lib/image-utils';
import { useImageValidation } from './useImageValidation';

interface CompressionState {
  isCompressing: boolean;
  progress: number;
  error: string | null;
  metadata: ImageMetadata | null;
}

interface CompressionResult {
  base64: string;
  metadata: ImageMetadata;
}

interface UseImageCompressionReturn {
  compressionState: CompressionState;
  compressImage: (file: File, options?: ImageCompressionOptions) => Promise<CompressionResult | null>;
  compressImages: (files: File[], options?: ImageCompressionOptions) => Promise<CompressionResult[]>;
  resetState: () => void;
  cancelCompression: () => void;
}

export const useImageCompression = (): UseImageCompressionReturn => {
  const { validateFile } = useImageValidation();
  const [compressionState, setCompressionState] = useState<CompressionState>({
    isCompressing: false,
    progress: 0,
    error: null,
    metadata: null,
  });

  const abortControllerRef = useRef<AbortController | null>(null);

  const updateCompressionState = useCallback((updates: Partial<CompressionState>) => {
    setCompressionState(prev => ({ ...prev, ...updates }));
  }, []);

  const resetState = useCallback(() => {
    setCompressionState({
      isCompressing: false,
      progress: 0,
      error: null,
      metadata: null,
    });
    
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
  }, []);

  const cancelCompression = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    
    updateCompressionState({
      isCompressing: false,
      progress: 0,
      error: '압축이 취소되었습니다.',
    });
  }, [updateCompressionState]);

  const compressImage = useCallback(async (
    file: File, 
    options: ImageCompressionOptions = {}
  ): Promise<CompressionResult | null> => {
    const validation = validateFile(file);
    if (!validation.isValid) {
      updateCompressionState({
        error: validation.error || '파일 검증에 실패했습니다.',
        isCompressing: false,
        progress: 0,
      });
      return null;
    }

    updateCompressionState({
      isCompressing: true,
      progress: 0,
      error: null,
      metadata: null,
    });

    abortControllerRef.current = new AbortController();

    try {
      const compressionOptions: ImageCompressionOptions = {
        maxSizeMB: 0.5,
        maxWidthOrHeight: 1920,
        quality: 0.8,
        useWebWorker: true,
        preserveExif: false,
        ...options,
      };

      const result = await compressAndEncodeImage(
        file,
        compressionOptions,
        (progress) => {
          if (abortControllerRef.current?.signal.aborted) {
            throw new Error('압축이 취소되었습니다.');
          }
          updateCompressionState({ progress });
        }
      );

      trackMemoryUsage(result.base64, 'add');

      updateCompressionState({
        isCompressing: false,
        progress: 100,
        metadata: result.metadata,
        error: null,
      });

      abortControllerRef.current = null;
      return result;

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '압축 중 알 수 없는 오류가 발생했습니다.';
      
      updateCompressionState({
        isCompressing: false,
        progress: 0,
        error: errorMessage,
        metadata: null,
      });

      abortControllerRef.current = null;
      return null;
    }
  }, [validateFile, updateCompressionState]);

  const compressImages = useCallback(async (
    files: File[], 
    options: ImageCompressionOptions = {}
  ): Promise<CompressionResult[]> => {
    if (files.length === 0) {
      updateCompressionState({
        error: '선택된 파일이 없습니다.',
        isCompressing: false,
      });
      return [];
    }

    updateCompressionState({
      isCompressing: true,
      progress: 0,
      error: null,
      metadata: null,
    });

    const results: CompressionResult[] = [];
    const totalFiles = files.length;

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const validation = validateFile(file);
        
        if (!validation.isValid) {
          updateCompressionState({
            error: `파일 ${i + 1}: ${validation.error}`,
            isCompressing: false,
          });
          continue;
        }

        const baseProgress = (i / totalFiles) * 100;
        const fileProgressWeight = 100 / totalFiles;

        const result = await compressAndEncodeImage(
          file,
          options,
          (fileProgress) => {
            const totalProgress = baseProgress + (fileProgress * fileProgressWeight / 100);
            updateCompressionState({ progress: totalProgress });
          }
        );

        trackMemoryUsage(result.base64, 'add');
        results.push(result);
      }

      updateCompressionState({
        isCompressing: false,
        progress: 100,
        error: null,
      });

      return results;

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '일괄 압축 중 오류가 발생했습니다.';
      
      updateCompressionState({
        isCompressing: false,
        progress: 0,
        error: errorMessage,
      });

      return results;
    }
  }, [validateFile, updateCompressionState]);

  return {
    compressionState,
    compressImage,
    compressImages,
    resetState,
    cancelCompression,
  };
};
'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';
import { 
  isBase64Image, 
  downloadBase64Image, 
  formatFileSize, 
  calculateBase64Size,
  trackMemoryUsage 
} from '@/lib/image-utils';
import { Button } from '@/components/ui/button';
import { Download, AlertCircle, Loader2 } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface Base64ImageProps {
  src: string;
  alt?: string;
  className?: string;
  width?: number;
  height?: number;
  loading?: 'lazy' | 'eager';
  onLoad?: () => void;
  onError?: (error: string) => void;
  showDownloadButton?: boolean;
  showFileSize?: boolean;
  downloadFilename?: string;
  placeholder?: React.ReactNode;
  errorFallback?: React.ReactNode;
  style?: React.CSSProperties;
}

export function Base64Image({
  src,
  alt = '이미지',
  className,
  width,
  height,
  loading = 'lazy',
  onLoad,
  onError,
  showDownloadButton = false,
  showFileSize = false,
  downloadFilename = 'image',
  placeholder,
  errorFallback,
  style,
}: Base64ImageProps) {
  const [imageState, setImageState] = useState<'loading' | 'loaded' | 'error'>('loading');
  const [error, setError] = useState<string | null>(null);
  const [isIntersecting, setIsIntersecting] = useState(loading === 'eager');
  const imgRef = useRef<HTMLImageElement>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);

  const handleImageLoad = useCallback(() => {
    setImageState('loaded');
    setError(null);
    onLoad?.();
  }, [onLoad]);

  const handleImageError = useCallback(() => {
    const errorMessage = '이미지를 불러올 수 없습니다.';
    setImageState('error');
    setError(errorMessage);
    onError?.(errorMessage);
  }, [onError]);

  const handleDownload = useCallback(() => {
    if (!src || !isBase64Image(src)) {
      setError('다운로드할 수 있는 이미지가 없습니다.');
      return;
    }

    try {
      downloadBase64Image(src, downloadFilename);
    } catch (error) {
      const errorMessage = '이미지 다운로드 중 오류가 발생했습니다.';
      setError(errorMessage);
      onError?.(errorMessage);
    }
  }, [src, downloadFilename, onError]);

  useEffect(() => {
    if (!src) {
      setImageState('error');
      setError('이미지 소스가 제공되지 않았습니다.');
      return () => {};
    }

    if (!isBase64Image(src)) {
      setImageState('error');
      setError('올바른 Base64 이미지 형식이 아닙니다.');
      return () => {};
    }

    trackMemoryUsage(src, 'add');

    return () => {
      if (isBase64Image(src)) {
        trackMemoryUsage(src, 'remove');
      }
    };
  }, [src]);

  useEffect(() => {
    if (loading === 'lazy' && imgRef.current) {
      observerRef.current = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setIsIntersecting(true);
            observerRef.current?.disconnect();
          }
        },
        { threshold: 0.1 }
      );

      observerRef.current.observe(imgRef.current);

      return () => {
        observerRef.current?.disconnect();
      };
    }
    
    return () => {};
  }, [loading]);

  const shouldShowImage = loading === 'eager' || isIntersecting;
  const fileSize = showFileSize && src ? calculateBase64Size(src) : 0;

  if (imageState === 'error') {
    if (errorFallback) {
      return <>{errorFallback}</>;
    }

    return (
      <Alert className="w-full">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          {error || '이미지를 불러올 수 없습니다.'}
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className={cn('relative inline-block', className)}>
      {!shouldShowImage ? (
        <div 
          ref={imgRef}
          className={cn(
            'flex items-center justify-center bg-gray-100 rounded-lg',
            width && height ? '' : 'w-full h-32'
          )}
          style={{ 
            width: width ? `${width}px` : undefined,
            height: height ? `${height}px` : undefined,
            ...style 
          }}
        >
          {placeholder || (
            <div className="flex flex-col items-center space-y-2 text-gray-500">
              <Loader2 className="w-6 h-6 animate-spin" />
              <span className="text-sm">이미지 로딩 중...</span>
            </div>
          )}
        </div>
      ) : (
        <>
          <img
            ref={imgRef}
            src={src}
            alt={alt}
            width={width}
            height={height}
            className={cn(
              'max-w-full h-auto rounded-lg',
              imageState === 'loading' && 'animate-pulse bg-gray-200'
            )}
            style={style}
            onLoad={handleImageLoad}
            onError={handleImageError}
          />

          {imageState === 'loading' && (
            <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-75 rounded-lg">
              <div className="flex flex-col items-center space-y-2">
                <Loader2 className="w-6 h-6 animate-spin text-peach-600" />
                <span className="text-sm text-gray-600">로딩 중...</span>
              </div>
            </div>
          )}

          {imageState === 'loaded' && (showDownloadButton || showFileSize) && (
            <div className="absolute top-2 right-2 flex items-center space-x-2">
              {showFileSize && fileSize > 0 && (
                <span className="px-2 py-1 bg-black bg-opacity-50 text-white text-xs rounded">
                  {formatFileSize(fileSize)}
                </span>
              )}
              
              {showDownloadButton && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handleDownload}
                  className="p-2 h-8 w-8 bg-black bg-opacity-50 hover:bg-opacity-70 text-white border-none"
                >
                  <Download className="w-4 h-4" />
                </Button>
              )}
            </div>
          )}
        </>
      )}

      {error && (
        <Alert className="mt-2">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
    </div>
  );
}
'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { Base64Image } from './Base64Image';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { useImageCache } from '@/hooks/useImageCache';
import { formatFileSize, calculateBase64Size, isBase64Image } from '@/lib/image-utils';
import { 
  ChevronLeft, 
  ChevronRight, 
  X, 
  Download, 
  ZoomIn, 
  ZoomOut,
  RotateCw,
  Grid3X3,
  List,
  Maximize2,
  Eye
} from 'lucide-react';

interface ImageItem {
  id: string;
  base64: string;
  alt?: string;
  title?: string;
  description?: string;
}

interface ImageGalleryProps {
  images: ImageItem[];
  className?: string;
  columns?: number;
  showTitles?: boolean;
  showDescriptions?: boolean;
  showFileSizes?: boolean;
  allowDownload?: boolean;
  allowFullscreen?: boolean;
  enableLazyLoading?: boolean;
  enableCaching?: boolean;
  aspectRatio?: 'square' | 'auto' | string;
  viewMode?: 'grid' | 'list';
  onImageClick?: (image: ImageItem, index: number) => void;
}

export function ImageGallery({
  images,
  className,
  columns = 3,
  showTitles = true,
  showDescriptions = false,
  showFileSizes = false,
  allowDownload = true,
  allowFullscreen = true,
  enableLazyLoading = true,
  enableCaching = true,
  aspectRatio = 'square',
  viewMode = 'grid',
  onImageClick,
}: ImageGalleryProps) {
  const [selectedImageIndex, setSelectedImageIndex] = useState<number | null>(null);
  const [currentViewMode, setCurrentViewMode] = useState(viewMode);
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [imageLoading, setImageLoading] = useState<Set<string>>(new Set());
  const modalImageRef = useRef<HTMLImageElement>(null);

  const imageCache = useImageCache();

  const validImages = images.filter((img) => img.base64 && isBase64Image(img.base64));

  const handleImageClick = useCallback((image: ImageItem, index: number) => {
    if (onImageClick) {
      onImageClick(image, index);
    } else if (allowFullscreen) {
      setSelectedImageIndex(index);
      setZoom(1);
      setRotation(0);
    }
  }, [onImageClick, allowFullscreen]);

  const handlePreviousImage = useCallback(() => {
    if (selectedImageIndex === null) return;
    const newIndex = selectedImageIndex > 0 ? selectedImageIndex - 1 : validImages.length - 1;
    setSelectedImageIndex(newIndex);
    setZoom(1);
    setRotation(0);
  }, [selectedImageIndex, validImages.length]);

  const handleNextImage = useCallback(() => {
    if (selectedImageIndex === null) return;
    const newIndex = selectedImageIndex < validImages.length - 1 ? selectedImageIndex + 1 : 0;
    setSelectedImageIndex(newIndex);
    setZoom(1);
    setRotation(0);
  }, [selectedImageIndex, validImages.length]);

  const handleZoomIn = useCallback(() => {
    setZoom(prev => Math.min(prev * 1.5, 5));
  }, []);

  const handleZoomOut = useCallback(() => {
    setZoom(prev => Math.max(prev / 1.5, 0.5));
  }, []);

  const handleRotate = useCallback(() => {
    setRotation(prev => (prev + 90) % 360);
  }, []);

  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    if (selectedImageIndex === null) return;

    switch (event.key) {
      case 'ArrowLeft':
        handlePreviousImage();
        break;
      case 'ArrowRight':
        handleNextImage();
        break;
      case 'Escape':
        setSelectedImageIndex(null);
        break;
      case '+':
      case '=':
        handleZoomIn();
        break;
      case '-':
        handleZoomOut();
        break;
      case 'r':
        handleRotate();
        break;
    }
  }, [selectedImageIndex, handlePreviousImage, handleNextImage, handleZoomIn, handleZoomOut, handleRotate]);

  useEffect(() => {
    if (selectedImageIndex !== null) {
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
    
    return () => {};
  }, [selectedImageIndex, handleKeyDown]);

  useEffect(() => {
    if (enableCaching) {
      validImages.forEach((image) => {
        if (!imageCache.isImageCached(image.id)) {
          imageCache.prefetchImage(image.id, image.base64);
        }
      });
    }
  }, [validImages, enableCaching, imageCache]);

  const getGridColumns = () => {
    switch (columns) {
      case 1: return 'grid-cols-1';
      case 2: return 'grid-cols-1 sm:grid-cols-2';
      case 3: return 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3';
      case 4: return 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4';
      case 5: return 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5';
      default: return 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3';
    }
  };

  const getAspectRatioClass = () => {
    switch (aspectRatio) {
      case 'square': return 'aspect-square';
      case 'auto': return '';
      default: return aspectRatio;
    }
  };

  if (validImages.length === 0) {
    return (
      <div className={cn('text-center py-8 text-gray-500', className)}>
        <Eye className="w-12 h-12 mx-auto mb-2 opacity-50" />
        <p>표시할 이미지가 없습니다.</p>
      </div>
    );
  }

  return (
    <>
      <div className={cn('space-y-4', className)}>
        {/* View Mode Toggle */}
        <div className="flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <Button
              variant={currentViewMode === 'grid' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setCurrentViewMode('grid')}
            >
              <Grid3X3 className="w-4 h-4 mr-1" />
              그리드
            </Button>
            <Button
              variant={currentViewMode === 'list' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setCurrentViewMode('list')}
            >
              <List className="w-4 h-4 mr-1" />
              리스트
            </Button>
          </div>
          
          <Badge variant="secondary">
            {validImages.length}개 이미지
          </Badge>
        </div>

        {/* Grid View */}
        {currentViewMode === 'grid' && (
          <div className={cn('grid gap-4', getGridColumns())}>
            {validImages.map((image, index) => (
              <div
                key={image.id}
                className="group relative cursor-pointer overflow-hidden rounded-lg border border-gray-200 hover:border-peach-300 transition-all duration-200"
                onClick={() => handleImageClick(image, index)}
              >
                <div className={cn('overflow-hidden', getAspectRatioClass())}>
                  <Base64Image
                    src={enableCaching ? imageCache.getCachedImage(image.id) || image.base64 : image.base64}
                    alt={image.alt || `이미지 ${index + 1}`}
                    className="w-full h-full object-cover transition-transform duration-200"
                    loading={enableLazyLoading ? 'lazy' : 'eager'}
                    onLoad={() => {
                      setImageLoading(prev => {
                        const newSet = new Set(prev);
                        newSet.delete(image.id);
                        return newSet;
                      });
                    }}
                  />
                </div>

                {/* Overlay */}
                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all duration-200 flex items-center justify-center">
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex space-x-2">
                    {allowFullscreen && (
                      <Button variant="secondary" size="sm" className="p-2">
                        <Maximize2 className="w-4 h-4" />
                      </Button>
                    )}
                    {allowDownload && (
                      <Button
                        variant="secondary"
                        size="sm"
                        className="p-2"
                        onClick={(e) => {
                          e.stopPropagation();
                          // Handle download
                        }}
                      >
                        <Download className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                </div>

                {/* Info */}
                {(showTitles || showDescriptions || showFileSizes) && (
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black to-transparent p-3">
                    {showTitles && image.title && (
                      <h4 className="text-white text-sm font-medium truncate">
                        {image.title}
                      </h4>
                    )}
                    {showDescriptions && image.description && (
                      <p className="text-white text-xs opacity-90 truncate">
                        {image.description}
                      </p>
                    )}
                    {showFileSizes && (
                      <p className="text-white text-xs opacity-75">
                        {formatFileSize(calculateBase64Size(image.base64))}
                      </p>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* List View */}
        {currentViewMode === 'list' && (
          <div className="space-y-4">
            {validImages.map((image, index) => (
              <div
                key={image.id}
                className="flex items-center space-x-4 p-4 border border-gray-200 rounded-lg hover:border-peach-300 cursor-pointer transition-colors"
                onClick={() => handleImageClick(image, index)}
              >
                <div className="flex-shrink-0 w-16 h-16 overflow-hidden rounded">
                  <Base64Image
                    src={enableCaching ? imageCache.getCachedImage(image.id) || image.base64 : image.base64}
                    alt={image.alt || `이미지 ${index + 1}`}
                    className="w-full h-full object-cover"
                    loading={enableLazyLoading ? 'lazy' : 'eager'}
                  />
                </div>
                
                <div className="flex-grow min-w-0">
                  {image.title && (
                    <h4 className="text-sm font-medium text-gray-900 truncate">
                      {image.title}
                    </h4>
                  )}
                  {image.description && (
                    <p className="text-sm text-gray-600 truncate">
                      {image.description}
                    </p>
                  )}
                  {showFileSizes && (
                    <p className="text-xs text-gray-500">
                      {formatFileSize(calculateBase64Size(image.base64))}
                    </p>
                  )}
                </div>

                <div className="flex-shrink-0 flex space-x-2">
                  {allowFullscreen && (
                    <Button variant="outline" size="sm" className="p-2">
                      <Maximize2 className="w-4 h-4" />
                    </Button>
                  )}
                  {allowDownload && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="p-2"
                      onClick={(e) => {
                        e.stopPropagation();
                        // Handle download
                      }}
                    >
                      <Download className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Fullscreen Modal */}
      {allowFullscreen && selectedImageIndex !== null && (
        <Dialog open={true} onOpenChange={() => setSelectedImageIndex(null)}>
          <DialogContent className="max-w-6xl h-[90vh] p-0">
            <DialogHeader className="absolute top-0 left-0 right-0 z-10 bg-black bg-opacity-75 text-white p-4">
              <div className="flex justify-between items-center">
                <DialogTitle className="text-lg">
                  {validImages[selectedImageIndex].title || `이미지 ${selectedImageIndex + 1} / ${validImages.length}`}
                </DialogTitle>
                <div className="flex items-center space-x-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleZoomOut}
                    className="text-white hover:bg-white hover:bg-opacity-20"
                  >
                    <ZoomOut className="w-4 h-4" />
                  </Button>
                  <span className="text-sm px-2">{Math.round(zoom * 100)}%</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleZoomIn}
                    className="text-white hover:bg-white hover:bg-opacity-20"
                  >
                    <ZoomIn className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleRotate}
                    className="text-white hover:bg-white hover:bg-opacity-20"
                  >
                    <RotateCw className="w-4 h-4" />
                  </Button>
                  {allowDownload && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-white hover:bg-white hover:bg-opacity-20"
                      onClick={() => {
                        // Handle download
                      }}
                    >
                      <Download className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              </div>
            </DialogHeader>

            <div className="relative w-full h-full flex items-center justify-center bg-black">
              <img
                ref={modalImageRef}
                src={validImages[selectedImageIndex].base64}
                alt={validImages[selectedImageIndex].alt || `이미지 ${selectedImageIndex + 1}`}
                className="max-w-none max-h-none transition-transform duration-200"
                style={{
                  transform: `scale(${zoom}) rotate(${rotation}deg)`,
                  maxWidth: zoom === 1 ? '100%' : 'none',
                  maxHeight: zoom === 1 ? '100%' : 'none',
                }}
              />

              {/* Navigation Buttons */}
              <Button
                variant="ghost"
                size="lg"
                className="absolute left-4 top-1/2 transform -translate-y-1/2 text-white hover:bg-white hover:bg-opacity-20 p-3"
                onClick={handlePreviousImage}
              >
                <ChevronLeft className="w-8 h-8" />
              </Button>
              
              <Button
                variant="ghost"
                size="lg"
                className="absolute right-4 top-1/2 transform -translate-y-1/2 text-white hover:bg-white hover:bg-opacity-20 p-3"
                onClick={handleNextImage}
              >
                <ChevronRight className="w-8 h-8" />
              </Button>
            </div>

            {/* Image Info */}
            {(validImages[selectedImageIndex].description || showFileSizes) && (
              <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-75 text-white p-4">
                {validImages[selectedImageIndex].description && (
                  <p className="text-sm mb-1">{validImages[selectedImageIndex].description}</p>
                )}
                {showFileSizes && (
                  <p className="text-xs opacity-75">
                    크기: {formatFileSize(calculateBase64Size(validImages[selectedImageIndex].base64))}
                  </p>
                )}
              </div>
            )}
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}
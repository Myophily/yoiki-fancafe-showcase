'use client';

import { useState, useCallback, useRef } from 'react';
import { useDropzone } from 'react-dropzone';
import { cn } from '@/lib/utils';
import { useImageCompression } from '@/hooks/useImageCompression';
import { useImageValidation } from '@/hooks/useImageValidation';
import { ImageCompressionOptions, formatFileSize } from '@/lib/image-utils';
import { Base64Image } from './Base64Image';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Upload, 
  X, 
  Image as ImageIcon, 
  AlertCircle, 
  CheckCircle,
  Loader2
} from 'lucide-react';

interface UploadedImage {
  id: string;
  base64: string;
  filename: string;
  originalSize: number;
  compressedSize: number;
}

interface ImageUploadProps {
  onImagesChange?: (images: UploadedImage[]) => void;
  maxFiles?: number;
  compressionOptions?: ImageCompressionOptions;
  className?: string;
  disabled?: boolean;
  accept?: string[];
  showPreviews?: boolean;
  showProgress?: boolean;
  allowMultiple?: boolean;
  previewClassName?: string;
}

export function ImageUpload({
  onImagesChange,
  maxFiles = 10,
  compressionOptions = {},
  className,
  disabled = false,
  accept = ['image/jpeg', 'image/png', 'image/webp'],
  showPreviews = true,
  showProgress = true,
  allowMultiple = true,
  previewClassName,
}: ImageUploadProps) {
  const [uploadedImages, setUploadedImages] = useState<UploadedImage[]>([]);
  const [isDragActive, setIsDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { compressionState, compressImage, compressImages, resetState, cancelCompression } = useImageCompression();
  const { validationState, validateFiles, clearErrors } = useImageValidation();

  const handleImagesUpdate = useCallback((images: UploadedImage[]) => {
    setUploadedImages(images);
    onImagesChange?.(images);
  }, [onImagesChange]);

  const processFiles = useCallback(async (files: File[]) => {
    if (disabled) return;

    clearErrors();
    resetState();

    const remainingSlots = maxFiles - uploadedImages.length;
    const filesToProcess = files.slice(0, remainingSlots);

    if (files.length > remainingSlots) {
      console.warn(`최대 ${maxFiles}개의 파일만 업로드할 수 있습니다. ${filesToProcess.length}개 파일만 처리됩니다.`);
    }

    const validationResults = validateFiles(filesToProcess);
    const validFiles = filesToProcess.filter((_, index) => validationResults[index].isValid);

    if (validFiles.length === 0) return;

    try {
      let results;
      if (validFiles.length === 1) {
        const result = await compressImage(validFiles[0], compressionOptions);
        results = result ? [result] : [];
      } else {
        results = await compressImages(validFiles, compressionOptions);
      }

      const newImages: UploadedImage[] = results.map((result, index) => ({
        id: `${Date.now()}-${index}`,
        base64: result.base64,
        filename: validFiles[index].name,
        originalSize: result.metadata.originalSize,
        compressedSize: result.metadata.compressedSize,
      }));

      handleImagesUpdate([...uploadedImages, ...newImages]);
    } catch (error) {
      console.error('이미지 처리 중 오류 발생:', error);
    }
  }, [
    disabled,
    maxFiles,
    uploadedImages,
    clearErrors,
    resetState,
    validateFiles,
    compressImage,
    compressImages,
    compressionOptions,
    handleImagesUpdate,
  ]);

  const removeImage = useCallback((id: string) => {
    const updatedImages = uploadedImages.filter(img => img.id !== id);
    handleImagesUpdate(updatedImages);
  }, [uploadedImages, handleImagesUpdate]);

  const clearAllImages = useCallback(() => {
    handleImagesUpdate([]);
    clearErrors();
    resetState();
  }, [handleImagesUpdate, clearErrors, resetState]);

  const { getRootProps, getInputProps, isDragActive: dropzoneIsDragActive } = useDropzone({
    onDrop: processFiles,
    accept: accept.reduce((acc, type) => ({ ...acc, [type]: [] }), {}),
    disabled,
    multiple: allowMultiple,
    onDragEnter: () => setIsDragActive(true),
    onDragLeave: () => setIsDragActive(false),
  });

  const handleFileInputChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    if (files.length > 0) {
      processFiles(files);
    }
    event.target.value = '';
  }, [processFiles]);

  const isUploading = compressionState.isCompressing;
  const hasErrors = validationState.errors.length > 0;
  const hasWarnings = validationState.warnings.length > 0;
  const canUploadMore = uploadedImages.length < maxFiles;

  return (
    <div className={cn('space-y-4', className)}>
      {/* Upload Area */}
      <div
        {...getRootProps()}
        className={cn(
          'border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-all duration-200',
          'hover:border-peach-400 hover:bg-peach-50',
          isDragActive || dropzoneIsDragActive
            ? 'border-peach-500 bg-peach-100'
            : 'border-peach-200',
          disabled && 'opacity-50 cursor-not-allowed',
          !canUploadMore && 'opacity-50 cursor-not-allowed'
        )}
      >
        <input {...getInputProps()} ref={fileInputRef} />
        
        <div className="flex flex-col items-center space-y-2">
          {isUploading ? (
            <Loader2 className="w-12 h-12 text-peach-600 animate-spin" />
          ) : (
            <Upload className="w-12 h-12 text-peach-600" />
          )}
          
          <div className="space-y-1">
            <p className="text-lg font-medium text-gray-900">
              {isUploading
                ? '이미지 처리 중...'
                : canUploadMore
                ? '이미지를 드래그하거나 클릭하여 업로드'
                : `최대 ${maxFiles}개 파일 업로드 완료`
              }
            </p>
            
            {!isUploading && canUploadMore && (
              <p className="text-sm text-gray-500">
                {accept.map(type => type.split('/')[1].toUpperCase()).join(', ')} 파일 지원
                {allowMultiple && ` (최대 ${maxFiles - uploadedImages.length}개 추가 가능)`}
              </p>
            )}
          </div>

          {!isUploading && canUploadMore && (
            <Button
              type="button"
              variant="outline"
              className="mt-2"
              onClick={(e) => {
                e.stopPropagation();
                fileInputRef.current?.click();
              }}
            >
              <ImageIcon className="w-4 h-4 mr-2" />
              파일 선택
            </Button>
          )}
        </div>
      </div>

      {/* Progress Bar */}
      {showProgress && isUploading && (
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">업로드 진행률</span>
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-600">{Math.round(compressionState.progress)}%</span>
              <Button
                variant="outline"
                size="sm"
                onClick={cancelCompression}
                className="h-6 px-2 text-xs"
              >
                취소
              </Button>
            </div>
          </div>
          <Progress value={compressionState.progress} className="h-2" />
        </div>
      )}

      {/* Error Messages */}
      {hasErrors && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            <ul className="list-disc list-inside space-y-1">
              {validationState.errors.map((error, index) => (
                <li key={index}>{error}</li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      )}

      {/* Warning Messages */}
      {hasWarnings && (
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            <ul className="list-disc list-inside space-y-1">
              {validationState.warnings.map((warning, index) => (
                <li key={index}>{warning}</li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      )}

      {/* Compression Error */}
      {compressionState.error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{compressionState.error}</AlertDescription>
        </Alert>
      )}

      {/* Image Previews */}
      {showPreviews && uploadedImages.length > 0 && (
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <h4 className="text-sm font-medium text-gray-900">
              업로드된 이미지 ({uploadedImages.length}/{maxFiles})
            </h4>
            <Button
              variant="outline"
              size="sm"
              onClick={clearAllImages}
              className="text-xs h-7"
            >
              모두 삭제
            </Button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {uploadedImages.map((image) => (
              <div key={image.id} className="relative group">
                <Base64Image
                  src={image.base64}
                  alt={image.filename}
                  className={cn(
                    'w-full aspect-square object-cover border border-gray-200 rounded-lg',
                    previewClassName
                  )}
                  showFileSize
                />
                
                <Button
                  variant="destructive"
                  size="sm"
                  className="absolute top-1 right-1 h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={() => removeImage(image.id)}
                >
                  <X className="w-3 h-3" />
                </Button>

                <div className="absolute bottom-1 left-1 right-1 bg-black bg-opacity-75 text-white text-xs p-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                  <p className="truncate">{image.filename}</p>
                  <p>
                    {formatFileSize(image.originalSize)} → {formatFileSize(image.compressedSize)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Success Message */}
      {uploadedImages.length > 0 && !isUploading && !hasErrors && (
        <Alert>
          <CheckCircle className="h-4 w-4" />
          <AlertDescription>
            {uploadedImages.length}개의 이미지가 성공적으로 업로드되었습니다.
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}
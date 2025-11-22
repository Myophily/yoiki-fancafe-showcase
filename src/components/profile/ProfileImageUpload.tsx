'use client';

import React, { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Camera, Upload, Trash2, Loader2, User } from 'lucide-react';
import { useUser } from '@clerk/nextjs';

interface ProfileImageUploadProps {
  currentImage?: string;
  onImageChange?: (newImageUrl: string) => void;
  onImageDelete?: () => void;
}

export default function ProfileImageUpload({ 
  currentImage, 
  onImageChange, 
  onImageDelete 
}: ProfileImageUploadProps) {
  const { user } = useUser();
  const [isUploading, setIsUploading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validateFile = (file: File): string | null => {
    // Check file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      return '지원하지 않는 파일 형식입니다. JPG, PNG, WebP 파일만 업로드 가능합니다.';
    }

    // Check file size (10MB limit)
    const maxSize = 10 * 1024 * 1024; // 10MB in bytes
    if (file.size > maxSize) {
      return '파일 크기가 너무 큽니다. 10MB 이하의 파일을 업로드해주세요.';
    }

    return null;
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const validationError = validateFile(file);
    if (validationError) {
      alert(validationError);
      return;
    }

    // Create preview
    const reader = new FileReader();
    reader.onload = (e) => {
      setPreviewImage(e.target?.result as string);
    };
    reader.readAsDataURL(file);

    handleUpload(file);
  };

  const handleUpload = async (file: File) => {
    if (!user) {
      alert('로그인이 필요합니다.');
      return;
    }

    setIsUploading(true);
    try {
      // Update the profile image in Clerk
      const result = await user.setProfileImage({ file });
      
      // Refresh user data to get the updated image URL
      await user.reload();
      
      if (user.imageUrl) {
        // Sync the updated profile image to our database
        try {
          const response = await fetch('/api/users/sync', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
          });

          if (!response.ok) {
            console.warn('Failed to sync profile image to database:', await response.text());
            // Don't show error to user since Clerk upload succeeded
          }
        } catch (syncError) {
          console.warn('Database sync failed after profile image upload:', syncError);
          // Don't show error to user since Clerk upload succeeded
        }

        onImageChange?.(user.imageUrl);
        alert('프로필 이미지가 성공적으로 업데이트되었습니다.');
      }
      
      setPreviewImage(null);
    } catch (error) {
      console.error('Profile image upload error:', error);
      alert('프로필 이미지 업로드에 실패했습니다. 다시 시도해주세요.');
      setPreviewImage(null);
    } finally {
      setIsUploading(false);
      // Clear the file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleDeleteImage = async () => {
    if (!user) {
      alert('로그인이 필요합니다.');
      return;
    }

    const confirmDelete = window.confirm('프로필 이미지를 삭제하시겠습니까?');
    if (!confirmDelete) return;

    setIsDeleting(true);
    try {
      // Delete the profile image in Clerk
      await user.setProfileImage({ file: null });
      
      // Refresh user data to get the updated state
      await user.reload();
      
      // Sync the deletion to our database
      try {
        const response = await fetch('/api/users/sync', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
        });

        if (!response.ok) {
          console.warn('Failed to sync profile image deletion to database:', await response.text());
          // Don't show error to user since Clerk deletion succeeded
        }
      } catch (syncError) {
        console.warn('Database sync failed after profile image deletion:', syncError);
        // Don't show error to user since Clerk deletion succeeded
      }
      
      onImageDelete?.();
      alert('프로필 이미지가 삭제되었습니다.');
    } catch (error) {
      console.error('Profile image delete error:', error);
      alert('프로필 이미지 삭제에 실패했습니다. 다시 시도해주세요.');
    } finally {
      setIsDeleting(false);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const displayImage = previewImage || currentImage;

  return (
    <div className="flex flex-col items-center space-y-4">
      {/* Profile Image Display */}
      <div className="relative group">
        <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-peach-200">
          {displayImage ? (
            <img
              src={displayImage}
              alt="Profile"
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-peach-200 to-rose-200 flex items-center justify-center">
              <User className="w-12 h-12 text-peach-600" />
            </div>
          )}
        </div>

        {/* Upload Overlay */}
        <div className="absolute inset-0 bg-black bg-opacity-50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
          <Camera className="w-6 h-6 text-white" />
        </div>

        {/* Loading Overlay */}
        {(isUploading || isDeleting) && (
          <div className="absolute inset-0 bg-black bg-opacity-70 rounded-full flex items-center justify-center">
            <Loader2 className="w-6 h-6 text-white animate-spin" />
          </div>
        )}

        {/* Click Handler */}
        <button
          type="button"
          onClick={triggerFileInput}
          disabled={isUploading || isDeleting}
          className="absolute inset-0 rounded-full cursor-pointer"
          aria-label="프로필 이미지 변경"
        />
      </div>

      {/* Action Buttons */}
      <div className="flex space-x-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={triggerFileInput}
          disabled={isUploading || isDeleting}
          className="border-peach-200 hover:border-peach-400 hover:bg-peach-50"
        >
          {isUploading ? (
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          ) : (
            <Upload className="w-4 h-4 mr-2" />
          )}
          {isUploading ? '업로드 중...' : '이미지 변경'}
        </Button>

        {currentImage && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleDeleteImage}
            disabled={isUploading || isDeleting}
            className="border-rose-200 hover:border-rose-400 hover:bg-rose-50 text-rose-600"
          >
            {isDeleting ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Trash2 className="w-4 h-4 mr-2" />
            )}
            {isDeleting ? '삭제 중...' : '이미지 삭제'}
          </Button>
        )}
      </div>

      {/* Helper Text */}
      <div className="text-center">
        <p className="text-xs text-muted-foreground">
          권장 크기: 1:1 비율, 최대 10MB
        </p>
        <p className="text-xs text-muted-foreground">
          JPG, PNG, WebP 형식 지원
        </p>
      </div>

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/jpg,image/png,image/webp"
        onChange={handleFileSelect}
        className="hidden"
        disabled={isUploading || isDeleting}
      />
    </div>
  );
}
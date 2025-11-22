'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, Edit, Upload, X } from 'lucide-react';
import { toast } from 'sonner';

interface ClosetEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  closetId: string;
  initialData?: {
    title: string;
    description?: string;
    images?: string[];
    season?: 'spring' | 'summer' | 'fall' | 'winter' | 'all';
    tags?: string[];
  };
  onSuccess?: () => void;
}

export default function ClosetEditModal({
  isOpen,
  onClose,
  closetId,
  initialData,
  onSuccess,
}: ClosetEditModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [season, setSeason] = useState<'spring' | 'summer' | 'fall' | 'winter' | 'all'>('all');
  const [tags, setTags] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchClosetData = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`/api/closet/${closetId}`);
      if (!response.ok) {
        throw new Error('Failed to fetch closet data');
      }
      const data = await response.json();
      const closet = data.data;
      
      setTitle(closet.title || '');
      setDescription(closet.description || '');
      setImages(Array.isArray(closet.images) ? closet.images : (closet.images ? JSON.parse(closet.images) : []));
      setSeason(closet.season || 'all');
      setTags(Array.isArray(closet.tags) ? closet.tags.join(', ') : (closet.tags ? JSON.parse(closet.tags).join(', ') : ''));
    } catch (error) {
      console.error('Failed to fetch closet data:', error);
      toast.error('옷장 아이템 정보를 불러오는데 실패했습니다');
    } finally {
      setIsLoading(false);
    }
  }, [closetId]);

  // Load initial data when modal opens
  useEffect(() => {
    if (isOpen && initialData) {
      setTitle(initialData.title || '');
      setDescription(initialData.description || '');
      setImages(initialData.images || []);
      setSeason(initialData.season || 'all');
      setTags(initialData.tags ? initialData.tags.join(', ') : '');
    } else if (isOpen && !initialData) {
      // Fetch closet data if not provided
      fetchClosetData();
    }
  }, [isOpen, initialData, fetchClosetData]);

  const handleSubmit = async () => {
    if (!title.trim()) {
      toast.error('제목을 입력해주세요');
      return;
    }

    if (images.length === 0) {
      toast.error('최소 1개의 이미지를 업로드해주세요');
      return;
    }

    setIsSubmitting(true);
    try {
      const tagsArray = tags
        .split(',')
        .map(tag => tag.trim())
        .filter(tag => tag.length > 0);

      const response = await fetch(`/api/closet/${closetId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          images: JSON.stringify(images),
          season,
          tags: JSON.stringify(tagsArray),
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to update closet item');
      }

      toast.success('옷장 아이템이 수정되었습니다');
      onSuccess?.();
      onClose();
    } catch (error) {
      console.error('Failed to update closet item:', error);
      toast.error('옷장 아이템 수정에 실패했습니다');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const newImages = [...images];
    
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (file.type.startsWith('image/')) {
        // Create a preview URL (in a real app, you'd upload to a storage service)
        const imageUrl = URL.createObjectURL(file);
        newImages.push(imageUrl);
      }
    }

    setImages(newImages);
    e.target.value = ''; // Clear the input
  };

  const removeImage = (index: number) => {
    setImages(images.filter((_, i) => i !== index));
  };

  const handleClose = () => {
    if (!isSubmitting) {
      onClose();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Edit className="w-5 h-5 text-peach-500" />
            옷장 아이템 수정
          </DialogTitle>
          <DialogDescription>
            옷장 아이템의 내용을 수정할 수 있습니다.
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-6 h-6 animate-spin" />
          </div>
        ) : (
          <div className="space-y-4 py-4">
            {/* Title */}
            <div className="space-y-2">
              <Label htmlFor="title">제목 *</Label>
              <Input
                id="title"
                placeholder="옷장 아이템 제목을 입력하세요"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="border-peach-200 focus:border-peach-400"
                disabled={isSubmitting}
                maxLength={200}
              />
              <p className="text-xs text-muted-foreground">
                {title.length}/200자
              </p>
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="description">설명</Label>
              <Textarea
                id="description"
                placeholder="옷장 아이템에 대한 설명을 입력하세요..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="border-peach-200 focus:border-peach-400 min-h-[100px]"
                disabled={isSubmitting}
                maxLength={1000}
              />
              <p className="text-xs text-muted-foreground">
                {description.length}/1000자
              </p>
            </div>

            {/* Images */}
            <div className="space-y-2">
              <Label htmlFor="images">이미지 *</Label>
              <div className="space-y-3">
                {/* Upload Button */}
                <div className="flex items-center gap-2">
                  <Input
                    type="file"
                    id="images"
                    accept="image/*"
                    multiple
                    onChange={handleImageUpload}
                    className="hidden"
                    disabled={isSubmitting}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => document.getElementById('images')?.click()}
                    disabled={isSubmitting}
                    className="border-peach-200 text-peach-600 hover:bg-peach-50"
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    이미지 업로드
                  </Button>
                  <span className="text-xs text-muted-foreground">
                    ({images.length}개 선택됨)
                  </span>
                </div>

                {/* Image Preview Grid */}
                {images.length > 0 && (
                  <div className="grid grid-cols-3 gap-2">
                    {images.map((image, index) => (
                      <div key={index} className="relative group">
                        <img
                          src={image}
                          alt={`Preview ${index + 1}`}
                          className="w-full h-20 object-cover rounded-md border border-peach-200"
                        />
                        <button
                          type="button"
                          onClick={() => removeImage(index)}
                          disabled={isSubmitting}
                          className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Season and Tags */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="season">계절</Label>
                <Select
                  value={season}
                  onValueChange={(value: 'spring' | 'summer' | 'fall' | 'winter' | 'all') => setSeason(value)}
                  disabled={isSubmitting}
                >
                  <SelectTrigger className="border-peach-200 focus:border-peach-400">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">사계절</SelectItem>
                    <SelectItem value="spring">봄</SelectItem>
                    <SelectItem value="summer">여름</SelectItem>
                    <SelectItem value="fall">가을</SelectItem>
                    <SelectItem value="winter">겨울</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="tags">태그</Label>
                <Input
                  id="tags"
                  placeholder="태그를 쉼표로 구분하여 입력하세요"
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                  className="border-peach-200 focus:border-peach-400"
                  disabled={isSubmitting}
                />
              </div>
            </div>
          </div>
        )}

        <DialogFooter>
          <div className="flex gap-2 w-full">
            <Button
              variant="outline"
              onClick={handleClose}
              disabled={isSubmitting || isLoading}
              className="border-gray-200 text-gray-600 hover:bg-gray-50"
            >
              취소
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={isSubmitting || isLoading || !title.trim() || images.length === 0}
              className="bg-gradient-to-r from-peach-400 to-rose-400 hover:from-peach-500 hover:to-rose-500 text-white disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  수정 중...
                </>
              ) : (
                '수정하기'
              )}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
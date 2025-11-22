'use client';

import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';

interface SimilarItem {
  id: string;
  name: string;
  brand: string;
  purchaseLink: string;
  image?: string;
  price?: string;
  description?: string;
}

interface SimilarItemEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  similarItem: SimilarItem | null;
  onSuccess: () => void;
}

export default function SimilarItemEditModal({
  isOpen,
  onClose,
  similarItem,
  onSuccess
}: SimilarItemEditModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    brand: '',
    purchaseLink: '',
    image: '',
    price: '',
    description: ''
  });

  // Update form data when similarItem changes
  useEffect(() => {
    if (similarItem) {
      setFormData({
        name: similarItem.name || '',
        brand: similarItem.brand || '',
        purchaseLink: similarItem.purchaseLink || '',
        image: similarItem.image || '',
        price: similarItem.price || '',
        description: similarItem.description || ''
      });
    }
  }, [similarItem]);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!similarItem) {
      toast.error('유사 아이템 정보가 없습니다');
      return;
    }

    if (!formData.name.trim()) {
      toast.error('아이템 이름을 입력해주세요');
      return;
    }

    if (!formData.brand.trim()) {
      toast.error('브랜드명을 입력해주세요');
      return;
    }

    // Basic URL validation only if purchaseLink is provided
    if (formData.purchaseLink.trim()) {
      try {
        new URL(formData.purchaseLink);
      } catch {
        toast.error('올바른 URL 형식을 입력해주세요');
        return;
      }
    }

    setIsLoading(true);

    try {
      const response = await fetch(`/api/similar-items/${similarItem.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name.trim(),
          brand: formData.brand.trim(),
          purchaseLink: formData.purchaseLink.trim() || undefined,
          image: formData.image.trim() || undefined,
          price: formData.price.trim() || undefined,
          description: formData.description.trim() || undefined,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || '유사 아이템 수정에 실패했습니다');
      }

      toast.success('유사 아이템이 성공적으로 수정되었습니다');
      onSuccess();
      onClose();
    } catch (error) {
      console.error('Failed to update similar item:', error);
      toast.error(error instanceof Error ? error.message : '유사 아이템 수정에 실패했습니다');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    if (isLoading) return;
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>유사 아이템 수정</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Name */}
          <div className="space-y-2">
            <Label htmlFor="name">아이템 이름 *</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => handleInputChange('name', e.target.value)}
              placeholder="유사 아이템 이름을 입력하세요"
              maxLength={200}
              disabled={isLoading}
              required
            />
          </div>

          {/* Brand */}
          <div className="space-y-2">
            <Label htmlFor="brand">브랜드 *</Label>
            <Input
              id="brand"
              value={formData.brand}
              onChange={(e) => handleInputChange('brand', e.target.value)}
              placeholder="브랜드명을 입력하세요"
              maxLength={100}
              disabled={isLoading}
              required
            />
          </div>

          {/* Purchase Link */}
          <div className="space-y-2">
            <Label htmlFor="purchaseLink">구매 링크</Label>
            <Input
              id="purchaseLink"
              type="url"
              value={formData.purchaseLink}
              onChange={(e) => handleInputChange('purchaseLink', e.target.value)}
              placeholder="구매 가능한 링크를 입력하세요"
              disabled={isLoading}
            />
          </div>

          {/* Image URL */}
          <div className="space-y-2">
            <Label htmlFor="image">이미지 URL</Label>
            <Input
              id="image"
              value={formData.image}
              onChange={(e) => handleInputChange('image', e.target.value)}
              placeholder="이미지 URL을 입력하세요"
              disabled={isLoading}
            />
          </div>

          {/* Price */}
          <div className="space-y-2">
            <Label htmlFor="price">가격</Label>
            <Input
              id="price"
              value={formData.price}
              onChange={(e) => handleInputChange('price', e.target.value)}
              placeholder="가격을 입력하세요"
              disabled={isLoading}
            />
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">설명</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              placeholder="아이템에 대한 설명을 입력하세요"
              rows={3}
              disabled={isLoading}
            />
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end space-x-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={isLoading}
            >
              취소
            </Button>
            <Button
              type="submit"
              disabled={isLoading}
              className="bg-gradient-to-r from-peach-400 to-rose-400 hover:from-peach-500 hover:to-rose-500 text-white"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  수정 중...
                </>
              ) : (
                '수정하기'
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
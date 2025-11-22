'use client';

import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';

interface ClosetItemDetail {
  id: string;
  name: string;
  category: string;
  brand?: string;
  description?: string;
  image?: string;
  purchaseLink?: string;
  isDiscontinued: boolean;
  price?: string;
  color?: string;
  size?: string;
  material?: string;
}

interface ClosetItemDetailEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  itemDetail: ClosetItemDetail | null;
  onSuccess: () => void;
}

const categories = [
  '상의', '하의', '신발', '아우터', '원피스', '액세서리', '가방', '모자', '기타'
];

export default function ClosetItemDetailEditModal({
  isOpen,
  onClose,
  itemDetail,
  onSuccess
}: ClosetItemDetailEditModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    brand: '',
    description: '',
    image: '',
    purchaseLink: '',
    isDiscontinued: false,
    price: '',
    color: '',
    size: '',
    material: ''
  });

  // Update form data when itemDetail changes
  useEffect(() => {
    if (itemDetail) {
      setFormData({
        name: itemDetail.name || '',
        category: itemDetail.category || '',
        brand: itemDetail.brand || '',
        description: itemDetail.description || '',
        image: itemDetail.image || '',
        purchaseLink: itemDetail.purchaseLink || '',
        isDiscontinued: itemDetail.isDiscontinued || false,
        price: itemDetail.price || '',
        color: itemDetail.color || '',
        size: itemDetail.size || '',
        material: itemDetail.material || ''
      });
    }
  }, [itemDetail]);

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!itemDetail) {
      toast.error('아이템 정보가 없습니다');
      return;
    }

    if (!formData.name.trim()) {
      toast.error('아이템 이름을 입력해주세요');
      return;
    }

    if (!formData.category) {
      toast.error('카테고리를 선택해주세요');
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch(`/api/closet-item-details/${itemDetail.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name.trim(),
          category: formData.category,
          brand: formData.brand.trim() || undefined,
          description: formData.description.trim() || undefined,
          image: formData.image.trim() || undefined,
          purchaseLink: formData.purchaseLink.trim() || undefined,
          isDiscontinued: formData.isDiscontinued,
          price: formData.price.trim() || undefined,
          color: formData.color.trim() || undefined,
          size: formData.size.trim() || undefined,
          material: formData.material.trim() || undefined,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || '아이템 수정에 실패했습니다');
      }

      toast.success('아이템이 성공적으로 수정되었습니다');
      onSuccess();
      onClose();
    } catch (error) {
      console.error('Failed to update item detail:', error);
      toast.error(error instanceof Error ? error.message : '아이템 수정에 실패했습니다');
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
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>착용 아이템 수정</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Name */}
          <div className="space-y-2">
            <Label htmlFor="name">아이템 이름 *</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => handleInputChange('name', e.target.value)}
              placeholder="아이템 이름을 입력하세요"
              maxLength={200}
              disabled={isLoading}
              required
            />
          </div>

          {/* Category */}
          <div className="space-y-2">
            <Label htmlFor="category">카테고리 *</Label>
            <Select 
              value={formData.category} 
              onValueChange={(value) => handleInputChange('category', value)}
              disabled={isLoading}
            >
              <SelectTrigger>
                <SelectValue placeholder="카테고리를 선택하세요" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((category) => (
                  <SelectItem key={category} value={category}>
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Brand */}
          <div className="space-y-2">
            <Label htmlFor="brand">브랜드</Label>
            <Input
              id="brand"
              value={formData.brand}
              onChange={(e) => handleInputChange('brand', e.target.value)}
              placeholder="브랜드명을 입력하세요"
              maxLength={100}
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

          {/* Row for Price, Color, Size */}
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="price">가격</Label>
              <Input
                id="price"
                value={formData.price}
                onChange={(e) => handleInputChange('price', e.target.value)}
                placeholder="가격"
                disabled={isLoading}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="color">색상</Label>
              <Input
                id="color"
                value={formData.color}
                onChange={(e) => handleInputChange('color', e.target.value)}
                placeholder="색상"
                disabled={isLoading}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="size">사이즈</Label>
              <Input
                id="size"
                value={formData.size}
                onChange={(e) => handleInputChange('size', e.target.value)}
                placeholder="사이즈"
                disabled={isLoading}
              />
            </div>
          </div>

          {/* Material */}
          <div className="space-y-2">
            <Label htmlFor="material">소재</Label>
            <Input
              id="material"
              value={formData.material}
              onChange={(e) => handleInputChange('material', e.target.value)}
              placeholder="소재를 입력하세요"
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

          {/* Discontinued Toggle */}
          <div className="flex items-center space-x-2">
            <Switch
              id="isDiscontinued"
              checked={formData.isDiscontinued}
              onCheckedChange={(checked) => handleInputChange('isDiscontinued', checked)}
              disabled={isLoading}
            />
            <Label htmlFor="isDiscontinued">단종된 상품</Label>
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
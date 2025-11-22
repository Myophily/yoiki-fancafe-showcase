
'use client';

import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Bug, Loader2 } from 'lucide-react';

interface ReportDialogProps {
  children: React.ReactNode;
  type?: 'report' | 'complaint';
  targetId?: string;
  targetType?: 'post' | 'closet_item' | 'comment' | 'user' | 'general';
}

const ReportDialog = ({ children, type = 'report', targetId, targetType = 'general' }: ReportDialogProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!category || !description) {
      toast({
        title: '입력 오류',
        description: '카테고리와 상세 내용을 모두 입력해주세요.',
        variant: 'destructive',
      });
      return;
    }

    setIsSubmitting(true);

    try {
      // Map category to API reason format
      const reasonMap: Record<string, string> = {
        'spam': 'spam',
        'inappropriate': 'inappropriate_content',
        'harassment': 'harassment',
        'copyright': 'copyright_violation',
        'other': 'other',
        // For complaints, we'll use 'other' as the reason
        'bug': 'other',
        'ui': 'other',
        'feature': 'other',
        'performance': 'other',
      };

      const reason = reasonMap[category] || 'other';

      // Submit both reports and complaints to the reports API
      // For complaints, we'll use targetType: 'general' and targetId: 'site'
      const isGeneralComplaint = type === 'complaint' || (type === 'report' && targetType === 'general');
      
      const reportData = {
        targetType: isGeneralComplaint ? 'general' : (targetType === 'closet_item' ? 'closet_item' : targetType),
        targetId: isGeneralComplaint ? 'site' : targetId,
        reason,
        description: description.trim(),
      };

      const response = await fetch('/api/admin/reports', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(reportData),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || '접수에 실패했습니다');
      }

      toast({
        title: type === 'complaint' ? '불편사항이 접수되었습니다' : '신고가 접수되었습니다',
        description: '관리자가 검토 후 적절한 조치를 취하겠습니다.',
      });
      
      setIsOpen(false);
      setCategory('');
      setDescription('');
    } catch (error) {
      console.error('Report submission error:', error);
      toast({
        title: '접수 실패',
        description: error instanceof Error ? error.message : '신고 접수 중 오류가 발생했습니다.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md animate-scale-in">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Bug className="w-5 h-5 text-peach-500" />
            {type === 'report' ? '신고하기' : '불편사항 접수'}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-medium text-foreground mb-2 block">
              카테고리
            </label>
            <Select required value={category} onValueChange={setCategory}>
              <SelectTrigger>
                <SelectValue placeholder="카테고리를 선택해주세요" />
              </SelectTrigger>
              <SelectContent>
                {type === 'report' ? (
                  <>
                    <SelectItem value="spam">스팸/광고</SelectItem>
                    <SelectItem value="inappropriate">부적절한 콘텐츠</SelectItem>
                    <SelectItem value="harassment">괴롭힘/악플</SelectItem>
                    <SelectItem value="copyright">저작권 침해</SelectItem>
                    <SelectItem value="other">기타</SelectItem>
                  </>
                ) : (
                  <>
                    <SelectItem value="bug">버그/오류</SelectItem>
                    <SelectItem value="ui">UI/UX 개선</SelectItem>
                    <SelectItem value="feature">기능 요청</SelectItem>
                    <SelectItem value="performance">성능 문제</SelectItem>
                    <SelectItem value="other">기타</SelectItem>
                  </>
                )}
              </SelectContent>
            </Select>
          </div>
          
          <div>
            <label className="text-sm font-medium text-foreground mb-2 block">
              상세 내용
            </label>
            <Textarea
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="구체적인 내용을 입력해주세요"
              className="min-h-[100px]"
            />
          </div>
          
          <div className="flex gap-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsOpen(false)}
              className="flex-1"
            >
              취소
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 bg-gradient-to-r from-peach-400 to-rose-400 hover:from-peach-500 hover:to-rose-500 text-white disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  제출 중...
                </>
              ) : (
                '제출'
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default ReportDialog;

'use client';

import React, { useState, useEffect } from 'react';
import Layout from '@/components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { User, Save, ArrowLeft } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import ProfileImageUpload from '@/components/profile/ProfileImageUpload';

const updateProfileSchema = z.object({
  displayName: z.string().min(1, '표시명을 입력해주세요').max(100, '표시명은 100자 이하이어야 합니다'),
  bio: z.string().max(500, '소개는 500자 이하이어야 합니다').optional(),
});

type ProfileFormData = z.infer<typeof updateProfileSchema>;

export default function UserProfile() {
  const { user, displayName, email, avatar, isSignedIn } = useAuth();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [currentAvatar, setCurrentAvatar] = useState(avatar);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch
  } = useForm<ProfileFormData>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: {
      displayName: displayName || '',
      bio: '',
    }
  });

  useEffect(() => {
    if (user) {
      setValue('displayName', displayName || '');
      setCurrentAvatar(avatar);
    }
  }, [user, displayName, avatar, setValue]);

  // Redirect if not signed in
  if (!isSignedIn) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <p className="text-muted-foreground">로그인이 필요합니다.</p>
        </div>
      </Layout>
    );
  }


  const onSubmit = async (data: ProfileFormData) => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/users/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (response.ok) {
        alert('프로필이 성공적으로 업데이트되었습니다.');
        router.push('/profile');
      } else {
        const error = await response.json();
        alert(error.message || '프로필 업데이트에 실패했습니다.');
      }
    } catch (error) {
      console.error('Profile update error:', error);
      alert('프로필 업데이트 중 오류가 발생했습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleImageChange = (newImageUrl: string) => {
    setCurrentAvatar(newImageUrl);
  };

  const handleImageDelete = () => {
    setCurrentAvatar(undefined);
  };

  return (
    <Layout>
      <div className="animate-fade-in max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <Button
            variant="ghost"
            onClick={() => router.back()}
            className="text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            뒤로 가기
          </Button>
        </div>

        <Card className="cozy-shadow border-peach-100 bg-white/80">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-center">프로필 편집</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {/* Profile Image Upload */}
              <ProfileImageUpload
                currentImage={currentAvatar}
                onImageChange={handleImageChange}
                onImageDelete={handleImageDelete}
              />

              {/* Display Name */}
              <div className="space-y-2">
                <Label htmlFor="displayName">표시명 *</Label>
                <Input
                  id="displayName"
                  {...register('displayName')}
                  placeholder="표시명을 입력하세요"
                  className="border-peach-200 focus:border-peach-400"
                />
                {errors.displayName && (
                  <p className="text-sm text-red-500">{errors.displayName.message}</p>
                )}
              </div>


              {/* Bio */}
              <div className="space-y-2">
                <Label htmlFor="bio">자기소개</Label>
                <Textarea
                  id="bio"
                  {...register('bio')}
                  placeholder="자신을 소개해보세요"
                  rows={4}
                  className="border-peach-200 focus:border-peach-400 resize-none"
                />
                {errors.bio && (
                  <p className="text-sm text-red-500">{errors.bio.message}</p>
                )}
                <p className="text-xs text-muted-foreground">
                  {watch('bio')?.length || 0}/500
                </p>
              </div>

              {/* Email (Read-only) */}
              <div className="space-y-2">
                <Label>이메일</Label>
                <Input
                  value={email}
                  disabled
                  className="bg-gray-50 border-gray-200"
                />
                <p className="text-xs text-muted-foreground">
                  이메일은 변경할 수 없습니다.
                </p>
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                disabled={isLoading}
                className="w-full bg-peach-500 hover:bg-peach-600 text-white"
              >
                {isLoading ? (
                  <>처리 중...</>
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-2" />
                    프로필 저장
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Layout from '@/components/layout/Layout';
import ProfileView from '@/components/profile/ProfileView';
import { useAuth } from '@/hooks/useAuth';

interface UserProfileData {
  id: string;
  displayName: string;
  email?: string;
  avatar?: string;
  username?: string;
  bio?: string;
  createdAt?: string;
  role?: 'admin' | 'moderator' | 'user';
}

interface PostData {
  id: number;
  title: string;
  timeAgo: string;
  views: number;
  likes: number;
  comments: number;
}

export default function UserProfilePage() {
  const params = useParams();
  const { user: currentUser, isSignedIn } = useAuth();
  const [profileUser, setProfileUser] = useState<UserProfileData | null>(null);
  const [userPosts, setUserPosts] = useState<PostData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const userId = params.id as string;
  const isOwnProfile = currentUser?.id === userId;

  useEffect(() => {
    const fetchUserProfile = async () => {
      if (!userId) return;
      
      try {
        setLoading(true);
        setError(null);

        // If viewing own profile, redirect to /profile
        if (isOwnProfile) {
          window.location.href = '/profile';
          return;
        }

        // Fetch user profile data
        const response = await fetch(`/api/users/${userId}/profile`);
        
        if (!response.ok) {
          if (response.status === 404) {
            setError('사용자를 찾을 수 없습니다.');
          } else {
            setError('프로필을 불러오는데 실패했습니다.');
          }
          return;
        }

        const data = await response.json();
        setProfileUser(data.user);
        
        // Fetch user's posts
        const postsResponse = await fetch(`/api/users/${userId}/posts`);
        if (postsResponse.ok) {
          const postsData = await postsResponse.json();
          setUserPosts(postsData.posts || []);
        }

      } catch (error) {
        console.error('Failed to fetch user profile:', error);
        setError('프로필을 불러오는 중 오류가 발생했습니다.');
      } finally {
        setLoading(false);
      }
    };

    fetchUserProfile();
  }, [userId, isOwnProfile]);

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-peach-500"></div>
        </div>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
          <p className="text-muted-foreground">{error}</p>
          <button 
            onClick={() => window.history.back()}
            className="text-peach-600 hover:text-peach-700 underline"
          >
            뒤로 가기
          </button>
        </div>
      </Layout>
    );
  }

  if (!profileUser) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <p className="text-muted-foreground">사용자를 찾을 수 없습니다.</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <ProfileView
        user={profileUser}
        isOwnProfile={false}
        myPosts={userPosts}
        myComments={[]} // Comments are not shown for other users
      />
    </Layout>
  );
}
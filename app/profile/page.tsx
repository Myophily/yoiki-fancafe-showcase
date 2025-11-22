'use client';

import React, { useState, useEffect } from 'react';
import Layout from '@/components/layout/Layout';
import ProfileView from '@/components/profile/ProfileView';
import { useAuth } from '@/hooks/useAuth';

interface PostData {
  id: number;
  title: string;
  timeAgo: string;
  views: number;
  likes: number;
  comments: number;
}

interface CommentData {
  id: number;
  postTitle: string;
  comment: string;
  timeAgo: string;
}

export default function Profile() {
  const { user, displayName, email, avatar, isAdmin, isModerator, isSignedIn, userData } = useAuth();
  const [myPosts, setMyPosts] = useState<PostData[]>([]);
  const [myComments, setMyComments] = useState<CommentData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUserData = async () => {
      if (!user?.id || !isSignedIn) return;
      
      try {
        setLoading(true);
        
        // Fetch user posts and comments in parallel
        const [postsResponse, commentsResponse] = await Promise.all([
          fetch(`/api/users/${user.id}/posts`),
          fetch(`/api/users/${user.id}/comments`)
        ]);
        
        if (postsResponse.ok) {
          const postsData = await postsResponse.json();
          setMyPosts(postsData.posts || []);
        }
        
        if (commentsResponse.ok) {
          const commentsData = await commentsResponse.json();
          setMyComments(commentsData.comments || []);
        }
        
      } catch (error) {
        console.error('Failed to fetch user data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, [user?.id, isSignedIn]);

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

  const profileUser = {
    id: user?.id || '',
    displayName: displayName || '',
    email: email,
    avatar: avatar,
    username: userData?.username || user?.username,
    bio: (userData as any)?.bio || '',
    createdAt: (userData as any)?.createdAt || user?.createdAt?.toString(),
    role: isAdmin ? 'admin' as const : isModerator ? 'moderator' as const : 'user' as const
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-peach-500"></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <ProfileView
        user={profileUser}
        isOwnProfile={true}
        myPosts={myPosts}
        myComments={myComments}
      />
    </Layout>
  );
}
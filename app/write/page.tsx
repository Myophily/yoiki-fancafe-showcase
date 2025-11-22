"use client";

import React, { useState } from "react";
import Layout from "@/components/layout/Layout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RichTextEditor } from "@/components/common/RichTextEditor";
import { ArrowLeft, Send } from "lucide-react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { useDraftStorage } from "@/hooks/useDraftStorage";
import { useToast } from "@/hooks/use-toast";
import Link from "next/link";

export default function Write() {
  const router = useRouter();
  const { isSignedIn, isLoaded } = useAuth();
  const { toast } = useToast();

  const { draftData, updateDraft, publishPost, isCreating, error } =
    useDraftStorage();

  // Show loading while checking auth
  if (!isLoaded) {
    return (
      <Layout>
        <div className="flex justify-center items-center min-h-[60vh]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-peach-500 mx-auto mb-4"></div>
            <p className="text-muted-foreground">로딩 중...</p>
          </div>
        </div>
      </Layout>
    );
  }

  // Redirect if not signed in
  if (!isSignedIn) {
    return (
      <Layout>
        <div className="flex justify-center items-center min-h-[60vh]">
          <Card className="w-full max-w-md cozy-shadow border-peach-100">
            <CardContent className="p-8 text-center">
              <h2 className="text-xl font-bold text-foreground mb-4">
                로그인이 필요합니다
              </h2>
              <p className="text-muted-foreground mb-6">
                글을 작성하려면 먼저 로그인해주세요.
              </p>
              <div className="space-y-2">
                <Button
                  asChild
                  className="w-full bg-gradient-to-r from-peach-400 to-rose-400 hover:from-peach-500 hover:to-rose-500 text-white"
                >
                  <Link href="/sign-in">로그인</Link>
                </Button>
                <Button asChild variant="outline" className="w-full">
                  <Link href="/">홈으로 돌아가기</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </Layout>
    );
  }

  const handlePublish = async () => {
    if (!draftData.title.trim() || !draftData.content.trim()) {
      toast({
        title: "입력 필요",
        description: "제목과 내용을 모두 입력해주세요.",
        variant: "destructive",
      });
      return;
    }

    try {
      await publishPost();
      toast({
        title: "게시글 등록 완료",
        description: "게시글이 성공적으로 등록되었습니다.",
      });
      router.push("/community");
    } catch (error) {
      console.error("Error publishing post:", error);
      toast({
        title: "등록 실패",
        description: "게시글 등록 중 오류가 발생했습니다.",
        variant: "destructive",
      });
    }
  };

  return (
    <Layout>
      <div className="animate-fade-in max-w-4xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="mb-6">
          {/* Back button and title */}
          <div className="flex items-center space-x-4 mb-4">
            <Button
              variant="ghost"
              onClick={() => router.back()}
              className="shrink-0"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              돌아가기
            </Button>
          </div>

          {/* Action buttons */}
          <div className="flex justify-between">
            <h1 className="text-xl sm:text-2xl font-bold text-foreground ml-2 items-center flex">
              글 쓰기
            </h1>
            <Button
              onClick={handlePublish}
              disabled={
                isCreating ||
                !draftData.title.trim() ||
                !draftData.content.trim()
              }
              className="bg-gradient-to-r from-peach-400 to-rose-400 hover:from-peach-500 hover:to-rose-500 text-white"
            >
              <Send className="w-4 h-4 mr-2" />
              {isCreating ? "등록 중..." : "등록하기"}
            </Button>
          </div>
        </div>

        {/* Write Form */}
        <Card className="cozy-shadow border-peach-100 bg-white/80">
          <CardContent className="p-4 sm:p-6">
            <div className="space-y-4 sm:space-y-6">
              {/* Title Input */}
              <div>
                <label className="block text-sm font-medium mb-2">제목</label>
                <Input
                  placeholder="제목을 입력해주세요"
                  value={draftData.title}
                  onChange={(e) => updateDraft({ title: e.target.value })}
                  className="border-peach-200 focus:border-peach-400"
                />
              </div>

              {/* Content Input */}
              <div>
                <label className="block text-sm font-medium mb-2">내용</label>
                <RichTextEditor
                  content={draftData.content}
                  onChange={(content) => updateDraft({ content })}
                  placeholder="내용을 입력해주세요. 텍스트 서식과 이미지를 자유롭게 활용하세요!"
                  maxHeight="400px"
                />
              </div>

              {/* Error display */}
              {error && (
                <div className="text-sm text-red-600 bg-red-50 p-3 rounded-lg border border-red-200">
                  <strong>⚠️ 오류:</strong>{" "}
                  {error.message || "알 수 없는 오류가 발생했습니다."}
                </div>
              )}

              {/* Tips */}
              <div className="text-sm text-muted-foreground bg-cream-50 p-3 rounded-lg border border-cream-200">
                <strong>💡 팁:</strong> 상단 도구 모음을 사용해 텍스트 서식을
                꾸미고, 이미지를 추가할 수 있어요!
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}

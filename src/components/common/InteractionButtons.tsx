"use client";

import React from "react";
import { Bookmark } from "lucide-react";
import { LikeIcon } from "@/components/ui/like-icon";
import { Button } from "@/components/ui/button";
import { useUserInteraction } from "@/contexts/UserInteractionContext";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";
import { toast } from "@/hooks/use-toast";

interface LikeButtonProps {
  type: "post" | "closet";
  id: string | number;
  currentLikes?: number;
  className?: string;
  showCount?: boolean;
  size?: "sm" | "md" | "lg";
  variant?: "ghost" | "outline" | "default";
}

interface SaveButtonProps {
  type: "post" | "closet";
  id: string | number;
  className?: string;
  size?: "sm" | "md" | "lg";
  variant?: "ghost" | "outline" | "default";
}

export function LikeButton({
  type,
  id,
  currentLikes = 0,
  className,
  showCount = true,
  size = "sm",
  variant = "ghost",
}: LikeButtonProps) {
  const { isSignedIn } = useAuth();
  const {
    isPostLiked,
    isClosetItemLiked,
    togglePostLike,
    toggleClosetItemLike,
    isLoading,
  } = useUserInteraction();

  const isLiked = type === "post" ? isPostLiked(id) : isClosetItemLiked(id);

  const handleClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isSignedIn) {
      toast({
        title: "로그인이 필요합니다",
        description: "좋아요를 누르려면 먼저 로그인해주세요.",
        variant: "destructive",
      });
      return;
    }

    try {
      const success =
        type === "post"
          ? await togglePostLike(id)
          : await toggleClosetItemLike(id);

      if (success) {
        toast({
          title: isLiked ? "좋아요 취소" : "좋아요 완료",
          description: isLiked
            ? "좋아요를 취소했습니다."
            : "좋아요를 눌렀습니다!",
        });
      }
    } catch (error) {
      toast({
        title: "오류가 발생했습니다",
        description: "잠시 후 다시 시도해주세요.",
        variant: "destructive",
      });
    }
  };

  const iconSize = {
    sm: "w-3 h-3",
    md: "w-4 h-4",
    lg: "w-5 h-5",
  }[size];

  const buttonSize = {
    sm: "h-6 px-2 text-xs",
    md: "h-8 px-3 text-sm",
    lg: "h-10 px-4 text-base",
  }[size];

  return (
    <Button
      variant={variant}
      size="sm"
      className={cn(
        buttonSize,
        "flex items-center space-x-0 transition-all duration-200",
        isLiked && "text-rose-500 hover:text-rose-600",
        !isLiked && "text-muted-foreground hover:text-rose-500",
        className
      )}
      onClick={handleClick}
      disabled={isLoading}
    >
      <LikeIcon
        className={iconSize}
        state={isLiked ? "liked" : "default"}
        size={size}
      />
      <span>믓찌네</span>
      {showCount && (
        <span className={cn(isLiked && "font-medium")}>
          {currentLikes + (isLiked ? 1 : 0)}
        </span>
      )}
    </Button>
  );
}

export function SaveButton({
  type,
  id,
  className,
  size = "sm",
  variant = "ghost",
}: SaveButtonProps) {
  const { isSignedIn } = useAuth();
  const {
    isPostSaved,
    isClosetItemSaved,
    togglePostSave,
    toggleClosetItemSave,
    isLoading,
  } = useUserInteraction();

  const isSaved = type === "post" ? isPostSaved(id) : isClosetItemSaved(id);

  const handleClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isSignedIn) {
      toast({
        title: "로그인이 필요합니다",
        description: "저장하려면 먼저 로그인해주세요.",
        variant: "destructive",
      });
      return;
    }

    try {
      const success =
        type === "post"
          ? await togglePostSave(id)
          : await toggleClosetItemSave(id);

      if (success) {
        toast({
          title: isSaved ? "저장 취소" : "저장 완료",
          description: isSaved
            ? "저장을 취소했습니다."
            : "게시물이 저장되었습니다!",
        });
      }
    } catch (error) {
      toast({
        title: "오류가 발생했습니다",
        description: "잠시 후 다시 시도해주세요.",
        variant: "destructive",
      });
    }
  };

  const iconSize = {
    sm: "w-3 h-3",
    md: "w-4 h-4",
    lg: "w-5 h-5",
  }[size];

  const buttonSize = {
    sm: "h-6 px-2",
    md: "h-8 px-3",
    lg: "h-10 px-4",
  }[size];

  return (
    <Button
      variant={variant}
      size="sm"
      className={cn(
        buttonSize,
        "transition-all duration-200",
        isSaved && "text-amber-500 hover:text-amber-600",
        !isSaved && "text-muted-foreground hover:text-amber-500",
        className
      )}
      onClick={handleClick}
      disabled={isLoading}
    >
      <Bookmark
        className={cn(
          iconSize,
          "transition-all duration-200",
          isSaved && "fill-current text-amber-500"
        )}
      />
    </Button>
  );
}

interface InteractionButtonsProps {
  type: "post" | "closet";
  id: string | number;
  currentLikes?: number;
  showLikeCount?: boolean;
  showSaveButton?: boolean;
  className?: string;
  size?: "sm" | "md" | "lg";
}

export function InteractionButtons({
  type,
  id,
  currentLikes = 0,
  showLikeCount = true,
  showSaveButton = true,
  className,
  size = "sm",
}: InteractionButtonsProps) {
  return (
    <div className={cn("flex items-center space-x-1", className)}>
      <LikeButton
        type={type}
        id={id}
        currentLikes={currentLikes}
        showCount={showLikeCount}
        size={size}
      />
      {showSaveButton && <SaveButton type={type} id={id} size={size} />}
    </div>
  );
}

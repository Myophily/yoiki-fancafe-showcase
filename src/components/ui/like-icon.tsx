import React from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

interface LikeIconProps {
  className?: string;
  state?: "default" | "liked" | "notification-red" | "notification-pink";
  size?: "sm" | "md" | "lg";
}

export function LikeIcon({
  className,
  state = "default",
  size = "sm",
}: LikeIconProps) {
  const sizeClasses = {
    sm: "w-3 h-3",
    md: "w-4 h-4",
    lg: "w-5 h-5",
  };

  const getImageSrc = () => {
    switch (state) {
      case "liked":
      case "notification-red":
      case "notification-pink":
        return "/like_rose-500.png";
      case "default":
      default:
        return "/like_fill-current.png";
    }
  };

  const getAlt = () => {
    switch (state) {
      case "liked":
        return "Liked";
      case "notification-red":
      case "notification-pink":
        return "Like notification";
      case "default":
      default:
        return "Like";
    }
  };

  return (
    <Image
      src={getImageSrc()}
      alt={getAlt()}
      width={20}
      height={20}
      className={cn(
        sizeClasses[size],
        "transition-all duration-200",
        className
      )}
      unoptimized={true}
    />
  );
}

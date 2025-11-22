"use client";

import React, { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Clock } from "lucide-react";
import Link from "next/link";
import { ClosetCardProps } from "@/types";
import { formatListTime } from "@/lib/time";
import { LikeButton, SaveButton } from "@/components/common/InteractionButtons";

const ClosetCard = ({ item }: ClosetCardProps) => {

  return (
    <div className="relative group">

      <Link href={`/closet/${item.id}`}>
        <Card className="hover-lift cozy-shadow border-peach-100 bg-white/80 cursor-pointer w-full">
          <div className="aspect-[3/4] sm:aspect-[3/4] bg-gradient-to-br from-peach-100 to-cream-100 rounded-t-lg relative overflow-hidden">
            {item.images && item.images.length > 0 ? (
              <img
                src={item.images[0]}
                alt={item.title}
                className="w-full h-full object-cover"
              />
            ) : item.image ? (
              <img
                src={item.image}
                alt={item.title}
                className="w-full h-full object-cover"
              />
            ) : null}
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent"></div>
            <div className="absolute bottom-1 sm:bottom-2 left-1 sm:left-2 right-1 sm:right-2">
              <div className="flex flex-wrap gap-1 mb-1">
                {Array.isArray(item.tags) &&
                  item.tags.slice(0, 2).map((tag) => (
                    <span
                      key={tag}
                      className="text-xs px-1.5 py-0.5 bg-white/80 text-peach-700 rounded-full"
                    >
                      {tag}
                    </span>
                  ))}
              </div>
            </div>
            <div className="absolute top-1 sm:top-2 right-1 sm:right-2">
              <SaveButton
                type="closet"
                id={item.id}
                size="sm"
                variant="ghost"
                className="w-6 h-6 sm:w-8 sm:h-8 p-0 bg-white/80 hover:bg-white"
              />
            </div>
          </div>
        <CardContent className="p-2 sm:p-3">
          <h3 className="font-medium text-xs sm:text-sm text-foreground mb-1 sm:mb-2 truncate">
            {item.title}
          </h3>
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <div className="flex items-center space-x-2">
              <LikeButton
                type="closet"
                id={item.id}
                currentLikes={item.likes}
                size="sm"
                variant="ghost"
                className="p-0 h-auto text-xs"
              />
            </div>
            {item.createdAt && (
              <span className="flex items-center text-xs">
                <Clock className="w-3 h-3 mr-1" />
                <span className="hidden sm:inline">
                  {formatListTime(item.createdAt)}
                </span>
                <span className="sm:hidden">
                  {formatListTime(item.createdAt).split(" ")[0]}
                </span>
              </span>
            )}
          </div>
        </CardContent>
        </Card>
      </Link>
    </div>
  );
};

export default ClosetCard;

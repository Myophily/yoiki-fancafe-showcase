"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  User,
  Menu,
  BookmarkCheck,
  Bug,
  LogOut,
  Shield,
  SquarePen,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SignInButton } from "@clerk/nextjs";
import { useAuth } from "@/hooks/useAuth";
import { manualLogout } from "@/lib/logout";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import Image from "next/image";
import ReportDialog from "@/components/common/ReportDialog";
import { NotificationBell } from "@/components/notifications";

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const { isSignedIn, displayName, isAdmin, isModerator } = useAuth();
  const router = useRouter();

  return (
    <header
      className="sticky top-0 z-50 glass-effect border-b border-peach-100"
      role="banner"
    >
      <div className="container mx-auto px-3 sm:px-4 lg:px-6 py-3">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link
            href="/"
            className="flex items-center space-x-2 sm:space-x-3 hover-lift mr-6"
            aria-label="가요이 팬카페 홈으로 이동"
          >
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full overflow-hidden shadow-sm">
              <Image
                src="/logo.png"
                alt="가요이 팬카페 로고"
                width={40}
                height={40}
                className="w-full h-full object-cover"
                unoptimized={true}
              />
            </div>
            <span className="text-lg sm:text-2xl font-bold bg-gradient-to-r from-peach-500 to-rose-500 bg-clip-text text-transparent">
              가요이 팬카페
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav
            className="hidden md:flex items-center space-x-6"
            role="navigation"
            aria-label="메인 네비게이션"
          >
            <Link
              href="/"
              className="text-sm font-medium hover:text-peach-500 transition-colors duration-200"
              aria-label="홈페이지로 이동"
            >
              홈
            </Link>
            <Link
              href="/community"
              className="text-sm font-medium hover:text-peach-500 transition-colors duration-200"
              aria-label="자유게시판으로 이동"
            >
              자유게시판
            </Link>
            <Link
              href="/closet"
              className="text-sm font-medium hover:text-peach-500 transition-colors duration-200"
              aria-label="가요이의 옷장으로 이동"
            >
              옷장
            </Link>
            <Link
              href="/course"
              className="text-sm font-medium hover:text-peach-500 transition-colors duration-200"
              aria-label="여행 코스로 이동"
            >
              코스
            </Link>
          </nav>

          {/* Search Bar */}
          <div className="hidden md:flex items-center flex-1 max-w-md mx-6">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (searchQuery.trim()) {
                  router.push(
                    `/search?q=${encodeURIComponent(searchQuery.trim())}`
                  );
                }
              }}
              className="relative w-full"
              role="search"
              aria-label="사이트 검색"
            >
              <Search
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4"
                aria-hidden="true"
              />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="검색..."
                className="pl-10 bg-white/50 border-peach-200 focus:border-peach-400 rounded-full transition-all duration-200"
                aria-label="검색어를 입력하세요"
                onKeyDown={(e) => {
                  if (e.key === "Enter" && searchQuery.trim()) {
                    router.push(
                      `/search?q=${encodeURIComponent(searchQuery.trim())}`
                    );
                  }
                }}
              />
            </form>
          </div>

          {/* Right Actions */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            {isSignedIn && (
              <ReportDialog type="complaint">
                <Button
                  variant="ghost"
                  size="sm"
                  className="hidden md:inline-flex hover-lift"
                >
                  <Bug className="w-4 h-4" />
                </Button>
              </ReportDialog>
            )}

            {isSignedIn && (
              <div className="hidden md:block">
                <NotificationBell />
              </div>
            )}

            {isSignedIn ? (
              <div className="flex items-center space-x-2">
                <div className="md:hidden">
                  <NotificationBell />
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="rounded-full hover-lift flex items-center space-x-1 sm:space-x-2"
                    >
                      <User className="w-4 h-4" />
                      {(isAdmin || isModerator) && (
                        <Badge
                          variant={isAdmin ? "destructive" : "secondary"}
                          className="text-xs hidden sm:inline-flex"
                        >
                          {isAdmin ? "관리자" : "운영자"}
                        </Badge>
                      )}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuLabel className="flex items-center justify-between">
                      <span>{displayName}</span>
                      {(isAdmin || isModerator) && (
                        <Badge
                          variant={isAdmin ? "destructive" : "secondary"}
                          className="text-xs"
                        >
                          {isAdmin ? "관리자" : "운영자"}
                        </Badge>
                      )}
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />

                    <DropdownMenuItem asChild>
                      <Link href="/profile" className="w-full">
                        <User className="w-4 h-4 mr-2" />
                        프로필
                      </Link>
                    </DropdownMenuItem>

                    <DropdownMenuItem asChild>
                      <Link href="/saved" className="w-full">
                        <BookmarkCheck className="w-4 h-4 mr-2" />
                        저장된 게시물
                      </Link>
                    </DropdownMenuItem>

                    <DropdownMenuItem asChild>
                      <Link href="/write" className="w-full">
                        <SquarePen className="w-4 h-4 mr-2" />글 쓰기
                      </Link>
                    </DropdownMenuItem>

                    {isModerator && (
                      <>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem asChild>
                          <Link href="/admin" className="w-full">
                            <Shield className="w-4 h-4 mr-2" />
                            관리자 패널
                          </Link>
                        </DropdownMenuItem>
                      </>
                    )}

                    <DropdownMenuSeparator />
                    <DropdownMenuItem 
                      className="text-red-600 focus:text-red-600 cursor-pointer"
                      onClick={() => manualLogout("/")}
                    >
                      <LogOut className="w-4 h-4 mr-2" />
                      로그아웃
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            ) : (
              <SignInButton mode="modal">
                <Button className="bg-gradient-to-r from-peach-400 to-rose-400 hover:from-peach-500 hover:to-rose-500 text-white rounded-full px-3 sm:px-6 text-sm hover-lift">
                  로그인
                </Button>
              </SignInButton>
            )}

            {/* Mobile Menu Button */}
            <Button
              variant="ghost"
              size="sm"
              className="md:hidden"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              <Menu className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div
            className="md:hidden mt-4 pb-4 border-t border-peach-100 pt-4 animate-fade-in"
            role="navigation"
            aria-label="모바일 메뉴"
          >
            <div className="flex flex-col space-y-4">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const formData = new FormData(e.target as HTMLFormElement);
                  const query = formData.get("search") as string;
                  if (query?.trim()) {
                    router.push(
                      `/search?q=${encodeURIComponent(query.trim())}`
                    );
                    setIsMenuOpen(false);
                  }
                }}
                className="relative"
                role="search"
                aria-label="모바일 검색"
              >
                <Search
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4"
                  aria-hidden="true"
                />
                <Input
                  name="search"
                  placeholder="검색..."
                  className="pl-10 bg-white/50 border-peach-200 focus:border-peach-400 rounded-full"
                  aria-label="검색어를 입력하세요"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      const target = e.target as HTMLInputElement;
                      if (target.value.trim()) {
                        router.push(
                          `/search?q=${encodeURIComponent(target.value.trim())}`
                        );
                        setIsMenuOpen(false);
                      }
                    }
                  }}
                />
              </form>
              <nav className="flex flex-col space-y-1" aria-label="메뉴 목록">
                <Link
                  href="/"
                  className="text-base font-medium hover:text-peach-500 transition-colors py-3 px-2 rounded-lg hover:bg-peach-50/50"
                  onClick={() => setIsMenuOpen(false)}
                  aria-label="홈페이지로 이동"
                >
                  홈
                </Link>
                <Link
                  href="/community"
                  className="text-base font-medium hover:text-peach-500 transition-colors py-3 px-2 rounded-lg hover:bg-peach-50/50"
                  onClick={() => setIsMenuOpen(false)}
                  aria-label="자유게시판으로 이동"
                >
                  자유게시판
                </Link>
                <Link
                  href="/closet"
                  className="text-base font-medium hover:text-peach-500 transition-colors py-3 px-2 rounded-lg hover:bg-peach-50/50"
                  onClick={() => setIsMenuOpen(false)}
                  aria-label="가요이의 옷장으로 이동"
                >
                  옷장
                </Link>
                <Link
                  href="/course"
                  className="text-base font-medium hover:text-peach-500 transition-colors py-3 px-2 rounded-lg hover:bg-peach-50/50"
                  onClick={() => setIsMenuOpen(false)}
                  aria-label="여행 코스로 이동"
                >
                  코스
                </Link>
              </nav>
              {isSignedIn && (
                <div className="flex flex-col space-y-2 pt-2">
                  <ReportDialog type="complaint">
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full border-peach-200 text-peach-600 hover:bg-peach-50 h-12"
                    >
                      <Bug className="w-4 h-4 mr-2" />
                      불편사항 접수
                    </Button>
                  </ReportDialog>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;

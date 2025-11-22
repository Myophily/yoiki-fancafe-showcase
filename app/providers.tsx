"use client";

import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ClerkProvider } from "@clerk/nextjs";
import { UserInteractionProvider } from "@/contexts/UserInteractionContext";
import { UserSessionProvider } from "@/contexts/UserSessionContext";
import { NotificationProvider } from "@/contexts/NotificationContext";
import ErrorBoundary from "@/components/common/ErrorBoundary";
import NetworkStatusBanner from "@/components/common/NetworkStatusBanner";
import PageViewTrackerWrapper from "@/components/analytics/PageViewTrackerWrapper";
import ConsentBanner from "@/components/analytics/ConsentBanner";
import { useState, useEffect } from "react";
import { shouldRetry, getRetryDelay, ApiError } from "@/lib/errors";

export default function ClientProviders({
  children,
}: {
  children: React.ReactNode;
}) {
  // Global error handler for chunk loading errors
  useEffect(() => {
    const handleError = (event: ErrorEvent) => {
      if (
        event.error?.name === "ChunkLoadError" ||
        event.message?.includes("Loading chunk") ||
        event.message?.includes("ChunkLoadError")
      ) {
        console.warn("Global chunk loading error detected, reloading page...");
        window.location.reload();
      }
    };

    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      if (
        event.reason?.name === "ChunkLoadError" ||
        event.reason?.message?.includes("Loading chunk")
      ) {
        console.warn(
          "Global chunk loading promise rejection detected, reloading page..."
        );
        window.location.reload();
      }
    };

    window.addEventListener("error", handleError);
    window.addEventListener("unhandledrejection", handleUnhandledRejection);

    return () => {
      window.removeEventListener("error", handleError);
      window.removeEventListener(
        "unhandledrejection",
        handleUnhandledRejection
      );
    };
  }, []);

  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 5 * 60 * 1000, // 5 minutes
            gcTime: 10 * 60 * 1000, // 10 minutes (formerly cacheTime)
            refetchOnWindowFocus: false, // Prevent excessive refetching
            refetchOnReconnect: true, // Refetch when reconnecting
            retry: (failureCount, error: any) => {
              // Handle ApiError objects
              if (error && typeof error === "object" && "type" in error) {
                return shouldRetry(error as ApiError) && failureCount < 3;
              }

              // Handle traditional errors
              if (
                error?.response?.status === 401 ||
                error?.response?.status === 403
              ) {
                return false;
              }

              // Handle network errors
              if (
                error?.name === "NetworkError" ||
                error?.message?.includes("fetch")
              ) {
                return failureCount < 3;
              }

              return failureCount < 2;
            },
            retryDelay: (attemptIndex) => getRetryDelay(attemptIndex),
          },
          mutations: {
            retry: (failureCount, error: any) => {
              // Don't retry mutations by default, except for network errors
              if (
                error?.name === "NetworkError" ||
                error?.message?.includes("fetch")
              ) {
                return failureCount < 2;
              }
              return false;
            },
            retryDelay: (attemptIndex) => getRetryDelay(attemptIndex),
          },
        },
      })
  );

  return (
    <ErrorBoundary>
      <ClerkProvider 
        afterSignOutUrl={process.env.NEXT_PUBLIC_CLERK_AFTER_SIGN_OUT_URL || "/"}
        signInFallbackRedirectUrl="/"
        signUpFallbackRedirectUrl="/"
        routerPush={(to: string) => {
          window.location.href = to;
        }}
        routerReplace={(to: string) => {
          window.location.replace(to);
        }}
      >
        <QueryClientProvider client={queryClient}>
          <UserSessionProvider>
            <UserInteractionProvider>
              <NotificationProvider>
                <TooltipProvider>
                  <NetworkStatusBanner />
                  <PageViewTrackerWrapper />
                  {children}
                  <ConsentBanner />
                  <Toaster />
                  <Sonner />
                </TooltipProvider>
              </NotificationProvider>
            </UserInteractionProvider>
          </UserSessionProvider>
        </QueryClientProvider>
      </ClerkProvider>
    </ErrorBoundary>
  );
}

"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Layout from "@/components/layout/Layout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  AlertTriangle,
  Youtube,
  Shirt,
  MapPin,
  Megaphone,
  Flag,
  Shield,
  Lock,
  Loader2,
  Upload,
  ImagePlus,
  Tag,
  Package,
  Search,
  Plus,
  MessageCircle,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { AdminOnlyAccess, ModeratorAccess } from "@/components/common/RoleGuard";
import {
  useReports,
  useSettings,
  useUpdateSettings,
  useCreateAnnouncement,
} from "@/hooks/api";
import { useQueryClient } from "@tanstack/react-query";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import Link from "next/link";

// Force dynamic rendering for admin page
export const dynamic = 'force-dynamic';

export default function Admin() {
  const { isSignedIn, isModerator, isAdmin, isLoaded } = useAuth();
  const router = useRouter();
  
  // Tab state management with URL synchronization
  const [activeTab, setActiveTab] = useState(() => {
    // Initialize with role-based default, URL will be synced in useEffect
    return isModerator ? "content" : "reports";
  });
  
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [announcementTitle, setAnnouncementTitle] = useState("");
  const [announcementContent, setAnnouncementContent] = useState("");
  const [isAnnouncementPinned, setIsAnnouncementPinned] = useState(false);

  // Closet upload state
  const [closetTitle, setClosetTitle] = useState("");
  const [closetDescription, setClosetDescription] = useState("");
  const [closetImages, setClosetImages] = useState<File[]>([]);
  const [closetSeason, setClosetSeason] = useState("all");
  const [closetTags, setClosetTags] = useState("");
  const [isClosetPublic, setIsClosetPublic] = useState(true);
  const [sourcePlatform, setSourcePlatform] = useState("none");
  const [sourceDate, setSourceDate] = useState("");
  const [sourceLink, setSourceLink] = useState("");
  const [isUploadingCloset, setIsUploadingCloset] = useState(false);
  const [closetUploadError, setClosetUploadError] = useState("");
  const [closetUploadSuccess, setClosetUploadSuccess] = useState("");

  // Item management state
  const [closetItemsList, setClosetItemsList] = useState<any[]>([]);
  const [selectedClosetItem, setSelectedClosetItem] = useState("");
  const [isLoadingClosetItems, setIsLoadingClosetItems] = useState(false);
  const [closetItemsError, setClosetItemsError] = useState("");

  // Item details form state
  const [itemName, setItemName] = useState("");
  const [itemCategory, setItemCategory] = useState("");
  const [itemBrand, setItemBrand] = useState("");
  const [itemImage, setItemImage] = useState<File | null>(null);
  const [itemPurchaseLink, setItemPurchaseLink] = useState("");
  const [itemIsDiscontinued, setItemIsDiscontinued] = useState(false);
  const [isAddingItemDetail, setIsAddingItemDetail] = useState(false);
  const [itemDetailError, setItemDetailError] = useState("");
  const [itemDetailSuccess, setItemDetailSuccess] = useState("");

  // Similar items form state
  const [similarItemName, setSimilarItemName] = useState("");
  const [similarItemBrand, setSimilarItemBrand] = useState("");
  const [similarItemPurchaseLink, setSimilarItemPurchaseLink] = useState("");
  const [similarItemImage, setSimilarItemImage] = useState<File | null>(null);
  const [originalItemId, setOriginalItemId] = useState("");
  const [discontinuedItems, setDiscontinuedItems] = useState<any[]>([]);
  const [isAddingSimilarItem, setIsAddingSimilarItem] = useState(false);
  const [similarItemError, setSimilarItemError] = useState("");
  const [similarItemSuccess, setSimilarItemSuccess] = useState("");

  // Report action state
  const [reportActionLoading, setReportActionLoading] = useState<string | null>(
    null
  );

  // Affiliate inquiries state
  const [affiliateInquiries, setAffiliateInquiries] = useState<any[]>([]);
  const [isLoadingAffiliateInquiries, setIsLoadingAffiliateInquiries] = useState(true);
  const [affiliateInquiriesError, setAffiliateInquiriesError] = useState<string | null>(null);

  // Admin response modal state
  const [responseModalOpen, setResponseModalOpen] = useState(false);
  const [selectedInquiry, setSelectedInquiry] = useState<any>(null);
  const [adminResponseText, setAdminResponseText] = useState('');
  const [isSubmittingResponse, setIsSubmittingResponse] = useState(false);
  const [responseError, setResponseError] = useState<string | null>(null);
  const [responseSuccess, setResponseSuccess] = useState<string | null>(null);

  // Settings hooks
  const { data: settingsResponse, isLoading: isLoadingSettings } =
    useSettings();
  const updateSettingsMutation = useUpdateSettings();

  // Announcement hooks
  const createAnnouncementMutation = useCreateAnnouncement();

  // Query client for cache invalidation
  const queryClient = useQueryClient();

  // Fetch reports data
  const {
    data: reportsData,
    isLoading: isLoadingReports,
    error: reportsError,
  } = useReports({
    limit: 20,
  });

  const reportedPosts = reportsData?.data || [];

  // Load current settings when available
  useEffect(() => {
    if (settingsResponse?.data?.youtubeUrl) {
      setYoutubeUrl(settingsResponse.data.youtubeUrl);
    }
  }, [settingsResponse]);

  // Sync tab state with URL changes on load
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      const urlTab = urlParams.get('tab');
      if (urlTab && ['content', 'announcements', 'reports', 'items', 'affiliate'].includes(urlTab)) {
        setActiveTab(urlTab);
      }
    }
  }, []);

  // Handle tab changes and update URL
  const handleTabChange = (value: string) => {
    setActiveTab(value);
    if (typeof window !== 'undefined') {
      const newSearchParams = new URLSearchParams(window.location.search);
      newSearchParams.set('tab', value);
      router.push(`/admin?${newSearchParams.toString()}`);
    }
  };

  // YouTube URL validation
  const validateYouTubeUrl = (
    url: string
  ): { isValid: boolean; error?: string } => {
    if (!url.trim()) {
      return { isValid: false, error: "URL을 입력해주세요" };
    }

    const patterns = [
      /^https?:\/\/(www\.)?(youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
      /^https?:\/\/(www\.)?youtube\.com\/watch\?.*v=([a-zA-Z0-9_-]{11})/,
    ];

    const isValidUrl = patterns.some((pattern) => pattern.test(url));

    if (!isValidUrl) {
      return { isValid: false, error: "올바른 YouTube URL 형식이 아닙니다" };
    }

    return { isValid: true };
  };

  // Handle YouTube URL save
  const handleSaveYouTubeUrl = async () => {
    const validation = validateYouTubeUrl(youtubeUrl);

    if (!validation.isValid) {
      return;
    }

    try {
      await updateSettingsMutation.mutateAsync({
        youtubeUrl: youtubeUrl.trim(),
      });
      // Success feedback is handled by the mutation
    } catch (error) {
      console.error("Failed to save YouTube URL:", error);
    }
  };

  // Handle announcement creation
  const handleCreateAnnouncement = async () => {
    if (!announcementTitle.trim() || !announcementContent.trim()) {
      return;
    }

    try {
      await createAnnouncementMutation.mutateAsync({
        title: announcementTitle.trim(),
        content: announcementContent.trim(),
        isPinned: isAnnouncementPinned,
      });

      // Clear form on success
      setAnnouncementTitle("");
      setAnnouncementContent("");
      setIsAnnouncementPinned(false);
    } catch (error) {
      console.error("Failed to create announcement:", error);
    }
  };

  // Handle image file selection
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setClosetImages(files);
    setClosetUploadError("");
  };

  // Handle closet item creation
  const handleCreateClosetItem = async () => {
    if (!closetTitle.trim()) {
      setClosetUploadError("제목을 입력해주세요");
      return;
    }

    if (closetImages.length === 0) {
      setClosetUploadError("최소 1개의 이미지가 필요합니다");
      return;
    }

    setIsUploadingCloset(true);
    setClosetUploadError("");
    setClosetUploadSuccess("");

    try {
      // Convert images to base64 URLs for now (in a real app, you'd upload to cloud storage)
      const imageUrls = await Promise.all(
        closetImages.map((file) => {
          return new Promise<string>((resolve) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result as string);
            reader.readAsDataURL(file);
          });
        })
      );

      const closetData = {
        title: closetTitle.trim(),
        description: closetDescription.trim() || undefined,
        images: imageUrls,
        season: closetSeason as "spring" | "summer" | "fall" | "winter" | "all",
        tags: closetTags.trim()
          ? closetTags
              .split(",")
              .map((tag) => tag.trim())
              .filter(Boolean)
          : undefined,
        isPublic: isClosetPublic,
        sourcePlatform:
          sourcePlatform && sourcePlatform !== "none"
            ? sourcePlatform.trim()
            : undefined,
        sourceDate: sourceDate.trim() || undefined,
        sourceLink: sourceLink.trim() || undefined,
      };

      const response = await fetch("/api/closet", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(closetData),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "옷장 아이템 추가에 실패했습니다");
      }

      // Clear form on success
      setClosetTitle("");
      setClosetDescription("");
      setClosetImages([]);
      setClosetSeason("all");
      setClosetTags("");
      setIsClosetPublic(true);
      setSourcePlatform("none");
      setSourceDate("");
      setSourceLink("");
      setClosetUploadSuccess("옷장 아이템이 성공적으로 추가되었습니다");

      // Clear file input
      const fileInput = document.querySelector(
        'input[type="file"]'
      ) as HTMLInputElement;
      if (fileInput) fileInput.value = "";
    } catch (error) {
      console.error("Failed to create closet item:", error);
      setClosetUploadError(
        error instanceof Error
          ? error.message
          : "옷장 아이템 추가에 실패했습니다"
      );
    } finally {
      setIsUploadingCloset(false);
    }
  };

  // Load closet items for dropdown
  const loadClosetItems = async () => {
    setIsLoadingClosetItems(true);
    setClosetItemsError("");

    try {
      const response = await fetch("/api/admin/closet-items");
      if (!response.ok) {
        throw new Error("Failed to load closet items");
      }

      const data = await response.json();
      setClosetItemsList(data.data || []);
    } catch (error) {
      console.error("Failed to load closet items:", error);
      setClosetItemsError("옷장 아이템 목록을 불러오는데 실패했습니다");
    } finally {
      setIsLoadingClosetItems(false);
    }
  };

  // Convert image to base64
  const convertImageToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  // Handle item detail creation
  const handleCreateItemDetail = async () => {
    if (!selectedClosetItem) {
      setItemDetailError("옷장 아이템을 선택해주세요");
      return;
    }

    if (!itemName.trim()) {
      setItemDetailError("아이템 이름을 입력해주세요");
      return;
    }

    if (!itemCategory) {
      setItemDetailError("카테고리를 선택해주세요");
      return;
    }

    setIsAddingItemDetail(true);
    setItemDetailError("");
    setItemDetailSuccess("");

    try {
      let imageBase64 = null;
      if (itemImage) {
        imageBase64 = await convertImageToBase64(itemImage);
      }

      const itemDetailData = {
        closetItemId: selectedClosetItem,
        name: itemName.trim(),
        category: itemCategory,
        brand: itemBrand.trim() || undefined,
        image: imageBase64,
        purchaseLink: itemPurchaseLink.trim() || undefined,
        isDiscontinued: itemIsDiscontinued,
      };

      const response = await fetch("/api/admin/closet-item-details", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(itemDetailData),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "아이템 상세정보 추가에 실패했습니다");
      }

      // Clear form on success
      const wasDiscontinued = itemIsDiscontinued; // Store before clearing
      setItemName("");
      setItemCategory("");
      setItemBrand("");
      setItemImage(null);
      setItemPurchaseLink("");
      setItemIsDiscontinued(false);
      setItemDetailSuccess("아이템 상세정보가 성공적으로 추가되었습니다");

      // Clear file input
      const fileInput = document.querySelector(
        'input[type="file"][data-item-image]'
      ) as HTMLInputElement;
      if (fileInput) fileInput.value = "";

      // If a discontinued item was added, refresh the discontinued items list
      if (wasDiscontinued) {
        await loadDiscontinuedItems();
      }
    } catch (error) {
      console.error("Failed to create item detail:", error);
      setItemDetailError(
        error instanceof Error
          ? error.message
          : "아이템 상세정보 추가에 실패했습니다"
      );
    } finally {
      setIsAddingItemDetail(false);
    }
  };

  // Handle similar item creation
  const handleCreateSimilarItem = async () => {
    if (!originalItemId) {
      setSimilarItemError("원본 아이템을 선택해주세요");
      return;
    }

    if (!similarItemName.trim()) {
      setSimilarItemError("대체 아이템 이름을 입력해주세요");
      return;
    }

    if (!similarItemBrand.trim()) {
      setSimilarItemError("브랜드명을 입력해주세요");
      return;
    }

    if (!similarItemPurchaseLink.trim()) {
      setSimilarItemError("구매 링크를 입력해주세요");
      return;
    }

    setIsAddingSimilarItem(true);
    setSimilarItemError("");
    setSimilarItemSuccess("");

    try {
      let imageBase64 = null;
      if (similarItemImage) {
        imageBase64 = await convertImageToBase64(similarItemImage);
      }

      const similarItemData = {
        originalItemId: originalItemId,
        name: similarItemName.trim(),
        brand: similarItemBrand.trim(),
        purchaseLink: similarItemPurchaseLink.trim(),
        image: imageBase64,
      };

      const response = await fetch("/api/admin/similar-items", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(similarItemData),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "유사 아이템 추가에 실패했습니다");
      }

      // Clear form on success
      setSimilarItemName("");
      setSimilarItemBrand("");
      setSimilarItemPurchaseLink("");
      setSimilarItemImage(null);
      setOriginalItemId("");
      setSimilarItemSuccess("유사 아이템이 성공적으로 추가되었습니다");

      // Clear file input
      const fileInput = document.querySelector(
        'input[type="file"][data-similar-image]'
      ) as HTMLInputElement;
      if (fileInput) fileInput.value = "";
    } catch (error) {
      console.error("Failed to create similar item:", error);
      setSimilarItemError(
        error instanceof Error
          ? error.message
          : "유사 아이템 추가에 실패했습니다"
      );
    } finally {
      setIsAddingSimilarItem(false);
    }
  };

  // Load discontinued items for dropdown
  const [isLoadingDiscontinuedItems, setIsLoadingDiscontinuedItems] =
    useState(false);
  const [discontinuedItemsError, setDiscontinuedItemsError] = useState("");

  const loadDiscontinuedItems = async () => {
    setIsLoadingDiscontinuedItems(true);
    setDiscontinuedItemsError("");

    try {
      const response = await fetch("/api/admin/discontinued-items");
      if (!response.ok) {
        throw new Error("Failed to load discontinued items");
      }

      const data = await response.json();
      setDiscontinuedItems(data.data || []);
    } catch (error) {
      console.error("Failed to load discontinued items:", error);
      setDiscontinuedItemsError("단종 아이템 목록을 불러오는데 실패했습니다");
    } finally {
      setIsLoadingDiscontinuedItems(false);
    }
  };

  // Load affiliate inquiries
  const loadAffiliateInquiries = async () => {
    setIsLoadingAffiliateInquiries(true);
    setAffiliateInquiriesError(null);

    try {
      const response = await fetch('/api/affiliate-inquiries');
      if (!response.ok) {
        throw new Error('Failed to load affiliate inquiries');
      }

      const data = await response.json();
      setAffiliateInquiries(data.data || []);
    } catch (error) {
      console.error('Failed to load affiliate inquiries:', error);
      setAffiliateInquiriesError('제휴 문의를 불러오는데 실패했습니다');
    } finally {
      setIsLoadingAffiliateInquiries(false);
    }
  };

  // Load admin-only data on component mount (only for admins)
  useEffect(() => {
    if (isAdmin) {
      loadClosetItems();
      loadDiscontinuedItems();
      loadAffiliateInquiries();
    }
  }, [isAdmin]);

  // Handle inquiry actions
  const handleInquiryAction = async (inquiryId: string, status: 'in_progress' | 'closed') => {
    try {
      const response = await fetch(`/api/affiliate-inquiries/${inquiryId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to update inquiry status');
      }

      // Refresh the inquiries list
      await loadAffiliateInquiries();
    } catch (error) {
      console.error('Failed to update inquiry status:', error);
      alert(error instanceof Error ? error.message : 'Failed to update inquiry status');
    }
  };

  // Handle inquiry response
  const handleInquiryResponse = (inquiry: any) => {
    setSelectedInquiry(inquiry);
    setAdminResponseText('');
    setResponseError(null);
    setResponseSuccess(null);
    setResponseModalOpen(true);
  };

  // Submit admin response
  const handleSubmitResponse = async () => {
    if (!selectedInquiry || !adminResponseText.trim()) {
      setResponseError('Please enter a response message.');
      return;
    }

    setIsSubmittingResponse(true);
    setResponseError(null);

    try {
      const response = await fetch(`/api/affiliate-inquiries/${selectedInquiry.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          status: 'responded',
          adminResponse: adminResponseText.trim(),
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to submit response');
      }

      setResponseSuccess('Response submitted successfully!');
      setAdminResponseText('');
      
      // Refresh the inquiries list
      await loadAffiliateInquiries();
      
      // Close modal after 1 second
      setTimeout(() => {
        setResponseModalOpen(false);
        setResponseSuccess(null);
      }, 1000);
    } catch (error) {
      console.error('Failed to submit response:', error);
      setResponseError(
        error instanceof Error ? error.message : 'Failed to submit response. Please try again.'
      );
    } finally {
      setIsSubmittingResponse(false);
    }
  };

  // Helper function to get navigation URL for reported content
  const getReportContentUrl = (report: any): string | null => {
    switch (report.targetType) {
      case "post":
        return `/community/${report.targetId}`;
      case "closet_item":
        return `/closet/${report.targetId}`;
      case "comment":
        // For comments, navigate to the parent post or closet item
        if (report.parentPostId) {
          return `/community/${report.parentPostId}`;
        } else if (report.parentClosetId) {
          return `/closet/${report.parentClosetId}`;
        }
        // Fallback (should not happen with proper data)
        return null;
      default:
        return null;
    }
  };

  // Handle report review action (navigate to content and update status)
  const handleReportReview = async (report: any) => {
    setReportActionLoading(report.id);

    try {
      // First update the report status to "reviewing"
      const response = await fetch(`/api/admin/reports/${report.id}/action`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ action: "review" }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || "신고 처리에 실패했습니다");
      }

      // Invalidate and refetch reports data
      queryClient.invalidateQueries({ queryKey: ["admin", "reports"] });

      // Navigate to the reported content
      const contentUrl = getReportContentUrl(report);
      if (contentUrl) {
        window.open(contentUrl, '_blank');
      }
    } catch (error) {
      console.error("Report review error:", error);
      alert(
        error instanceof Error
          ? error.message
          : "신고 처리 중 오류가 발생했습니다"
      );
    } finally {
      setReportActionLoading(null);
    }
  };

  // Handle immediate action (delete content and resolve report)
  const handleImmediateAction = async (report: any) => {
    setReportActionLoading(report.id);

    try {
      const response = await fetch(`/api/admin/reports/${report.id}/action`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ 
          action: "resolve", 
          reviewNotes: "즉시 조치됨 - 콘텐츠 삭제",
          deleteContent: true
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || "즉시 조치에 실패했습니다");
      }

      const result = await response.json();

      // Show success message

      // Invalidate and refetch reports data
      queryClient.invalidateQueries({ queryKey: ["admin", "reports"] });
      
      alert("신고된 콘텐츠가 성공적으로 삭제되었습니다.");
    } catch (error) {
      console.error("Immediate action error:", error);
      alert(
        error instanceof Error
          ? error.message
          : "즉시 조치 중 오류가 발생했습니다"
      );
    } finally {
      setReportActionLoading(null);
    }
  };

  // Handle report actions (for dismiss)
  const handleReportAction = async (
    reportId: string,
    action: "dismiss" | "resolve",
    reviewNotes?: string
  ) => {
    setReportActionLoading(reportId);

    try {
      const response = await fetch(`/api/admin/reports/${reportId}/action`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ action, reviewNotes }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || "신고 처리에 실패했습니다");
      }

      const result = await response.json();

      // Show success message

      // Invalidate and refetch reports data
      queryClient.invalidateQueries({ queryKey: ["admin", "reports"] });
    } catch (error) {
      console.error("Report action error:", error);
      // In a real app, you'd show an error toast here
      alert(
        error instanceof Error
          ? error.message
          : "신고 처리 중 오류가 발생했습니다"
      );
    } finally {
      setReportActionLoading(null);
    }
  };

  // Get current validation state
  const urlValidation = youtubeUrl
    ? validateYouTubeUrl(youtubeUrl)
    : { isValid: true };

  // Show loading while checking auth
  if (!isLoaded) {
    return (
      <Layout>
        <div className="flex justify-center items-center min-h-[60vh]">
          <div className="text-center">
            <Shield className="w-8 h-8 mx-auto mb-4 animate-spin text-peach-500" />
            <p className="text-muted-foreground">인증 확인 중...</p>
          </div>
        </div>
      </Layout>
    );
  }

  // Redirect if not signed in or not a moderator
  if (!isSignedIn || !isModerator) {
    return (
      <Layout>
        <div className="flex justify-center items-center min-h-[60vh]">
          <Card className="w-full max-w-md cozy-shadow border-red-100">
            <CardContent className="p-8 text-center">
              <Lock className="w-12 h-12 mx-auto mb-4 text-red-500" />
              <h2 className="text-xl font-bold text-foreground mb-4">
                접근 권한이 없습니다
              </h2>
              <p className="text-muted-foreground mb-6">
                이 페이지는 관리자만 접근할 수 있습니다.
              </p>
              <div className="space-y-2">
                <Button
                  asChild
                  className="w-full bg-gradient-to-r from-peach-400 to-rose-400 hover:from-peach-500 hover:to-rose-500 text-white"
                >
                  <Link href="/">홈으로 돌아가기</Link>
                </Button>
                {!isSignedIn && (
                  <Button asChild variant="outline" className="w-full">
                    <Link href="/sign-in">로그인</Link>
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="animate-fade-in max-w-6xl mx-auto">
        <div className="flex items-center mb-6">
          <AlertTriangle className="w-6 h-6 text-amber-500 mr-3" />
          <h1 className="text-2xl font-bold text-foreground">관리자 패널</h1>
        </div>

        <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
          <TabsList className={`grid w-full mb-6 ${isAdmin ? "grid-cols-5" : isModerator ? "grid-cols-2" : "grid-cols-1"}`}>
            <ModeratorAccess>
              <TabsTrigger value="content" className="flex items-center">
                <Youtube className="w-4 h-4 mr-2" />
                콘텐츠 관리
              </TabsTrigger>
            </ModeratorAccess>
            <AdminOnlyAccess>
              <TabsTrigger value="announcements" className="flex items-center">
                <Megaphone className="w-4 h-4 mr-2" />
                공지사항
              </TabsTrigger>
            </AdminOnlyAccess>
            <TabsTrigger value="reports" className="flex items-center">
              <Flag className="w-4 h-4 mr-2" />
              신고 관리
            </TabsTrigger>
            <AdminOnlyAccess>
              <TabsTrigger value="items" className="flex items-center">
                <Package className="w-4 h-4 mr-2" />
                아이템 관리
              </TabsTrigger>
              <TabsTrigger value="affiliate" className="flex items-center">
                <Shirt className="w-4 h-4 mr-2" />
                제휴 연결
              </TabsTrigger>
            </AdminOnlyAccess>
          </TabsList>

          {/* Reports Management */}
          <TabsContent value="reports" className="space-y-4">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-foreground">
                신고 관리
              </h2>
              <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                <span>전체 {reportedPosts.length}건</span>
                {reportedPosts.filter((r) => r.status === "pending").length >
                  0 && (
                  <span className="bg-red-100 text-red-600 px-2 py-1 rounded-full text-xs">
                    대기{" "}
                    {reportedPosts.filter((r) => r.status === "pending").length}
                    건
                  </span>
                )}
              </div>
            </div>

            {/* Loading State */}
            {isLoadingReports && (
              <div className="flex justify-center items-center py-8">
                <Loader2 className="w-5 h-5 animate-spin text-peach-500" />
                <span className="ml-2 text-sm text-muted-foreground">
                  신고 목록을 불러오는 중...
                </span>
              </div>
            )}

            {/* Error State */}
            {reportsError && (
              <Card className="border-red-100 bg-red-50/50">
                <CardContent className="p-4 text-center">
                  <p className="text-sm text-red-600">
                    신고 목록을 불러올 수 없습니다.
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-2"
                    onClick={() => window.location.reload()}
                  >
                    다시 시도
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* Reports List */}
            {!isLoadingReports && !reportsError && (
              <>
                {reportedPosts.length === 0 ? (
                  <Card className="border-peach-100 bg-white/80">
                    <CardContent className="p-8 text-center">
                      <Flag className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                      <h3 className="font-medium text-foreground mb-2">
                        신고가 없습니다
                      </h3>
                      <p className="text-muted-foreground text-sm">
                        처리 대기 중인 신고가 없습니다.
                      </p>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="space-y-4">
                    {reportedPosts.filter(report => report.status !== "resolved").map((report) => (
                      <Card
                        key={report.id}
                        className={`cozy-shadow bg-white/80 ${
                          report.status === "pending"
                            ? "border-red-200 border-l-4 border-l-red-500"
                            : report.status === "reviewing"
                            ? "border-amber-200 border-l-4 border-l-amber-500"
                            : report.status === "resolved"
                            ? "border-green-200 border-l-4 border-l-green-500"
                            : "border-gray-200 border-l-4 border-l-gray-500"
                        }`}
                      >
                        <CardContent className="p-6">
                          <div className="flex items-start justify-between">
                            <div className="flex-1 min-w-0">
                              {/* Header */}
                              <div className="flex items-center space-x-3 mb-3">
                                <div
                                  className={`w-3 h-3 rounded-full ${
                                    report.status === "pending"
                                      ? "bg-red-500"
                                      : report.status === "reviewing"
                                      ? "bg-amber-500"
                                      : report.status === "resolved"
                                      ? "bg-green-500"
                                      : "bg-gray-500"
                                  }`}
                                />
                                <h3 className="font-semibold text-foreground">
                                  {report.targetType === "post"
                                    ? "게시글"
                                    : report.targetType === "closet_item"
                                    ? "옷장 아이템"
                                    : report.targetType === "comment"
                                    ? "댓글"
                                    : report.targetType === "general"
                                    ? "사이트 불편사항"
                                    : "사용자"}{" "}
                                  {report.targetType === "general"
                                    ? ""
                                    : "신고"}
                                </h3>
                                <span
                                  className={`px-2 py-1 rounded-full text-xs font-medium ${
                                    report.status === "pending"
                                      ? "bg-red-100 text-red-700"
                                      : report.status === "reviewing"
                                      ? "bg-amber-100 text-amber-700"
                                      : report.status === "resolved"
                                      ? "bg-green-100 text-green-700"
                                      : "bg-gray-100 text-gray-700"
                                  }`}
                                >
                                  {report.status === "pending"
                                    ? "대기 중"
                                    : report.status === "reviewing"
                                    ? "검토 중"
                                    : report.status === "resolved"
                                    ? "처리 완료"
                                    : "무시됨"}
                                </span>
                              </div>

                              {/* Report Details */}
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                <div>
                                  <p className="text-sm text-muted-foreground mb-1">
                                    신고 사유
                                  </p>
                                  <p className="text-sm font-medium text-red-600">
                                    {report.reason === "spam"
                                      ? "스팸/광고"
                                      : report.reason === "harassment"
                                      ? "괴롭힘/악플"
                                      : report.reason ===
                                        "inappropriate_content"
                                      ? "부적절한 콘텐츠"
                                      : report.reason === "copyright_violation"
                                      ? "저작권 침해"
                                      : report.reason === "fake_information"
                                      ? "허위 정보"
                                      : "기타"}
                                  </p>
                                </div>
                                <div>
                                  <p className="text-sm text-muted-foreground mb-1">
                                    신고 일시
                                  </p>
                                  <p className="text-sm text-foreground">
                                    {new Date(report.createdAt).toLocaleString(
                                      "ko-KR"
                                    )}
                                  </p>
                                </div>
                              </div>

                              {/* Description */}
                              {report.description && (
                                <div className="mb-4">
                                  <p className="text-sm text-muted-foreground mb-1">
                                    상세 내용
                                  </p>
                                  <div className="bg-gray-50 p-3 rounded-md">
                                    <p className="text-sm text-foreground leading-relaxed">
                                      {report.description}
                                    </p>
                                  </div>
                                </div>
                              )}

                              {/* Footer Info */}
                              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-0 text-xs text-muted-foreground pt-2 border-t border-gray-100">
                                <span>
                                  {report.targetType === "general"
                                    ? "문의"
                                    : "신고"}{" "}
                                  유형: {report.targetType === "post"
                                    ? "게시글"
                                    : report.targetType === "closet_item"
                                    ? "옷장 아이템"
                                    : report.targetType === "comment"
                                    ? "댓글"
                                    : report.targetType === "general"
                                    ? "사이트 불편사항"
                                    : "사용자"}
                                </span>
                                {report.targetType !== "general" && (
                                  <span>대상 ID: {report.targetId}</span>
                                )}
                              </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex flex-col space-y-2 ml-4">
                              {report.status === "pending" && (
                                <>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="border-amber-200 text-amber-600 hover:bg-amber-50 whitespace-nowrap"
                                    disabled={reportActionLoading === report.id}
                                    onClick={() => handleReportReview(report)}
                                  >
                                    {reportActionLoading === report.id ? (
                                      <Loader2 className="w-3 h-3 animate-spin" />
                                    ) : (
                                      "검토 시작"
                                    )}
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="border-red-200 text-red-600 hover:bg-red-50 whitespace-nowrap"
                                    disabled={reportActionLoading === report.id}
                                    onClick={() => {
                                      const actionText =
                                        report.targetType === "general"
                                          ? "처리하시겠습니까?"
                                          : "신고된 콘텐츠를 삭제하시겠습니까?";
                                      if (confirm(`정말로 ${actionText}`)) {
                                        if (report.targetType === "general") {
                                          handleReportAction(
                                            report.id,
                                            "dismiss",
                                            "처리 완료"
                                          );
                                        } else {
                                          handleImmediateAction(report);
                                        }
                                      }
                                    }}
                                  >
                                    {reportActionLoading === report.id ? (
                                      <Loader2 className="w-3 h-3 animate-spin" />
                                    ) : report.targetType === "general" ? (
                                      "처리"
                                    ) : (
                                      "즉시 조치"
                                    )}
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="border-gray-200 text-gray-600 hover:bg-gray-50 whitespace-nowrap"
                                    disabled={reportActionLoading === report.id}
                                    onClick={() => {
                                      const dismissText =
                                        report.targetType === "general"
                                          ? "이 문의를 종료하시겠습니까?"
                                          : "이 신고를 무시하시겠습니까?";
                                      if (confirm(dismissText)) {
                                        const dismissNote =
                                          report.targetType === "general"
                                            ? "문의 종료"
                                            : "무시됨";
                                        handleReportAction(
                                          report.id,
                                          "dismiss",
                                          dismissNote
                                        );
                                      }
                                    }}
                                  >
                                    {reportActionLoading === report.id ? (
                                      <Loader2 className="w-3 h-3 animate-spin" />
                                    ) : report.targetType === "general" ? (
                                      "종료"
                                    ) : (
                                      "무시"
                                    )}
                                  </Button>
                                </>
                              )}
                              {report.status === "reviewing" && (
                                <>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="border-amber-200 text-amber-600 bg-amber-50 cursor-default whitespace-nowrap"
                                    disabled={true}
                                  >
                                    검토 중
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="border-green-200 text-green-600 hover:bg-green-50 whitespace-nowrap"
                                    disabled={reportActionLoading === report.id}
                                    onClick={() => {
                                      const notes =
                                        prompt("처리 완료 사유를 입력하세요:");
                                      if (notes !== null) {
                                        handleReportAction(
                                          report.id,
                                          "resolve",
                                          notes || "처리 완료"
                                        );
                                      }
                                    }}
                                  >
                                    {reportActionLoading === report.id ? (
                                      <Loader2 className="w-3 h-3 animate-spin" />
                                    ) : (
                                      "처리 완료"
                                    )}
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="border-gray-200 text-gray-600 hover:bg-gray-50 whitespace-nowrap"
                                    disabled={reportActionLoading === report.id}
                                    onClick={() => {
                                      const dismissText =
                                        report.targetType === "general"
                                          ? "이 문의를 종료하시겠습니까?"
                                          : "이 신고를 무시하시겠습니까?";
                                      if (confirm(dismissText)) {
                                        const dismissNote =
                                          report.targetType === "general"
                                            ? "검토 후 문의 종료"
                                            : "검토 후 무시됨";
                                        handleReportAction(
                                          report.id,
                                          "dismiss",
                                          dismissNote
                                        );
                                      }
                                    }}
                                  >
                                    {reportActionLoading === report.id ? (
                                      <Loader2 className="w-3 h-3 animate-spin" />
                                    ) : report.targetType === "general" ? (
                                      "종료"
                                    ) : (
                                      "무시"
                                    )}
                                  </Button>
                                </>
                              )}
                              {(report.status === "resolved" ||
                                report.status === "dismissed") && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="border-blue-200 text-blue-600 hover:bg-blue-50 whitespace-nowrap"
                                  onClick={() => {
                                    // Show report details in alert for now
                                    const details = `
신고 ID: ${report.id}
상태: ${report.status === "resolved" ? "처리 완료" : "무시됨"}
신고 사유: ${report.reason}
처리 일시: ${
                                      report.reviewedAt
                                        ? new Date(
                                            report.reviewedAt
                                          ).toLocaleString("ko-KR")
                                        : "N/A"
                                    }
리뷰 노트: ${report.reviewNotes || "없음"}
                                    `.trim();
                                    alert(details);
                                  }}
                                >
                                  상세 보기
                                </Button>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </>
            )}
          </TabsContent>

          {/* Item Management */}
          <AdminOnlyAccess>
            <TabsContent value="items" className="space-y-6">
            <h2 className="text-lg font-semibold text-foreground mb-4">
              아이템 관리
            </h2>

            {/* Closet Upload - Admin Only */}
            <AdminOnlyAccess>
              <Card className="cozy-shadow border-peach-100 bg-white/80">
              <CardContent className="p-6">
                <h3 className="font-medium text-foreground mb-4 flex items-center">
                  <Shirt className="w-5 h-5 mr-2" />
                  옷장 아이템 업로드
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      제목 *
                    </label>
                    <Input
                      placeholder="옷장 아이템 제목을 입력하세요"
                      value={closetTitle}
                      onChange={(e) => setClosetTitle(e.target.value)}
                      className="border-peach-200 focus:border-peach-400"
                      maxLength={200}
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      {closetTitle.length}/200자
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      설명
                    </label>
                    <Textarea
                      placeholder="옷장 아이템에 대한 설명을 입력하세요"
                      value={closetDescription}
                      onChange={(e) => setClosetDescription(e.target.value)}
                      className="min-h-[100px] border-peach-200 focus:border-peach-400"
                      maxLength={1000}
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      {closetDescription.length}/1000자
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      이미지 *
                    </label>
                    <div className="flex items-center space-x-2">
                      <Input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleImageUpload}
                        className="border-peach-200 focus:border-peach-400"
                      />
                      <ImagePlus className="w-5 h-5 text-peach-500" />
                    </div>
                    {closetImages.length > 0 && (
                      <div className="mt-3 space-y-2">
                        <p className="text-xs text-muted-foreground">
                          선택된 이미지 ({closetImages.length}개)
                        </p>
                        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
                          {closetImages.map((file, index) => (
                            <div key={index} className="relative group">
                              <img
                                src={URL.createObjectURL(file)}
                                alt={`Preview ${index + 1}`}
                                className="w-full h-16 object-cover rounded-lg border border-peach-200"
                              />
                              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center">
                                <p className="text-xs text-white truncate px-1">
                                  {file.name}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">
                        시즌
                      </label>
                      <Select
                        value={closetSeason}
                        onValueChange={setClosetSeason}
                      >
                        <SelectTrigger className="border-peach-200 focus:border-peach-400">
                          <SelectValue placeholder="시즌을 선택하세요" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">전체</SelectItem>
                          <SelectItem value="spring">봄</SelectItem>
                          <SelectItem value="summer">여름</SelectItem>
                          <SelectItem value="fall">가을</SelectItem>
                          <SelectItem value="winter">겨울</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">
                        태그
                      </label>
                      <div className="relative">
                        <Input
                          placeholder="태그를 쉼표로 구분하여 입력하세요"
                          value={closetTags}
                          onChange={(e) => setClosetTags(e.target.value)}
                          className="border-peach-200 focus:border-peach-400"
                        />
                        <Tag className="absolute right-3 top-3 w-4 h-4 text-peach-500" />
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        예: 니트, 데님, 캐주얼
                      </p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h4 className="text-sm font-medium text-foreground">
                      출처 정보 (선택사항)
                    </h4>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-2">
                          플랫폼
                        </label>
                        <Select
                          value={sourcePlatform}
                          onValueChange={setSourcePlatform}
                        >
                          <SelectTrigger className="border-peach-200 focus:border-peach-400">
                            <SelectValue placeholder="플랫폼 선택" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="none">선택 안함</SelectItem>
                            <SelectItem value="YouTube">YouTube</SelectItem>
                            <SelectItem value="Instagram">Instagram</SelectItem>
                            <SelectItem value="TikTok">TikTok</SelectItem>
                            <SelectItem value="Pinterest">Pinterest</SelectItem>
                            <SelectItem value="Other">기타</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium mb-2">
                          출처 날짜
                        </label>
                        <Input
                          type="date"
                          value={sourceDate}
                          onChange={(e) => setSourceDate(e.target.value)}
                          className="border-peach-200 focus:border-peach-400"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium mb-2">
                          출처 링크
                        </label>
                        <Input
                          type="url"
                          placeholder="https://..."
                          value={sourceLink}
                          onChange={(e) => setSourceLink(e.target.value)}
                          className="border-peach-200 focus:border-peach-400"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="closet-public"
                      checked={isClosetPublic}
                      onCheckedChange={(checked) =>
                        setIsClosetPublic(checked as boolean)
                      }
                    />
                    <label
                      htmlFor="closet-public"
                      className="text-sm font-medium text-foreground cursor-pointer"
                    >
                      공개 게시
                    </label>
                  </div>

                  {closetUploadError && (
                    <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                      <p className="text-sm text-red-600">
                        {closetUploadError}
                      </p>
                    </div>
                  )}

                  {closetUploadSuccess && (
                    <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                      <p className="text-sm text-green-600">
                        {closetUploadSuccess}
                      </p>
                    </div>
                  )}

                  <Button
                    onClick={handleCreateClosetItem}
                    disabled={
                      !closetTitle.trim() ||
                      closetImages.length === 0 ||
                      isUploadingCloset
                    }
                    className="bg-gradient-to-r from-peach-400 to-rose-400 hover:from-peach-500 hover:to-rose-500 text-white disabled:opacity-50"
                  >
                    {isUploadingCloset ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        업로드 중...
                      </>
                    ) : (
                      <>
                        <Upload className="w-4 h-4 mr-2" />
                        옷장 아이템 업로드
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
            </AdminOnlyAccess>

            {/* Step 1: Select Closet Item */}
            <Card className="cozy-shadow border-peach-100 bg-white/80">
              <CardContent className="p-6">
                <h3 className="font-medium text-foreground mb-4 flex items-center">
                  <Search className="w-5 h-5 mr-2" />
                  1단계: 옷장 아이템 선택
                </h3>

                {closetItemsError && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-lg mb-4">
                    <p className="text-sm text-red-600">{closetItemsError}</p>
                  </div>
                )}

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      옷장 아이템 선택 *
                    </label>
                    <Select
                      value={selectedClosetItem}
                      onValueChange={setSelectedClosetItem}
                      disabled={isLoadingClosetItems}
                    >
                      <SelectTrigger className="border-peach-200 focus:border-peach-400">
                        <SelectValue
                          placeholder={
                            isLoadingClosetItems
                              ? "로딩 중..."
                              : "옷장 아이템을 선택하세요"
                          }
                        />
                      </SelectTrigger>
                      <SelectContent>
                        {closetItemsList.map((item) => (
                          <SelectItem key={item.id} value={item.id}>
                            <div className="flex items-center space-x-3">
                              {item.thumbnail && (
                                <img
                                  src={item.thumbnail}
                                  alt={item.title}
                                  className="w-8 h-8 object-cover rounded"
                                />
                              )}
                              <div>
                                <div className="font-medium">{item.title}</div>
                                <div className="text-xs text-muted-foreground">
                                  {new Date(item.createdAt).toLocaleDateString(
                                    "ko-KR"
                                  )}
                                </div>
                              </div>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {isLoadingClosetItems && (
                      <div className="flex items-center mt-2">
                        <Loader2 className="w-4 h-4 animate-spin mr-2" />
                        <span className="text-sm text-muted-foreground">
                          옷장 아이템을 불러오는 중...
                        </span>
                      </div>
                    )}
                  </div>

                  <Button
                    onClick={loadClosetItems}
                    variant="outline"
                    size="sm"
                    disabled={isLoadingClosetItems}
                    className="border-peach-200 text-peach-600 hover:bg-peach-50"
                  >
                    <Search className="w-4 h-4 mr-2" />
                    목록 새로고침
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Step 2A: Add Item Details */}
            {selectedClosetItem && (
              <Card className="cozy-shadow border-peach-100 bg-white/80">
                <CardContent className="p-6">
                  <h3 className="font-medium text-foreground mb-4 flex items-center">
                    <Plus className="w-5 h-5 mr-2" />
                    2단계: 개별 의류 아이템 추가
                  </h3>

                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-2">
                          아이템 이름 *
                        </label>
                        <Input
                          placeholder="예: 베이지 니트 스웨터"
                          value={itemName}
                          onChange={(e) => setItemName(e.target.value)}
                          className="border-peach-200 focus:border-peach-400"
                          maxLength={200}
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium mb-2">
                          카테고리 *
                        </label>
                        <Select
                          value={itemCategory}
                          onValueChange={setItemCategory}
                        >
                          <SelectTrigger className="border-peach-200 focus:border-peach-400">
                            <SelectValue placeholder="카테고리 선택" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="상의">상의</SelectItem>
                            <SelectItem value="하의">하의</SelectItem>
                            <SelectItem value="신발">신발</SelectItem>
                            <SelectItem value="아우터">아우터</SelectItem>
                            <SelectItem value="원피스">원피스</SelectItem>
                            <SelectItem value="액세서리">액세서리</SelectItem>
                            <SelectItem value="가방">가방</SelectItem>
                            <SelectItem value="모자">모자</SelectItem>
                            <SelectItem value="기타">기타</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">
                        브랜드
                      </label>
                      <Input
                        placeholder="예: 유니클로"
                        value={itemBrand}
                        onChange={(e) => setItemBrand(e.target.value)}
                        className="border-peach-200 focus:border-peach-400"
                        maxLength={100}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">
                        아이템 이미지
                      </label>
                      <Input
                        type="file"
                        accept="image/*"
                        onChange={(e) =>
                          setItemImage(e.target.files?.[0] || null)
                        }
                        className="border-peach-200 focus:border-peach-400"
                        data-item-image
                      />
                      {itemImage && (
                        <div className="mt-3">
                          <img
                            src={URL.createObjectURL(itemImage)}
                            alt="Preview"
                            className="w-20 h-20 object-cover rounded-lg border border-peach-200"
                          />
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">
                        구매 링크
                      </label>
                      <Input
                        type="url"
                        placeholder="https://..."
                        value={itemPurchaseLink}
                        onChange={(e) => setItemPurchaseLink(e.target.value)}
                        className="border-peach-200 focus:border-peach-400"
                      />
                    </div>

                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="item-discontinued"
                        checked={itemIsDiscontinued}
                        onCheckedChange={(checked) =>
                          setItemIsDiscontinued(checked as boolean)
                        }
                      />
                      <label
                        htmlFor="item-discontinued"
                        className="text-sm font-medium text-foreground cursor-pointer"
                      >
                        단종된 상품입니다
                      </label>
                    </div>

                    {itemDetailError && (
                      <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                        <p className="text-sm text-red-600">
                          {itemDetailError}
                        </p>
                      </div>
                    )}

                    {itemDetailSuccess && (
                      <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                        <p className="text-sm text-green-600">
                          {itemDetailSuccess}
                        </p>
                      </div>
                    )}

                    <Button
                      onClick={handleCreateItemDetail}
                      disabled={
                        !selectedClosetItem ||
                        !itemName.trim() ||
                        !itemCategory ||
                        isAddingItemDetail
                      }
                      className="bg-gradient-to-r from-peach-400 to-rose-400 hover:from-peach-500 hover:to-rose-500 text-white disabled:opacity-50"
                    >
                      {isAddingItemDetail ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          추가 중...
                        </>
                      ) : (
                        <>
                          <Plus className="w-4 h-4 mr-2" />
                          아이템 상세정보 추가
                        </>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Step 2B: Add Similar Items - shown when there are discontinued items */}
            <Card className="cozy-shadow border-amber-100 bg-amber-50/30">
              <CardContent className="p-6">
                <h3 className="font-medium text-foreground mb-4 flex items-center">
                  <Package className="w-5 h-5 mr-2" />
                  유사 아이템 추가 (단종 상품 대체용)
                </h3>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      원본 아이템 선택 *
                    </label>

                    {discontinuedItemsError && (
                      <div className="p-3 bg-red-50 border border-red-200 rounded-lg mb-4">
                        <p className="text-sm text-red-600">
                          {discontinuedItemsError}
                        </p>
                      </div>
                    )}

                    <Select
                      value={originalItemId}
                      onValueChange={setOriginalItemId}
                      disabled={isLoadingDiscontinuedItems}
                    >
                      <SelectTrigger className="border-amber-200 focus:border-amber-400">
                        <SelectValue
                          placeholder={
                            isLoadingDiscontinuedItems
                              ? "로딩 중..."
                              : discontinuedItems.length === 0
                              ? "단종된 아이템이 없습니다"
                              : "단종된 아이템을 선택하세요"
                          }
                        />
                      </SelectTrigger>
                      <SelectContent>
                        {discontinuedItems.length === 0 &&
                        !isLoadingDiscontinuedItems ? (
                          <SelectItem value="no-items" disabled>
                            단종 상품이 없습니다. 먼저 Step 2A에서 단종 상품을
                            추가하세요.
                          </SelectItem>
                        ) : (
                          discontinuedItems.map((item) => (
                            <SelectItem key={item.id} value={item.id}>
                              <div className="flex flex-col">
                                <div className="font-medium">
                                  {item.name} ({item.category})
                                </div>
                                <div className="text-xs text-muted-foreground">
                                  {item.brand && `${item.brand} • `}
                                  출처: {item.closetItem.title}
                                </div>
                              </div>
                            </SelectItem>
                          ))
                        )}
                      </SelectContent>
                    </Select>

                    {isLoadingDiscontinuedItems && (
                      <div className="flex items-center mt-2">
                        <Loader2 className="w-4 h-4 animate-spin mr-2" />
                        <span className="text-sm text-muted-foreground">
                          단종 아이템을 불러오는 중...
                        </span>
                      </div>
                    )}

                    <div className="flex items-center justify-between mt-2">
                      <p className="text-xs text-muted-foreground">
                        {discontinuedItems.length > 0
                          ? `${discontinuedItems.length}개의 단종 아이템이 있습니다.`
                          : "단종 상품으로 표시된 아이템이 여기에 나타납니다."}
                      </p>
                      <Button
                        onClick={loadDiscontinuedItems}
                        variant="outline"
                        size="sm"
                        disabled={isLoadingDiscontinuedItems}
                        className="border-amber-200 text-amber-600 hover:bg-amber-50"
                      >
                        <Search className="w-3 h-3 mr-1" />
                        새로고침
                      </Button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">
                        대체 아이템 이름 *
                      </label>
                      <Input
                        placeholder="예: 비슷한 베이지 니트"
                        value={similarItemName}
                        onChange={(e) => setSimilarItemName(e.target.value)}
                        className="border-amber-200 focus:border-amber-400"
                        maxLength={200}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">
                        브랜드 *
                      </label>
                      <Input
                        placeholder="예: H&M"
                        value={similarItemBrand}
                        onChange={(e) => setSimilarItemBrand(e.target.value)}
                        className="border-amber-200 focus:border-amber-400"
                        maxLength={100}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      구매 링크 *
                    </label>
                    <Input
                      type="url"
                      placeholder="https://..."
                      value={similarItemPurchaseLink}
                      onChange={(e) =>
                        setSimilarItemPurchaseLink(e.target.value)
                      }
                      className="border-amber-200 focus:border-amber-400"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      아이템 이미지
                    </label>
                    <Input
                      type="file"
                      accept="image/*"
                      onChange={(e) =>
                        setSimilarItemImage(e.target.files?.[0] || null)
                      }
                      className="border-amber-200 focus:border-amber-400"
                      data-similar-image
                    />
                    {similarItemImage && (
                      <div className="mt-3">
                        <img
                          src={URL.createObjectURL(similarItemImage)}
                          alt="Preview"
                          className="w-20 h-20 object-cover rounded-lg border border-amber-200"
                        />
                      </div>
                    )}
                  </div>

                  {similarItemError && (
                    <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                      <p className="text-sm text-red-600">{similarItemError}</p>
                    </div>
                  )}

                  {similarItemSuccess && (
                    <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                      <p className="text-sm text-green-600">
                        {similarItemSuccess}
                      </p>
                    </div>
                  )}

                  <Button
                    onClick={handleCreateSimilarItem}
                    disabled={
                      !originalItemId ||
                      !similarItemName.trim() ||
                      !similarItemBrand.trim() ||
                      !similarItemPurchaseLink.trim() ||
                      isAddingSimilarItem
                    }
                    className="bg-gradient-to-r from-amber-400 to-orange-400 hover:from-amber-500 hover:to-orange-500 text-white disabled:opacity-50"
                  >
                    {isAddingSimilarItem ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        추가 중...
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4 mr-2" />
                        유사 아이템 추가
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          </AdminOnlyAccess>

          {/* Content Management */}
          <ModeratorAccess>
            <TabsContent value="content" className="space-y-6">
            {/* YouTube Video Management - Available to Moderators */}
            <Card className="cozy-shadow border-peach-100 bg-white/80">
              <CardContent className="p-6">
                <h3 className="font-medium text-foreground mb-4">
                  유튜브 영상 관리
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      유튜브 URL
                    </label>
                    <Input
                      placeholder="https://youtube.com/watch?v=... 또는 https://youtu.be/..."
                      value={youtubeUrl}
                      onChange={(e) => setYoutubeUrl(e.target.value)}
                      className={`${
                        youtubeUrl && !urlValidation.isValid
                          ? "border-red-300 focus:border-red-400"
                          : "border-peach-200 focus:border-peach-400"
                      }`}
                      disabled={isLoadingSettings}
                    />
                    {youtubeUrl && !urlValidation.isValid && (
                      <p className="text-xs text-red-600 mt-1">
                        {urlValidation.error}
                      </p>
                    )}
                    {(!youtubeUrl || urlValidation.isValid) && (
                      <p className="text-xs text-muted-foreground mt-1">
                        홈페이지에 표시될 유튜브 영상의 URL을 입력하세요
                      </p>
                    )}
                  </div>

                  {updateSettingsMutation.error && (
                    <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                      <p className="text-sm text-red-600">
                        {updateSettingsMutation.error instanceof Error
                          ? updateSettingsMutation.error.message
                          : "설정을 저장하는 중 오류가 발생했습니다"}
                      </p>
                    </div>
                  )}

                  {updateSettingsMutation.isSuccess && (
                    <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                      <p className="text-sm text-green-600">
                        유튜브 URL이 성공적으로 저장되었습니다
                      </p>
                    </div>
                  )}

                  <Button
                    onClick={handleSaveYouTubeUrl}
                    disabled={
                      !youtubeUrl.trim() ||
                      !urlValidation.isValid ||
                      updateSettingsMutation.isPending
                    }
                    className="bg-gradient-to-r from-peach-400 to-rose-400 hover:from-peach-500 hover:to-rose-500 text-white disabled:opacity-50"
                  >
                    {updateSettingsMutation.isPending ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        저장 중...
                      </>
                    ) : (
                      "영상 URL 저장"
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>

          </TabsContent>
          </ModeratorAccess>

          {/* Affiliate Management */}
          <AdminOnlyAccess>
            <TabsContent value="affiliate" className="space-y-4">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-foreground">
                제휴 문의 관리
              </h2>
              <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                <span>전체 {affiliateInquiries.length}건</span>
                {affiliateInquiries.filter((i) => i.status === 'pending').length > 0 && (
                  <span className="bg-orange-100 text-orange-600 px-2 py-1 rounded-full text-xs">
                    대기{' '}
                    {affiliateInquiries.filter((i) => i.status === 'pending').length}
                    건
                  </span>
                )}
              </div>
            </div>

            {/* Loading State */}
            {isLoadingAffiliateInquiries && (
              <div className="flex justify-center items-center py-8">
                <Loader2 className="w-5 h-5 animate-spin text-peach-500" />
                <span className="ml-2 text-sm text-muted-foreground">
                  제휴 문의를 불러오는 중...
                </span>
              </div>
            )}

            {/* Error State */}
            {affiliateInquiriesError && (
              <Card className="border-red-100 bg-red-50/50">
                <CardContent className="p-4 text-center">
                  <p className="text-sm text-red-600">
                    {affiliateInquiriesError}
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-2"
                    onClick={loadAffiliateInquiries}
                  >
                    다시 시도
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* Affiliate Inquiries List */}
            {!isLoadingAffiliateInquiries && !affiliateInquiriesError && (
              <>
                {affiliateInquiries.length === 0 ? (
                  <Card className="border-peach-100 bg-white/80">
                    <CardContent className="p-8 text-center">
                      <Shirt className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                      <h3 className="font-medium text-foreground mb-2">
                        제휴 문의가 없습니다
                      </h3>
                      <p className="text-muted-foreground text-sm">
                        아직 사용자로부터 제휴 문의가 접수되지 않았습니다.
                      </p>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="space-y-4">
                    {affiliateInquiries.map((inquiry) => (
                      <Card
                        key={inquiry.id}
                        className={`cozy-shadow bg-white/80 ${
                          inquiry.status === 'pending'
                            ? 'border-orange-200 border-l-4 border-l-orange-500'
                            : inquiry.status === 'in_progress'
                            ? 'border-blue-200 border-l-4 border-l-blue-500'
                            : inquiry.status === 'responded'
                            ? 'border-green-200 border-l-4 border-l-green-500'
                            : 'border-gray-200 border-l-4 border-l-gray-500'
                        }`}
                      >
                        <CardContent className="p-6">
                          <div className="flex items-start justify-between">
                            <div className="flex-1 min-w-0">
                              {/* Header */}
                              <div className="flex items-center space-x-3 mb-3">
                                <div
                                  className={`w-3 h-3 rounded-full ${
                                    inquiry.status === 'pending'
                                      ? 'bg-orange-500'
                                      : inquiry.status === 'in_progress'
                                      ? 'bg-blue-500'
                                      : inquiry.status === 'responded'
                                      ? 'bg-green-500'
                                      : 'bg-gray-500'
                                  }`}
                                />
                                <h3 className="font-semibold text-foreground">
                                  {inquiry.itemName}
                                </h3>
                                <span
                                  className={`px-2 py-1 rounded-full text-xs font-medium ${
                                    inquiry.status === 'pending'
                                      ? 'bg-orange-100 text-orange-700'
                                      : inquiry.status === 'in_progress'
                                      ? 'bg-blue-100 text-blue-700'
                                      : inquiry.status === 'responded'
                                      ? 'bg-green-100 text-green-700'
                                      : 'bg-gray-100 text-gray-700'
                                  }`}
                                >
                                  {inquiry.status === 'pending'
                                    ? '대기 중'
                                    : inquiry.status === 'in_progress'
                                    ? '처리 중'
                                    : inquiry.status === 'responded'
                                    ? '답변 완료'
                                    : '종료됨'}
                                </span>
                              </div>

                              {/* Inquiry Details */}
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                <div>
                                  <p className="text-sm text-muted-foreground mb-1">
                                    문의자
                                  </p>
                                  <p className="text-sm font-medium text-foreground">
                                    {inquiry.user?.displayName || inquiry.user?.email || 'Unknown'}
                                  </p>
                                </div>
                                <div>
                                  <p className="text-sm text-muted-foreground mb-1">
                                    문의 일시
                                  </p>
                                  <p className="text-sm text-foreground">
                                    {new Date(inquiry.createdAt).toLocaleString('ko-KR')}
                                  </p>
                                </div>
                              </div>

                              {/* Item Details */}
                              <div className="mb-4">
                                <p className="text-sm text-muted-foreground mb-1">
                                  아이템 정보
                                </p>
                                <div className="text-sm text-foreground">
                                  {inquiry.itemDetail?.category} • {inquiry.itemDetail?.brand}
                                </div>
                              </div>

                              {/* Message */}
                              <div className="mb-4">
                                <p className="text-sm text-muted-foreground mb-1">
                                  문의 내용
                                </p>
                                <div className="bg-gray-50 p-3 rounded-md">
                                  <p className="text-sm text-foreground leading-relaxed">
                                    {inquiry.message}
                                  </p>
                                </div>
                              </div>

                              {/* Admin Response */}
                              {inquiry.adminResponse && (
                                <div className="mb-4">
                                  <p className="text-sm text-muted-foreground mb-1">
                                    관리자 답변
                                  </p>
                                  <div className="bg-peach-50 p-3 rounded-md border border-peach-200">
                                    <p className="text-sm text-foreground leading-relaxed">
                                      {inquiry.adminResponse}
                                    </p>
                                    {inquiry.respondedAt && (
                                      <p className="text-xs text-muted-foreground mt-2">
                                        답변 일시: {new Date(inquiry.respondedAt).toLocaleString('ko-KR')}
                                      </p>
                                    )}
                                  </div>
                                </div>
                              )}

                              {/* Footer Info */}
                              <div className="flex items-center justify-between text-xs text-muted-foreground pt-2 border-t border-gray-100">
                                <span>아이템 상세 ID: {inquiry.closetItemDetailId}</span>
                              </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex flex-col space-y-2 ml-4">
                              {inquiry.status === 'pending' && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="border-blue-200 text-blue-600 hover:bg-blue-50 whitespace-nowrap"
                                  onClick={() => handleInquiryAction(inquiry.id, 'in_progress')}
                                >
                                  처리 시작
                                </Button>
                              )}
                              {(inquiry.status === 'responded' || inquiry.status === 'closed') && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="border-gray-200 text-gray-600 hover:bg-gray-50 whitespace-nowrap"
                                  // onClick={() => handleInquiryDetails(inquiry)}
                                >
                                  상세 보기
                                </Button>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </>
            )}
          </TabsContent>
          </AdminOnlyAccess>

          {/* Announcements */}
          <AdminOnlyAccess>
            <TabsContent value="announcements" className="space-y-6">
            <Card className="cozy-shadow border-peach-100 bg-white/80">
              <CardContent className="p-6">
                <h3 className="font-medium text-foreground mb-4">
                  새 공지사항 작성
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      제목
                    </label>
                    <Input
                      placeholder="공지사항 제목을 입력하세요"
                      value={announcementTitle}
                      onChange={(e) => setAnnouncementTitle(e.target.value)}
                      className="border-peach-200 focus:border-peach-400"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      내용
                    </label>
                    <Textarea
                      placeholder="공지사항 내용을 입력하세요"
                      value={announcementContent}
                      onChange={(e) => setAnnouncementContent(e.target.value)}
                      className="min-h-[150px] border-peach-200 focus:border-peach-400"
                    />
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="announcement-pin"
                      checked={isAnnouncementPinned}
                      onCheckedChange={(checked) =>
                        setIsAnnouncementPinned(checked as boolean)
                      }
                    />
                    <label
                      htmlFor="announcement-pin"
                      className="text-sm font-medium text-foreground cursor-pointer"
                    >
                      상단 고정
                    </label>
                  </div>

                  {createAnnouncementMutation.error && (
                    <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                      <p className="text-sm text-red-600">
                        {createAnnouncementMutation.error instanceof Error
                          ? createAnnouncementMutation.error.message
                          : "공지사항을 게시하는 중 오류가 발생했습니다"}
                      </p>
                    </div>
                  )}

                  {createAnnouncementMutation.isSuccess && (
                    <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                      <p className="text-sm text-green-600">
                        공지사항이 성공적으로 게시되었습니다
                      </p>
                    </div>
                  )}

                  <Button
                    onClick={handleCreateAnnouncement}
                    disabled={
                      !announcementTitle.trim() ||
                      !announcementContent.trim() ||
                      createAnnouncementMutation.isPending
                    }
                    className="bg-gradient-to-r from-peach-400 to-rose-400 hover:from-peach-500 hover:to-rose-500 text-white disabled:opacity-50"
                  >
                    {createAnnouncementMutation.isPending ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        게시 중...
                      </>
                    ) : (
                      "공지사항 게시"
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          </AdminOnlyAccess>
        </Tabs>
      </div>

      {/* Admin Response Modal */}
      <Dialog open={responseModalOpen} onOpenChange={setResponseModalOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <MessageCircle className="w-5 h-5 text-peach-500" />
              제휴 문의 답변
            </DialogTitle>
            <DialogDescription>
              <span className="font-medium text-foreground">
                {selectedInquiry?.itemName}
              </span>에 대한 제휴 문의에 답변하세요.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            {/* Original inquiry */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">원본 문의</Label>
              <div className="bg-gray-50 p-3 rounded-md border">
                <p className="text-sm text-foreground leading-relaxed">
                  {selectedInquiry?.message}
                </p>
                <div className="mt-2 pt-2 border-t border-gray-200">
                  <p className="text-xs text-muted-foreground">
                    문의자: {selectedInquiry?.user?.displayName || selectedInquiry?.user?.email}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    문의 일시: {selectedInquiry?.createdAt ? new Date(selectedInquiry.createdAt).toLocaleString('ko-KR') : ''}
                  </p>
                </div>
              </div>
            </div>

            {/* Admin response */}
            <div className="space-y-2">
              <Label htmlFor="admin-response">관리자 답변</Label>
              <Textarea
                id="admin-response"
                placeholder="제휴 문의에 대한 답변을 작성하세요. 구매 링크 정보, 제휴 조건, 연락처 등을 포함할 수 있습니다..."
                value={adminResponseText}
                onChange={(e) => setAdminResponseText(e.target.value)}
                className="min-h-[120px] border-peach-200 focus:border-peach-400"
                maxLength={1000}
                disabled={isSubmittingResponse}
              />
              <p className="text-xs text-muted-foreground">
                {adminResponseText.length}/1000 characters
              </p>
            </div>

            {/* Error Message */}
            {responseError && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-600">{responseError}</p>
              </div>
            )}

            {/* Success Message */}
            {responseSuccess && (
              <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                <p className="text-sm text-green-600">{responseSuccess}</p>
              </div>
            )}
          </div>

          <DialogFooter>
            <div className="flex gap-2 w-full">
              <Button
                variant="outline"
                onClick={() => setResponseModalOpen(false)}
                disabled={isSubmittingResponse}
                className="border-gray-200 text-gray-600 hover:bg-gray-50"
              >
                취소
              </Button>
              <Button
                onClick={handleSubmitResponse}
                disabled={isSubmittingResponse || !adminResponseText.trim()}
                className="bg-gradient-to-r from-peach-400 to-rose-400 hover:from-peach-500 hover:to-rose-500 text-white disabled:opacity-50"
              >
                {isSubmittingResponse ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    답변 중...
                  </>
                ) : (
                  '답변 보내기'
                )}
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Layout>
  );
}

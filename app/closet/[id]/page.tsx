"use client";

import React, { useState, use, useEffect } from "react";
import Layout from "@/components/layout/Layout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  ArrowLeft,
  ExternalLink,
  ShoppingCart,
  Loader2,
  MessageCircle,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { LikeButton, SaveButton } from "@/components/common/InteractionButtons";
import { ContentActions } from "@/components/common/ContentActions";
import ClosetEditModal from "@/components/modals/ClosetEditModal";
import ClosetItemDetailEditModal from "@/components/modals/ClosetItemDetailEditModal";
import SimilarItemEditModal from "@/components/modals/SimilarItemEditModal";
import { toast } from "sonner";

interface ClosetItemData {
  id: string;
  title: string;
  images: string[];
  source?: {
    platform: string;
    date: string;
    link: string;
  };
  likes: number;
  items: {
    all: Array<{
      id: string;
      name: string;
      category: string;
      brand?: string;
      description?: string;
      image?: string;
      purchaseLink?: string;
      isDiscontinued: boolean;
      similarItems?: Array<{
        id: string;
        name: string;
        brand: string;
        purchaseLink: string;
      }>;
    }>;
  };
}

export default function ClosetPost({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [closetItem, setClosetItem] = useState<ClosetItemData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isItemDetailEditModalOpen, setIsItemDetailEditModalOpen] =
    useState(false);
  const [selectedItemDetail, setSelectedItemDetail] = useState<any>(null);
  const [isSimilarItemEditModalOpen, setIsSimilarItemEditModalOpen] =
    useState(false);
  const [selectedSimilarItem, setSelectedSimilarItem] = useState<any>(null);
  const router = useRouter();
  const { isSignedIn, user, userRole } = useAuth();

  // Affiliate inquiry modal state
  const [affiliateModalOpen, setAffiliateModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [inquiryMessage, setInquiryMessage] = useState("");
  const [isSubmittingInquiry, setIsSubmittingInquiry] = useState(false);
  const [inquiryError, setInquiryError] = useState<string | null>(null);
  const [inquirySuccess, setInquirySuccess] = useState<string | null>(null);

  useEffect(() => {
    const fetchClosetItem = async () => {
      try {
        setLoading(true);
        const response = await fetch(`/api/closet/${id}`);

        if (!response.ok) {
          if (response.status === 404) {
            setError("옷장 아이템을 찾을 수 없습니다.");
          } else {
            setError("옷장 아이템을 불러오는데 실패했습니다.");
          }
          return;
        }

        const data = await response.json();
        setClosetItem(data.data);
      } catch (err) {
        console.error("Failed to fetch closet item:", err);
        setError("옷장 아이템을 불러오는데 실패했습니다.");
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchClosetItem();
    }
  }, [id]);

  const handleEdit = () => {
    setIsEditModalOpen(true);
  };

  const handleEditSuccess = () => {
    // Refresh closet item data after successful edit
    const fetchClosetItem = async () => {
      try {
        setLoading(true);
        const response = await fetch(`/api/closet/${id}`);

        if (!response.ok) {
          if (response.status === 404) {
            setError("옷장 아이템을 찾을 수 없습니다.");
          } else {
            setError("옷장 아이템을 불러오는데 실패했습니다.");
          }
          return;
        }

        const data = await response.json();
        setClosetItem(data.data);
      } catch (err) {
        console.error("Failed to fetch closet item:", err);
        setError("옷장 아이템을 불러오는데 실패했습니다.");
      } finally {
        setLoading(false);
      }
    };

    fetchClosetItem();
  };

  const handleDelete = async () => {
    try {
      const response = await fetch(`/api/closet/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to delete closet item");
      }

      toast.success("옷장 아이템이 삭제되었습니다");
      router.push("/closet");
    } catch (error) {
      console.error("Failed to delete closet item:", error);
      toast.error("옷장 아이템 삭제에 실패했습니다");
    }
  };

  // Handle affiliate inquiry
  const handleAffiliateInquiry = (item: any) => {
    if (!isSignedIn) {
      router.push("/sign-in");
      return;
    }

    setSelectedItem(item);
    setAffiliateModalOpen(true);
    setInquiryError(null);
    setInquirySuccess(null);
    setInquiryMessage("");
  };

  // Handle affiliate inquiry for similar items
  const handleSimilarItemAffiliateInquiry = (similarItem: any, parentItem: any) => {
    if (!isSignedIn) {
      router.push("/sign-in");
      return;
    }

    // Create a modified item object that includes both similar item info and parent item ID
    const modifiedItem = {
      id: parentItem.id, // Use parent item ID for the API
      name: `${similarItem.name} (유사 아이템)`, // Add context to the name
      originalName: parentItem.name,
      similarItemName: similarItem.name,
      similarItemBrand: similarItem.brand,
    };

    setSelectedItem(modifiedItem);
    setAffiliateModalOpen(true);
    setInquiryError(null);
    setInquirySuccess(null);
    // Pre-fill message with similar item context
    setInquiryMessage(`안녕하세요, "${parentItem.name}"의 유사 아이템인 "${similarItem.name}" (${similarItem.brand})에 대해 문의드립니다.\n\n`);
  };

  // Submit affiliate inquiry
  const handleSubmitInquiry = async () => {
    if (!selectedItem || !inquiryMessage.trim()) {
      setInquiryError("문의 내용을 입력해주세요.");
      return;
    }

    setIsSubmittingInquiry(true);
    setInquiryError(null);

    try {
      const response = await fetch("/api/affiliate-inquiries", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          closetItemDetailId: selectedItem.id,
          itemName: selectedItem.name,
          message: inquiryMessage.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to submit inquiry");
      }

      setInquirySuccess(
        "제휴 문의가 성공적으로 제출되었습니다! 곧 답변을 드릴게요."
      );
      setInquiryMessage("");

      // Close modal after 2 seconds
      setTimeout(() => {
        setAffiliateModalOpen(false);
        setInquirySuccess(null);
      }, 2000);
    } catch (error) {
      console.error("Failed to submit affiliate inquiry:", error);
      setInquiryError(
        error instanceof Error
          ? error.message
          : "문의 제출에 실패했습니다. 다시 시도해주세요."
      );
    } finally {
      setIsSubmittingInquiry(false);
    }
  };

  // Handle individual item edit
  const handleItemDetailEdit = (item: any) => {
    setSelectedItemDetail(item);
    setIsItemDetailEditModalOpen(true);
  };

  // Handle individual item delete
  const handleItemDetailDelete = async (item: any) => {
    try {
      const response = await fetch(`/api/closet-item-details/${item.id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || "Failed to delete item detail");
      }

      toast.success("착용 아이템이 삭제되었습니다");

      // Refresh the closet item data
      handleEditSuccess();
    } catch (error) {
      console.error("Failed to delete item detail:", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "착용 아이템 삭제에 실패했습니다"
      );
    }
  };

  // Handle item detail edit success
  const handleItemDetailEditSuccess = () => {
    setIsItemDetailEditModalOpen(false);
    setSelectedItemDetail(null);
    // Refresh the closet item data
    handleEditSuccess();
  };

  // Handle similar item edit
  const handleSimilarItemEdit = (similarItem: any) => {
    setSelectedSimilarItem(similarItem);
    setIsSimilarItemEditModalOpen(true);
  };

  // Handle similar item delete
  const handleSimilarItemDelete = async (similarItem: any) => {
    try {
      const response = await fetch(`/api/similar-items/${similarItem.id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || "Failed to delete similar item");
      }

      toast.success("유사 아이템이 삭제되었습니다");

      // Refresh the closet item data
      handleEditSuccess();
    } catch (error) {
      console.error("Failed to delete similar item:", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "유사 아이템 삭제에 실패했습니다"
      );
    }
  };

  // Handle similar item edit success
  const handleSimilarItemEditSuccess = () => {
    setIsSimilarItemEditModalOpen(false);
    setSelectedSimilarItem(null);
    // Refresh the closet item data
    handleEditSuccess();
  };

  if (loading) {
    return (
      <Layout>
        <div className="animate-fade-in max-w-4xl mx-auto flex items-center justify-center min-h-96">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Loader2 className="w-5 h-5 animate-spin" />
            로딩 중...
          </div>
        </div>
      </Layout>
    );
  }

  if (error || !closetItem) {
    return (
      <Layout>
        <div className="animate-fade-in max-w-4xl mx-auto">
          <Button
            variant="ghost"
            className="mb-4"
            onClick={() => router.back()}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            옷장으로
          </Button>
          <Card className="cozy-shadow border-peach-100 bg-white/80">
            <CardContent className="p-6 text-center">
              <p className="text-muted-foreground">
                {error || "옷장 아이템을 찾을 수 없습니다."}
              </p>
            </CardContent>
          </Card>
        </div>
      </Layout>
    );
  }

  const getItemsByCategory = (category: string) => {
    if (category === "전체") return closetItem.items.all;
    return closetItem.items.all.filter((item) => item.category === category);
  };

  return (
    <Layout>
      <div className="animate-fade-in max-w-4xl mx-auto">
        {/* Back Button */}
        <Button variant="ghost" className="mb-4" onClick={() => router.back()}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          옷장으로
        </Button>

        {/* Main Content */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Left: Image */}
          <Card className="cozy-shadow border-peach-100 bg-white/80">
            <CardContent className="p-6">
              {/* Display image if available, otherwise show placeholder */}
              {closetItem.images && closetItem.images.length > 0 ? (
                <div className="aspect-[3/4] mb-4">
                  <img
                    src={closetItem.images[0]}
                    alt={closetItem.title}
                    className="w-full h-full object-cover rounded-lg"
                  />
                </div>
              ) : (
                <div className="aspect-[3/4] bg-gradient-to-br from-peach-100 to-rose-100 rounded-lg mb-4"></div>
              )}

              {/* Title and Actions */}
              <div className="flex items-center justify-between mb-4">
                <h1 className="text-xl font-bold text-foreground">
                  {closetItem.title}
                </h1>
                <div className="flex items-center gap-2">
                  <ContentActions
                    contentType="closet"
                    contentId={closetItem.id}
                    contentAuthorId="" // Closet items don't have authors in the current schema
                    currentUserId={user?.id}
                    currentUserRole={userRole}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                  />
                  <LikeButton
                    type="closet"
                    id={closetItem.id}
                    currentLikes={closetItem.likes}
                    size="md"
                    variant="ghost"
                    showCount={false}
                  />
                  <SaveButton
                    type="closet"
                    id={closetItem.id}
                    size="md"
                    variant="ghost"
                  />
                </div>
              </div>

              {/* Source Info */}
              <div className="text-sm text-muted-foreground mb-4">
                <div className="flex items-center justify-between">
                  {closetItem.source ? (
                    <span>
                      {closetItem.source.platform} • {closetItem.source.date}
                    </span>
                  ) : (
                    <span>출처 정보 없음</span>
                  )}
                  <span>{closetItem.likes}개의 좋아요</span>
                </div>
              </div>

              {/* Original Video Link */}
              {closetItem.source?.link ? (
                <Button
                  variant="outline"
                  className="w-full border-peach-200 text-peach-600 hover:bg-peach-50"
                  onClick={() => window.open(closetItem.source!.link)}
                >
                  <ExternalLink className="w-4 h-4 mr-2" />
                  원본 영상 보기
                </Button>
              ) : (
                <Button
                  variant="outline"
                  className="w-full border-gray-200 text-gray-400 cursor-not-allowed"
                  disabled
                >
                  원본 링크 없음
                </Button>
              )}
            </CardContent>
          </Card>

          {/* Right: Items */}
          <Card className="cozy-shadow border-peach-100 bg-white/80">
            <CardContent className="p-6">
              <h2 className="text-lg font-bold text-foreground mb-4">
                착용 아이템
              </h2>

              <Tabs defaultValue="전체" className="w-full">
                <TabsList className="grid w-full grid-cols-4 mb-4">
                  <TabsTrigger value="전체">전체</TabsTrigger>
                  <TabsTrigger value="상의">상의</TabsTrigger>
                  <TabsTrigger value="하의">하의</TabsTrigger>
                  <TabsTrigger value="신발">신발</TabsTrigger>
                </TabsList>

                {["전체", "상의", "하의", "신발"].map((category) => (
                  <TabsContent
                    key={category}
                    value={category}
                    className="space-y-4"
                  >
                    {getItemsByCategory(category).map((item) => (
                      <Card key={item.id} className="border-peach-100">
                        <CardContent className="p-4">
                          <div className="flex space-x-4">
                            {item.image ? (
                              <img
                                src={item.image}
                                alt={item.name}
                                className="w-16 h-16 object-cover rounded-lg flex-shrink-0"
                              />
                            ) : (
                              <div className="w-16 h-16 bg-gradient-to-br from-peach-100 to-rose-100 rounded-lg flex-shrink-0"></div>
                            )}
                            <div className="flex-1">
                              <div className="flex items-start justify-between mb-1">
                                <h3 className="font-medium text-foreground">
                                  {item.name}
                                </h3>
                                <ContentActions
                                  contentType="closet_item_detail"
                                  contentId={item.id}
                                  contentAuthorId={closetItem?.id || ""}
                                  currentUserId={user?.id}
                                  currentUserRole={userRole}
                                  onEdit={() => handleItemDetailEdit(item)}
                                  onDelete={async () =>
                                    await handleItemDetailDelete(item)
                                  }
                                />
                              </div>
                              <p className="text-sm text-muted-foreground mb-1">
                                {item.brand}
                              </p>
                              <p className="text-xs text-muted-foreground mb-2">
                                {item.description}
                              </p>

                              {item.isDiscontinued ? (
                                <div className="space-y-2">
                                  <span className="inline-block text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                                    단종됨
                                  </span>
                                  {item.similarItems &&
                                    item.similarItems.length > 0 && (
                                      <div>
                                        <p className="text-xs text-muted-foreground mb-2">
                                          비슷한 상품:
                                        </p>
                                        <div className="space-y-2">
                                          {item.similarItems.map((similar) => (
                                            <div
                                              key={similar.id}
                                              className="border border-peach-100 rounded-lg p-2"
                                            >
                                              <div className="flex items-start justify-between mb-1">
                                                <h4 className="font-medium text-foreground text-sm">
                                                  {similar.name}
                                                </h4>
                                                <ContentActions
                                                  contentType="similar_item"
                                                  contentId={similar.id}
                                                  contentAuthorId={
                                                    closetItem?.id || ""
                                                  }
                                                  currentUserId={user?.id}
                                                  currentUserRole={userRole}
                                                  onEdit={() =>
                                                    handleSimilarItemEdit(
                                                      similar
                                                    )
                                                  }
                                                  onDelete={async () =>
                                                    await handleSimilarItemDelete(
                                                      similar
                                                    )
                                                  }
                                                />
                                              </div>
                                              <p className="text-xs text-muted-foreground mb-2">
                                                {similar.brand}
                                              </p>
                                              {similar.purchaseLink ? (
                                                <Button
                                                  size="sm"
                                                  className="bg-gradient-to-r from-peach-400 to-rose-400 hover:from-peach-500 hover:to-rose-500 text-white"
                                                  onClick={() =>
                                                    window.open(
                                                      similar.purchaseLink
                                                    )
                                                  }
                                                >
                                                  <ShoppingCart className="w-3 h-3 mr-1" />
                                                  구매하기
                                                </Button>
                                              ) : (
                                                <div className="space-y-2">
                                                  <span className="text-xs text-muted-foreground">
                                                    구매 링크 없음
                                                  </span>
                                                  <Button
                                                    size="sm"
                                                    variant="outline"
                                                    className="border-peach-200 text-peach-600 hover:bg-peach-50 text-xs ml-4"
                                                    onClick={() => handleSimilarItemAffiliateInquiry(similar, item)}
                                                  >
                                                    제휴 문의
                                                  </Button>
                                                </div>
                                              )}
                                            </div>
                                          ))}
                                        </div>
                                      </div>
                                    )}
                                </div>
                              ) : item.purchaseLink ? (
                                <Button
                                  size="sm"
                                  className="bg-gradient-to-r from-peach-400 to-rose-400 hover:from-peach-500 hover:to-rose-500 text-white"
                                  onClick={() => window.open(item.purchaseLink)}
                                >
                                  <ShoppingCart className="w-3 h-3 mr-1" />
                                  구매하기
                                </Button>
                              ) : (
                                <div className="space-y-2">
                                  <span className="text-xs text-muted-foreground">
                                    구매 링크 없음
                                  </span>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="border-peach-200 text-peach-600 hover:bg-peach-50 text-xs ml-4"
                                    onClick={() => handleAffiliateInquiry(item)}
                                  >
                                    제휴 문의
                                  </Button>
                                </div>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </TabsContent>
                ))}
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Affiliate Inquiry Modal */}
      <Dialog open={affiliateModalOpen} onOpenChange={setAffiliateModalOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <MessageCircle className="w-5 h-5 text-peach-500" />
              제휴 문의
            </DialogTitle>
            <DialogDescription>
              <span className="font-medium text-foreground">
                {selectedItem?.name}
              </span>
              에 대한 제휴 정보를 문의합니다
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="inquiry-message">문의 내용</Label>
              <Textarea
                id="inquiry-message"
                placeholder="제휴 문의에 대한 세부사항을 입력해주세요. 플랫폼 정보, 구독자 수, 또는 해당 아이템에 대한 구체적인 질문 등을 포함할 수 있습니다..."
                value={inquiryMessage}
                onChange={(e) => setInquiryMessage(e.target.value)}
                className="min-h-[100px] border-peach-200 focus:border-peach-400"
                maxLength={1000}
                disabled={isSubmittingInquiry}
              />
              <p className="text-xs text-muted-foreground">
                {inquiryMessage.length}/1000자
              </p>
            </div>

            {/* Error Message */}
            {inquiryError && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-600">{inquiryError}</p>
              </div>
            )}

            {/* Success Message */}
            {inquirySuccess && (
              <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                <p className="text-sm text-green-600">{inquirySuccess}</p>
              </div>
            )}
          </div>

          <DialogFooter>
            <div className="flex gap-2 w-full">
              <Button
                variant="outline"
                onClick={() => setAffiliateModalOpen(false)}
                disabled={isSubmittingInquiry}
                className="border-gray-200 text-gray-600 hover:bg-gray-50"
              >
                취소
              </Button>
              <Button
                onClick={handleSubmitInquiry}
                disabled={isSubmittingInquiry || !inquiryMessage.trim()}
                className="bg-gradient-to-r from-peach-400 to-rose-400 hover:from-peach-500 hover:to-rose-500 text-white disabled:opacity-50"
              >
                {isSubmittingInquiry ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    제출 중...
                  </>
                ) : (
                  "문의 제출"
                )}
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Modal */}
      <ClosetEditModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        closetId={id}
        onSuccess={handleEditSuccess}
      />

      {/* Item Detail Edit Modal */}
      <ClosetItemDetailEditModal
        isOpen={isItemDetailEditModalOpen}
        onClose={() => setIsItemDetailEditModalOpen(false)}
        itemDetail={selectedItemDetail}
        onSuccess={handleItemDetailEditSuccess}
      />

      {/* Similar Item Edit Modal */}
      <SimilarItemEditModal
        isOpen={isSimilarItemEditModalOpen}
        onClose={() => setIsSimilarItemEditModalOpen(false)}
        similarItem={selectedSimilarItem}
        onSuccess={handleSimilarItemEditSuccess}
      />
    </Layout>
  );
}

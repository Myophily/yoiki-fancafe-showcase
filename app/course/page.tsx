"use client";

import React from "react";
import Layout from "@/components/layout/Layout";
import { Card, CardContent } from "@/components/ui/card";
import { Construction } from "lucide-react";

export default function Course() {
  return (
    <Layout>
      <div className="animate-fade-in">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-foreground mb-2">
            가요이 코스
          </h1>
          <p className="text-muted-foreground">
            가요이가 다녀온 여행 코스를 따라가보세요
          </p>
        </div>

        <Card className="border-blue-100 bg-blue-50/50">
          <CardContent className="p-10 text-center">
            <Construction className="w-16 h-16 text-blue-500 mx-auto mb-6" />
            <h3 className="text-xl font-semibold text-blue-800">
              준비중입니다
            </h3>
            <p className="text-md text-blue-600 mt-3">
              더 좋은 컨텐츠를 위해 열심히 준비하고 있어요. 조금만 기다려주세요!
            </p>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}

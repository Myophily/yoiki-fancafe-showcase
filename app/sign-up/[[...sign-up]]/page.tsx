"use client";

import { SignUp } from "@clerk/nextjs";
import Layout from "@/components/layout/Layout";

export default function SignUpPage() {
  return (
    <Layout>
      <div className="flex justify-center items-center min-h-[60vh] animate-fade-in">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-peach-500 to-rose-500 bg-clip-text text-transparent mb-2">
              가요이 팬카페 가입하기
            </h1>
            <p className="text-muted-foreground">
              새 계정을 만들어 커뮤니티의 일원이 되어보세요
            </p>
          </div>

          <div className="flex justify-center">
            <SignUp
              appearance={{
                elements: {
                  formButtonPrimary:
                    "bg-gradient-to-r from-peach-400 to-rose-400 hover:from-peach-500 hover:to-rose-500",
                  card: "shadow-lg border-peach-100",
                  headerTitle: "text-foreground",
                  headerSubtitle: "text-muted-foreground",
                  socialButtonsBlockButton:
                    "border-peach-200 hover:bg-peach-50",
                  formFieldInput: "border-peach-200 focus:border-peach-400",
                  footerActionLink: "text-peach-600 hover:text-peach-700",
                },
              }}
              redirectUrl="/"
              signInUrl="/sign-in"
            />
          </div>
        </div>
      </div>
    </Layout>
  );
}

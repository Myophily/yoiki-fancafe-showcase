import { Metadata } from "next";

export const runtime = 'edge';

export const metadata: Metadata = {
  title: '로그인 - 가요이 팬카페',
  description: '가요이 팬카페에 로그인하세요.',
  robots: 'noindex',
};

export default function SignInLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
import { Metadata } from "next";

export const runtime = 'edge';

export const metadata: Metadata = {
  title: '회원가입 - 가요이 팬카페',
  description: '가요이 팬카페에 가입하세요.',
  robots: 'noindex',
};

export default function SignUpLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
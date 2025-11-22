import { Metadata } from "next";
import { getDb } from '@/lib/db';
import { users } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

export const runtime = 'edge';

type Props = {
  params: Promise<{ id: string }>;
  children: React.ReactNode;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  try {
    const { id } = await params;
    const db = await getDb();
    
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.id, id))
      .limit(1);

    if (!user) {
      return {
        title: '사용자를 찾을 수 없음 - 가요이 팬카페',
        description: '요청하신 사용자를 찾을 수 없습니다.',
      };
    }

    const title = `${user.displayName || user.username || '사용자'} - 가요이 팬카페`;
    const description = user.bio || `${user.displayName || user.username}님의 프로필을 확인해보세요.`;

    return {
      title,
      description,
      openGraph: {
        title,
        description,
        type: 'profile',
        url: `${process.env.NEXT_PUBLIC_APP_URL || 'https://your-domain.com'}/profile/${id}`,
      },
      twitter: {
        card: 'summary',
        title,
        description,
      },
    };
  } catch (error) {
    return {
      title: '프로필 - 가요이 팬카페',
      description: '가요이 팬카페 사용자 프로필',
    };
  }
}

export default function ProfileLayout({ children }: Props) {
  return children;
}
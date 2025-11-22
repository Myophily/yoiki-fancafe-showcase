import { Metadata } from "next";

export const metadata: Metadata = {
  title: "개인정보처리방침 | 가요이 팬카페",
  description: "가요이 팬카페의 개인정보처리방침을 확인하세요.",
};

export default function PrivacyPolicyPage() {
  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">
        개인정보처리방침
      </h1>

      <div className="prose prose-lg max-w-none">
        <section className="mb-8">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">
            1. 개인정보의 처리목적
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            가요이 팬카페('https://yoiki-fancafe.com' 이하 '팬카페')는 다음의
            목적을 위하여 개인정보를 처리합니다. 처리하고 있는 개인정보는 다음의
            목적 이외의 용도로는 이용되지 않으며, 이용 목적이 변경되는 경우에는
            개인정보보호법 제18조에 따라 별도의 동의를 받는 등 필요한 조치를
            이행할 예정입니다.
          </p>
          <ul className="list-disc pl-6 text-gray-700 space-y-2">
            <li>회원 가입 및 관리</li>
            <li>서비스 제공 및 개선</li>
            <li>커뮤니티 활동 지원</li>
            <li>고객 상담 및 불만 처리</li>
            <li>공지사항 전달</li>
          </ul>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">
            2. 개인정보의 처리 및 보유기간
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            팬카페는 법령에 따른 개인정보 보유·이용기간 또는 정보주체로부터
            개인정보를 수집 시에 동의받은 개인정보 보유·이용기간 내에서
            개인정보를 처리·보유합니다.
          </p>
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="font-semibold text-gray-800 mb-2">회원정보</h3>
            <p className="text-gray-700">
              회원 탈퇴 시까지 (탈퇴 후 즉시 삭제)
            </p>
          </div>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">
            3. 처리하는 개인정보의 항목
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            팬카페는 다음의 개인정보 항목을 처리하고 있습니다.
          </p>
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="font-semibold text-gray-800 mb-2">필수항목</h3>
            <ul className="list-disc pl-6 text-gray-700 space-y-1">
              <li>이메일 주소</li>
              <li>닉네임</li>
              <li>프로필 사진 (선택사항)</li>
            </ul>
          </div>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">
            4. 개인정보의 제3자 제공
          </h2>
          <p className="text-gray-700 leading-relaxed">
            팬카페는 원칙적으로 정보주체의 개인정보를 수집·이용 목적으로 명시한
            범위 내에서 처리하며, 정보주체의 사전 동의 없이는 본래의 목적 범위를
            초과하여 처리하거나 제3자에게 제공하지 않습니다.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">
            5. 개인정보 처리의 위탁
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            팬카페는 원활한 개인정보 업무처리를 위하여 다음과 같이 개인정보
            처리업무를 위탁하고 있습니다.
          </p>
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="font-semibold text-gray-800 mb-2">위탁업체</h3>
            <ul className="list-disc pl-6 text-gray-700 space-y-1">
              <li>Clerk (사용자 인증 서비스)</li>
              <li>Cloudflare (호스팅 및 데이터베이스 서비스)</li>
            </ul>
          </div>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">
            6. 정보주체의 권리·의무 및 행사방법
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            정보주체는 팬카페에 대해 언제든지 다음 각 호의 개인정보 보호 관련
            권리를 행사할 수 있습니다.
          </p>
          <ul className="list-disc pl-6 text-gray-700 space-y-2">
            <li>개인정보 처리정지 요구</li>
            <li>개인정보 열람요구</li>
            <li>개인정보 정정·삭제요구</li>
            <li>개인정보 처리정지 요구</li>
          </ul>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">
            7. 개인정보의 안전성 확보조치
          </h2>
          <p className="text-gray-700 leading-relaxed">
            팬카페는 개인정보의 안전성 확보를 위해 다음과 같은 조치를 취하고
            있습니다.
          </p>
          <ul className="list-disc pl-6 text-gray-700 space-y-2 mt-4">
            <li>관리적 조치: 내부관리계획 수립·시행, 정기적 직원 교육 등</li>
            <li>
              기술적 조치: 개인정보처리시스템 등의 접근권한 관리, 접근통제시스템
              설치, 고유식별정보 등의 암호화, 보안프로그램 설치
            </li>
            <li>물리적 조치: 전산실, 자료보관실 등의 접근통제</li>
          </ul>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">
            8. 개인정보보호책임자
          </h2>
          <div className="bg-gray-50 p-4 rounded-lg">
            <p className="text-gray-700 mb-2">
              팬카페는 개인정보 처리에 관한 업무를 총괄해서 책임지고, 개인정보
              처리와 관련한 정보주체의 불만처리 및 피해구제 등을 위하여 아래와
              같이 개인정보보호책임자를 지정하고 있습니다.
            </p>
            <div className="mt-4">
              <p className="font-semibold text-gray-800">개인정보보호책임자</p>
              <p className="text-gray-700">담당자: 관리자</p>
              <p className="text-gray-700">연락처: myophily@지메일.com</p>
            </div>
          </div>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">
            9. 개인정보처리방침의 변경
          </h2>
          <p className="text-gray-700 leading-relaxed">
            이 개인정보처리방침은 시행일로부터 적용되며, 법령 및 방침에 따른
            변경내용의 추가, 삭제 및 정정이 있는 경우에는 변경사항의 시행 7일
            전부터 공지사항을 통하여 고지할 것입니다.
          </p>
          <div className="mt-4 p-4 bg-peach-50 rounded-lg">
            <p className="text-gray-700">
              <strong>시행일자:</strong> 2025년 8월 1일
              <br />
              <strong>최종 수정일:</strong> 2025년 8월 1일
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}

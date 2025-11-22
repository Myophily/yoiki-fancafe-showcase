import { Metadata } from "next";

export const metadata: Metadata = {
  title: "이용약관 | 가요이 팬카페",
  description: "가요이 팬카페의 이용약관을 확인하세요.",
};

export default function TermsOfServicePage() {
  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">이용약관</h1>

      <div className="prose prose-lg max-w-none">
        <section className="mb-8">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">
            제1조 (목적)
          </h2>
          <p className="text-gray-700 leading-relaxed">
            이 약관은 가요이 팬카페(이하 "팬카페")가 제공하는 인터넷 관련
            서비스(이하 "서비스")를 이용함에 있어 팬카페와 이용자의 권리·의무 및
            책임사항을 규정함을 목적으로 합니다.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">
            제2조 (정의)
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            이 약관에서 사용하는 용어의 정의는 다음과 같습니다.
          </p>
          <ul className="list-disc pl-6 text-gray-700 space-y-2">
            <li>
              "팬카페"라 함은 가요이 팬카페가 제공하는 커뮤니티 서비스를
              의미합니다.
            </li>
            <li>
              "이용자"라 함은 팬카페에 접속하여 이 약관에 따라 팬카페가 제공하는
              서비스를 받는 회원 및 비회원을 말합니다.
            </li>
            <li>
              "회원"이라 함은 팬카페에 회원등록을 한 자로서, 계속적으로 팬카페가
              제공하는 서비스를 이용할 수 있는 자를 말합니다.
            </li>
            <li>
              "비회원"이라 함은 회원에 가입하지 않고 팬카페가 제공하는 서비스를
              이용하는 자를 말합니다.
            </li>
          </ul>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">
            제3조 (약관의 공시 및 효력과 변경)
          </h2>
          <div className="space-y-4">
            <p className="text-gray-700 leading-relaxed">
              ① 이 약관은 팬카페에 게시하거나 기타의 방법으로 회원에게
              공지함으로써 효력이 발생합니다.
            </p>
            <p className="text-gray-700 leading-relaxed">
              ② 팬카페는 합리적인 사유가 발생할 경우에는 이 약관을 변경할 수
              있으며, 약관이 변경되는 경우 변경된 약관의 내용과 시행일을
              명시하여 현행약관과 함께 팬카페의 초기화면에 그 시행일 7일
              이전부터 시행일 후 상당한 기간 동안 공지합니다.
            </p>
          </div>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">
            제4조 (회원가입)
          </h2>
          <div className="space-y-4">
            <p className="text-gray-700 leading-relaxed">
              ① 이용자는 팬카페가 정한 가입 양식에 따라 회원정보를 기입한 후 이
              약관에 동의한다는 의사표시를 함으로써 회원가입을 신청합니다.
            </p>
            <p className="text-gray-700 leading-relaxed">
              ② 팬카페는 제1항과 같이 회원으로 가입할 것을 신청한 이용자 중 다음
              각호에 해당하지 않는 한 회원으로 등록합니다.
            </p>
            <ul className="list-disc pl-6 text-gray-700 space-y-1">
              <li>
                가입신청자가 이 약관에 의하여 이전에 회원자격을 상실한 적이 있는
                경우
              </li>
              <li>등록 내용에 허위, 기재누락, 오기가 있는 경우</li>
              <li>
                기타 회원으로 등록하는 것이 팬카페의 기술상 현저히 지장이 있다고
                판단되는 경우
              </li>
            </ul>
          </div>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">
            제5조 (서비스의 제공 및 변경)
          </h2>
          <div className="space-y-4">
            <p className="text-gray-700 leading-relaxed">
              ① 팬카페는 회원에게 아래와 같은 서비스를 제공합니다.
            </p>
            <ul className="list-disc pl-6 text-gray-700 space-y-1">
              <li>커뮤니티 게시판 서비스</li>
              <li>클로젯(패션 공유) 서비스</li>
              <li>코스 컨텐츠 서비스</li>
              <li>공지사항 및 이벤트 정보 제공</li>
              <li>
                기타 팬카페가 추가 개발하거나 다른 회사와의 제휴계약 등을 통해
                회원에게 제공하는 일체의 서비스
              </li>
            </ul>
            <p className="text-gray-700 leading-relaxed">
              ② 팬카페는 서비스를 일정범위로 분할하여 각 범위별로 이용가능시간을
              별도로 지정할 수 있습니다. 다만, 이러한 경우에는 그 내용을 사전에
              공지합니다.
            </p>
          </div>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">
            제6조 (서비스의 중단)
          </h2>
          <div className="space-y-4">
            <p className="text-gray-700 leading-relaxed">
              ① 팬카페는 컴퓨터 등 정보통신설비의 보수점검·교체 및 고장, 통신의
              두절 등의 사유가 발생한 경우에는 서비스의 제공을 일시적으로 중단할
              수 있습니다.
            </p>
            <p className="text-gray-700 leading-relaxed">
              ② 팬카페는 제1항의 사유로 서비스의 제공이 일시적으로 중단됨으로
              인하여 이용자 또는 제3자가 입은 손해에 대하여 배상하지 않습니다.
              단, 팬카페에 고의 또는 중대한 과실이 있는 경우에는 그러하지
              아니합니다.
            </p>
          </div>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">
            제7조 (회원의 의무)
          </h2>
          <div className="space-y-4">
            <p className="text-gray-700 leading-relaxed">
              ① 이용자는 다음 행위를 하여서는 안 됩니다.
            </p>
            <ul className="list-disc pl-6 text-gray-700 space-y-1">
              <li>신청 또는 변경 시 허위 내용의 등록</li>
              <li>타인의 정보 도용</li>
              <li>팬카페에 게시된 정보의 변경</li>
              <li>
                팬카페가 정한 정보 이외의 정보(컴퓨터 프로그램 등) 등의 송신
                또는 게시
              </li>
              <li>팬카페 기타 제3자의 저작권 등 지적재산권에 대한 침해</li>
              <li>
                팬카페 기타 제3자의 명예를 손상시키거나 업무를 방해하는 행위
              </li>
              <li>
                외설 또는 폭력적인 메시지, 화상, 음성, 기타 공서양속에 반하는
                정보를 팬카페에 공개 또는 게시하는 행위
              </li>
            </ul>
          </div>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">
            제8조 (저작권의 귀속 및 이용제한)
          </h2>
          <div className="space-y-4">
            <p className="text-gray-700 leading-relaxed">
              ① 팬카페가 작성한 저작물에 대한 저작권 기타 지적재산권은 팬카페에
              귀속합니다.
            </p>
            <p className="text-gray-700 leading-relaxed">
              ② 이용자는 팬카페를 이용함으로써 얻은 정보 중 팬카페에게
              지적재산권이 귀속된 정보를 팬카페의 사전 승낙 없이 복제, 송신,
              출판, 배포, 방송 기타 방법에 의하여 영리목적으로 이용하거나
              제3자에게 이용하게 하여서는 안됩니다.
            </p>
          </div>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">
            제9조 (개인정보보호)
          </h2>
          <p className="text-gray-700 leading-relaxed">
            팬카페는 이용자의 개인정보를 보호하기 위해 관련 법령에 따라
            개인정보처리방침을 수립하여 공지하고 준수합니다. 팬카페의
            개인정보처리방침은 관련 법령의 변경이나 팬카페의 내부 방침 변경
            등으로 인하여 변경될 수 있으며, 이용자는 팬카페 사이트 방문 시
            수시로 확인하시기 바랍니다.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">
            제10조 (팬카페의 의무)
          </h2>
          <div className="space-y-4">
            <p className="text-gray-700 leading-relaxed">
              ① 팬카페는 법령과 이 약관이 금지하거나 공서양속에 반하는 행위를
              하지 않으며 이 약관이 정하는 바에 따라 지속적이고, 안정적으로
              서비스를 제공하는데 최선을 다하여야 합니다.
            </p>
            <p className="text-gray-700 leading-relaxed">
              ② 팬카페는 이용자가 안전하게 인터넷 서비스를 이용할 수 있도록
              이용자의 개인정보(신용정보 포함)보호를 위한 보안 시스템을
              구축합니다.
            </p>
          </div>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">
            제11조 (회원탈퇴 및 자격 상실 등)
          </h2>
          <div className="space-y-4">
            <p className="text-gray-700 leading-relaxed">
              ① 회원은 팬카페에 언제든지 탈퇴를 신청할 수 있으며 팬카페는 즉시
              회원탈퇴를 처리합니다.
            </p>
            <p className="text-gray-700 leading-relaxed">
              ② 회원이 다음 각호의 사유에 해당하는 경우, 팬카페는 회원자격을
              제한 및 정지시킬 수 있습니다.
            </p>
            <ul className="list-disc pl-6 text-gray-700 space-y-1">
              <li>가입 신청 시에 허위 내용을 등록한 경우</li>
              <li>
                팬카페를 이용하여 구입한 재화 등의 대금, 기타 팬카페 이용에
                관련하여 회원이 부담하는 채무를 기일에 지급하지 않는 경우
              </li>
              <li>
                다른 사람의 팬카페 이용을 방해하거나 그 정보를 도용하는 등
                전자상거래 질서를 위협하는 경우
              </li>
              <li>
                팬카페를 이용하여 법령 또는 이 약관이 금지하거나 공서양속에
                반하는 행위를 하는 경우
              </li>
            </ul>
          </div>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">
            제12조 (손해배상)
          </h2>
          <p className="text-gray-700 leading-relaxed">
            팬카페는 무료로 제공되는 서비스와 관련하여 회원에게 어떠한 손해가
            발생하더라도 팬카페가 고의 또는 중과실로 인한 손해의 경우를 제외하고
            이에 대하여 책임을 부담하지 아니합니다.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">
            제13조 (면책조항)
          </h2>
          <div className="space-y-4">
            <p className="text-gray-700 leading-relaxed">
              ① 팬카페는 천재지변 또는 이에 준하는 불가항력으로 인하여 서비스를
              제공할 수 없는 경우에는 서비스 제공에 관한 책임이 면제됩니다.
            </p>
            <p className="text-gray-700 leading-relaxed">
              ② 팬카페는 회원의 귀책사유로 인한 서비스 이용의 장애에 대하여
              책임을 지지 않습니다.
            </p>
          </div>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">
            제14조 (준거법 및 재판관할)
          </h2>
          <div className="space-y-4">
            <p className="text-gray-700 leading-relaxed">
              ① 팬카페와 이용자 간에 발생한 전자상거래 분쟁에 관한 소송은
              대한민국 법을 적용하며, 본 분쟁으로 인한 소는 대한민국의 법원에
              제기합니다.
            </p>
          </div>
        </section>

        <div className="mt-8 p-4 bg-peach-50 rounded-lg">
          <p className="text-gray-700">
            <strong>시행일자:</strong> 2025년 8월 1일
            <br />
            <strong>최종 수정일:</strong> 2025년 8월 1일
          </p>
        </div>
      </div>
    </div>
  );
}

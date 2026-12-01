import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import AuthStatus from '../../components/AuthStatus';
import ServiceFooter from '../../components/ServiceFooter';

export const metadata = { title: 'Fees, cancellations and refunds | Divercity Pay' };

export default function FeesPage() {
  return <main className="info-page">
    <header className="info-header"><div className="nav"><Link href="/" className="brand" aria-label="Divercity Pay home"><span className="logo">D</span><span>Divercity<span>Pay</span></span></Link><AuthStatus/></div></header>
    <section className="info-main" aria-labelledby="fees-heading">
      <Link href="/" className="info-back"><ArrowLeft size={14} aria-hidden="true"/> Back to home</Link>
      <h1 id="fees-heading">Fees, cancellations<br/>and refunds</h1>
      <p className="info-lead">Divercity House reviews test applications for rent in Korea. A tenant enters the rent in Korean won and the landlord’s Korean bank account. All card charges and payouts are simulated.</p>
      <div className="info-panel">
        <div className="info-row"><h2>What you pay today</h2><div><p>For example, if your monthly rent is ₩750,000, the test service fee is ₩0 and <strong>your card is charged ₩0</strong>. The landlord receives ₩0. Continue paying your rent through your usual arrangement.</p><p>Live fees, card eligibility and payout timing will be published once arrangements with financial partners are confirmed.</p></div></div>
        <div className="info-row"><h2>What happens after submission?</h2><p>Your signed-in submission creates a review request. Use the reference in <Link href="/applications">My applications</Link> to find the decision or a request for changes. An approval or simulated receipt does not settle your rent.</p></div>
        <div className="info-row" id="cancellations"><h2>How to cancel</h2><p>Open your application while its status is <strong>Under review</strong> or <strong>Changes requested</strong>. Select <strong>Cancel application</strong> and confirm. The record stays in your history. For a completed review or a deletion request, <Link href="/contact">contact support</Link> with your application reference.</p></div>
        <div className="info-row" id="refunds"><h2>Refunds</h2><p>No funds are collected in the test service, so there is no amount to refund. If you see an unexpected charge, contact your card issuer and <Link href="/contact">email our support team</Link>. Share only the application reference. Live refund terms will be provided before real payments open.</p></div>
      </div>
      <details className="fee-korean" lang="ko"><summary>한국어 안내 · 수수료와 취소·환불</summary><p>다이버시티하우스가 외국인 임차인의 한국 월세 신청을 검토하는 테스트 서비스입니다. 월세 75만 원을 입력해도 테스트 이용료, 카드 청구액, 임대인 지급액은 모두 0원입니다. 실제 월세는 기존 방법으로 납부해 주세요.</p><p>심사 대기 또는 보완 요청 상태라면 신청 상세에서 취소할 수 있습니다. 취소 후에도 접수 이력은 남습니다. 수납된 금액이 없어 테스트 신청의 환불액은 0원입니다. 신청번호로 <Link href="/contact">서비스 문의</Link>가 가능합니다.</p></details>
    </section>
    <ServiceFooter/>
  </main>;
}

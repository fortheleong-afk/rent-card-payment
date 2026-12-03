'use client';

import Link from 'next/link';
import { useState } from 'react';
import { supabase } from '../../../lib/supabase';
import { expectedEntries, movementLabel, readStatement, reconcile, statementText, type TestOrder } from '../../../lib/test-reconciliation';

type QueuePage = {rows: {id: string; application_number: string | null}[]; counts: {all: number}};
async function loadOrders() {
  const orders: TestOrder[] = [];
  const seen = new Set<string>();
  let count: number | undefined;
  for (let page = 0; ; page++) {
    const response = await supabase.rpc('admin_application_queue', {p_page: page, p_queue: 'all', p_search: '', p_sort: 'oldest'});
    if (response.error || !response.data) throw new Error('관리자 권한과 연결 상태를 확인해 주세요.');
    const batch: QueuePage = response.data;
    count ??= batch.counts.all;
    if (batch.counts.all !== count || batch.rows.some(row => seen.has(row.id))) throw new Error('조회 중 신청 목록이 변경됐습니다. 다시 비교해 주세요.');
    const refs = new Map(batch.rows.map(row => [row.id, row.application_number || row.id]));
    for (const row of batch.rows) seen.add(row.id);
    if (batch.rows.length) {
      const result = await supabase.from('payment_orders')
        .select('application_id,rent_amount,total_amount,payment_status,payout_status')
        .eq('mode', 'test').eq('currency', 'KRW').in('application_id', Array.from(refs.keys()));
      if (result.error) throw new Error('테스트 주문을 조회하지 못했습니다. 다시 시도해 주세요.');
      for (const order of result.data) orders.push({...order, reference: refs.get(order.application_id)!});
    }
    if (seen.size === count) return orders;
    if (!batch.rows.length) throw new Error('신청 목록이 변경됐습니다. 다시 시도해 주세요.');
  }
}

const examples: TestOrder[] = ['SAMPLE-01','SAMPLE-02','SAMPLE-03'].map(reference => ({
  reference, total_amount: 750000, rent_amount: 750000, payment_status: 'paid', payout_status: 'completed',
}));
const sampleEntries = expectedEntries(examples).filter(row => !(row.reference === 'SAMPLE-01' && row.kind === 'payout'));
const exampleText = statementText([...sampleEntries.map(row => row.reference === 'SAMPLE-02' && row.kind === 'payment' ? {...row, amount: 740000} : row),
  {reference: 'SAMPLE-03', kind: 'payout', amount: 750000}]);
const won = (amount: number) => amount.toLocaleString('ko-KR') + '원';

export default function Reconciliation() {
  const [source, setSource] = useState<'orders'|'example'>('orders');
  const [statement, setStatement] = useState(statementText([]));
  const [result, setResult] = useState<{orders: number; entries: number; differences: ReturnType<typeof reconcile>}>();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function compare(template = false) {
    setBusy(true); setError(''); setResult(undefined);
    try {
      const actual = template ? [] : readStatement(statement);
      const orders = source === 'example' ? examples : await loadOrders();
      if (template) setStatement(statementText(expectedEntries(orders)));
      else setResult({orders: orders.length, entries: actual.length, differences: reconcile(orders, actual)});
    } catch (e) { setError(e instanceof Error ? e.message : '대사에 실패했습니다.'); }
    finally { setBusy(false); }
  }
  return <section className="work-sheet" aria-labelledby="reconciliation">
    <h2 id="reconciliation">테스트 거래 대사</h2>
    <p>현재 테스트 주문의 결제·환불·지급 완료 금액을 가상 파트너 명세와 비교합니다. 초기화한 주문은 현재 회차만 비교합니다.</p>
    <fieldset disabled={busy} className="work-edit-fields">
      <label>비교 대상 <select value={source} onChange={e => {
        const sample = e.target.value === 'example';
        setSource(sample ? 'example' : 'orders'); setStatement(sample ? exampleText : statementText([])); setResult(undefined); setError('');
      }}><option value="orders">저장된 테스트 주문 전체</option><option value="example">예제 3건으로 연습</option></select></label>
      <label htmlFor="partner-statement">가상 파트너 명세 (CSV)</label>
      <p id="statement-help">한 줄에 신청번호, 거래 종류(payment · payout · refund), 원 단위 금액을 입력하세요. 같은 거래가 두 번 기재됐다면 두 줄 모두 유지하세요.</p>
      <textarea id="partner-statement" rows={7} value={statement} maxLength={1000000} spellCheck={false} aria-describedby="statement-help"
        onChange={e => {setStatement(e.target.value); setResult(undefined); setError('');}}/>
      <div className="work-dialog-actions">
        <button type="button" className="work-button work-button-primary" onClick={() => compare()}>{busy ? '조회 중…' : '차이 확인'}</button>
        <button type="button" className="work-button" onClick={() => compare(true)}>내부 기준으로 명세 채우기</button>
      </div>
    </fieldset>
    {error && <p className="work-error" role="alert">{error}</p>}
    {result && <div role="status"><p>테스트 주문 {result.orders}건 · 명세 {result.entries}행 · <strong>차이 {result.differences.length}건</strong></p>
      {result.differences.length > 0 && <ul>{result.differences.map(row => <li key={row.reference + row.kind}>
        {source === 'orders' ? <Link href={'/admin?queue=all&q=' + encodeURIComponent(row.reference)}>{row.reference}</Link> : row.reference}
        {' · '}{movementLabel[row.kind]} · <strong>{row.reasons.join(' / ')}</strong><br/>
        내부 {row.expected === null ? '기록 없음' : won(row.expected)} · 외부 {row.amounts.length ? row.amounts.map(won).join(' + ') : '기록 없음'}
      </li>)}</ul>}
    </div>}
  </section>;
}

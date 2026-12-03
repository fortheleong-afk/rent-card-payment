// A statement describes settled movements in the current simulator cycle.
// Reset starts a new cycle; failed attempts and pending transfers have no settled amount.
export type TestOrder = {
  reference: string; rent_amount: number; total_amount: number;
  payment_status: string; payout_status: string;
};
type Movement = 'payment' | 'payout' | 'refund';
type Entry = { reference: string; kind: Movement; amount: number };
const headings = 'application_number,type,amount_krw';
export const movementLabel = { payment: '결제', payout: '지급', refund: '환불' };

export function expectedEntries(orders: TestOrder[]): Entry[] {
  const entries: Entry[] = [];
  for (const order of orders) {
    const reference = order.reference;
    if (['paid', 'refunded'].includes(order.payment_status)) entries.push({reference, kind: 'payment', amount: order.total_amount});
    if (order.payment_status === 'refunded') entries.push({reference, kind: 'refund', amount: order.total_amount});
    if (order.payout_status === 'completed') entries.push({reference, kind: 'payout', amount: order.rent_amount});
  }
  return entries;
}

export function statementText(rows: Entry[]) {
  return [headings, ...rows.map(row => [row.reference, row.kind, row.amount].join(','))].join('\n');
}

export function readStatement(text: string): Entry[] {
  if (text.length > 1_000_000) throw new Error('명세는 1 MB 이하로 입력해 주세요.');
  const [header, ...lines] = text.trim().split(/\r?\n/);
  if (header.trim() !== headings) throw new Error('첫 줄에 ' + headings + '를 입력해 주세요.');
  return lines.flatMap((line, index) => {
    if (!line.trim()) return [];
    const cells = line.split(',').map(cell => cell.trim());
    const [reference, kind, amount] = cells;
    if (cells.length !== 3 || !/^[a-zA-Z0-9_-]{1,80}$/.test(reference) ||
      !['payment','payout','refund'].includes(kind) || !/^\d{1,10}$/.test(amount) || Number(amount) < 1) {
      throw new Error((index + 2) + '행의 신청번호, 거래 종류 또는 원화 금액을 확인해 주세요.');
    }
    return [{reference, kind: kind as Movement, amount: Number(amount)}];
  });
}

export function reconcile(orders: TestOrder[], statement: Entry[]) {
  type Group = {reference: string; kind: Movement; expected: number | null; amounts: number[]};
  const groups = new Map<string, Group>();
  function group(entry: Entry) {
    const key = entry.reference + ':' + entry.kind;
    const value = groups.get(key) ?? {reference: entry.reference, kind: entry.kind, expected: null, amounts: []};
    groups.set(key, value);
    return value;
  }
  for (const entry of expectedEntries(orders)) group(entry).expected = entry.amount;
  for (const entry of statement) group(entry).amounts.push(entry.amount);
  return Array.from(groups.values()).flatMap(row => {
    const reasons: string[] = [];
    if (row.expected === null) reasons.push('내부 완료 기록 없음');
    if (!row.amounts.length) reasons.push('외부 명세 누락');
    if (row.amounts.length > 1) reasons.push('외부 명세 중복');
    if (row.expected !== null && row.amounts.some(amount => amount !== row.expected)) reasons.push('금액 불일치');
    return reasons.length ? [{...row, reasons}] : [];
  });
}

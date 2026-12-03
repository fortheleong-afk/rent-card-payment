import { supabase } from './supabase';
import { reportOperationError } from './operation-errors';

import { leaseTypeFromName, matchesLeaseType, maxLeaseBytes } from './lease-format';

export async function checkLeaseFile(file: File): Promise<string> {
  if (file.size < 1 || file.size > maxLeaseBytes) return 'Choose a file up to 10 MB.';
  if (leaseTypeFromName(file.name) !== file.type) return 'Choose a PDF, JPG or PNG with the matching filename extension.';
  try {
    const header = new Uint8Array(await file.slice(0, 8).arrayBuffer());
    return matchesLeaseType(header, file.type)
      ? '' : 'The file contents do not match its format. Choose a valid PDF, JPG or PNG.';
  } catch {
    return 'We could not read this file. Choose it again.';
  }
}

export async function leaseObjectPath(userId: string, applicationId: string, file: File) {
  const digest = await crypto.subtle.digest('SHA-256', await file.arrayBuffer());
  const hash = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
  const extension = file.type === 'application/pdf' ? 'pdf' : file.type === 'image/png' ? 'png' : 'jpg';
  return `${userId}/${applicationId}/${hash}.${extension}`;
}
export class LeaseVerificationError extends Error {}

async function verifyStoredLease(path: string, name: string, mode: 'check' | 'preview' | 'download', en: boolean) {
  const { data } = await supabase.auth.getSession();
  if (!data.session) throw new Error(en ? 'Sign in again to check the contract.' : '다시 로그인한 뒤 계약서를 확인해 주세요.');
  const response = await fetch('/api/contracts/verify', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + data.session.access_token, 'Content-Type': 'application/json' },
    body: JSON.stringify({ path, name, mode }), cache: 'no-store',
  });
  const body = await response.json();
  if (response.ok && body.code === 'verified') return body;
  if (body.code === 'replace') throw new LeaseVerificationError(en
    ? 'Choose a new, readable PDF, JPG or PNG. Re-export the document without a password or take a new photo.'
    : '파일을 읽을 수 없습니다. 신청자에게 보완을 요청해 암호 없는 PDF 또는 새 JPG·PNG 사진을 받아 주세요.');
  if (body.code === 'unavailable') throw new Error(en ? 'The file is missing or inaccessible to this account.' : '파일이 없거나 접근 권한이 없습니다.');
  throw new Error(en ? 'Could not verify this contract. Sign in and try again.' : '계약서를 확인하지 못했습니다. 다시 로그인한 뒤 시도해 주세요.');
}

export async function checkStoredLease(path: string, name: string) {
  await verifyStoredLease(path, name, 'check', true);
}

export async function uploadCheckedLease(path: string, file: File) {
  const { error } = await supabase.storage.from('contract-documents').upload(path, file, {contentType: file.type, upsert: false});
  if (error && !/already exists|duplicate/i.test(error.message)) throw error;
  await checkStoredLease(path, file.name);
}

export type ContractLink = { url: string; fileName: string; expiresIn: number };
export async function createContractLink(path: string | null, fileName?: string | null, options: {locale?: 'en' | 'ko'; download?: boolean} = {}): Promise<ContractLink> {
  const en = options.locale === 'en';
  if (!path) throw new Error(en ? 'No lease contract is attached.' : '계약서 파일 경로가 없습니다.');
  const name = fileName || path.split('/').pop() || 'contract';
  try {
    const result = await verifyStoredLease(path, name, options.download ? 'download' : 'preview', en);
    if (typeof result.url !== 'string') throw new Error(en ? 'Try opening the file again.' : '파일을 다시 열어 주세요.');
    return { url: result.url, fileName: name, expiresIn: 300 };
  } catch (error) {
    reportOperationError('contract_link');
    throw error;
  }
}

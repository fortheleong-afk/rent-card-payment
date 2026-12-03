export const maxLeaseBytes = 10 * 1024 * 1024;

const formats = {
  'application/pdf': [37, 80, 68, 70, 45],
  'image/jpeg': [255, 216, 255],
  'image/png': [137, 80, 78, 71, 13, 10, 26, 10],
};

export function matchesLeaseType(bytes: Uint8Array, type: string) {
  const header = formats[type as keyof typeof formats];
  return Boolean(header && header.every((byte, index) => bytes[index] === byte));
}

export function leaseTypeFromName(name: string) {
  const extension = name.split('.').pop()?.toLowerCase();
  if (extension === 'pdf') return 'application/pdf';
  if (extension === 'jpg' || extension === 'jpeg') return 'image/jpeg';
  if (extension === 'png') return 'image/png';
  return null;
}

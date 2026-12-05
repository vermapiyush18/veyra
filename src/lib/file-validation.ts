export const ALLOWED_ATTACHMENT_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
  'text/plain',
  'text/csv',
] as const;

export function isAllowedAttachmentType(mime: string): boolean {
  return (ALLOWED_ATTACHMENT_TYPES as readonly string[]).includes(mime);
}

export function hasAllowedAttachmentSignature(bytes: Uint8Array, mime: string): boolean {
  const at = (offset: number, value: string) =>
    value.split('').every((character, index) => bytes[offset + index] === character.charCodeAt(0));

  if (mime === 'image/jpeg') return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (mime === 'image/png') return at(0, '\x89PNG\r\n\x1a\n');
  if (mime === 'image/webp') return at(0, 'RIFF') && at(8, 'WEBP');
  if (mime === 'application/pdf') return at(0, '%PDF-');
  if (mime === 'text/plain' || mime === 'text/csv') {
    if (bytes.includes(0)) return false;
    try {
      new TextDecoder('utf-8', { fatal: true }).decode(bytes);
      return true;
    } catch {
      return false;
    }
  }
  return false;
}

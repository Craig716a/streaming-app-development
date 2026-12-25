import { useEffect } from 'react';
import { applyHeadToDocument } from '@/lib/seo/dom';

export const siteUrl = () => (typeof window === 'undefined' ? '' : window.location.origin);

export default function Seo({ page }) {
  const signature = JSON.stringify(page);
  useEffect(() => {
    if (!signature) return;
    applyHeadToDocument(JSON.parse(signature));
  }, [signature]);
  return null;
}

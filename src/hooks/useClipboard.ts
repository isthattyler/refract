import { useState, useCallback } from 'react';
import { useAppStore } from '@/stores/app-store';

export function useClipboard() {
  const [copied, setCopied] = useState(false);
  const setCopiedIndex = useAppStore((state) => state.setCopiedIndex);

  const copy = useCallback(async (text: string, index?: number) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      if (index !== undefined) {
        setCopiedIndex(index);
      }
      setTimeout(() => {
        setCopied(false);
        if (index !== undefined) {
          setCopiedIndex(null);
        }
      }, 2000);
      return true;
    } catch (error) {
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = text;
      textArea.style.position = 'fixed';
      textArea.style.left = '-999999px';
      document.body.appendChild(textArea);
      textArea.select();
      try {
        document.execCommand('copy');
        setCopied(true);
        if (index !== undefined) {
          setCopiedIndex(index);
        }
        setTimeout(() => {
          setCopied(false);
          if (index !== undefined) {
            setCopiedIndex(null);
          }
        }, 2000);
        return true;
      } catch {
        return false;
      } finally {
        document.body.removeChild(textArea);
      }
    }
  }, [setCopiedIndex]);

  return { copied, copy };
}

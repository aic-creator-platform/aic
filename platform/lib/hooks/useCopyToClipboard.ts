'use client';
/* AIC Creator Platform: copy text, and say so for two seconds (the "Copied" state of a copy button). */
import { useCallback, useEffect, useRef, useState } from 'react';
import { copyText } from '@/lib/client/files';

export const COPY_FAIL = "That didn't copy. Select the link and copy it yourself.";

/** `copy(text)` resolves to whether it copied; `copied` is true for `ms` after a copy that worked */
export function useCopyToClipboard(ms = 2000): { copied: boolean; copy: (text: string) => Promise<boolean> } {
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const copy = useCallback(
    async (text: string) => {
      const ok = await copyText(text);
      if (ok) {
        setCopied(true);
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setCopied(false), ms);
      }
      return ok;
    },
    [ms],
  );
  return { copied, copy };
}

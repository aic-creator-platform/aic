/* AIC Creator Platform: the Instagram and Facebook marks on media cards, rows and the video drawer, drawn in the
   icon set's 1.6 stroke so they sit with the sprite's icons. */
import { PLATFORM_LABEL, type MediaPlatform } from '@/lib/media';

export function PlatformIcon({ platform, label = false }: { platform: MediaPlatform; label?: boolean }) {
  return (
    <span className="m-platform" data-platform={platform}>
      <svg className="a-svg" viewBox="0 0 24 24" aria-hidden="true">
        {platform === 'instagram' ? (
          <>
            <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
            <circle cx="12" cy="12" r="4" />
            <circle cx="17.2" cy="6.8" r="0.6" fill="currentColor" />
          </>
        ) : (
          <path d="M14 21v-7.5h2.6l.4-3H14V8.7c0-.9.3-1.5 1.5-1.5H17V4.5c-.3 0-1.2-.1-2.3-.1-2.3 0-3.7 1.4-3.7 3.9v2.2H8.5v3H11V21" />
        )}
      </svg>
      {label ? <span>{PLATFORM_LABEL[platform]}</span> : <span className="sr-only">{PLATFORM_LABEL[platform]}</span>}
    </span>
  );
}

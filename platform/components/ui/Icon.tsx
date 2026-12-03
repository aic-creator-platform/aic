/* AIC Creator Platform: one icon from the inline sprite (components/chrome/Sprite.tsx), i-<name>. */
export function Icon({ name, className = 'a-svg' }: { name: string; className?: string }) {
  return (
    <svg className={className} aria-hidden="true">
      <use href={'#' + name} />
    </svg>
  );
}

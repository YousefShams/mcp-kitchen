import type { RecipeObject } from '../types.ts';
import { OBJECT_ICON_KIND } from '../types.ts';

const hrefCache = new Map<string, string>();

function svgHref(source: string, foreground = '#1a1a1a'): string {
  const key = `${foreground}\0${source}`;
  const cached = hrefCache.get(key);
  if (cached) return cached;
  const colored = source.replace(/currentColor/gi, foreground);
  const href = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(colored)}`;
  hrefCache.set(key, href);
  return href;
}

export function RecipeObjectIcon({ object, size = 72 }: { object: RecipeObject; size?: number }) {
  if (object.icon.kind === OBJECT_ICON_KIND.emoji) {
    return (
      <span
        className="object-icon"
        style={{ display: 'block', width: size, height: size, fontSize: size * 0.72, lineHeight: `${size}px`, textAlign: 'center' }}
        aria-hidden
      >
        {object.icon.value}
      </span>
    );
  }

  return (
    <img
      src={svgHref(object.icon.value)}
      alt=""
      width={size}
      height={size}
      className="object-icon"
      draggable={false}
    />
  );
}

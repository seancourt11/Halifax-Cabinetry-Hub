import type { CSSProperties } from "react";
import { ResponsiveImg } from "@/components/responsive-img";

type Props = {
  src: string;
  alt: string;
  className: string;
  sizes?: string;
  width?: number;
  height?: number;
};

const HEIGHT = /(?:^|\s)h-\[([^\]]+)\]/;
const MIN_HEIGHT = /(?:^|\s)min-h-\[([^\]]+)\]/;

/** The hero box is in the element style, so it does not wait on the stylesheet. */
function frameStyle(className: string): CSSProperties {
  const height = className.match(HEIGHT)?.[1];
  const minHeight = className.match(MIN_HEIGHT)?.[1];
  if (!height && !minHeight) {
    return { width: "100%", height: "100%", objectFit: "cover" };
  }
  return {
    width: "100%",
    ...(height ? { height } : {}),
    ...(minHeight ? { minHeight } : {}),
    objectFit: "cover",
  };
}

export function HeroPhoto({ src, alt, className, sizes = "100vw", width, height }: Props) {
  return (
    <ResponsiveImg
      src={src}
      alt={alt}
      sizes={sizes}
      width={width}
      height={height}
      className={className}
      style={frameStyle(className)}
      fetchPriority="high"
      loading="eager"
      decoding="async"
    />
  );
}

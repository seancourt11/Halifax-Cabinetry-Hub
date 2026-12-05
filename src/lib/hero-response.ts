const IMAGE_PRELOAD = /<link rel="preload" as="image"[^>]*>/i;
const VIEWPORT =
  /<meta name="viewport" content="width=device-width, initial-scale=1"\s*\/?>/;

function attr(tag: string, name: string): string | undefined {
  const match = tag.match(new RegExp(`\\b${name}="([^"]*)"`, "i"));
  return match?.[1];
}

function quoted(value: string) {
  return `"${value.replaceAll("\\", "\\\\").replaceAll('"', '\\"')}"`;
}

/** Early image hint. imagesrcset is quoted so its commas are not extra Link headers. */
export function heroLinkHeader(tag: string): string | null {
  const href = attr(tag, "href");
  if (!href || href.startsWith("http:") || href.startsWith("https:") || href.startsWith("//")) {
    return null;
  }
  const srcset = attr(tag, "imagesrcset") ?? attr(tag, "imageSrcSet");
  const sizes = attr(tag, "imagesizes") ?? attr(tag, "imageSizes");
  const type = attr(tag, "type");
  const parts = [`<${href}>`, `rel="preload"`, `as="image"`, `fetchpriority="high"`];
  if (srcset) parts.push(`imagesrcset=${quoted(srcset)}`);
  if (sizes) parts.push(`imagesizes=${quoted(sizes)}`);
  if (type) parts.push(`type=${quoted(type)}`);
  return parts.join("; ");
}

/**
 * Ask the browser for the hero before the route's JavaScript.
 * Module preloads stay on the page so hydration still works, at a lower priority
 * than the photo.
 */
export function prioritizeLcpImage(html: string): { html: string; link: string | null } {
  let out = html.replace(
    /<link\b(?![^>]*\bfetchpriority=)([^>]*\brel="modulepreload"[^>]*)>/gi,
    "<link fetchpriority=\"low\"$1>",
  );
  out = out.replace(
    /<script\b(?![^>]*\bfetchpriority=)([^>]*\btype="module"[^>]*\bsrc=)/gi,
    (_full, rest: string) =>
      `<script fetchpriority="low"${rest.replace(/\sasync(?:=(?:"[^"]*"|'[^']*'|[^\s>]*))?/gi, "")}`,
  );

  const match = out.match(IMAGE_PRELOAD);
  if (!match) return { html: out, link: null };
  const tag = match[0];
  out = out.replace(tag, "");
  const viewport = out.match(VIEWPORT);
  if (viewport) {
    out = out.replace(viewport[0], `${viewport[0]}${tag}`);
  } else {
    out = out.replace("<head>", `<head>${tag}`);
  }
  return { html: out, link: heroLinkHeader(tag) };
}

export async function promoteHeroImage(response: Response): Promise<Response> {
  if (response.status >= 300 && response.status < 400) return response;
  const type = response.headers.get("content-type") ?? "";
  if (!type.includes("text/html") || response.body == null) return response;

  const html = await response.text();
  const next = prioritizeLcpImage(html);
  const headers = new Headers(response.headers);
  headers.delete("content-length");
  headers.delete("content-encoding");
  if (next.link) headers.append("Link", next.link);
  return new Response(next.html, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

import 'server-only';
import { marked } from 'marked';
import sanitizeHtml from 'sanitize-html';

marked.setOptions({ gfm: true, breaks: false });

/** Markdown written in the admin -> safe HTML (no scripts, no event handlers). */
export function renderMarkdown(md: string): string {
  const html = marked.parse(md || '', { async: false }) as string;
  return sanitizeHtml(html, {
    allowedTags: sanitizeHtml.defaults.allowedTags.concat(['img', 'h1', 'h2', 'h3', 'h4', 'figure', 'figcaption', 'iframe']),
    allowedAttributes: {
      a: ['href', 'title', 'target', 'rel'],
      img: ['src', 'alt', 'title', 'width', 'height', 'loading'],
      iframe: ['src', 'width', 'height', 'allow', 'allowfullscreen', 'title', 'loading'],
      '*': ['id'],
    },
    allowedIframeHostnames: ['www.youtube.com', 'www.youtube-nocookie.com', 'player.vimeo.com', 'www.google.com'],
    transformTags: {
      img: (tag, attribs) => ({ tagName: 'img', attribs: { ...attribs, loading: 'lazy' } }),
      a: (tag, attribs) => ({ tagName: 'a', attribs: /^https?:\/\//.test(attribs.href || '') ? { ...attribs, target: '_blank', rel: 'noopener' } : attribs }),
    },
  });
}

/** Rough reading time for blog posts */
export function readingTime(md: string) {
  return Math.max(1, Math.round((md || '').split(/\s+/).length / 220));
}

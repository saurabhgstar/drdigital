import 'server-only';
import React from 'react';
import * as cheerio from 'cheerio';

/**
 * Turns admin-pasted snippets (Google Analytics, Tag Manager, Meta Pixel, verification tags…)
 * into real React elements so they can be placed inside <head> or the <body>.
 * Supported top-level tags: script, noscript, meta, link, style, iframe/div (body only).
 */
const ATTR_MAP: Record<string, string> = { class: 'className', crossorigin: 'crossOrigin', 'http-equiv': 'httpEquiv', charset: 'charSet', referrerpolicy: 'referrerPolicy', nomodule: 'noModule', frameborder: 'frameBorder', allowfullscreen: 'allowFullScreen' };

function attrs(el: any) {
  const out: Record<string, any> = {};
  for (const [k, v] of Object.entries<string>(el.attribs || {})) {
    if (k === 'style') continue;
    const key = ATTR_MAP[k] || k;
    out[key] = v === '' && ['async', 'defer', 'nomodule', 'allowfullscreen'].includes(k) ? true : v;
  }
  return out;
}

export function snippetToElements(code: string, where: 'head' | 'body'): React.ReactNode[] {
  if (!code || !code.trim()) return [];
  const $ = cheerio.load(code, null, false);
  const nodes: React.ReactNode[] = [];
  $.root().children().each((i, el: any) => {
    const tag = String(el.tagName || '').toLowerCase();
    const inner = $(el).html() || '';
    const key = `${where}-${i}`;
    if (tag === 'script') nodes.push(<script key={key} {...attrs(el)} dangerouslySetInnerHTML={inner.trim() ? { __html: inner } : undefined} />);
    else if (tag === 'style') nodes.push(<style key={key} dangerouslySetInnerHTML={{ __html: inner }} />);
    else if (tag === 'meta' || tag === 'link') nodes.push(React.createElement(tag, { key, ...attrs(el) }));
    else if (tag === 'noscript') nodes.push(<noscript key={key} dangerouslySetInnerHTML={{ __html: inner }} />);
    else if (where === 'body') nodes.push(<div key={key} dangerouslySetInnerHTML={{ __html: $.html(el) }} />);
  });
  return nodes;
}

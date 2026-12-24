/** Public address of the site. Ignores the temporary *.hostingersite.com address that was used before launch. */
export const CANONICAL_URL = 'https://drdigitalads.com';
export function publicSiteUrl() {
  const env = (process.env.PUBLIC_SITE_URL || '').trim().replace(/\/$/, '');
  return env && !/hostingersite\.com/i.test(env) ? env : CANONICAL_URL;
}

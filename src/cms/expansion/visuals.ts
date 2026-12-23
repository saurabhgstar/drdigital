/** Which on-brand illustration (public/illustrations/<theme>.svg) suits each page. Admins can replace any of them with a photo. */
import { SERVICES } from './services';

const BY_GROUP: Record<string, string> = {
  SEO: 'seo', 'AI Search': 'ai', PPC: 'ads', Social: 'social', 'Web Development': 'web', 'eCommerce Growth': 'ecommerce',
  'Content & Creative': 'content', 'Brand & Reputation': 'reviews', 'Email & Automation': 'email', 'Analytics & CRO': 'analytics',
  'Lead Generation': 'leads', 'Agency Support': 'team', 'Creative, Design & Video': 'design', 'PR & Media Marketing': 'pr',
};
const BY_SERVICE: Record<string, string> = {
  'local-seo': 'local', 'technical-seo': 'technical', 'seo-audit': 'technical', 'ecommerce-seo': 'ecommerce', 'shopify-seo': 'ecommerce',
  'on-page-seo': 'content', 'international-seo': 'globe', 'youtube-display-ads': 'video', 'shopify-development': 'ecommerce',
  'ecommerce-website-development': 'ecommerce', 'landing-page-design': 'cro', 'conversion-rate-optimization': 'cro', 'video-marketing': 'video',
  'digital-pr': 'pr', 'video-production-editing': 'video', 'social-media-video-editing': 'video', 'reels-shorts-creation': 'video', 'youtube-video-editing': 'video', 'promotional-videos': 'video', 'explainer-corporate-videos': 'video', 'motion-graphics-animation': 'video', 'influencer-marketing': 'social', 'influencer-outreach': 'social', 'online-reputation-management': 'reviews', 'brand-reputation': 'reviews', 'product-image-editing': 'ecommerce', 'presentation-design': 'analytics', 'whatsapp-marketing': 'email', ppc: 'ads', 'social-media': 'social', 'web-design': 'web', 'link-building': 'seo',
};
const BY_PAGE: Record<string, string> = {
  services: 'process', about: 'team', team: 'team', careers: 'team', 'our-process': 'process', 'case-studies': 'analytics', results: 'analytics',
  testimonials: 'reviews', faqs: 'content', resources: 'content', 'resources/glossary': 'content', 'resources/guides': 'content', tools: 'technical',
  contact: 'leads', 'request-proposal': 'leads', 'marketplace/contact': 'marketplace', 'academy/contact': 'academy',
};

export function themeFor(slug: string): string | null {
  if (BY_PAGE[slug]) return BY_PAGE[slug];
  const [top, rest] = [slug.split('/')[0], slug.split('/').slice(1).join('/')];
  if (top === 'services' && rest) {
    if (BY_SERVICE[rest]) return BY_SERVICE[rest];
    const row = SERVICES.find((s) => s.slug === rest);
    return row ? BY_GROUP[row.group] || 'seo' : 'seo';
  }
  if (top === 'marketplace') return /ppc|ads/.test(rest) ? 'ads' : 'marketplace';
  if (top === 'locations') return 'globe';
  if (top === 'industries') return 'industry';
  if (top === 'academy') return 'academy';
  return null;
}
export const illustration = (theme: string) => `/illustrations/${theme}.svg`;

/** "Why work with us" block added to service and marketplace pages. Only claims the business already makes elsewhere on the site. */
export function whySection(theme: string) {
  return {
    bg: 'white', eyebrow: 'Why Dr. Digital Ads', heading: 'A partner that keeps things clear',
    text: 'Strategy, execution and reporting from one team, with one person who knows your account.',
    bullets: [
      { text: 'Free analysis report within 24 hours of your enquiry' },
      { text: 'One dedicated account manager for every channel' },
      { text: 'Certified Google & Meta Ads specialists' },
      { text: 'Monthly reports and a client dashboard you can log in to' },
      { text: 'Scope and pricing agreed in writing before work starts' },
    ],
    buttonText: 'Get a Free Proposal →', buttonLink: '/contact', image: illustration(theme === 'team' ? 'process' : 'team'), imageSide: 'left', videoUrl: '',
  };
}

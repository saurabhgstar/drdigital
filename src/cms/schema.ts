/**
 * Section registry shared by the admin editor (client) and the website renderer (server).
 * Every section on a page is { id, type, data }. Admin forms are generated from these field lists,
 * so adding a section type here + a renderer in Sections.tsx is all a developer ever needs to do.
 */

export type FieldType = 'text' | 'textarea' | 'markdown' | 'image' | 'url' | 'select' | 'list' | 'toggle';

export interface Field {
  key: string;
  label: string;
  type: FieldType;
  help?: string;
  options?: { value: string; label: string }[];
  fields?: Field[]; // for lists
  itemLabel?: string; // for lists
}

export interface SectionDef {
  type: string;
  label: string;
  description: string;
  fields: Field[];
  defaults: Record<string, any>;
}

export interface Section {
  id: string;
  type: string;
  data: Record<string, any>;
  hidden?: boolean;
}

export const ICONS = ['chart', 'search', 'dollar', 'cart', 'chat', 'monitor', 'link', 'pen', 'shield', 'clock', 'eye', 'trend', 'sparkle', 'phone', 'mail', 'check', 'users', 'map', 'star', 'bolt', 'mobile'] as const;
const iconOptions = ICONS.map((i) => ({ value: i, label: i }));
const bgOptions = [
  { value: 'white', label: 'White' },
  { value: 'light', label: 'Light grey-blue' },
  { value: 'dark', label: 'Dark navy' },
  { value: 'blue', label: 'Brand blue' },
];

const T = (key: string, label: string, help?: string): Field => ({ key, label, type: 'text', help });
const TA = (key: string, label: string, help?: string): Field => ({ key, label, type: 'textarea', help });
const IMG = (key: string, label: string, help?: string): Field => ({ key, label, type: 'image', help });
const URL_ = (key: string, label: string): Field => ({ key, label, type: 'url' });
const BG: Field = { key: 'bg', label: 'Background', type: 'select', options: bgOptions };
const head = [T('eyebrow', 'Small label above heading'), T('heading', 'Heading'), TA('text', 'Intro text')];

export const SECTIONS: SectionDef[] = [
  {
    type: 'hero', label: 'Hero (top of page)', description: 'Big heading, text, buttons and optional image or stats card.',
    fields: [
      T('eyebrow', 'Small badge text'), T('heading', 'Heading'), T('highlight', 'Highlighted words (blue, after heading)'), TA('text', 'Text'),
      T('primaryText', 'Main button text'), URL_('primaryLink', 'Main button link'), T('secondaryText', 'Second button text'), URL_('secondaryLink', 'Second button link'),
      { key: 'breadcrumb', label: 'Show breadcrumb', type: 'toggle' },
      IMG('image', 'Image (optional)', 'Leave empty to show the visual chosen below'),
      { key: 'visual', label: 'Visual when there is no image', type: 'select', options: [{ value: 'card', label: 'Stats card' }, { value: 'growth', label: 'Growth dashboard illustration' }] },
      T('cardTitle', 'Stats card label'), T('cardValue', 'Stats card big number'),
      { key: 'cardStats', label: 'Stats card mini numbers', type: 'list', itemLabel: 'stat', fields: [T('value', 'Value'), T('label', 'Label')] },
      { key: 'badges', label: 'Review badges under buttons', type: 'list', itemLabel: 'badge', fields: [T('value', 'Value e.g. 150+'), T('label', 'Label e.g. Google reviews')] },
      { key: 'bullets', label: 'Checklist card (used instead of stats card when filled)', type: 'list', itemLabel: 'point', fields: [T('text', 'Point')] },
      BG,
    ],
    defaults: { bg: 'light', heading: 'Your heading', text: '', primaryText: 'Get Free Proposal', primaryLink: '/contact', badges: [], cardStats: [], bullets: [] },
  },
  {
    type: 'logos', label: 'Client logos strip', description: 'Client logos. With 4 or more logo images they scroll as a slider.',
    fields: [T('title', 'Small title'), { key: 'items', label: 'Logos', type: 'list', itemLabel: 'logo', fields: [T('name', 'Name'), IMG('image', 'Logo image (optional)')] }],
    defaults: { title: 'Trusted by growing brands worldwide', items: [] },
  },
  {
    type: 'badges', label: 'Partner badges', description: 'Partner logos (Shopify Partner etc). With 4 or more logos and no titles they scroll as a slider.',
    fields: [T('title', 'Small title (optional)'), { key: 'items', label: 'Badges', type: 'list', itemLabel: 'badge', fields: [IMG('image', 'Badge image'), T('title', 'Title'), T('subtitle', 'Subtitle')] }],
    defaults: { items: [] },
  },
  {
    type: 'featureSplit', label: 'Text + feature cards', description: 'Heading and text on the left, small cards on the right (e.g. AI search section).',
    fields: [...head, T('buttonText', 'Button text'), URL_('buttonLink', 'Button link'), { key: 'icon', label: 'Card icon', type: 'select', options: iconOptions },
      { key: 'items', label: 'Cards', type: 'list', itemLabel: 'card', fields: [T('title', 'Title'), TA('text', 'Text')] }, BG],
    defaults: { bg: 'white', icon: 'sparkle', items: [] },
  },
  {
    type: 'servicesGrid', label: 'Services grid (automatic)', description: 'Shows all published service pages as cards.',
    fields: [...head, { key: 'style', label: 'Card style', type: 'select', options: [{ value: 'compact', label: 'Compact (home page)' }, { value: 'large', label: 'Large (services page)' }] },
      { key: 'show', label: 'Which services', type: 'select', options: [{ value: 'featured', label: 'Featured services only' }, { value: 'all', label: 'All service pages' }] }, BG],
    defaults: { bg: 'white', style: 'compact', eyebrow: 'What we do', heading: 'Full-funnel digital marketing, under one roof' },
  },
  {
    type: 'steps', label: 'Process steps', description: 'Numbered steps (Diagnose, Prescribe…).',
    fields: [...head, { key: 'items', label: 'Steps', type: 'list', itemLabel: 'step', fields: [T('title', 'Title'), TA('text', 'Text')] }, BG],
    defaults: { bg: 'dark', items: [] },
  },
  {
    type: 'cards', label: 'Cards grid', description: 'Grid of cards with icon/number, title and text (What’s included, Why us, values).',
    fields: [...head, { key: 'numbered', label: 'Show numbers 01, 02…', type: 'toggle' }, { key: 'columns', label: 'Columns', type: 'select', options: [{ value: '2', label: '2' }, { value: '3', label: '3' }, { value: '4', label: '4' }] },
      { key: 'items', label: 'Cards', type: 'list', itemLabel: 'card', fields: [{ key: 'icon', label: 'Icon', type: 'select', options: [{ value: '', label: 'None' }, ...iconOptions] }, T('title', 'Title'), TA('text', 'Text')] }, BG],
    defaults: { bg: 'white', columns: '3', numbered: false, items: [] },
  },
  {
    type: 'cases', label: 'Case studies', description: 'Result cards with two big numbers each.',
    fields: [...head, { key: 'items', label: 'Case studies', type: 'list', itemLabel: 'case study', fields: [T('name', 'Client name'), T('tag', 'Tag'), IMG('image', 'Image (optional)'), T('s1', 'Number 1'), T('l1', 'Label 1'), T('s2', 'Number 2'), T('l2', 'Label 2'), URL_('link', 'Link (optional)')] }, BG],
    defaults: { bg: 'light', items: [] },
  },
  {
    type: 'caseGrid', label: 'Case study cards (portfolio)', description: 'Website screenshot cards with client, industry, services and a link to the case study.',
    fields: [...head, { key: 'featured', label: 'Show the first card large', type: 'toggle' }, { key: 'filters', label: 'Show category filter buttons', type: 'toggle' }, T('buttonText', 'Link text (top right)'), URL_('buttonLink', 'Link'),
      { key: 'items', label: 'Case studies', type: 'list', itemLabel: 'case study', fields: [IMG('image', 'Website screenshot (16:9)'), T('name', 'Client name'), T('industry', 'Industry'), T('location', 'Location / market'), T('domain', 'Website address shown on the card'), T('services', 'Services (comma separated)'), T('category', 'Category for the filter (e.g. eCommerce)'), TA('summary', 'Short summary'), URL_('link', 'Case study link')] }, BG],
    defaults: { bg: 'white', featured: false, items: [] },
  },
  {
    type: 'caseOverview', label: 'Case study overview', description: 'Client facts, services, about the client, the brief and optional results.',
    fields: [T('client', 'Client name'), T('industry', 'Industry'), T('location', 'Location / market'), T('platform', 'Platform (optional)'), URL_('website', 'Client website'),
      { key: 'services', label: 'Services delivered', type: 'list', itemLabel: 'service', fields: [T('name', 'Service'), URL_('link', 'Link (optional)')] },
      T('aboutHeading', 'About heading'), TA('about', 'About the client'), T('briefHeading', 'Brief heading'), TA('brief', 'The brief / challenge'),
      T('resultsHeading', 'Results heading (e.g. At a glance / Results)'), TA('resultsNote', 'Note under the results (optional)'), { key: 'results', label: 'Results (only real, client-approved numbers; hidden when empty)', type: 'list', itemLabel: 'result', fields: [T('value', 'Number e.g. +120%'), T('label', 'Label e.g. Organic traffic')] }, BG],
    defaults: { bg: 'white', services: [], results: [] },
  },
  {
    type: 'stats', label: 'Stats band', description: 'Row of big numbers.',
    fields: [{ key: 'items', label: 'Stats', type: 'list', itemLabel: 'stat', fields: [T('value', 'Number'), T('label', 'Label')] }, BG],
    defaults: { bg: 'blue', items: [] },
  },
  {
    type: 'gallery', label: 'Portfolio / image grid', description: 'Image cards with title and tag.',
    fields: [...head, T('buttonText', 'Link text (top right)'), URL_('buttonLink', 'Link'), { key: 'items', label: 'Items', type: 'list', itemLabel: 'item', fields: [IMG('image', 'Image'), T('title', 'Title'), T('tag', 'Tag'), URL_('link', 'Link (optional)')] }, BG],
    defaults: { bg: 'white', items: [] },
  },
  {
    type: 'split', label: 'Image + text', description: 'Image (or video) on one side, text, bullets and button on the other.',
    fields: [...head, { key: 'bullets', label: 'Bullet points', type: 'list', itemLabel: 'point', fields: [T('text', 'Point')] },
      T('buttonText', 'Button text'), URL_('buttonLink', 'Button link'), IMG('image', 'Image'), URL_('videoUrl', 'Video link (YouTube, optional)'),
      { key: 'imageSide', label: 'Image side', type: 'select', options: [{ value: 'left', label: 'Left' }, { value: 'right', label: 'Right' }] }, BG],
    defaults: { bg: 'white', imageSide: 'right', bullets: [] },
  },
  {
    type: 'testimonials', label: 'Testimonials', description: 'Client quotes.',
    fields: [...head, T('linkText', 'Link text (top right)'), URL_('link', 'Link'), { key: 'items', label: 'Quotes', type: 'list', itemLabel: 'quote', fields: [TA('quote', 'Quote'), T('name', 'Name'), T('role', 'Role / company'), IMG('photo', 'Photo (optional)')] }, BG],
    defaults: { bg: 'light', items: [] },
  },
  {
    type: 'links', label: 'Link cards (hub pages)', description: 'Clickable cards that link to other pages: service lists, locations, courses, related pages.',
    fields: [...head, { key: 'columns', label: 'Columns', type: 'select', options: [{ value: '2', label: '2' }, { value: '3', label: '3' }, { value: '4', label: '4' }] },
      { key: 'items', label: 'Cards', type: 'list', itemLabel: 'card', fields: [{ key: 'icon', label: 'Icon', type: 'select', options: [{ value: '', label: 'None' }, ...iconOptions] }, T('title', 'Title'), TA('text', 'Short text'), URL_('url', 'Link')] }, BG],
    defaults: { bg: 'white', heading: 'Explore', columns: '3', items: [{ icon: 'check', title: 'Page title', text: 'Short description', url: '/' }] },
  },
  {
    type: 'faq', label: 'FAQs', description: 'Questions and answers (also adds FAQ schema for Google).',
    fields: [T('heading', 'Heading'), { key: 'items', label: 'Questions', type: 'list', itemLabel: 'question', fields: [T('q', 'Question'), TA('a', 'Answer')] }, BG],
    defaults: { bg: 'white', heading: 'Frequently asked questions', items: [] },
  },
  {
    type: 'cta', label: 'Call-to-action band', description: 'Coloured box with heading, text and button.',
    fields: [T('heading', 'Heading'), TA('text', 'Text'), T('buttonText', 'Button text'), URL_('buttonLink', 'Button link'), T('secondaryText', 'Second button text (leave as is for the free analyzer, clear to hide)'), URL_('secondaryLink', 'Second button link'), { key: 'style', label: 'Colour', type: 'select', options: [{ value: 'blue', label: 'Blue' }, { value: 'dark', label: 'Dark navy' }] }],
    defaults: { style: 'blue', heading: 'Ready to grow your business?', buttonText: 'Get My Free Proposal →', buttonLink: '/contact' },
  },
  {
    type: 'analyzerPromo', label: 'Free Website Analyzer box', description: 'Highlighted box where visitors type their website and start the free analysis.',
    fields: [T('eyebrow', 'Small label'), T('heading', 'Heading'), TA('text', 'Text'), T('buttonText', 'Button text'), { key: 'bg', label: 'Background', type: 'select', options: [{ value: 'white', label: 'White' }, { value: 'light', label: 'Light grey' }] }],
    defaults: { bg: 'white', eyebrow: 'Free Website Analyzer', heading: 'How healthy is your website?', text: 'Get your SEO, speed, mobile and AI search scores in about a minute, with a prioritized list of what to fix first. 100% free.', buttonText: 'Analyze my website →' },
  },
  {
    type: 'contact', label: 'Contact form + details', description: 'Proposal form (sends to Leads) with phone and email from Settings.',
    fields: [...head, T('formTitle', 'Form title'), T('buttonText', 'Button text'), T('note', 'Note under button'),
      { key: 'services', label: 'Service checkboxes', type: 'list', itemLabel: 'service', fields: [T('name', 'Service')] },
      { key: 'formType', label: 'Enquiry type (shown in Leads)', type: 'select', options: [{ value: 'agency', label: 'Agency enquiry' }, { value: 'proposal', label: 'Proposal request' }, { value: 'marketplace', label: 'Marketplace enquiry' }, { value: 'academy', label: 'Academy / student enquiry' }, { value: 'referral', label: 'Royalty Program application' }] }],
    defaults: { formTitle: 'Request your free proposal', buttonText: 'Send My Free Proposal', note: 'Free analysis report within 24 hours. Your details are never shared.', services: [] },
  },
  {
    type: 'offices', label: 'Offices', description: 'Office cards from Settings, with optional map images.',
    fields: [T('heading', 'Heading'), { key: 'showMaps', label: 'Show map images', type: 'toggle' }, BG],
    defaults: { bg: 'white', heading: 'Our offices' },
  },
  {
    type: 'blogList', label: 'Blog posts (automatic)', description: 'Latest published posts.',
    fields: [...head, { key: 'limit', label: 'How many posts', type: 'select', options: ['3', '6', '9', '12'].map((v) => ({ value: v, label: v })) }, BG],
    defaults: { bg: 'white', limit: '3', heading: 'Latest articles' },
  },
  {
    type: 'richText', label: 'Text block', description: 'Free text with headings, lists and links (Markdown).',
    fields: [T('heading', 'Heading (optional)'), { key: 'body', label: 'Text', type: 'markdown' }, { key: 'width', label: 'Width', type: 'select', options: [{ value: 'narrow', label: 'Narrow (article)' }, { value: 'wide', label: 'Wide' }] }, BG],
    defaults: { bg: 'white', width: 'narrow', body: '' },
  },
  {
    type: 'html', label: 'Custom HTML / embed', description: 'Paste an embed code (map, video, form). Admins only.',
    fields: [{ key: 'code', label: 'HTML code', type: 'textarea' }, BG],
    defaults: { bg: 'white', code: '' },
  },
];

export const SECTION_MAP: Record<string, SectionDef> = Object.fromEntries(SECTIONS.map((s) => [s.type, s]));

export interface SeoFields {
  title?: string;
  description?: string;
  ogImage?: string;
  canonical?: string;
  noindex?: boolean;
  keywords?: string;
}

export interface SiteSettings {
  siteName: string;
  logo: string;
  logoFooter?: string;
  favicon?: string;
  tagline: string;
  phones: { label: string; number: string }[];
  emails: { label: string; email: string }[];
  offices: { label: string; city: string; address: string; phone: string; mapImage?: string }[];
  socials: { name: string; url: string }[];
  nav: { label: string; url: string; highlight?: boolean; columns?: { title: string; links: { label: string; url: string }[] }[] }[];
  footerBottomLinks?: { label: string; url: string }[];
  topbarText: string;
  headerButton: { text: string; url: string };
  analyzerButton?: { text: string; url: string };
  footerAbout: string;
  footerColumns: { title: string; links: { label: string; url: string }[] }[];
  copyright: string;
  parentCompany?: { name: string; url: string };
  whatsapp?: { number: string; message: string; label: string };
}

export interface SeoSettings {
  titleTemplate: string;
  defaultTitle: string;
  defaultDescription: string;
  defaultOgImage: string;
  siteUrl: string;
  googleVerification?: string;
  bingVerification?: string;
  orgType: string;
  robotsExtra?: string;
}

export interface CodeSettings {
  head: string;
  bodyStart: string;
  bodyEnd: string;
}

/** Admin form definitions for site-wide settings (reuses the same field editor as sections) */
export const SITE_FIELDS: Field[] = [
  { key: 'siteName', label: 'Business name', type: 'text' },
  { key: 'logo', label: 'Logo (header)', type: 'image' },
  { key: 'logoFooter', label: 'Logo (footer, optional)', type: 'image' },
  { key: 'favicon', label: 'Favicon (square PNG)', type: 'image' },
  { key: 'tagline', label: 'Tagline', type: 'text' },
  { key: 'topbarText', label: 'Top bar text', type: 'text' },
  { key: 'phones', label: 'Phone numbers', type: 'list', itemLabel: 'phone', fields: [{ key: 'label', label: 'Label (e.g. USA)', type: 'text' }, { key: 'number', label: 'Number', type: 'text' }] },
  { key: 'emails', label: 'Email addresses', type: 'list', itemLabel: 'email', fields: [{ key: 'label', label: 'Label', type: 'text' }, { key: 'email', label: 'Email', type: 'text' }] },
  { key: 'offices', label: 'Offices', type: 'list', itemLabel: 'office', fields: [{ key: 'label', label: 'Country / label', type: 'text' }, { key: 'city', label: 'City', type: 'text' }, { key: 'address', label: 'Full address', type: 'textarea' }, { key: 'phone', label: 'Phone', type: 'text' }, { key: 'mapImage', label: 'Map image (optional)', type: 'image' }] },
  { key: 'nav', label: 'Header menu', type: 'list', itemLabel: 'menu item', fields: [{ key: 'label', label: 'Text', type: 'text' }, { key: 'url', label: 'Link', type: 'url' }, { key: 'highlight', label: 'Highlight in blue', type: 'toggle' },
    { key: 'columns', label: 'Dropdown columns (leave empty for a plain link)', type: 'list', itemLabel: 'column', fields: [{ key: 'title', label: 'Column title', type: 'text' }, { key: 'links', label: 'Links', type: 'list', itemLabel: 'link', fields: [{ key: 'label', label: 'Text', type: 'text' }, { key: 'url', label: 'Link', type: 'url' }] }] }] },
  { key: 'footerBottomLinks', label: 'Footer bottom links (legal pages)', type: 'list', itemLabel: 'link', fields: [{ key: 'label', label: 'Text', type: 'text' }, { key: 'url', label: 'Link', type: 'url' }] },
  { key: 'headerButton.text', label: 'Header button text', type: 'text' },
  { key: 'headerButton.url', label: 'Header button link', type: 'url' },
  { key: 'analyzerButton.text', label: 'Header analyzer button text (clear to hide)', type: 'text' },
  { key: 'analyzerButton.url', label: 'Header analyzer button link', type: 'url' },
  { key: 'footerAbout', label: 'Footer about text', type: 'textarea' },
  { key: 'footerColumns', label: 'Footer link columns', type: 'list', itemLabel: 'column', fields: [{ key: 'title', label: 'Column title', type: 'text' }, { key: 'links', label: 'Links', type: 'list', itemLabel: 'link', fields: [{ key: 'label', label: 'Text', type: 'text' }, { key: 'url', label: 'Link', type: 'url' }] }] },
  { key: 'socials', label: 'Social profiles', type: 'list', itemLabel: 'profile', fields: [{ key: 'name', label: 'Name (Facebook, Instagram, LinkedIn, YouTube, X…)', type: 'text' }, { key: 'url', label: 'Profile link', type: 'url' }] },
  { key: 'copyright', label: 'Copyright line ({year} = current year)', type: 'text' },
  { key: 'parentCompany.name', label: 'Parent company name (linked in the copyright line)', type: 'text' },
  { key: 'parentCompany.url', label: 'Parent company website', type: 'url' },
  { key: 'whatsapp.number', label: 'WhatsApp button number (with country code, clear to hide)', type: 'text' },
  { key: 'whatsapp.label', label: 'WhatsApp button label', type: 'text' },
  { key: 'whatsapp.message', label: 'WhatsApp pre-filled message', type: 'text' },
] as Field[];

export const SEO_FIELDS: Field[] = [
  { key: 'siteUrl', label: 'Website address (https://…)', type: 'url', help: 'Used for canonical links, sitemap and social sharing.' },
  { key: 'defaultTitle', label: 'Home / default page title', type: 'text' },
  { key: 'titleTemplate', label: 'Title template', type: 'text', help: '%s is replaced by the page title, e.g. "%s | Dr. Digital Ads".' },
  { key: 'defaultDescription', label: 'Default meta description', type: 'textarea' },
  { key: 'defaultOgImage', label: 'Default social share image (1200×630)', type: 'image' },
  { key: 'orgType', label: 'Business type for Google (schema)', type: 'select', options: ['Organization', 'ProfessionalService', 'LocalBusiness', 'Corporation'].map((v) => ({ value: v, label: v })) },
  { key: 'googleVerification', label: 'Google Search Console verification code', type: 'text', help: 'Only the content value of the google-site-verification meta tag.' },
  { key: 'bingVerification', label: 'Bing Webmaster verification code', type: 'text' },
  { key: 'robotsExtra', label: 'Extra robots.txt rules', type: 'textarea', help: 'One "Disallow: /path" per line.' },
] as Field[];

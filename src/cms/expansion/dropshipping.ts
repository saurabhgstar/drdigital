/**
 * Dropshipping Sales Partner: our service for people who run (or want to start) a dropshipping business.
 * Lives under Marketplace. Copy rules: no promised profits or sales; be clear about supplier, shipping and policy risks.
 */
import type { SvcRow } from './services';
import { servicePage } from './build';

const d = (slug: string, name: string, icon: string, h1: string, sub: string, inc: string[], faqs: [string, string][], desc: string, pillar = false): SvcRow =>
  ({ slug, name, group: 'Dropshipping', icon, h1, sub, inc, faqs, desc, pillar });

export const DROP_STEPS: [string, string][] = [
  ['Discovery', 'We review your niche, budget, target markets and any existing store, suppliers and ad accounts.'],
  ['Plan', 'A written plan covering products, suppliers, platform, pricing, ads and timelines.'],
  ['Build & launch', 'Store, supplier integrations, tracking and first campaigns set up and tested before launch.'],
  ['Grow & report', 'Weekly optimisation of products, ads and conversion, with clear reporting on sales, ad spend and margins.'],
];

export const DROPSHIPPING: SvcRow[] = [
  d('dropshipping', 'Dropshipping Sales Partner', 'cart', 'Your dropshipping sales partner, from first store to steady sales',
    'We help you start and grow a dropshipping business: product research, supplier sourcing, store setup, ads and automation, handled by one team.',
    ['Niche & product research|Find products with real demand, healthy margins and manageable competition.', 'Supplier sourcing|Shortlist and test suppliers for quality, shipping times and reliability.', 'Store setup|A fast, trustworthy Shopify or WooCommerce store with the right apps and policies.', 'Ads that sell|Meta, Google and TikTok campaigns built for profitable customer acquisition.', 'Marketplace selling|Dropshipping on Amazon, eBay and Etsy within each platform\'s rules.', 'Automation|Order routing, inventory sync and customer updates without manual work.'],
    [['Is dropshipping still profitable?', 'It can be, but margins depend on product choice, supplier costs, shipping, ad costs and returns. We help you plan the numbers before you spend, and we never promise a fixed profit.'],
     ['Do I need my own products or stock?', 'No. In dropshipping the supplier ships directly to your customer, so you do not hold stock. You do remain responsible for the customer experience, so supplier choice matters.'],
     ['Which platform should I use?', 'Most new dropshipping businesses start on Shopify. WooCommerce suits people who want more control. We recommend a platform based on your budget and plans.'],
     ['How much budget do I need to start?', 'You need budget for the store and apps, product samples and advertising. We give you a realistic plan for your niche before you commit.']],
    'Dropshipping services: product research, supplier sourcing, Shopify store setup, ads, marketplace selling and order automation.', true),
  d('dropshipping/store-setup', 'Dropshipping Store Setup', 'monitor', 'Dropshipping store setup on Shopify and WooCommerce',
    'A professional, fast-loading store connected to your suppliers, with payments, shipping, policies and tracking set up properly from day one.',
    ['Platform setup|Shopify or WooCommerce configured for your market and currency.', 'Theme & design|A clean, mobile-first design that builds trust.', 'Supplier app integration|Products imported and synced from your chosen suppliers.', 'Product pages|Original titles, descriptions and images that sell.', 'Payments, shipping & taxes|Checkout, shipping zones and tax settings configured.', 'Policies & trust|Clear shipping, returns and privacy pages, plus contact details.'],
    [['How long does a store take to build?', 'A focused store usually takes two to four weeks, depending on the number of products and how quickly suppliers and content are confirmed.'], ['Can you fix my existing store?', 'Yes. We can audit and improve an existing store instead of starting from scratch.']],
    'Dropshipping store setup: Shopify or WooCommerce store, supplier app integration, product pages, payments and policies.'),
  d('dropshipping/product-research', 'Product Research & Supplier Sourcing', 'search', 'Product research and supplier sourcing for dropshipping',
    'Choose products people actually want and suppliers you can rely on, using demand data, competitor checks and sample testing.',
    ['Demand research|Search trends, marketplace data and social signals for each product idea.', 'Competition check|What competitors sell, at what price and how they advertise.', 'Margin calculation|Product cost, shipping, fees, ad cost and returns worked out per item.', 'Supplier shortlist|Suppliers compared on quality, shipping times, communication and reliability.', 'Sample testing|Order samples to check quality and delivery before you sell.'],
    [['Do you guarantee winning products?', 'No one can guarantee a product will sell. We reduce the risk with research, margin planning and small, measured tests before scaling.'], ['Can you find local suppliers for faster shipping?', 'Yes. Where possible we look for suppliers or warehouses in or near your target market to improve delivery times.']],
    'Dropshipping product research and supplier sourcing: demand research, competitor checks, margin planning and supplier testing.'),
  d('dropshipping/ads', 'Dropshipping Ads (Meta, Google & TikTok)', 'trend', 'Dropshipping ads on Meta, Google and TikTok',
    'Creative testing, audience targeting and conversion tracking set up to find profitable products and scale them carefully.',
    ['Conversion tracking|Meta Pixel and Conversions API, Google tags and TikTok Pixel set up and tested.', 'Creative production|Short videos, UGC-style ads and images for testing.', 'Product testing campaigns|Structured tests to find what sells before scaling.', 'Google Shopping|Product feed and Shopping campaigns for buyers already searching.', 'Scaling & retargeting|Budgets increased on winners, with retargeting for visitors and carts.'],
    [['How much ad budget do I need?', 'It depends on your product price and market. We recommend a testing budget based on your margins, and we review results with you every week.'], ['Which ad platform is best for dropshipping?', 'Meta and TikTok are strong for discovering new products; Google Shopping works well when people already search for the product. Most stores use a mix.']],
    'Dropshipping ads management: Meta, TikTok and Google Shopping campaigns with creative testing and conversion tracking.'),
  d('dropshipping/marketplaces', 'Marketplace Dropshipping', 'globe', 'Dropshipping on Amazon, eBay and Etsy',
    'Sell through large marketplaces while following each platform\'s dropshipping rules, with listings, pricing and fulfilment set up correctly.',
    ['Policy check|We confirm what each marketplace allows before you list.', 'Listing creation|Optimised titles, images and attributes for each marketplace.', 'Pricing & repricing|Prices that cover fees and shipping while staying competitive.', 'Order & tracking flow|Orders routed to suppliers with tracking uploaded on time.', 'Account health|Delivery times, returns and customer messages monitored.'],
    [['Is dropshipping allowed on Amazon?', 'Amazon allows dropshipping only when you are the seller of record: your name must appear on packing slips and you handle returns. We set things up to follow these rules.'], ['Can I sell the same products on my store and marketplaces?', 'Yes. We sync inventory and pricing so stock levels stay accurate across channels.']],
    'Marketplace dropshipping on Amazon, eBay and Etsy: policy-compliant listings, pricing, order routing and account health.'),
  d('dropshipping/automation', 'Order & Inventory Automation', 'shield', 'Dropshipping order and inventory automation',
    'Connect your store, suppliers and marketplaces so orders, stock levels and tracking updates flow automatically.',
    ['Order routing|Orders sent to the right supplier automatically.', 'Inventory sync|Stock levels updated across store and marketplaces.', 'Tracking updates|Customers receive shipping updates by email or WhatsApp.', 'Customer support setup|Help desk, FAQs and response templates for common questions.', 'Reporting|Sales, margins and supplier performance in one place.'],
    [['Which tools do you use?', 'We choose tools that fit your platform and suppliers, such as Shopify apps, supplier integrations and help desk tools, and set them up for you.'], ['Will automation remove all manual work?', 'It removes most repetitive tasks, but someone still needs to handle exceptions such as returns, delays and customer questions.']],
    'Dropshipping automation: order routing, inventory sync, tracking updates, customer support setup and reporting.'),
];

export function dropshippingPages() {
  return DROPSHIPPING.map((s, i) => {
    const p = servicePage(s, { base: 'marketplace', steps: DROP_STEPS, related: DROPSHIPPING.filter((x) => x.slug !== s.slug), contact: '/marketplace/contact', sort: 240 + i, published: true, eyebrow: 'Marketplace · Dropshipping' });
    p.seo = { ...p.seo, ogImage: '/og/ecommerce.png' } as any;
    if (s.pillar) {
      const children = DROPSHIPPING.filter((x) => !x.pillar).map((x) => ({ title: x.name, text: x.sub.split('. ')[0].replace(/\.$/, '') + '.', url: `/marketplace/${x.slug}`, icon: x.icon }));
      const steps = p.sections.find((x: any) => x.type === 'steps'); if (steps) (steps as any).data.bg = 'white';
      p.sections.splice(2, 0, { type: 'links', data: { bg: 'light', eyebrow: 'Explore', heading: 'Our dropshipping services', columns: '3', items: children } } as any);
    }
    return p;
  });
}

export const DROP_NAV_COLUMN = () => ({ title: 'Dropshipping', links: DROPSHIPPING.map((x) => ({ label: x.pillar ? 'Dropshipping Sales Partner' : x.name.replace(' (Meta, Google & TikTok)', ''), url: `/marketplace/${x.slug}` })) });

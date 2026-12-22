/**
 * Final content for the pages that started as drafts: city pages, service + location pages,
 * legal pages, team, careers, guides and academy information pages.
 * Rules kept from the plan: no invented offices, people, fees, clients or results.
 */
import { S, cta, hero, link, COUNTRIES, CITIES, SVC_LOC, kebab, PILLAR_LINKS, type NewPage, type Sec } from './build';
import { INDUSTRIES } from './verticals';

/** Pages that already had final content and only needed publishing. */
export const FINAL_PUBLISH = ['services/white-label-digital-marketing', 'academy/student-resources'];

const UPDATED = '22 December 2026';
const EMAIL = 'support@drdigitalads.com';
const ind = (slug: string) => { const x = INDUSTRIES.find((i) => i.slug === slug); return x ? link(x.name, `/industries/${x.slug}`, '', x.icon) : null; };

/* ---------------- Cities ---------------- */
type City = { market: string; search: string; who: [string, string, string][]; faq: [string, string]; inds: string[] };
const CITY: Record<string, City> = {
  Delhi: {
    market: 'Delhi is one of India’s largest consumer markets, with retail and wholesale hubs, coaching and education, healthcare, real estate and a dense mix of professional services. Many categories compete street by street, so local visibility and fast follow-up decide who wins the enquiry.',
    search: 'Delhi customers search in English, Hindi and Hinglish, mostly on mobile, and often compare on Google Maps and marketplaces before calling or sending a WhatsApp message.',
    who: [['Retail & showrooms', 'Store visibility on Google Maps, local SEO and offer-led Meta campaigns.', 'cart'], ['Clinics & healthcare', 'Appointment-focused Google Ads, reviews and compliant landing pages.', 'shield'], ['Coaching & education', 'Admission campaigns, lead forms and WhatsApp follow-up during intake season.', 'users']],
    faq: ['Should we target Hindi searches as well as English?', 'Often yes. We check how your customers actually search and usually test both English and Hindi or Hinglish keywords and ad copy before scaling the better performer.'],
    inds: ['local-businesses', 'healthcare-wellness', 'education'],
  },
  Noida: {
    market: 'Noida combines IT and ITES companies, startups, electronics manufacturing, education institutes and a large residential real estate market across Noida, Noida Extension and Greater Noida. Buyers here range from enterprise procurement teams to families comparing homes and schools.',
    search: 'B2B buyers research on Google and LinkedIn, while consumers search on mobile for nearby services, projects and institutes, often by sector name.',
    who: [['IT & B2B services', 'Lead generation through SEO, LinkedIn and Google Ads with CRM tracking.', 'monitor'], ['Real estate', 'Project campaigns, landing pages and lead quality checks.', 'map'], ['Schools & institutes', 'Admission campaigns and local search visibility.', 'users']],
    faq: ['Can we meet your team in person?', 'Yes. Our office is at 111, F Block, Sector 8, Noida, so meetings at our office can be arranged as well as video calls.'],
    inds: ['b2b-professional-services', 'real-estate', 'education'],
  },
  Gurugram: {
    market: 'Gurugram is a corporate hub with regional and global head offices, startups, premium real estate, hospitality and a large B2B services sector. Decision-makers are busy and well informed, so clear positioning and credible content matter.',
    search: 'Searches are heavily mobile and English-first. B2B buyers check LinkedIn and reviews; consumers compare premium options carefully before enquiring.',
    who: [['B2B & SaaS', 'Account-focused LinkedIn and Google Ads with measured cost per qualified lead.', 'chart'], ['Premium real estate', 'High-intent search campaigns and project landing pages.', 'map'], ['Hospitality & dining', 'Google Business Profile, reviews and local social campaigns.', 'star']],
    faq: ['Is our Noida office convenient for Gurugram clients?', 'We work with Gurugram businesses mainly by video call and WhatsApp. Being in Delhi NCR, in-person meetings can be arranged when needed.'],
    inds: ['b2b-professional-services', 'real-estate', 'local-businesses'],
  },
  Mumbai: {
    market: 'Mumbai is India’s financial and media capital, with banking and financial services, entertainment, fashion and D2C brands, and one of the most expensive real estate markets in the country. Advertising costs are high, so wasted spend hurts quickly.',
    search: 'Mumbai customers expect fast mobile pages and quick replies. Brand searches and comparison searches are common, and Instagram plays a large role in discovery.',
    who: [['D2C & fashion brands', 'Meta and Google Shopping campaigns with clear ROAS tracking.', 'cart'], ['Financial services', 'Compliant lead generation and trust-building content.', 'shield'], ['Real estate', 'Project launches with search, social and landing pages.', 'map']],
    faq: ['Ad costs in Mumbai are high. How do you control them?', 'We start with tight targeting and conversion tracking, cut search terms that do not convert, and report cost per lead or ROAS so every rupee can be judged on results.'],
    inds: ['ecommerce', 'b2b-professional-services', 'real-estate'],
  },
  Bengaluru: {
    market: 'Bengaluru is India’s technology and startup capital, with SaaS companies, product startups, D2C brands and a large community of tech professionals. Many businesses here sell to global as well as Indian customers.',
    search: 'Buyers are digitally mature: they read reviews, compare tools and expect detailed, honest content. For SaaS, demo and trial sign-ups usually matter more than raw traffic.',
    who: [['SaaS & tech startups', 'SEO content, Google Ads and LinkedIn built around demos and sign-ups.', 'monitor'], ['D2C brands', 'Performance marketing across Meta, Google and marketplaces.', 'cart'], ['Edtech & training', 'Lead generation with webinar and enrolment tracking.', 'users']],
    faq: ['Can you market a SaaS product to the US and Europe from India?', 'Yes. We plan keywords, content and campaigns for each target market separately and report results by country.'],
    inds: ['b2b-professional-services', 'ecommerce', 'education'],
  },
  Hyderabad: {
    market: 'Hyderabad has a large IT sector around HITEC City and Gachibowli, a strong pharma and life sciences industry, major hospitals and fast-growing residential real estate. It mixes global companies with local family businesses.',
    search: 'Customers search in English and Telugu, and many local service searches include the neighbourhood name. Healthcare and real estate searches are especially competitive.',
    who: [['Hospitals & clinics', 'Specialty-wise search campaigns, local SEO and reviews.', 'shield'], ['Real estate', 'Project campaigns with lead verification and follow-up.', 'map'], ['IT & B2B services', 'SEO and LinkedIn for enterprise lead generation.', 'monitor']],
    faq: ['Do you create Telugu ads or content?', 'Where your audience searches in Telugu we can plan Telugu campaigns. Content in regional languages is prepared with native-language review before it goes live.'],
    inds: ['healthcare-wellness', 'real-estate', 'b2b-professional-services'],
  },
  Pune: {
    market: 'Pune combines IT parks, automotive and manufacturing companies, a large student population and steady residential real estate growth. B2B manufacturers and education providers make up a big part of the market.',
    search: 'Manufacturers are often found through Google searches for specific products or parts, while students and families research courses and housing on mobile.',
    who: [['Manufacturing & industrial', 'Product-level SEO and Google Ads for B2B enquiries.', 'chart'], ['Colleges & institutes', 'Admission campaigns with lead tracking.', 'users'], ['Real estate', 'Search and social campaigns for project launches.', 'map']],
    faq: ['Can SEO work for industrial products?', 'Yes. Buyers search for specific products, specifications and applications. We build pages around those searches and track enquiries from them.'],
    inds: ['b2b-professional-services', 'education', 'real-estate'],
  },
  'New York': {
    market: 'New York is one of the most competitive marketing environments in the world, with finance, law and professional services, hospitality, retail and fashion all fighting for attention. Cost per click is high in many categories.',
    search: 'Local searches often include the borough or neighbourhood, and reviews strongly influence who gets the call. Mobile and “near me” searches dominate for services and dining.',
    who: [['Law & professional firms', 'Search campaigns and local SEO for high-value enquiries.', 'shield'], ['Restaurants & hospitality', 'Google Business Profile, reviews and local social.', 'star'], ['Fashion & retail', 'Shopping, Meta and email for online and in-store sales.', 'cart']],
    faq: ['Can you target specific boroughs or neighborhoods?', 'Yes. Campaigns and local pages can target areas such as Manhattan or Brooklyn, with budgets set by where your best customers come from.'],
    inds: ['b2b-professional-services', 'local-businesses', 'ecommerce'],
  },
  'Los Angeles': {
    market: 'Los Angeles is home to entertainment and media, fashion and apparel brands, wellness and beauty businesses, real estate and a large hospitality sector. Many D2C brands launch here.',
    search: 'The LA area is spread out, so geography matters for local services. A large share of the population speaks Spanish, which can make bilingual campaigns worthwhile.',
    who: [['Apparel & beauty brands', 'Meta, TikTok-ready creative and Shopping campaigns.', 'cart'], ['Wellness & clinics', 'Local SEO, reviews and appointment campaigns.', 'shield'], ['Real estate', 'Listing promotion and lead generation.', 'map']],
    faq: ['Should we run Spanish-language campaigns in Los Angeles?', 'If your customers include Spanish speakers, testing Spanish ads and landing pages is often worthwhile. We measure them separately so you can see the return.'],
    inds: ['ecommerce', 'healthcare-wellness', 'real-estate'],
  },
  Chicago: {
    market: 'Chicago has one of the most diversified economies in the US, with manufacturing, logistics, finance, healthcare and professional services. B2B companies make up a large share of the market.',
    search: 'B2B buyers research long before contacting a supplier, so detailed service pages, case studies and LinkedIn presence matter. Local services compete hard across the suburbs.',
    who: [['Manufacturing & logistics', 'SEO and Google Ads for qualified B2B enquiries.', 'chart'], ['Healthcare providers', 'Local search and appointment campaigns.', 'shield'], ['Home services', 'Local SEO, Google Ads and call tracking.', 'phone']],
    faq: ['Do you work with B2B companies that have long sales cycles?', 'Yes. We track leads into your CRM where possible, so success is measured by qualified opportunities, not just form fills.'],
    inds: ['b2b-professional-services', 'healthcare-wellness', 'home-services'],
  },
  Houston: {
    market: 'Houston’s economy is driven by energy, one of the largest medical centers in the world, construction, logistics and home services. The metro area is large and growing.',
    search: 'Service searches are highly local and urgent, such as repairs or medical appointments. Houston is very diverse, and Spanish-language searches are common.',
    who: [['Home services', 'Google Ads, Local Services readiness and local SEO.', 'phone'], ['Healthcare', 'Specialty campaigns and reviews.', 'shield'], ['Industrial & energy B2B', 'SEO and LinkedIn for specialist services.', 'chart']],
    faq: ['Do you handle call tracking for service businesses?', 'Yes. We set up call tracking so you can see which campaigns and keywords produce phone calls, not just website visits.'],
    inds: ['home-services', 'healthcare-wellness', 'b2b-professional-services'],
  },
  Dallas: {
    market: 'The Dallas–Fort Worth area is one of the fastest-growing metros in the US, with many corporate headquarters, real estate and construction, home services and financial services.',
    search: 'Fast population growth means new customers are constantly searching for providers. Reviews and Google Maps visibility are major factors for local businesses.',
    who: [['Home services & construction', 'Local SEO, Google Ads and review growth.', 'phone'], ['Real estate', 'Search and social lead generation.', 'map'], ['Corporate B2B', 'Content, SEO and LinkedIn for decision-makers.', 'chart']],
    faq: ['Can you cover the whole DFW area or specific cities?', 'Both. We can target the full metro or focus on cities and ZIP codes where your margins and service capacity are best.'],
    inds: ['home-services', 'real-estate', 'b2b-professional-services'],
  },
  London: {
    market: 'London is a global centre for finance, professional services, technology, retail and hospitality. Competition is intense, and buyers expect polished brands, clear pricing and strong reviews.',
    search: 'Local searches often include the borough or postcode area. UK privacy rules require consent-aware analytics and remarketing, which affects how tracking is set up.',
    who: [['Professional services', 'SEO and search campaigns for high-value enquiries.', 'shield'], ['Hospitality & retail', 'Local visibility, reviews and social campaigns.', 'star'], ['Tech & startups', 'Content, LinkedIn and paid search for growth.', 'monitor']],
    faq: ['Is your tracking set-up compliant with UK GDPR?', 'We set up analytics and ad tracking with consent mode and a consent banner so data is collected in line with the choices visitors make. Your legal adviser should confirm your own policies.'],
    inds: ['b2b-professional-services', 'local-businesses', 'ecommerce'],
  },
  Manchester: {
    market: 'Manchester has a strong digital, media and creative sector, with MediaCity in neighbouring Salford, plus retail, education and professional services. It is the commercial centre of the North West.',
    search: 'Businesses often serve Greater Manchester as a whole, so location targeting and local pages need to reflect the towns customers actually search from.',
    who: [['Retail & eCommerce', 'Shopping, Meta and SEO for online sales.', 'cart'], ['Professional services', 'Local SEO and search campaigns.', 'shield'], ['Education & training', 'Course and enrolment campaigns.', 'users']],
    faq: ['Can you target Greater Manchester towns separately?', 'Yes. We can build campaigns and location pages around the specific towns and areas you serve.'],
    inds: ['ecommerce', 'b2b-professional-services', 'education'],
  },
  Birmingham: {
    market: 'Birmingham has a long manufacturing and engineering tradition alongside a large professional services sector, retail, universities and healthcare. It is the UK’s second-largest city.',
    search: 'B2B buyers search for specialist suppliers by product and capability. Local service businesses compete across the wider West Midlands.',
    who: [['Engineering & manufacturing', 'Product-led SEO and Google Ads for B2B leads.', 'chart'], ['Professional services', 'Search campaigns and trust-building content.', 'shield'], ['Healthcare & clinics', 'Local SEO and appointment campaigns.', 'phone']],
    faq: ['Do you work with manufacturers that sell to other businesses?', 'Yes. We focus on searches for your products and capabilities and measure results by qualified enquiries.'],
    inds: ['b2b-professional-services', 'healthcare-wellness', 'local-businesses'],
  },
  Dubai: {
    market: 'Dubai is a regional hub for real estate, tourism and hospitality, retail and eCommerce, and professional services, with thousands of businesses in free zones and on the mainland. Competition for online attention is high.',
    search: 'Audiences are international and multilingual, mostly English and Arabic. Many customers prefer to enquire by WhatsApp, so campaigns should make that easy and track it.',
    who: [['Real estate', 'Search and Meta lead generation with lead quality checks.', 'map'], ['Hospitality & tourism', 'Google Business Profile, reviews and seasonal campaigns.', 'star'], ['Retail & eCommerce', 'Shopping, Meta and marketplace growth.', 'cart']],
    faq: ['Can you track WhatsApp enquiries from ads?', 'Yes. We track clicks to WhatsApp as conversions and can connect WhatsApp Business to your lead process so you see which campaigns bring conversations.'],
    inds: ['real-estate', 'local-businesses', 'ecommerce'],
  },
  'Abu Dhabi': {
    market: 'Abu Dhabi’s economy includes energy, government-linked organisations, real estate, healthcare, education and growing tourism and culture. Many buyers value credibility and established brands.',
    search: 'Audiences search in English and Arabic. Healthcare, education and real estate searches are competitive, and trust signals such as reviews and clear credentials matter.',
    who: [['Healthcare providers', 'Specialty search campaigns and reviews.', 'shield'], ['Education', 'Enrolment campaigns for schools and training centres.', 'users'], ['Real estate', 'Project campaigns and lead generation.', 'map']],
    faq: ['Do you prepare Arabic ads?', 'Where your audience searches in Arabic we can run Arabic campaigns. Arabic copy is reviewed by a native speaker before going live.'],
    inds: ['healthcare-wellness', 'education', 'real-estate'],
  },
  Sharjah: {
    market: 'Sharjah has a large base of small and medium businesses in trading and manufacturing, a major education cluster around University City, and family-focused retail and services. Customers are often value-conscious.',
    search: 'Many Sharjah residents compare options across Sharjah and Dubai, so location targeting, clear pricing and fast replies help win enquiries.',
    who: [['Trading & manufacturing', 'B2B SEO and Google Ads for enquiries.', 'chart'], ['Education & training', 'Course and admission campaigns.', 'users'], ['Retail & services', 'Local search and social campaigns.', 'cart']],
    faq: ['Can you target Sharjah without wasting budget on Dubai?', 'Yes. We can target by area and test whether including neighbouring emirates brings profitable customers before expanding.'],
    inds: ['b2b-professional-services', 'education', 'local-businesses'],
  },
  Toronto: {
    market: 'Toronto is Canada’s largest city and business centre, with finance, technology, real estate, professional services and a very multicultural population.',
    search: 'Local searches often include the neighbourhood or GTA city. Multicultural audiences can make multi-language campaigns worthwhile in some categories.',
    who: [['Professional services', 'SEO and paid search for high-value enquiries.', 'shield'], ['Real estate', 'Search and social lead generation.', 'map'], ['Tech & startups', 'Content, LinkedIn and Google Ads.', 'monitor']],
    faq: ['Can you target the Greater Toronto Area as well as the city?', 'Yes. Campaigns can cover the GTA or focus on cities such as Mississauga or Markham based on where your customers are.'],
    inds: ['b2b-professional-services', 'real-estate', 'local-businesses'],
  },
  Vancouver: {
    market: 'Vancouver’s economy includes technology, real estate, tourism, film production and outdoor and lifestyle brands, with strong trade links to Asia-Pacific.',
    search: 'Customers value sustainability, reviews and authentic brands. Lifestyle and outdoor brands rely heavily on Instagram and Shopping campaigns.',
    who: [['Lifestyle & outdoor brands', 'Meta, Shopping and SEO for online sales.', 'cart'], ['Real estate', 'Search and social lead generation.', 'map'], ['Tourism & hospitality', 'Local visibility and seasonal campaigns.', 'star']],
    faq: ['How do you work across the time difference with Vancouver?', 'Calls are scheduled in your morning or our evening. Day-to-day updates go by email and WhatsApp, and reports arrive on an agreed schedule.'],
    inds: ['ecommerce', 'real-estate', 'local-businesses'],
  },
  Calgary: {
    market: 'Calgary is known for energy and agriculture, with construction, home services and a growing technology sector. Many businesses serve wider Alberta as well as the city.',
    search: 'Home service and trade searches are seasonal and urgent, such as heating repairs in winter. Local reviews and Google Maps visibility drive calls.',
    who: [['Home services & trades', 'Google Ads, local SEO and call tracking.', 'phone'], ['Energy & industrial B2B', 'SEO and LinkedIn for specialist services.', 'chart'], ['Construction', 'Lead generation for residential and commercial work.', 'map']],
    faq: ['Can campaigns change with the seasons?', 'Yes. We plan budgets and ads around seasonal demand so spend rises when customers are searching most.'],
    inds: ['home-services', 'b2b-professional-services', 'real-estate'],
  },
  Sydney: {
    market: 'Sydney is Australia’s largest city and financial centre, with professional services, tourism, real estate and a strong eCommerce sector. Competition in search is high.',
    search: 'Local searches often include the suburb. Australians rely heavily on Google and reviews before choosing a provider.',
    who: [['Professional services', 'SEO and Google Ads for high-value leads.', 'shield'], ['eCommerce brands', 'Shopping, Meta and SEO for online sales.', 'cart'], ['Real estate', 'Search and social lead generation.', 'map']],
    faq: ['Can you target specific Sydney suburbs?', 'Yes. Campaigns and location pages can focus on the suburbs you serve, with budgets set by results.'],
    inds: ['b2b-professional-services', 'ecommerce', 'real-estate'],
  },
  Melbourne: {
    market: 'Melbourne has strong retail, hospitality and food, education, healthcare and creative industries. It is known for an active small-business and café culture.',
    search: 'Local discovery happens on Google Maps and Instagram, especially for food, retail and services. Reviews strongly shape choices.',
    who: [['Hospitality & food', 'Google Business Profile, reviews and Instagram.', 'star'], ['Retail & eCommerce', 'Shopping, Meta and SEO.', 'cart'], ['Education & healthcare', 'Enrolment and appointment campaigns.', 'users']],
    faq: ['Do you help with Google reviews?', 'Yes. We set up simple ways to ask happy customers for reviews and help you respond to all reviews professionally. We never post fake reviews.'],
    inds: ['local-businesses', 'ecommerce', 'healthcare-wellness'],
  },
  Brisbane: {
    market: 'Brisbane is a fast-growing city with construction, tourism, healthcare, education and a growing population moving from other states. Many businesses serve South East Queensland.',
    search: 'Population growth means steady demand for trades, home services and healthcare. Local SEO and Google Ads are the main channels for service businesses.',
    who: [['Construction & trades', 'Local SEO, Google Ads and call tracking.', 'phone'], ['Healthcare', 'Appointment campaigns and reviews.', 'shield'], ['Tourism & hospitality', 'Local visibility and seasonal campaigns.', 'star']],
    faq: ['Can you cover the Gold Coast and Sunshine Coast too?', 'Yes. We can target South East Queensland broadly or focus on the areas where you can serve customers profitably.'],
    inds: ['home-services', 'healthcare-wellness', 'local-businesses'],
  },
};

function serveAnswer(country: string, city: string) {
  if (city === 'Noida') return 'Yes. Our office is in Sector 8, Noida, so you can work with us in person as well as online.';
  if (country === 'india') return `Yes. Our team works from Noida, so we share your time zone. We work with ${city} businesses by video call, phone and WhatsApp, with regular reports.`;
  if (country === 'usa') return `Yes. We work with ${city} businesses remotely, with a US presence in Wilmington, Delaware, and calls scheduled in your time zone. We do not have an office in ${city}.`;
  return `Yes, remotely. We do not have an office in ${city}; we work by video call, email and WhatsApp, with an agreed reporting schedule.`;
}

function cityPage(countrySlug: string, city: string, i: number): NewPage {
  const c = COUNTRIES.find((x) => x.slug === countrySlug)!;
  const d = CITY[city];
  const local = countrySlug === 'india' ? 'Our team in Noida' : 'Our team';
  return {
    slug: `locations/${countrySlug}/${kebab(city)}`, kind: 'page', title: `Digital Marketing Agency in ${city}`, sort: 400 + i, published: true, card: {}, seo: {},
    sections: [
      hero(`Locations · ${c.name} · ${city}`, `Digital marketing for businesses in ${city}`, `SEO, Google and Meta Ads, social media, websites and marketplace growth for ${city} businesses. ${local} plans every campaign around your customers and reports results you can check.`,
        { bullets: [{ text: 'Free analysis within 24 hours' }, { text: 'One dedicated account manager' }, { text: 'Monthly reports and client dashboard' }, { text: 'Scope and pricing agreed before work starts' }] }),
      S('richText', { bg: 'white', width: 'wide', heading: `Marketing in ${city}: what matters`, body: `${d.market}\n\n${d.search}\n\nThat is why we start with a review of your website, competitors and current marketing before recommending any channel or budget.` }),
      S('cards', { bg: 'light', heading: `Who we help in ${city}`, columns: '3', numbered: false, items: d.who.map(([title, text, icon]) => ({ icon, title, text })) }),
      S('links', { bg: 'white', eyebrow: 'Services', heading: `Services for ${city} businesses`, columns: '4', items: PILLAR_LINKS() }),
      S('faq', { bg: 'light', heading: `FAQs for ${city} businesses`, items: [
        { q: `Do you work with businesses in ${city}?`, a: serveAnswer(countrySlug, city) },
        { q: d.faq[0], a: d.faq[1] },
        { q: 'How quickly can we start?', a: 'You get a free analysis report within 24 hours of your enquiry. Most projects start within one to two weeks of approving the proposal.' },
      ] }),
      S('links', { bg: 'white', heading: 'Related pages', columns: '3', items: [...d.inds.map(ind).filter(Boolean) as any[], link(`Digital marketing in ${c.name}`, `/locations/${countrySlug}`, '', 'map'), link('All locations', '/locations', '', 'map')] }),
      cta(`Grow your business in ${city}`, 'Tell us about your goals and get a free, no-obligation proposal.'),
    ],
  };
}

/* ---------------- Service + location ---------------- */
const SL: Record<string, { intro: string; body: string; bullets: string[]; faqs: [string, string][] }> = {
  'uae/dubai/seo-agency': {
    intro: 'SEO for Dubai businesses: technical fixes, English and Arabic keyword research, local visibility and content that earns enquiries, with honest monthly reporting.',
    body: 'Dubai search results are crowded with international brands, directories and aggregators, especially in real estate, hospitality and professional services. Winning organic traffic means choosing keywords you can realistically rank for, building pages that answer buyers’ questions and making your Google Business Profile and reviews work hard.\n\nWe plan SEO for both English and Arabic searches where your audience needs it, set up location pages for the areas you serve, and make enquiries easy by phone, form and WhatsApp. Results are reported as rankings, organic traffic and leads, not vanity metrics.',
    bullets: ['English and Arabic keyword research', 'Google Business Profile and reviews', 'Technical SEO and site speed', 'Content and location pages'],
    faqs: [['How long does SEO take in Dubai?', 'Most sites see early movement within three to six months, depending on competition, the current state of the site and how quickly changes are made. We report progress monthly.'], ['Do you guarantee first-page rankings?', 'No. Nobody controls Google’s rankings. We focus on the work that improves visibility and show you the results honestly.']],
  },
  'uae/dubai/google-ads-agency': {
    intro: 'Google Ads management for Dubai businesses: search, Performance Max and YouTube campaigns built around enquiries and sales, with WhatsApp and call tracking.',
    body: 'Clicks in Dubai can be expensive, particularly in real estate, legal and medical categories. Profitable campaigns depend on precise keywords, strong negative keyword lists, landing pages that convert and accurate conversion tracking, including WhatsApp clicks and phone calls.\n\nWe can run campaigns in English and Arabic, target the emirates and areas that matter to you and adjust bids by time of day and device. You see cost per lead and return on ad spend in plain reports, and you always own your Google Ads account.',
    bullets: ['Search and Performance Max', 'WhatsApp and call conversion tracking', 'English and Arabic ad copy', 'Landing page recommendations'],
    faqs: [['What budget do we need for Google Ads in Dubai?', 'It depends on your category and goals. We review your market and give a recommended starting budget in your proposal, then scale what works.'], ['Do we own the ad account?', 'Yes. The account is yours and we work in it with access you grant.']],
  },
  'uk/london/social-media-marketing': {
    intro: 'Social media marketing for London businesses: strategy, content, community management and paid social on Instagram, Facebook, LinkedIn and TikTok.',
    body: 'London audiences see a huge amount of content every day, so brands need a clear voice, consistent posting and creative that stands out in the first second. For B2B firms, LinkedIn thought leadership often matters more than follower counts; for consumer brands, Instagram and TikTok drive discovery.\n\nWe build a content calendar around your goals, create posts and short videos, manage comments and messages, and run paid social campaigns with consent-aware tracking under UK privacy rules. Monthly reports show reach, engagement, leads and sales where they can be tracked.',
    bullets: ['Content calendar and creative', 'Instagram, Facebook, LinkedIn and TikTok', 'Community management', 'Paid social with consent-aware tracking'],
    faqs: [['Which platforms should a London business use?', 'It depends on your audience. B2B firms usually focus on LinkedIn; consumer brands on Instagram, Facebook and TikTok. We recommend platforms in your strategy.'], ['Do you work remotely with London clients?', 'Yes. We do not have a London office; we work by video call and email, and UK mornings overlap with our afternoons.']],
  },
  'canada/toronto/ppc-management': {
    intro: 'PPC management for Toronto businesses: Google Ads and Microsoft Ads campaigns across the GTA, managed for qualified leads and sales with clear reporting.',
    body: 'Toronto’s competitive categories, from real estate and legal services to home services, mean cost per click can climb quickly. Good PPC management keeps spend focused on high-intent searches, the right GTA locations and landing pages that turn clicks into enquiries.\n\nWe set up conversion tracking first, build tightly themed campaigns, test ad copy continuously and remove wasted spend each week. Where it helps, we add Microsoft Ads, which can reach searchers at lower cost. You get cost per lead, return on ad spend and search term insights in plain language.',
    bullets: ['Google Ads and Microsoft Ads', 'GTA location targeting', 'Conversion and call tracking', 'Weekly optimisation'],
    faqs: [['Can you bill in Canadian dollars?', 'Ask us about billing in CAD when we prepare your proposal. Ad spend is paid directly to Google or Microsoft from your own account.'], ['How soon will we see results?', 'Search campaigns can bring enquiries within days of launch. Performance usually improves over the first one to three months as we optimise.']],
  },
  'india/delhi/web-development': {
    intro: 'Website development for Delhi businesses: fast, mobile-first WordPress, Shopify and custom websites built to bring enquiries, with SEO basics done right from day one.',
    body: 'Most Delhi customers will see your website on a phone, often on a slower connection, and decide within seconds whether to stay. A good business website loads quickly, explains what you do clearly, shows proof and makes it easy to call, fill a form or start a WhatsApp chat.\n\nWe design and build WordPress, Shopify and custom websites with clean structure, technical SEO, analytics and conversion tracking set up before launch. Our team is in Noida, so meetings in Delhi NCR can be arranged, and we can support your site after launch.',
    bullets: ['WordPress, Shopify and custom builds', 'Mobile-first, fast-loading pages', 'SEO and analytics set up at launch', 'WhatsApp and enquiry forms'],
    faqs: [['How long does a website take to build?', 'A typical business website takes four to eight weeks, depending on the number of pages, content readiness and features. We share a timeline in the proposal.'], ['Will we be able to edit the website ourselves?', 'Yes. We build on platforms you can update, and we show your team how to edit pages and content.']],
  },
  'australia/ecommerce-seo': {
    intro: 'eCommerce SEO for Australian online stores: category and product optimisation, technical fixes and content that bring buyers from Google, with reporting tied to revenue.',
    body: 'Australian shoppers compare widely before buying, and online stores compete with large retailers and marketplaces in search results. Category pages, product data, site speed and internal linking usually decide which stores earn organic sales.\n\nWe audit your store on Shopify, WooCommerce or another platform, fix crawl and duplicate-content issues, optimise categories and products for the searches Australians use, add product schema and improve speed. Reports show organic revenue and orders where your analytics tracks them, not just rankings.',
    bullets: ['Category and product optimisation', 'Technical and duplicate-content fixes', 'Product schema and speed', 'Revenue-focused reporting'],
    faqs: [['Do you work with Shopify stores?', 'Yes. We work with Shopify, WooCommerce and other platforms, and we handle common Shopify issues such as duplicate collection URLs.'], ['Do you have an office in Australia?', 'No. We work with Australian clients remotely; Indian mornings overlap with Australian afternoons for calls.']],
  },
  'usa/amazon-marketing': {
    intro: 'Amazon marketing for US sellers and brands: listing optimisation, Amazon PPC, A+ Content and account support to grow sales on Amazon.com profitably.',
    body: 'Amazon.com is highly competitive, and visibility depends on relevance, conversion rate, reviews and advertising. Sellers who win usually have well-researched listings, strong images and A+ Content, healthy inventory and Sponsored Products and Brands campaigns managed against a clear profit target.\n\nWe research keywords, rewrite titles, bullets and backend terms, plan A+ Content for brand-registered sellers, and manage advertising with ACoS and TACoS goals. We also help monitor account health. Our US presence is in Wilmington, Delaware, and our marketplace team works across US time zones.',
    bullets: ['Listing and keyword optimisation', 'Sponsored Products, Brands and Display', 'A+ Content and Brand Store', 'Account health support'],
    faqs: [['Do you need Brand Registry to work with us?', 'No, but Brand Registry unlocks A+ Content, Sponsored Brands and Brand Store, so we usually recommend it.'], ['Can you guarantee sales numbers?', 'No. Results depend on product, price, reviews and competition. We set targets together and report honestly on progress.']],
  },
  'uk/marketplace-management': {
    intro: 'Marketplace management for UK sellers: Amazon.co.uk, eBay and other marketplaces managed day to day, from listings and advertising to account health.',
    body: 'UK shoppers buy heavily through Amazon.co.uk and eBay, and many sellers also list on other marketplaces. Each platform has its own rules, fees, search algorithm and advertising tools, and keeping catalogues, prices and stock in sync takes time.\n\nWe manage listings, run marketplace advertising, keep an eye on account health and policy notices, and report sales, ad spend and profitability by channel. We work remotely with UK sellers, with calls scheduled in UK hours.',
    bullets: ['Amazon.co.uk and eBay management', 'Marketplace advertising', 'Catalogue and stock sync support', 'Account health monitoring'],
    faqs: [['Which marketplaces do you manage in the UK?', 'Mainly Amazon.co.uk and eBay, plus other marketplaces where they suit your products. We recommend channels in your proposal.'], ['Do you handle VAT or customs?', 'No. VAT, customs and legal registration should be handled by your accountant or adviser; we focus on marketplace marketing and operations.']],
  },
};

function serviceLocationPage([path, title, svc, country]: typeof SVC_LOC[number], i: number): NewPage {
  const [kind, slug] = svc.includes(':') ? svc.split(':') : ['services', svc];
  const href = kind === 'marketplace' ? (slug === 'amazon' ? '/marketplace/amazon' : `/marketplace/${slug}`) : `/services/${slug}`;
  const c = COUNTRIES.find((x) => x.slug === country)!;
  const d = SL[path];
  const parts = path.split('/');
  const cityLink = parts.length === 3 ? link(`Digital marketing in ${parts[1].replace(/-/g, ' ').replace(/\b\w/g, (m) => m.toUpperCase())}`, `/locations/${parts[0]}/${parts[1]}`, '', 'map') : null;
  return {
    slug: `locations/${path}`, kind: 'page', title, sort: 500 + i, published: true, card: {}, seo: {},
    sections: [
      hero(`Locations · ${c.name}`, title, d.intro, { bullets: d.bullets.map((text) => ({ text })), ...(kind === 'marketplace' ? { primaryLink: '/marketplace/contact' } : {}) }),
      S('richText', { bg: 'white', width: 'wide', heading: 'What matters in this market', body: d.body }),
      S('faq', { bg: 'light', heading: 'FAQs', items: [...d.faqs, ['When will I get my analysis report?', 'You get a free analysis report within 24 hours of your enquiry, followed by a tailored proposal.']].map(([q, a]) => ({ q, a })) }),
      S('links', { bg: 'white', heading: 'Learn more', columns: '3', items: [link('Service overview', href, '', 'sparkle'), ...(cityLink ? [cityLink] : []), link(`Digital marketing in ${c.name}`, `/locations/${c.slug}`, '', 'map'), link('All locations', '/locations', '', 'map')] }),
      cta(`Talk to us about ${title.replace(/ in .*/, '').toLowerCase()}`, 'Get a free, no-obligation proposal.', 'Get a Free Proposal →', kind === 'marketplace' ? '/marketplace/contact' : '/contact'),
    ],
  };
}

/* ---------------- Legal ---------------- */
const legal = (slug: string, title: string, intro: string, body: string): NewPage => ({
  slug, kind: 'page', title, sort: 990, published: true, card: {}, seo: {},
  sections: [
    S('hero', { bg: 'light', breadcrumb: true, heading: title, text: `${intro} Last updated: ${UPDATED}.`, badges: [], cardStats: [], bullets: [] }),
    S('richText', { bg: 'white', width: 'narrow', body }),
  ],
});
const WHO = 'Dr. Digital Ads is a brand of Gstar Infotech ("we", "us", "our"), with offices at 111, F Block, Sector 8, Noida, Uttar Pradesh 201301, India and 2604 Whittier Place, Wilmington, Delaware 19808, USA.';

const PRIVACY = `${WHO} This policy explains what personal information we collect through drdigitalads.com, why we collect it and the choices you have.

## Information we collect
- **Enquiry and proposal forms:** your name, email address, phone number, company, website, budget, the services you are interested in and your message.
- **Free Website Analyzer:** the website address you enter, the optional keyword and market, and the analysis results. If you download the PDF report we ask for your name, email address and phone number.
- **Client portal:** if you are a client, your name, email address, a securely hashed password, and the reports and files shared with you.
- **Technical data:** basic server logs such as IP address, browser type and pages requested, used to keep the site secure and working.
- **Cookies:** see our [Cookie Policy](/cookie-policy).

## How we use your information
- To reply to your enquiry, prepare analysis reports and proposals, and follow up about our services.
- To provide the client portal and deliver the work we have agreed with you.
- To keep the website secure, prevent abuse and fix problems.
- To understand how the website is used and improve it, where analytics is enabled.
- To meet legal, tax and accounting obligations.

We do not sell your personal information.

## Who we share it with
- **Service providers** that host and run the website, such as our hosting provider, and email or messaging services we use to contact you.
- **Data providers used by the analyzer:** the website address you enter (not your personal details) is sent to services such as Google PageSpeed Insights to measure speed, and may be sent to SEO data providers to retrieve public backlink and ranking data.
- **Advertising and analytics providers**, such as Google or Meta, where their tags are enabled on the site and, where required, you have consented.
- **Authorities**, where the law requires it.

## How long we keep it
We keep enquiry and lead information for as long as needed to respond and follow up, and client information for the length of our relationship plus any period required by law. Analyzer reports may be kept so that report links continue to work. You can ask us to delete your information at any time.

## Your choices and rights
You can ask us to access, correct or delete your personal information, or object to marketing messages, by emailing [${EMAIL}](mailto:${EMAIL}). Depending on where you live, you may have further rights under laws such as India’s Digital Personal Data Protection Act, the UK GDPR or US state privacy laws. We will respond within a reasonable time and as required by applicable law.

## Security
We use HTTPS, hashed passwords and access controls to protect your information. No website is completely secure, so please contact us if you believe your information has been put at risk.

## International transfers
We work with clients in several countries and our team is based in India and the USA, so your information may be processed outside your own country. We take reasonable steps to protect it wherever it is processed.

## Children
Our website and services are intended for businesses and adults. We do not knowingly collect personal information from children.

## Changes to this policy
We may update this policy from time to time. The date at the top shows when it was last changed.

## Contact
Questions about this policy: [${EMAIL}](mailto:${EMAIL}).`;

const TERMS = `${WHO} These terms apply to your use of drdigitalads.com, including the Free Website Analyzer and the client portal. By using the website you agree to them. Work we do for clients is governed by the proposal or agreement signed for that work, which takes priority over these terms where they differ.

## Using the website
You agree to use the website lawfully and not to attempt to disrupt it, gain unauthorised access, overload it with automated requests, or misuse the forms to send spam.

## Free Website Analyzer
- The analyzer checks publicly available information about the website address you enter. Only analyse websites you own or have permission to review.
- Reports are generated automatically, are provided free of charge and "as is", and are for general guidance. They are not a guarantee of rankings, traffic or sales.
- Some data comes from third-party sources such as Google PageSpeed Insights and may be unavailable or change over time.
- We may limit use of the analyzer to keep it available for everyone.

## Client portal
Access is provided to clients and their authorised team members. Keep your login details confidential and tell us immediately if you think your account has been misused. We may suspend access to protect the security of the portal.

## Proposals and services
Proposals, quotes and analysis reports describe our recommendations and expected scope. Prices, deliverables, timelines and payment terms are binding only once agreed in writing. We do not guarantee specific search rankings, positions in AI answers, advertising results or sales, because these depend on factors outside our control.

## Intellectual property
The website’s design, text, graphics, illustrations and software belong to us or our licensors. You may not copy or reuse them without permission, except for reports we generate for you, which you may use for your own business.

## Third-party links and platforms
The website links to third-party websites and platforms such as Google, Meta and marketplaces. We are not responsible for their content, policies or availability.

## Limitation of liability
To the extent permitted by law, we are not liable for indirect or consequential losses, or for loss of profits, revenue or data, arising from use of the website or the free tools. Nothing in these terms limits liability that cannot be limited by law.

## Changes
We may update these terms from time to time. The date at the top shows when they were last changed.

## Governing law
These terms are governed by the laws of India, and the courts of Uttar Pradesh, India have jurisdiction, unless a signed client agreement says otherwise or mandatory local law applies.

## Contact
[${EMAIL}](mailto:${EMAIL})`;

const COOKIES = `This policy explains how drdigitalads.com, operated by Dr. Digital Ads (a brand of Gstar Infotech), uses cookies and similar technologies.

## What cookies are
Cookies are small text files stored by your browser. Some are needed for a website to work; others help measure use or show relevant advertising.

## Cookies we set
| Cookie | Purpose | How long |
|---|---|---|
| \`dda_session\` | Keeps you signed in to the client portal or admin area. Only set when you log in. | Until you sign out or the session expires |
| \`dda_pdf_<report>\` | Remembers that you have filled in the short form, so you can download a Free Website Analyzer PDF report. | About 2 hours |

These cookies are strictly necessary for the features you use and do not track you across other websites.

## Analytics and advertising cookies
We may use tools such as Google Analytics, Google Ads or Meta Pixel to understand how the website is used and to measure our advertising. When these tools are enabled they set their own cookies. Where the law requires it, they are only used after you give consent.

## Third-party content
Some pages may include embedded content, such as YouTube videos or maps, which may set cookies from those providers.

## Managing cookies
You can block or delete cookies in your browser settings. Blocking strictly necessary cookies may stop the client portal or report downloads from working. You can also opt out of Google Analytics with Google’s browser add-on and adjust ad preferences in your Google and Meta accounts.

## Contact
Questions about cookies: [${EMAIL}](mailto:${EMAIL}).`;

const DISCLAIMER = `${WHO}

## General information
Content on drdigitalads.com, including blog posts, guides, glossary entries and the Free Website Analyzer, is general information about digital marketing. It is not legal, financial or tax advice, and it may not suit your particular situation.

## No guaranteed results
Search rankings, appearances in AI-generated answers, advertising performance and sales depend on many factors outside our control, including search engine and platform algorithms, competition and market conditions. We do not guarantee any particular result.

## Case studies and testimonials
Case studies and testimonials describe results achieved for specific clients at a specific time. They are not a promise that you will achieve the same results.

## Free Website Analyzer
Analyzer reports are generated automatically from checks on publicly available data and third-party sources. They may contain errors or be incomplete, and some measurements may be unavailable at the time of the check. Please review recommendations with a qualified professional before making major changes to your website.

## Trademarks and partner badges
Google, Meta, Facebook, Instagram, Shopify, Amazon, Flipkart, eBay, Etsy and other names are trademarks of their respective owners. Their use on this website does not imply endorsement unless stated, and partner or certification badges refer only to the programmes named.

## External links
Links to other websites are provided for convenience. We do not control and are not responsible for their content.

## Contact
[${EMAIL}](mailto:${EMAIL})`;

/* ---------------- Company, resources, academy ---------------- */
const TEAM = (): NewPage => ({
  slug: 'team', kind: 'page', title: 'Our Team', sort: 920, published: true, card: {}, seo: {},
  sections: [
    hero('About · Team', 'The team behind your growth', 'Specialists in SEO, paid media, social, content, websites, marketplaces and analytics, working together under one account manager who knows your business.', { secondaryText: 'Join our team', secondaryLink: '/careers', image: '/illustrations/team.svg' }),
    S('cards', { bg: 'white', eyebrow: 'Our specialists', heading: 'One team, every channel', columns: '3', numbered: false, items: [
      { icon: 'search', title: 'SEO & AI search', text: 'Technical SEO, content strategy, local SEO and visibility in AI-generated answers.' },
      { icon: 'dollar', title: 'Paid media', text: 'Google Ads, Meta Ads, Microsoft Ads and LinkedIn campaigns run by certified specialists.' },
      { icon: 'users', title: 'Social & content', text: 'Content calendars, design, short video and community management.' },
      { icon: 'monitor', title: 'Web development', text: 'WordPress, Shopify and custom websites built for speed and conversions.' },
      { icon: 'cart', title: 'Marketplace team', text: 'Amazon, Flipkart, eBay and Etsy listings, advertising and account support.' },
      { icon: 'chart', title: 'Analytics & reporting', text: 'GA4, Tag Manager, conversion tracking and the reports in your client dashboard.' },
    ] }),
    S('split', { bg: 'light', eyebrow: 'How we work', heading: 'You always know who to talk to', text: 'Every client has one dedicated account manager. They coordinate the specialists on your account, share progress and are your first point of contact.', bullets: [{ text: 'Offices in Noida, India and Wilmington, Delaware, USA' }, { text: 'Certified Google & Meta Ads specialists' }, { text: 'Regular reviews and a client dashboard' }], buttonText: 'Meet us on a call →', buttonLink: '/contact', image: '/illustrations/process.svg', imageSide: 'right', videoUrl: '' }),
    cta('Want to work with us?', 'Tell us about your goals and get a free, no-obligation proposal.'),
  ],
});

const CAREERS = (): NewPage => ({
  slug: 'careers', kind: 'page', title: 'Careers', sort: 930, published: true, card: {}, seo: {},
  sections: [
    hero('About · Careers', 'Build your career in digital marketing', 'We are always glad to hear from people who care about results, learn fast and enjoy solving problems for clients.', { primaryText: 'Send your CV →', primaryLink: `mailto:${EMAIL}?subject=Career%20application`, secondaryText: 'About us', secondaryLink: '/about', image: '/illustrations/team.svg' }),
    S('cards', { bg: 'white', eyebrow: 'Areas we hire for', heading: 'Where you could fit', columns: '3', numbered: false, items: [
      { icon: 'search', title: 'SEO', text: 'SEO executives and specialists, technical SEO and content strategy.' },
      { icon: 'dollar', title: 'Paid media', text: 'Google Ads and Meta Ads executives and managers.' },
      { icon: 'pen', title: 'Content & design', text: 'Content writers, graphic designers and video editors.' },
      { icon: 'monitor', title: 'Web development', text: 'WordPress, Shopify and front-end developers.' },
      { icon: 'cart', title: 'Marketplaces', text: 'Amazon and Flipkart account executives.' },
      { icon: 'users', title: 'Client servicing', text: 'Account managers who keep clients informed and projects on track.' },
    ] }),
    S('steps', { bg: 'light', eyebrow: 'How to apply', heading: 'Simple hiring process', items: [
      { title: 'Send your CV', text: `Email ${EMAIL} with your CV, the role you are interested in and links to your work.` },
      { title: 'Short call', text: 'If there is a suitable opening, we arrange a short introductory call.' },
      { title: 'Practical task', text: 'For most roles, a small task related to the work you would do.' },
      { title: 'Final discussion', text: 'A conversation about the role, expectations and next steps.' },
    ] }),
    S('richText', { bg: 'white', width: 'narrow', heading: 'Current openings', body: `Openings change regularly. If no role is listed here, you are still welcome to send your CV to [${EMAIL}](mailto:${EMAIL}) with the subject “Career application”, and we will contact you when a suitable position opens.\n\nWe never ask candidates to pay any fee at any stage of hiring.` }),
  ],
});

const POSTS: [string, string, string, string][] = [
  ['GEO explained: how to get recommended by ChatGPT', '/blog/geo-explained-get-recommended-by-chatgpt', 'What generative engine optimization is and the first steps to take.', 'sparkle'],
  ['How to get cited in Google AI Overviews', '/blog/google-ai-overviews-get-cited', 'Become one of the sources Google quotes in AI answers.', 'search'],
  ['Google Ads vs Meta Ads: where to spend first', '/blog/google-ads-vs-meta-ads-where-to-spend-first', 'A simple framework to split your first budget.', 'dollar'],
  ['Shopify SEO fixes that increase sales', '/blog/shopify-seo-fixes-that-increase-sales', 'The store issues that quietly cost sales, and how to fix them.', 'cart'],
  ['Google Business Profile checklist', '/blog/google-business-profile-checklist', 'Settings local businesses use to improve map visibility.', 'map'],
  ['High-converting landing page elements', '/blog/high-converting-landing-page-elements', 'The building blocks we test on every landing page.', 'monitor'],
  ['30-day social media content plan', '/blog/30-day-social-media-content-plan', 'Post ideas, formats and timings for a month.', 'users'],
];
const GUIDES = (): NewPage => ({
  slug: 'resources/guides', kind: 'page', title: 'Guides & Downloads', sort: 960, published: true, card: {}, seo: {},
  sections: [
    hero('Resources · Guides', 'Practical marketing guides', 'Step-by-step guides and checklists from our team, on SEO, AI search, paid ads, eCommerce and social media. Free to read and use.', { primaryText: 'Analyze my website free →', primaryLink: '/seo-analyzer', secondaryText: 'All blog posts', secondaryLink: '/blog', image: '/illustrations/content.svg' }),
    S('links', { bg: 'white', eyebrow: 'Guides', heading: 'Start with these guides', columns: '3', items: POSTS.map(([t, u, d, i]) => link(t, u, d, i)) }),
    S('links', { bg: 'light', eyebrow: 'Tools & references', heading: 'Free tools and references', columns: '3', items: [link('Free Website Analyzer', '/seo-analyzer', 'Check SEO, speed, mobile and AI search readiness in about a minute.', 'search'), link('Digital Marketing Glossary', '/resources/glossary', 'Plain-English definitions of common marketing terms.', 'pen'), link('FAQs', '/faqs', 'Answers about our services, marketplaces and academy.', 'chat')] }),
    cta('Want a plan made for your business?', 'Get a free analysis report within 24 hours and a tailored proposal.'),
  ],
});

const academyInfo = (slug: string, title: string, heading: string, text: string, sections: Sec[], sort: number): NewPage => ({
  slug: `academy/${slug}`, kind: 'page', title, sort, published: true, card: {}, seo: {},
  sections: [hero('Academy', heading, text, { primaryText: 'Academy enquiry →', primaryLink: '/academy/contact', secondaryText: 'View courses', secondaryLink: '/academy', image: '/illustrations/academy.svg' }), ...sections,
    cta('Ready to start learning?', 'Tell us which course interests you and we will share fees and upcoming batch dates.', 'Academy enquiry →', '/academy/contact')],
});
const ADMISSIONS = () => academyInfo('admissions', 'Fees, Duration & Enrolment', 'Fees, duration and enrolment', 'How to join a Dr. Digital Ads Academy course, and what to ask about fees, batch timings and format before you enrol.', [
  S('cards', { bg: 'white', eyebrow: 'Key information', heading: 'What to know before you enrol', columns: '3', numbered: false, items: [
    { icon: 'dollar', title: 'Fees', text: 'Fees depend on the course, format and batch. Our academy team shares the current fee and what it includes when you enquire.' },
    { icon: 'clock', title: 'Duration', text: 'Each course has its own duration. You get the schedule and total hours for your chosen course before enrolling.' },
    { icon: 'users', title: 'Batch timings', text: 'Ask about weekday and weekend batch options available for upcoming intakes.' },
    { icon: 'monitor', title: 'Delivery format', text: 'We confirm whether your batch is online, in-person at our Noida office or a mix of both.' },
    { icon: 'check', title: 'Course completion', text: 'Completion requirements, such as assignments and a final project, are explained at enrolment.' },
    { icon: 'shield', title: 'Payment', text: 'Accepted payment methods and any instalment options are shared with your fee details. Always pay only through official channels.' },
  ] }),
  S('steps', { bg: 'light', eyebrow: 'Enrolment', heading: 'How to enrol', items: [
    { title: 'Send an enquiry', text: 'Tell us which course interests you and your current experience.' },
    { title: 'Get course details', text: 'We share fees, duration, batch dates and format.' },
    { title: 'Confirm your seat', text: 'Complete enrolment and payment through our official process.' },
    { title: 'Start learning', text: 'Receive your schedule and access details before the first session.' },
  ] }),
  S('faq', { bg: 'white', heading: 'Admission FAQs', items: [
    { q: 'Do I need prior experience?', a: 'Most courses start from the fundamentals. Advanced courses say so on their page.' },
    { q: 'Do you offer placement support?', a: 'Ask our academy team about the career guidance available for your course. We do not promise jobs or placements.' },
    { q: 'Can I pay in instalments?', a: 'Instalment options, where available, are shared with your fee details.' },
  ] }),
], 760);
const MENTORS = () => academyInfo('mentors', 'Mentors & Learning Method', 'Mentors and learning method', 'Courses are taught by practitioners who plan and run real campaigns, with a practical, project-based method.', [
  S('cards', { bg: 'white', eyebrow: 'Learning method', heading: 'How you learn with us', columns: '3', numbered: false, items: [
    { icon: 'users', title: 'Practitioner mentors', text: 'Learn from people who work on SEO, ads, social and websites as part of their day-to-day work.' },
    { icon: 'check', title: 'Practical learning', text: 'Every module includes exercises based on real-world campaigns.' },
    { icon: 'pen', title: 'Assignment feedback', text: 'Mentors review your assignments and projects and explain what to improve.' },
    { icon: 'chat', title: 'Doubt clearing', text: 'Time to ask questions during sessions, with the support format confirmed at enrolment.' },
    { icon: 'monitor', title: 'Industry tools', text: 'Hands-on with tools marketers use, such as Google Ads, Meta Ads Manager, GA4 and Search Console.' },
    { icon: 'star', title: 'Portfolio work', text: 'Finish with projects you can show to employers or clients.' },
  ] }),
  S('faq', { bg: 'light', heading: 'FAQs', items: [
    { q: 'Who teaches the courses?', a: 'Courses are taught by members of our marketing team and practitioners. Ask our academy team about the mentor for your batch.' },
    { q: 'Is the course practical?', a: 'Yes. Every module includes hands-on work and assignments.' },
  ] }),
], 770);

export function buildFinalPages(): NewPage[] {
  return [
    ...CITIES.map(([c, city], i) => cityPage(c, city, i)),
    ...SVC_LOC.map((row, i) => serviceLocationPage(row, i)),
    legal('privacy-policy', 'Privacy Policy', 'How Dr. Digital Ads collects, uses and protects personal information.', PRIVACY),
    legal('terms', 'Terms of Service', 'The terms for using drdigitalads.com, the Free Website Analyzer and the client portal.', TERMS),
    legal('cookie-policy', 'Cookie Policy', 'How drdigitalads.com uses cookies and similar technologies.', COOKIES),
    legal('disclaimer', 'Disclaimer', 'Important information about the content and tools on drdigitalads.com.', DISCLAIMER),
    TEAM(), CAREERS(), GUIDES(), ADMISSIONS(), MENTORS(),
  ];
}

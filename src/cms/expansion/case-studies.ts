/**
 * Client case studies (Results → Case Studies / Portfolio).
 * Copy describes each client's business (from their public website) and the scope of work Dr. Digital Ads delivers.
 * No performance numbers are invented: the "results" list stays empty until real, client-approved figures are added in the admin.
 */

type Svc = 'web' | 'maint' | 'seo' | 'smo' | 'gads' | 'meta' | 'brand' | 'content' | 'track' | 'lead' | 'sales';

const SVC: Record<Svc, { name: string; url: string; icon: string }> = {
  web: { name: 'Website Design & Development', url: '/services/website-development', icon: 'monitor' },
  maint: { name: 'Website Maintenance', url: '/services/website-development', icon: 'shield' },
  seo: { name: 'SEO', url: '/services/seo', icon: 'search' },
  smo: { name: 'Social Media Marketing', url: '/services/social-media-marketing', icon: 'users' },
  gads: { name: 'Google Ads', url: '/services/google-ads', icon: 'chart' },
  meta: { name: 'Meta Ads', url: '/services/meta-ads', icon: 'trend' },
  brand: { name: 'Branding', url: '/services/logo-brand-identity', icon: 'sparkle' },
  content: { name: 'Content Creation', url: '/services/content-marketing', icon: 'pen' },
  track: { name: 'Conversion Tracking', url: '/services/conversion-tracking', icon: 'eye' },
  lead: { name: 'Lead Generation', url: '/services/lead-generation', icon: 'phone' },
  sales: { name: 'Sales Growth', url: '/services/ecommerce-marketing', icon: 'cart' },
};

export interface CaseStudy {
  slug: string; name: string; short?: string; url: string; domain: string;
  industry: string; location: string; platform?: string; category: string;
  market?: [string, string];
  services: Svc[];
  headline: string; summary: string; about: string; brief: string;
  work: { svc: Svc; title?: string; text: string }[];
}

export const CASE_STUDIES: CaseStudy[] = [
  {
    slug: 'safety-xpress', category: 'eCommerce', name: 'Safety Xpress', url: 'https://safetyxpress.com.au/', domain: 'safetyxpress.com.au',
    industry: 'Workplace safety equipment · eCommerce', location: 'Australia', platform: 'BigCommerce',
    services: ['seo', 'smo', 'gads', 'meta'],
    headline: 'Safety Xpress: search, social and paid ads for an Australian safety equipment store',
    summary: 'SEO, social media and Google & Meta Ads for a national online store selling bollards, wheel stops, signage and workplace safety gear.',
    about: 'Safety Xpress supplies workplace safety equipment across Australia, from bollards and wheel stops to tactile indicators, signage and PPE. It sells online and runs warehouses and showrooms in Melbourne, the Gold Coast, Port Adelaide and two NSW locations.',
    brief: 'With a large catalogue and buyers ranging from councils and schools to warehouses and construction firms, the store needed steady visibility for high-intent product searches, and paid campaigns that bring in buyers who are ready to order.',
    work: [
      { svc: 'seo', text: 'Category and product page optimisation across a large catalogue, technical health checks, and content that answers the questions buyers search for before they order.' },
      { svc: 'smo', text: 'Regular posts across the brand\'s social channels that show products in real settings, promote offers and keep the store in front of trade and business buyers.' },
      { svc: 'gads', text: 'Search and Shopping campaigns structured around product categories, with budget focused on the searches most likely to turn into orders.' },
      { svc: 'meta', text: 'Facebook and Instagram campaigns for product promotions, plus remarketing to visitors who browsed but did not buy.' },
    ],
  },
  {
    slug: 'astro-nupur', category: 'Services', name: 'Astro Nupur', url: 'https://www.astronupur.com/', domain: 'astronupur.com',
    industry: 'Astrology consultations', location: 'New Delhi, India · clients worldwide', platform: 'WordPress',
    services: ['brand', 'web', 'seo', 'smo', 'gads', 'meta'],
    headline: 'Astro Nupur: brand, website and growth marketing for an astrology practice',
    summary: 'Branding, a new website, SEO, social media and Google & Meta Ads for a New Delhi astrologer serving clients in India and abroad.',
    about: 'Astro Nupur is the practice of astrologer Nupur, based in Karol Bagh, New Delhi. She offers Vedic astrology, numerology, tarot, handwriting analysis, kundali matching and online courses, with consultations by phone and online for clients in India and overseas.',
    brief: 'The practice needed a professional brand and a website that explains a wide range of services clearly, takes bookings, and can be found by people searching for astrology consultations in India and in markets like the US, UK and UAE.',
    work: [
      { svc: 'brand', text: 'A brand identity and visual style used across the website, social media and ads, so the practice looks the same everywhere.' },
      { svc: 'web', text: 'A service-led website with a page for each consultation type, free astrology tools, horoscope sections, a blog, and online booking and payment.' },
      { svc: 'seo', text: 'Service pages, city pages and regular articles built around what people search for, from kundali matching to career and marriage questions.' },
      { svc: 'smo', text: 'Content on Facebook, Instagram, YouTube and X that shares forecasts, tips and videos and points followers to consultations.' },
      { svc: 'gads', text: 'Search campaigns for consultation-intent keywords, aimed at both Indian and overseas audiences.' },
      { svc: 'meta', text: 'Facebook and Instagram campaigns that promote consultations and courses and re-engage past visitors.' },
    ],
  },
  {
    slug: 'amat', category: 'Education', name: 'Austin Medical Assistant Training (AMAT)', short: 'AMAT Healthcare Institute', url: 'https://amat.edu/', domain: 'amat.edu',
    industry: 'Healthcare career education', location: 'Forest Hills, Queens, New York, USA', platform: 'WordPress',
    services: ['brand', 'web', 'seo', 'smo', 'gads', 'meta'],
    headline: 'AMAT: website, branding and enrolment marketing for a New York healthcare school',
    summary: 'A new website, branding, SEO, social media and Google & Meta Ads for a medical assistant and healthcare career school in Queens, NY.',
    about: 'AMAT (Austin Medical Assistant Training) is a healthcare career school in Forest Hills, Queens, New York. It offers Medical Assistant and Diagnostic Medical Sonographer programs, plus courses in phlebotomy, EKG, medical billing and coding, CNA and patient care technician training.',
    brief: 'The school needed to reach people in New York who are looking for a healthcare career, explain its programs, class schedules and financial aid clearly, and turn that interest into enquiries and enrolments.',
    work: [
      { svc: 'brand', text: 'A consistent visual identity across the website, social profiles and ad creatives.' },
      { svc: 'web', text: 'A program-led website with a page for every course, class schedules, financial aid and admissions information, and an information request form on the home page.' },
      { svc: 'seo', text: 'Program and local pages built around searches like medical assistant or phlebotomy training in NYC and Queens, supported by regular articles.' },
      { svc: 'smo', text: 'Content on Facebook, Instagram, YouTube and TikTok featuring programs, student life and enrolment dates.' },
      { svc: 'gads', text: 'Search campaigns for people in the New York area who are looking for healthcare training programs.' },
      { svc: 'meta', text: 'Facebook and Instagram lead campaigns promoting programs and upcoming class start dates.' },
    ],
  },
  {
    slug: 'derma-with-me', category: 'Services', name: 'DermaWithMe', url: 'https://dermawithme.com/', domain: 'dermawithme.com',
    industry: 'Dermatology & aesthetics clinic', location: 'Clinic and online consultations', platform: 'WordPress',
    services: ['web', 'content', 'smo'],
    headline: 'DermaWithMe: website, content and social media for a skin and hair clinic',
    summary: 'Website design and development, content creation and social media management for a dermatology and aesthetics clinic.',
    about: 'DermaWithMe is a dermatology and aesthetics clinic offering skin, hair and cosmetic treatments, from acne and pigmentation care to laser hair reduction, PRP, HIFU and anti-ageing procedures, with both clinic and online consultations.',
    brief: 'The clinic needed a website that presents a long list of treatments clearly and makes booking easy, plus regular content that builds trust with people researching skin and hair concerns.',
    work: [
      { svc: 'web', text: 'A treatment-led website with sections for skin care, hair care, aesthetics and individual treatments, plus testimonials, a blog and WhatsApp booking.' },
      { svc: 'content', text: 'Treatment pages, blog articles and social media creatives written in clear, patient-friendly language.' },
      { svc: 'smo', text: 'Management of the clinic\'s Instagram and other social channels with treatment explainers, behind-the-scenes clinic content and booking prompts.' },
    ],
  },
  {
    slug: 'kalki-fashion', category: 'eCommerce', name: 'KALKI Fashion', url: 'https://www.kalkifashion.com/', domain: 'kalkifashion.com',
    industry: 'Luxury Indian ethnic wear', location: 'India · ships worldwide', platform: 'Shopify',
    services: ['brand'],
    headline: 'KALKI Fashion: branding support for a luxury Indian ethnic wear label',
    summary: 'Branding work for a luxury Indian occasion wear brand that sells online worldwide and through stores across India.',
    about: 'KALKI Fashion sells luxury Indian ethnic and occasion wear for women, men and kids, including sarees, lehengas, salwar kameez and bridal wear. It sells through its website, which ships internationally, and through stores in Indian cities.',
    brief: 'With a large catalogue, frequent new collections and an international audience, the brand needed creative that stays premium and consistent across collections, campaigns and channels.',
    work: [
      { svc: 'brand', title: 'Brand consistency', text: 'Creative direction that keeps collection launches and campaign visuals aligned with KALKI\'s premium positioning.' },
      { svc: 'brand', title: 'Channel-ready brand assets', text: 'Brand assets prepared for the website, social media and marketing campaigns, so every touchpoint feels like the same label.' },
    ],
  },
  {
    slug: 'the-mola-fashion', category: 'eCommerce', name: 'The Mola Fashion', url: 'https://themolafashion.com/', domain: 'themolafashion.com',
    industry: 'Indian occasion & festive wear · eCommerce', location: 'USA, UK, UAE and India', platform: 'Shopify',
    services: ['maint', 'seo', 'smo', 'gads', 'meta', 'brand'],
    headline: 'The Mola: store care, SEO, social and ads for a California-designed fashion label',
    summary: 'Website maintenance, SEO, social media, Google & Meta Ads and branding for an Indian occasion wear brand selling in the US, UK, UAE and India.',
    about: 'The Mola Fashion is an occasion and festive wear label, designed in California and crafted in India. It sells lehengas, sarees, kurta sets and co-ord sets through its Shopify store, with prices in USD, GBP, AED and INR.',
    brief: 'Selling to several countries from one store means the site has to stay fast and reliable, collections need to be found in search, and campaigns need to reach the Indian diaspora and fashion buyers in each market.',
    work: [
      { svc: 'maint', text: 'Ongoing Shopify maintenance: collection and product updates, theme fixes, app checks and speed upkeep.' },
      { svc: 'seo', text: 'Collection and product page optimisation for occasion wear searches, with content that supports seasonal edits.' },
      { svc: 'smo', text: 'Instagram and Facebook content for new drops, seasonal edits and styling ideas.' },
      { svc: 'gads', text: 'Google Search and Shopping campaigns for priority collections in the store\'s key markets.' },
      { svc: 'meta', text: 'Facebook and Instagram campaigns for collection launches, plus remarketing to recent visitors.' },
      { svc: 'brand', text: 'Brand and creative support that keeps the label\'s "designed in California, crafted in India" story consistent across channels.' },
    ],
  },
  {
    slug: 'naaz-by-nazia', category: 'eCommerce', name: 'Naaz By Nazia', url: 'https://naazbynazia.com/', domain: 'naazbynazia.com',
    industry: 'Pakistani designer wear boutique · eCommerce', location: 'Upland, California · USA & Canada', platform: 'Shopify',
    services: ['maint', 'seo', 'smo', 'gads', 'meta', 'brand'],
    headline: 'Naaz By Nazia: store care, SEO, social and ads for a Pakistani designer wear boutique',
    summary: 'Website maintenance, SEO, social media, Google & Meta Ads and branding for a California boutique selling Pakistani designer wear across the USA and Canada.',
    about: 'Naaz By Nazia is an online boutique in Upland, California that resells Pakistani designer brands such as Maria B, Baroque, Asim Jofa and Nureh. It sells wedding, formal and party wear plus khussa, clutches and jewellery, with ready-to-ship items delivered in 3-5 days.',
    brief: 'Shoppers in the USA and Canada search by brand, occasion and style, so the boutique needed its catalogue kept up to date, strong visibility for brand and occasion searches, and campaigns that highlight fast local delivery.',
    work: [
      { svc: 'maint', text: 'Store maintenance including new arrivals, collection updates, fixes and regular checks so the shop runs smoothly.' },
      { svc: 'seo', text: 'Brand, occasion and product page optimisation for searches like Pakistani wedding dresses and designer suits in the USA.' },
      { svc: 'smo', text: 'Instagram, Facebook and TikTok content for new arrivals, ready-to-ship styles and customer looks.' },
      { svc: 'gads', text: 'Search and Shopping campaigns for designer brands and occasions across the USA and Canada.' },
      { svc: 'meta', text: 'Facebook and Instagram campaigns for new arrivals, plus remarketing to shoppers who viewed products.' },
      { svc: 'brand', text: 'Branding support that keeps the boutique\'s look consistent across the store, social channels and ads.' },
    ],
  },
];

const FULL: Svc[] = ['gads', 'meta', 'track', 'seo', 'smo', 'brand', 'lead', 'sales'];

/** Second batch of clients (added Dec 2026). */
CASE_STUDIES.push(
  {
    slug: 'gempundit', category: 'eCommerce', name: 'GemPundit', url: 'https://www.gempundit.com/', domain: 'gempundit.com',
    industry: 'Gemstones & jewellery · eCommerce', location: 'India, USA & UK · ships worldwide',
    services: FULL,
    headline: 'GemPundit: full-funnel growth marketing for an online gemstone and jewellery brand',
    summary: 'Google & Meta Ads, tracking, SEO, social media, branding, lead generation and sales growth for an international gemstone and jewellery store.',
    about: 'GemPundit sells natural loose gemstones and gemstone jewellery online, from precious and semi-precious stones to rings, pendants and custom designs. It lists offices in India, the USA, the UK and Germany, sells in many currencies, and offers lab-certified stones, gemstone recommendations and astrologer consultations.',
    brief: 'Buyers research carefully before a high-value purchase, the catalogue is huge and customers are spread across several countries. The brand needed tracking that shows which channels really drive sales, search visibility for gemstone questions, and campaigns that turn research into enquiries and orders.',
    work: [
      { svc: 'gads', text: 'Search and Shopping campaigns for gemstone and jewellery searches in key markets, with budget weighted toward high-intent queries.' },
      { svc: 'meta', text: 'Facebook and Instagram campaigns for collections and custom jewellery, plus remarketing to shoppers who viewed stones.' },
      { svc: 'track', text: 'Conversion tracking for orders, enquiries, calls and WhatsApp clicks, so every channel is measured against real sales.' },
      { svc: 'seo', text: 'Category, gemstone and buying-guide pages optimised for the questions people search before they buy a stone.' },
      { svc: 'smo', text: 'Social content that shows stones, finished jewellery and customer stories across the brand\'s channels.' },
      { svc: 'brand', text: 'Brand and creative support that keeps ads, social posts and landing pages consistent.' },
      { svc: 'lead', text: 'Enquiry funnels for gemstone recommendations, consultations and custom designs, with fast follow-up.' },
      { svc: 'sales', text: 'Campaigns, landing pages and offers reviewed against order and revenue data, not just clicks.' },
    ],
  },
  {
    slug: 'gemsroot', category: 'eCommerce', name: 'GemsRoot', url: 'https://www.gemsroot.com/', domain: 'gemsroot.com',
    industry: 'Gemstones & astrology services · eCommerce', location: 'Gurgaon, India · ships worldwide', platform: 'Shopify',
    services: FULL,
    headline: 'GemsRoot: ads, tracking, SEO and social for a certified gemstone store',
    summary: 'Google & Meta Ads, tracking, SEO, social media, branding, lead generation and sales growth for a Gurgaon-based gemstone and astrology brand.',
    about: 'GemsRoot sells certified natural gemstones, including the nine Navratnas, and gemstone jewellery online, alongside paid astrology and tarot consultations and a free gem recommendation tool. It is based in Gurgaon and ships worldwide.',
    brief: 'The brand sells both products and consultations, so it needed campaigns for each, tracking that ties orders and bookings back to their source, and search visibility for gemstone, birthstone and zodiac queries.',
    work: [
      { svc: 'gads', text: 'Search and Shopping campaigns for individual gemstones and jewellery, plus campaigns for paid consultations.' },
      { svc: 'meta', text: 'Facebook and Instagram campaigns for gemstone collections, consultations and the free recommendation tool, with remarketing.' },
      { svc: 'track', text: 'Tracking for orders, consultation bookings, recommendation-form leads, calls and WhatsApp chats.' },
      { svc: 'seo', text: 'Collection, gemstone and zodiac pages plus guides, optimised for how people search for the right stone.' },
      { svc: 'smo', text: 'Social content featuring stones, certificates, customer reviews and expert videos.' },
      { svc: 'brand', text: 'Consistent brand creative across the store, social channels and ads.' },
      { svc: 'lead', text: 'Lead funnels from the gem recommendation form and consultation pages, ready for quick follow-up.' },
      { svc: 'sales', text: 'Regular reviews of campaigns, landing pages and offers against orders and revenue.' },
    ],
  },
  {
    slug: 'icfm-india', category: 'Education', name: 'ICFM India', url: 'https://www.icfmindia.com/', domain: 'icfmindia.com',
    industry: 'Stock market education', location: 'Laxmi Nagar, Delhi · centres across India',
    services: ['gads', 'meta', 'track', 'seo', 'smo', 'brand', 'lead'],
    headline: 'ICFM India: lead generation and brand marketing for a stock market training institute',
    summary: 'Google & Meta Ads, tracking, SEO, social media, branding and lead generation for a Delhi stock market training institute.',
    about: 'ICFM (Institute of Career in Financial Market) is a stock market training institute with its main campus in Laxmi Nagar, Delhi and franchise centres in other cities. It offers certified, certificate and short-term courses in trading, technical analysis, derivatives and algo trading, in classroom, live online, recorded and hybrid formats.',
    brief: 'A wide course range and both classroom and online formats meant the institute needed steady, trackable enquiries for each course, local visibility for its campus, and one consistent brand across ads and social channels. Financial education ads also have to follow platform policies, so the messaging must stay accurate.',
    work: [
      { svc: 'gads', text: 'Search campaigns by course and format, from trading courses to NISM preparation, plus local campaigns for the Delhi campus.' },
      { svc: 'meta', text: 'Facebook and Instagram lead campaigns for courses, batches and free sessions, written to stay within ad policies.' },
      { svc: 'track', text: 'Tracking for enquiry forms, calls and WhatsApp clicks, split by course so budget follows the best-performing programs.' },
      { svc: 'seo', text: 'Course pages, location pages and regular market articles built around what aspiring traders search.' },
      { svc: 'smo', text: 'Social content with market explainers, student stories and batch announcements.' },
      { svc: 'brand', text: 'A consistent look across ads, social posts and landing pages.' },
      { svc: 'lead', text: 'Enquiry funnels by course, with leads passed quickly to the admissions team.' },
    ],
  },
  {
    slug: 'masterclass-space', category: 'Education', name: 'Masterclass Space', url: 'https://www.masterclassspace.com/', domain: 'masterclassspace.com',
    industry: 'Admissions consulting & test prep', location: 'Gurugram, India & Singapore · families worldwide', platform: 'WordPress',
    services: ['gads', 'meta', 'track', 'seo', 'smo', 'brand', 'lead'],
    headline: 'Masterclass Space: qualified consultation leads for a global admissions consultancy',
    summary: 'Google & Meta Ads, tracking, SEO, social media, branding and lead generation for an admissions consulting and test-prep company.',
    about: 'Masterclass Space is an admissions consulting and test preparation company for students targeting selective universities, mainly in the US and UK. It has offices in Gurugram and Singapore, runs sessions online, and offers SAT, ACT and AP prep, university admission tests and an AI profile evaluation tool.',
    brief: 'Parents research admissions consultants for months before booking, so the company needed visibility for admissions and test-prep searches, content that builds trust, and lead campaigns that bring in qualified consultation requests from families in India and abroad.',
    work: [
      { svc: 'gads', text: 'Search campaigns for admissions consulting, SAT, ACT, AP and university test prep, targeted by country.' },
      { svc: 'meta', text: 'Facebook and Instagram campaigns aimed at parents of high-school students, promoting free consultations and guides.' },
      { svc: 'track', text: 'Tracking for consultation bookings, guide downloads and AI-tool sign-ups, so each lead source is clear.' },
      { svc: 'seo', text: 'Service pages and in-depth articles on admissions and exams, written for the questions families search.' },
      { svc: 'smo', text: 'Social content with admissions tips, student journeys and media appearances.' },
      { svc: 'brand', text: 'A premium, consistent brand across the website, social channels and ads.' },
      { svc: 'lead', text: 'Consultation funnels that qualify families by grade, target country and service before the first call.' },
    ],
  },
  {
    slug: 'conduct-exam', category: 'SaaS', name: 'ConductExam', url: 'https://www.conductexam.in/', domain: 'conductexam.in',
    industry: 'Online exam software · B2B SaaS', location: 'Rajkot & New Delhi, India · clients worldwide',
    services: ['gads', 'meta', 'track', 'seo', 'smo', 'lead'],
    headline: 'ConductExam: demo-focused B2B marketing for online exam software',
    summary: 'Google & Meta Ads, tracking, SEO, social media and lead generation for an online exam and AI proctoring platform.',
    about: 'ConductExam is online exam software from Conduct Exam Technologies LLP, with offices in Rajkot and New Delhi. It supports remote web exams, centre-based CBT and offline LAN exams, mobile apps, AI proctoring, question banks and automated results for schools, coaching institutes, universities, government bodies and recruiters.',
    brief: 'B2B buyers compare several platforms before booking a demo, so the company needed visibility for exam-software searches, demo-request campaigns aimed at institutions and recruiters, and tracking that shows which channels bring qualified demos.',
    work: [
      { svc: 'gads', text: 'Search campaigns for online exam software, CBT, offline exam and proctoring searches, by audience: schools, coaching, universities and hiring teams.' },
      { svc: 'meta', text: 'Facebook and Instagram campaigns for institute owners and administrators, plus remarketing to site visitors.' },
      { svc: 'track', text: 'Tracking for demo requests, brochure downloads, calls and WhatsApp enquiries.' },
      { svc: 'seo', text: 'Product, solution and feature pages plus guides, optimised for exam-software buying searches.' },
      { svc: 'smo', text: 'LinkedIn, Facebook, Instagram and YouTube content with product features, use cases and client stories.' },
      { svc: 'lead', text: 'Demo-request funnels that capture organisation type and exam volume, so sales can prioritise.' },
    ],
  },
  {
    slug: 'intaglio-solutions', category: 'Education', name: 'Intaglio Solutions', url: 'https://intaglio-solutions.com/', domain: 'intaglio-solutions.com',
    industry: 'IT certification training', location: 'Vikas Puri, New Delhi, India',
    services: ['gads', 'meta', 'track', 'seo', 'smo', 'lead'],
    headline: 'Intaglio Solutions: course-level lead generation for an IT certification institute',
    summary: 'Google & Meta Ads, tracking, SEO, social media and lead generation for a Delhi IT training and certification institute.',
    about: 'Intaglio Solutions is a Delhi-based IT training company founded in 2005. It trains and prepares students for certifications such as Red Hat (RHCSA, RHCE, OpenShift), AWS, Microsoft Azure, Google Cloud, Terraform and DevOps, in classroom, online and app-based formats.',
    brief: 'Students compare institutes on course, price and placement support, so the institute needed visibility for each certification in search, enquiry campaigns by course, and tracking that shows which courses and channels bring enrolments.',
    work: [
      { svc: 'gads', text: 'Search campaigns for each certification, such as RHCSA, RHCE, AWS and Azure training in Delhi and online.' },
      { svc: 'meta', text: 'Facebook and Instagram lead campaigns for new batches and demo classes.' },
      { svc: 'track', text: 'Tracking for enquiry forms, calls and WhatsApp clicks, split by course.' },
      { svc: 'seo', text: 'Course pages and local pages optimised for certification-training searches in Delhi.' },
      { svc: 'smo', text: 'Social content with batch updates, certification results and student stories.' },
      { svc: 'lead', text: 'Enquiry funnels by course, with quick hand-off to counsellors.' },
    ],
  },
  {
    slug: 'visaskart', category: 'Services', name: 'VisasKart', url: 'https://www.visaskart.com/', domain: 'visaskart.com',
    industry: 'Visa & immigration consultancy', location: 'Delhi, India', platform: 'WordPress',
    services: ['gads', 'meta', 'track', 'seo', 'smo', 'lead'],
    headline: 'VisasKart: destination-by-destination lead generation for a visa consultancy',
    summary: 'Google & Meta Ads, tracking, SEO, social media and lead generation for a Delhi visa and immigration consultancy.',
    about: 'VisasKart is a Delhi-based visa and immigration consultancy. It handles tourist, business, visit and education visas for destinations such as the US, UK, UAE, Canada, Australia and Europe, plus Canada and Australia PR, test preparation, travel insurance and forex.',
    brief: 'Visa enquiries are urgent and destination-specific, so the consultancy needed visibility for country-by-country visa searches, call and form-based lead campaigns, and tracking that shows which destinations and channels bring enquiries.',
    work: [
      { svc: 'gads', text: 'Search campaigns by destination and visa type, from Dubai tourist visas to US and Canada visas.' },
      { svc: 'meta', text: 'Facebook and Instagram lead campaigns for popular destinations and seasonal travel.' },
      { svc: 'track', text: 'Tracking for callback requests, calls and WhatsApp chats, split by destination.' },
      { svc: 'seo', text: 'Destination and visa-type pages plus guides that answer common visa questions.' },
      { svc: 'smo', text: 'Social content with visa updates, travel tips and customer stories.' },
      { svc: 'lead', text: 'Lead funnels that capture destination, visa type and travel date for faster follow-up.' },
    ],
  },
);

const GLANCE: Record<string, [string, string]> = {
  'safety-xpress': ['Australia', 'Market covered'],
  'astro-nupur': ['India + global', 'Clients served'],
  'amat': ['New York', 'Enrolment market'],
  'derma-with-me': ['Clinic + online', 'Consultation channels'],
  'kalki-fashion': ['Worldwide', 'Shipping markets'],
  'the-mola-fashion': ['4 countries', 'US, UK, UAE & India'],
  'naaz-by-nazia': ['2 countries', 'USA & Canada'],
  'gempundit': ['Worldwide', 'Markets served'],
  'gemsroot': ['Worldwide', 'Shipping markets'],
  'icfm-india': ['Delhi + online', 'Classroom & online courses'],
  'masterclass-space': ['India & Singapore', 'Offices, families worldwide'],
  'conduct-exam': ['B2B', 'Institutions & hiring teams'],
  'intaglio-solutions': ['Delhi + online', 'Classroom, online & app'],
  'visaskart': ['By destination', 'Country-wise campaigns'],
};

/** Facts-only highlights shown until real, client-approved performance numbers are added in the admin. */
export function caseGlance(c: CaseStudy) {
  const m = c.market || GLANCE[c.slug];
  return [
    { value: String(c.services.length), label: c.services.length === 1 ? 'Service delivered' : 'Services under one team' },
    ...(m ? [{ value: m[0], label: m[1] }] : []),
    c.platform ? { value: c.platform, label: 'Platform' } : { value: '1', label: 'Dedicated account manager' },
    { value: 'Monthly', label: 'Reporting & reviews' },
  ];
}
export const GLANCE_HEADING = 'At a glance';
export const GLANCE_NOTE = "Detailed performance figures are shared on request, with the client's permission.";

export const caseUrl = (c: CaseStudy) => `/case-studies/${c.slug}`;
export const caseImage = (c: CaseStudy) => `/case-studies/${c.slug}.webp`;
export const caseThumb = (c: CaseStudy) => `/case-studies/${c.slug}-thumb.webp`;
export const caseServiceNames = (c: CaseStudy) => c.services.map((s) => SVC[s].name);

/** Card data for the caseGrid section. */
export function caseCards(exclude?: string, limit?: number) {
  const rows = CASE_STUDIES.filter((c) => c.slug !== exclude).map((c) => ({
    image: caseThumb(c), name: c.name, industry: c.industry, location: c.location, domain: c.domain,
    services: caseServiceNames(c).join(', '), summary: c.summary, link: caseUrl(c), category: c.category,
  }));
  return limit ? rows.slice(0, limit) : rows;
}

const S = (type: string, data: any) => ({ type, data });

const LOWER: Record<Svc, string> = { web: 'web design and development', maint: 'website maintenance', seo: 'SEO', smo: 'social media', gads: 'Google Ads', meta: 'Meta Ads', brand: 'branding', content: 'content creation', track: 'conversion tracking', lead: 'lead generation', sales: 'sales growth' };
function channelList(c: CaseStudy) {
  const names = c.services.map((s) => LOWER[s]);
  return names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}` : names[0];
}

/** The next three case studies after this one, wrapping around the list. */
function related(slug: string) {
  const i = CASE_STUDIES.findIndex((c) => c.slug === slug);
  const order = [...CASE_STUDIES.slice(i + 1), ...CASE_STUDIES.slice(0, i)].slice(0, 3).map((c) => c.slug);
  return caseCards(slug).filter((x) => order.includes(x.link.split('/').pop()!)).sort((a, b) => order.indexOf(a.link.split('/').pop()!) - order.indexOf(b.link.split('/').pop()!));
}

export function caseStudyPage(c: CaseStudy, sort: number) {
  return {
    slug: `case-studies/${c.slug}`, kind: 'page', title: c.name, sort, published: true, card: {},
    seo: { title: `${c.short || c.name} Case Study`, description: c.summary.slice(0, 158), ogImage: `/case-studies/${c.slug}-og.jpg` },
    sections: [
      S('hero', { bg: 'light', breadcrumb: true, eyebrow: `Case study · ${c.industry.split(' · ')[0]}`, heading: c.headline, text: c.summary,
        image: caseImage(c), primaryText: 'Get a free proposal →', primaryLink: '/contact', secondaryText: 'All case studies', secondaryLink: '/portfolio', badges: [], cardStats: [], bullets: [] }),
      S('caseOverview', { bg: 'white', client: c.name, industry: c.industry, location: c.location, platform: c.platform || '', website: c.url,
        services: c.services.map((s) => ({ name: SVC[s].name, link: SVC[s].url })),
        aboutHeading: 'About the client', about: c.about, briefHeading: 'The brief', brief: c.brief, resultsHeading: GLANCE_HEADING, resultsNote: GLANCE_NOTE, results: caseGlance(c) }),
      S('cards', { bg: 'light', eyebrow: 'What we did', heading: c.work.length > 1 ? 'The work, channel by channel' : 'The work', columns: c.work.length >= 7 ? '4' : c.work.length % 3 === 0 ? '3' : '2', numbered: false,
        items: c.work.map((w) => ({ icon: SVC[w.svc].icon, title: w.title || SVC[w.svc].name, text: w.text })) }),
      S('steps', { bg: 'white', eyebrow: 'How we worked', heading: 'Our approach', items: [
        { title: 'Audit', text: 'We reviewed the brand, website, competitors and existing marketing to find the biggest gaps and quickest wins.' },
        { title: 'Plan', text: 'A written plan with priorities, timelines and budget for each channel, agreed with the client before any work started.' },
        { title: 'Deliver', text: `Our specialists delivered the ${channelList(c)} work, with one account manager as the single point of contact.` },
        { title: 'Report & improve', text: 'Regular reporting and reviews, so the work keeps improving based on what the data shows.' },
      ] }),
      S('caseGrid', { bg: 'light', eyebrow: 'More work', heading: 'Other case studies', featured: false, items: related(c.slug), buttonText: 'View all case studies →', buttonLink: '/portfolio' }),
      S('cta', { style: 'dark', heading: 'Want a plan like this for your brand?', text: 'Tell us about your business and get a free proposal and analysis report within 24 hours.', buttonText: 'Get My Free Proposal →', buttonLink: '/contact' }),
    ],
  };
}

export const caseStudyPages = () => CASE_STUDIES.map((c, i) => caseStudyPage(c, 811 + i));

export function portfolioSections(quotes: any[]) {
  return [
    S('hero', { bg: 'light', eyebrow: 'Portfolio & case studies', heading: 'Our work, client by client', text: 'Websites, SEO, social media, ads and branding for brands in Australia, the USA and India. Open any project to see the brief and the work we delivered.', badges: [], cardStats: [], bullets: [] }),
    S('caseGrid', { bg: 'white', eyebrow: 'Case studies', heading: 'Featured projects', text: '', featured: true, filters: true, items: caseCards() }),
    ...(quotes.length ? [S('testimonials', { bg: 'light', heading: 'What our clients say', items: quotes })] : []),
    S('cta', { style: 'blue', heading: 'Want to be our next case study?', text: 'Get a free proposal and analysis report within 24 hours.', buttonText: 'Get My Free Proposal →', buttonLink: '/contact' }),
  ];
}

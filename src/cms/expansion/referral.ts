/**
 * Royalty Program page (client's name for the referral program). Commission: 15% of the referred client's first month, then 10% every month
 * while the client keeps working with Dr. Digital Ads. Open to anyone.
 * Terms below are a plain-language summary; the partner agreement sent on approval is the binding version.
 */
const S = (type: string, data: any) => ({ type, data });

export function royaltyPage() {
  return {
    slug: 'royalty-program', kind: 'page', title: 'Royalty Program', sort: 930, published: true, card: {},
    seo: { title: 'Royalty Program: Earn 15% + 10% Monthly', description: 'Refer a business to Dr. Digital Ads and earn 15% of their first month\'s fee, then 10% every month while they stay with us. Anyone can apply.', ogImage: '/og/default.png' },
    sections: [
      S('hero', { bg: 'light', eyebrow: 'Royalty Program', heading: 'Refer a client.', highlight: 'Earn every month they stay.',
        text: 'Introduce a business to Dr. Digital Ads and earn 15% of their first month\'s fee, then 10% every month for as long as they work with us. Anyone can apply.',
        primaryText: 'Apply now →', primaryLink: '#apply',
        cardTitle: 'How you earn', bullets: [
          { text: '15% of the client\'s first month fee' },
          { text: '10% of every month after that' },
          { text: 'Paid for as long as the client stays with us' },
          { text: 'Free to join, open to anyone' },
        ], badges: [], cardStats: [] }),
      S('stats', { bg: 'blue', items: [
        { value: '15%', label: 'Of the first month\'s fee' },
        { value: '10%', label: 'Every month after that' },
        { value: 'Monthly', label: 'Recurring while the client stays' },
        { value: 'Free', label: 'To join the program' },
      ] }),
      S('steps', { bg: 'white', eyebrow: 'How it works', heading: 'Four simple steps', items: [
        { title: 'Apply', text: 'Fill in the short form below. It takes two minutes and costs nothing.' },
        { title: 'Get approved', text: 'Our team reviews your application and sends your partner agreement and referral details.' },
        { title: 'Introduce a business', text: 'Share the business with us, or ask them to mention your name when they contact us. We handle the proposal and the pitch.' },
        { title: 'Get paid every month', text: 'When the client signs up and pays, you earn 15% of their first month, then 10% of each month they stay.' },
      ] }),
      S('cards', { bg: 'light', eyebrow: 'Example', heading: 'What a single referral can earn', text: 'An illustration only. Your earnings depend on what each client you refer actually pays.', columns: '3', numbered: false, items: [
        { icon: 'dollar', title: 'Month 1: ₹7,500', text: 'A client you referred pays ₹50,000 for their first month. You earn 15%.' },
        { icon: 'trend', title: 'Every month after: ₹5,000', text: 'From month two, you earn 10% of the ₹50,000 monthly fee, every month they stay.' },
        { icon: 'star', title: 'First year: ₹62,500', text: '₹7,500 in month one plus ₹5,000 for each of the next 11 months, from one introduction.' },
      ] }),
      S('cards', { bg: 'white', eyebrow: 'Who can join', heading: 'Anyone who knows businesses that need to grow', columns: '3', numbered: false, items: [
        { icon: 'monitor', title: 'Web designers & developers', text: 'Your clients often need SEO, ads or social media after their website goes live.' },
        { icon: 'users', title: 'Freelancers & consultants', text: 'Recommend a marketing team you can trust, and earn while you keep doing your own work.' },
        { icon: 'chart', title: 'Accountants & business advisors', text: 'Help the businesses you advise find growth, with a partner that reports transparently.' },
        { icon: 'star', title: 'Our existing clients', text: 'Happy with our work? Introduce a friend or business contact and earn every month.' },
        { icon: 'chat', title: 'Agencies & influencers', text: 'Pass on clients or services outside your scope instead of turning them away.' },
        { icon: 'sparkle', title: 'Anyone with a network', text: 'You do not need a marketing background. If you know a business that wants more customers, you can apply.' },
      ] }),
      S('richText', { bg: 'light', width: 'wide', heading: 'Program terms in brief', body: [
        '- **Commission:** 15% of the service fee the referred client pays for their first month, then 10% of the service fee for every following month they keep working with Dr. Digital Ads.',
        '- **What counts:** commission is calculated on Dr. Digital Ads service fees actually received, excluding taxes and third-party costs such as ad spend, media, software and domain fees.',
        '- **Qualifying referrals:** the business must be new to Dr. Digital Ads and must name you, or be introduced by you, before it signs up.',
        '- **Payouts:** paid monthly after the client\'s payment for that month has been received. Refunded or unpaid invoices do not earn commission.',
        '- **Duration:** commission continues while the client has an active paid engagement with us and stops when the engagement ends.',
        '',
        'This is a summary. The full terms are set out in the partner agreement you receive when your application is approved.',
      ].join('\n') }),
      S('faq', { bg: 'white', heading: 'Royalty Program FAQs', items: [
        { q: 'Who can apply?', a: 'Anyone. Freelancers, consultants, agencies, existing clients and people with a business network are all welcome. There is no fee to join.' },
        { q: 'Do I need to sell or pitch our services?', a: 'No. Just make the introduction. Our team handles the consultation, proposal and onboarding.' },
        { q: 'How long do I keep earning?', a: 'You earn 15% of the first month and then 10% of every month the client keeps working with us. There is no fixed end date while the engagement is active.' },
        { q: 'Is there a limit on how many businesses I can refer?', a: 'No. You earn on every qualifying client you introduce.' },
        { q: 'Does my referral pay more because of the commission?', a: 'No. Your referral gets our standard pricing. The commission is paid by Dr. Digital Ads.' },
        { q: 'How and when am I paid?', a: 'Commission is paid monthly, after we receive the client\'s payment for that month. Payment method and timing are set out in your partner agreement.' },
      ] }),
      S('contact', { eyebrow: 'Apply now', heading: 'Join the Royalty Program', text: 'Tell us a little about yourself and the businesses you know. We reply within two business days.',
        formTitle: 'Royalty Program application', buttonText: 'Submit my application', formType: 'referral',
        note: 'Free to join. Your details are only used to manage your partner account.',
        services: ['Small businesses', 'eCommerce stores', 'Startups', 'Schools & institutes', 'Doctors & clinics', 'Real estate', 'Other'].map((name) => ({ name })) }),
    ],
  };
}

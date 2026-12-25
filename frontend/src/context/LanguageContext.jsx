import { createContext, useContext, useEffect, useState } from 'react';

const TRANSLATIONS = {
  en: {
    nav: {
      about: 'About Us',
      work: 'Our Work',
      insights: 'Insights',
      contact: 'Contact Us',
      services: 'Services',
      bookCall: 'Book a Discovery Call',
    },
    hero: {
      description:
        'From launch to scale, we bring experience-led strategy, lean tech, and just the right structure to get it live.',
      headlineStart: 'We build websites, apps, and platforms — ',
      headlineHighlight: 'user-first, outcome-driven.',
      seeImpact: 'See Our Impact',
      trustedBrands: 'Brands we have work with',
    },
    sections: {
      capabilitiesBadge: 'Our Capabilities',
      servicesTitle: 'Services for every stage of growth',
      servicesSubtitle:
        'Whether you are launching a venture from scratch or modernizing an established platform, our team plugs in with senior execution.',
      exploreServices: 'Explore all services',
      portfolioBadge: 'Selected Portfolio',
      portfolioTitle: 'Selected work. Real impact.',
      viewAllProjects: 'View All Projects',
      processBadge: 'How We Work',
      processTitle: 'From idea to launch.',
      insightsBadge: 'Insights & Articles',
      insightsTitle: 'Insights that move ideas forward.',
      readAllInsights: 'Read All Insights',
      testimonialsBadge: 'Client Feedback',
      testimonialsTitle: 'What our clients say.',
      ctaTitle: 'Have an idea? Let’s build something great together.',
      ctaSubtitle:
        'Let’s discuss your next digital product and turn your vision into reality with a focused, outcome-driven team.',
      startProject: 'Start Your Project',
    },
  },
  kh: {
    nav: {
      about: 'អំពីយើង',
      work: 'ស្នាដៃ',
      insights: 'អត្ថបទ',
      contact: 'ទំនាក់ទំនង',
      services: 'សេវាកម្ម',
      bookCall: 'ណាត់ជួបពិភាក្សា',
    },
    hero: {
      description:
        'ចាប់ពីការចាប់ផ្តើមរហូតដល់ការពង្រីកអាជីវកម្ម យើងនាំមកនូវយុទ្ធសាស្ត្រ បច្ចេកវិទ្យាទំនើប និងរចនាសម្ព័ន្ធសមស្របដើម្បីដាក់ឱ្យដំណើរការ។',
      headlineStart: 'យើងបង្កើតវេបសាយ កម្មវិធី និងប្រព័ន្ធ — ',
      headlineHighlight: 'ផ្តោតលើអ្នកប្រើ និងលទ្ធផល។',
      seeImpact: 'មើលស្នាដៃរបស់យើង',
      trustedBrands: 'បច្ចេកវិទ្យា និងដៃគូដែលយើងប្រើប្រាស់',
    },
    sections: {
      capabilitiesBadge: 'សមត្ថភាពរបស់យើង',
      servicesTitle: 'សេវាកម្មសម្រាប់គ្រប់ដំណាក់កាលអាជីវកម្ម',
      servicesSubtitle:
        'មិនថាអ្នកកំពុងចាប់ផ្តើមគម្រោងថ្មី ឬអភិវឌ្ឍប្រព័ន្ធដែលមានស្រាប់ ក្រុមការងារយើងត្រៀមជួយអនុវត្តប្រកបដោយគុណភាព។',
      exploreServices: 'មើលសេវាកម្មទាំងអស់',
      portfolioBadge: 'ស្នាដៃជ្រើសរើស',
      portfolioTitle: 'ស្នាដៃជាក់ស្តែង។ លទ្ធផលពិត។',
      viewAllProjects: 'មើលគម្រោងទាំងអស់',
      processBadge: 'របៀបធ្វើការ',
      processTitle: 'ចាប់ពីគំនិត រហូតដល់ការដាក់ឱ្យប្រើ។',
      insightsBadge: 'អត្ថបទ និងចំណេះដឹង',
      insightsTitle: 'ចំណេះដឹងដែលជំរុញគំនិតឱ្យទៅមុខ។',
      readAllInsights: 'អានអត្ថបទទាំងអស់',
      testimonialsBadge: 'មតិអតិថិជន',
      testimonialsTitle: 'អ្វីដែលអតិថិជននិយាយអំពីយើង។',
      ctaTitle: 'មានគំនិតថ្មីមែនទេ? តោះសាងសង់ជាមួយគ្នា។',
      ctaSubtitle:
        'ពិភាក្សាជាមួយយើងអំពីផលិតផលឌីជីថលបន្ទាប់របស់អ្នក ដើម្បីប្រែក្លាយទស្សនវិស័យឱ្យក្លាយជាការពិត។',
      startProject: 'ចាប់ផ្តើមគម្រោងរបស់អ្នក',
    },
  },
};

const LanguageContext = createContext({
  lang: 'en',
  setLang: () => {},
  toggleLang: () => {},
  t: TRANSLATIONS.en,
});

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(() => {
    try {
      const saved = localStorage.getItem('agency_nv_lang');
      return saved === 'kh' ? 'kh' : 'en';
    } catch {
      return 'en';
    }
  });

  const setLang = (next) => {
    const normalized = next === 'kh' ? 'kh' : 'en';
    setLangState(normalized);
    try {
      localStorage.setItem('agency_nv_lang', normalized);
    } catch {
      // ignore storage errors
    }
  };

  const toggleLang = () => setLang(lang === 'en' ? 'kh' : 'en');

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, t: TRANSLATIONS[lang] }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}

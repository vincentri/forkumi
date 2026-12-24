import type { CompareData } from "./compare";
import type { FaqItemData } from "./faq";
import type { IndustryItemData } from "./industry";
import type { PlanOfInterestOption } from "./planOfInterest";
import type { PlanItem } from "./plans";
import type { PortfolioItem } from "./portfolio";
import type { ProcessPhaseData } from "./processPhase";
import type { SectionCardData, SectionCardKind } from "./sectionCard";
import type { ServiceCategoryData } from "./serviceCategory";
import type { WhysubCardData } from "./whysub";

/**
 * Content shown only when the API or its database is unavailable. A successful CMS
 * response always wins, even an empty one. Plans are the last published CMS
 * values (December 2026): update them here when prices change.
 */
type Locale = "id" | "en";

const WHATSAPP_URL = "https://wa.me/6580892716?text=";

function byLocale<T>(build: (locale: Locale) => T): Record<Locale, T> {
  return { id: build("id"), en: build("en") };
}

const FAQS = [
  {
    question: {
      id: "Secepat apa desainku jadi?",
      en: "How fast will I get my designs?",
    },
    answer: {
      id: "Rata-rata request standar (Branding, Desain Grafis, Social Media) kelar maks 24 jam. Request kompleks kayak Website dan App butuh waktu lebih, dan pasti kami kabari transparan.",
      en: "Standard requests (Branding, Graphic Design, Social Media) in max 24h. Complex work like Website and App takes longer, and we always communicate the timeline.",
    },
  },
  {
    question: {
      id: "Kalau aku nggak suka hasilnya?",
      en: "What if I don't like the result?",
    },
    answer: {
      id: "Santai! Revisi sepuasnya. Kami sempurnakan sampai kamu puas. Tapi ingat, makin banyak revisi makin memengaruhi waktu pengiriman akhir.",
      en: "No worries! Unlimited revisions. We refine until you're happy. Note: more revisions will affect final delivery time.",
    },
  },
  {
    question: {
      id: "Gimana fitur Pause-nya?",
      en: "How does Pause work?",
    },
    answer: {
      id: "Forkumi sistem bulan ke bulan. Kamu bisa jeda atau batalkan kapan aja tanpa denda atau biaya tersembunyi. Bebas pilih kapan mau lanjut.",
      en: "Forkumi is month-to-month. Pause or cancel anytime, with no penalties and no hidden fees. Resume whenever you're ready.",
    },
  },
  {
    question: {
      id: "Siapa yang punya hak desainnya?",
      en: "Who owns the designs?",
    },
    answer: {
      id: "Kamu, 100%. Setelah desain selesai dan dikirim, semua aset kreatif untuk brand-mu jadi milikmu sepenuhnya.",
      en: "You, 100%. Once delivered, all creative assets for your brand are fully yours.",
    },
  },
  {
    question: {
      id: "Kenapa harus Forkumi?",
      en: "Why choose Forkumi?",
    },
    answer: {
      id: "Desain berkualitas tanpa pusing tunjangan karyawan dan admin ribet. Biaya tetap bulanan, dan bisa kamu nyalakan atau hentikan sesuai beban kerja. Fokus bisnis, desain biar kami yang urus.",
      en: "Quality design without HR or messy admin. Flat monthly fee you can switch on or off anytime. Focus on the business; we handle design.",
    },
  },
  {
    question: {
      id: "Gimana cara kerjanya?",
      en: "How does it work?",
    },
    answer: {
      id: "Pilih paket, isi form dan meeting, bayar, garap maksimal 24 jam, revisi bebas, lalu laporan tiap 3 bulan.",
      en: "Pick a plan, share a brief and meet, pay, receive delivery within 24 hours, revise freely, then get a quarterly report.",
    },
  },
] as const;

const INDUSTRIES = [
  {
    name: { id: "Startup & Teknologi", en: "Startup & Tech" },
    tag: { id: "Branding · UI/UX · Web", en: "Branding · UI/UX · Web" },
  },
  {
    name: { id: "UMKM & Ritel", en: "SME & Retail" },
    tag: { id: "Logo · Sosmed · Promosi", en: "Logo · Social · Promo" },
  },
  {
    name: { id: "F&B / Kuliner", en: "Food & Beverage" },
    tag: { id: "Kemasan · Menu · Konten", en: "Packaging · Menu · Content" },
  },
  {
    name: { id: "Fashion & Beauty", en: "Fashion & Beauty" },
    tag: { id: "Branding · Katalog · Sosmed", en: "Branding · Catalog · Social" },
  },
  {
    name: { id: "Properti", en: "Property" },
    tag: { id: "Brosur · Web · Iklan", en: "Brochure · Web · Ads" },
  },
  {
    name: { id: "Edukasi", en: "Education" },
    tag: { id: "Materi · Slide · Ilustrasi", en: "Materials · Slides · Illustration" },
  },
  {
    name: { id: "Kesehatan & Wellness", en: "Health & Wellness" },
    tag: { id: "Branding · Konten · App", en: "Branding · Content · App" },
  },
  {
    name: { id: "Jasa & Kreatif", en: "Services & Creative" },
    tag: { id: "Identitas · Web · Motion", en: "Identity · Web · Motion" },
  },
] as const;

const SECTION_CARDS: Array<{
  section: SectionCardKind;
  color: string;
  icon?: string;
  heading: Record<Locale, string>;
  paragraph: Record<Locale, string>;
}> = [
  {
    section: "included",
    color: "purple",
    icon: "bolt",
    heading: {
      id: "Pengerjaan maksimal 24 jam",
      en: "Turnaround within 24 hours",
    },
    paragraph: {
      id: "Untuk request desain standar.",
      en: "For standard design requests.",
    },
  },
  {
    section: "included",
    color: "rose",
    icon: "star",
    heading: {
      id: "Revisi sepuasnya",
      en: "Unlimited revisions",
    },
    paragraph: {
      id: "Sampai kamu benar-benar puas.",
      en: "Until you're fully satisfied.",
    },
  },
  {
    section: "included",
    color: "gold",
    icon: "lock",
    heading: {
      id: "Bebas ikatan",
      en: "No lock-in",
    },
    paragraph: {
      id: "Pause atau stop kapan aja, fleksibel bulanan.",
      en: "Pause or cancel anytime, flexible monthly.",
    },
  },
  {
    section: "included",
    color: "purple",
    icon: "file",
    heading: {
      id: "File milikmu",
      en: "You own the files",
    },
    paragraph: {
      id: "Semua aset final 100% milikmu.",
      en: "All final assets are 100% yours.",
    },
  },
  {
    section: "terms",
    color: "purple",
    heading: {
      id: "Permintaan desain",
      en: "Design requests",
    },
    paragraph: {
      id: "Sesuai paket (2 sampai 4 request aktif), digarap satu per satu.",
      en: "Per plan (2 to 4 active requests), handled one at a time.",
    },
  },
  {
    section: "terms",
    color: "purple",
    heading: {
      id: "Waktu pengerjaan",
      en: "Turnaround",
    },
    paragraph: {
      id: "Desain standar maks 24 jam; request kompleks dikabari transparan.",
      en: "Standard work in 24 hours; we explain complex timelines up front.",
    },
  },
  {
    section: "terms",
    color: "purple",
    heading: {
      id: "Revisi",
      en: "Revisions",
    },
    paragraph: {
      id: "Unlimited untuk tiap desain sampai kamu puas.",
      en: "Unlimited per design until you're satisfied.",
    },
  },
  {
    section: "terms",
    color: "purple",
    heading: {
      id: "Pause / berhenti",
      en: "Pause / cancel",
    },
    paragraph: {
      id: "Kapan aja. Tanpa ikatan jangka panjang, tanpa penalti.",
      en: "Anytime, with no long-term lock-in and no penalty.",
    },
  },
  {
    section: "terms",
    color: "purple",
    heading: {
      id: "Kepemilikan file",
      en: "File ownership",
    },
    paragraph: {
      id: "Semua file final 100% milikmu setelah pembayaran.",
      en: "All final files are 100% yours after payment.",
    },
  },
  {
    section: "payment",
    color: "rose",
    heading: {
      id: "Siklus bulanan",
      en: "Monthly cycle",
    },
    paragraph: {
      id: "Dibayar di muka tiap awal periode.",
      en: "Billed upfront each period.",
    },
  },
  {
    section: "payment",
    color: "rose",
    heading: {
      id: "Metode",
      en: "Methods",
    },
    paragraph: {
      id: "Transfer bank (BCA/Mandiri) dan e-wallet (GoPay, OVO, DANA).",
      en: "Bank transfer and e-wallets (GoPay, OVO, DANA).",
    },
  },
  {
    section: "payment",
    color: "rose",
    heading: {
      id: "Aktivasi",
      en: "Activation",
    },
    paragraph: {
      id: "Pembayaran masuk, desain langsung digarap.",
      en: "Work starts once payment clears.",
    },
  },
  {
    section: "payment",
    color: "rose",
    heading: {
      id: "Tanpa biaya tersembunyi",
      en: "No hidden fees",
    },
    paragraph: {
      id: "Harga tetap, tanpa biaya per proyek, tanpa kejutan.",
      en: "Flat price, with no per-project fees and no surprises.",
    },
  },
  {
    section: "trust",
    color: "purple",
    heading: {
      id: "Bebas revisi",
      en: "Unlimited revisions",
    },
    paragraph: {
      id: "Revisi terus sampai kamu sreg. Kepuasanmu nomor satu.",
      en: "We revise until you are satisfied.",
    },
  },
  {
    section: "trust",
    color: "rose",
    heading: {
      id: "Konsultasi gratis",
      en: "Free consultation",
    },
    paragraph: {
      id: "Ngobrol soal brand-mu tanpa biaya. Kami bantu dari nol.",
      en: "Talk through your brand for free. We start from scratch with you.",
    },
  },
  {
    section: "trust",
    color: "gold",
    heading: {
      id: "File dan aset stok gratis",
      en: "Free files and stock assets",
    },
    paragraph: {
      id: "Semua file final dan aset stok premium, gratis buat kamu.",
      en: "All final files and premium stock assets are included.",
    },
  },
  {
    section: "trust",
    color: "purple",
    heading: {
      id: "Hasil cepat",
      en: "Fast results",
    },
    paragraph: {
      id: "Tim kami gerak cepat. Desain pertama meluncur maksimal 24 jam.",
      en: "Our team moves fast. The first design arrives within 24 hours.",
    },
  },
  {
    section: "trust",
    color: "rose",
    heading: {
      id: "Jeda dan batalkan mudah",
      en: "Easy pause and cancel",
    },
    paragraph: {
      id: "Pause atau stop kapan aja. Bulan ke bulan, no drama.",
      en: "Pause or stop anytime. Month-to-month, no drama.",
    },
  },
  {
    section: "trust",
    color: "gold",
    heading: {
      id: "Tim profesional",
      en: "Professional team",
    },
    paragraph: {
      id: "Dikerjakan tim desainer beneran, bukan template asal jadi.",
      en: "Done by a real design team, not lazy templates.",
    },
  },
];

const WHYSUB_CARDS = [
  {
    icon: "team",
    color: "purple",
    heading: { id: "Punya desainer in-house?", en: "Hiring in-house?" },
    paragraph: {
      id: "Gaji, BPJS, dan asuransi; izin sakit; pelatihan; dan biaya tools sendiri. Ribet dan mahal.",
      en: "Salary, benefits, and insurance, plus sick days, training, and tool costs. Pricey and messy.",
    },
  },
  {
    icon: "brand",
    color: "rose",
    heading: { id: "Pakai agency lama?", en: "Old-school agency?" },
    paragraph: {
      id: "Harga fantastis, sistem ribet, kurang cocok buat startup, gonta-ganti agency.",
      en: "Sky-high prices, clunky systems, not startup-friendly, and constant agency changes.",
    },
  },
  {
    icon: "bolt",
    color: "gold",
    heading: { id: "Mau coba AI sendiri?", en: "Thinking of DIY AI?" },
    paragraph: {
      id: "Boleh-boleh aja, tapi langganan tool-nya nggak murah dan harus kamu bayar sendiri. Nulis prompt yang pas juga butuh latihan, dan hasilnya sering belum sreg sama brand. Ujungnya waktumu habis, fokus bisnis terganggu.",
      en: "Totally fair to try, but the tools aren't cheap and you'd pay for them yourself. Writing the right prompt takes practice, and results often miss your brand. That eats your time and pulls focus from your business.",
    },
  },
] as const;

const PROCESS_PHASES = [
  {
    title: { id: "Pemesanan", en: "Order" },
    steps: {
      id: ["Pilih paket", "Isi form kebutuhan", "Jadwalkan meeting"],
      en: ["Pick a plan", "Fill the brief", "Book a meeting"],
    },
    description: {
      id: "Pilih paket yang pas sama kebutuhanmu, isi form, lalu kita meeting buat bahas detailnya.",
      en: "Pick the plan that fits, fill the form, then we meet to map out the details.",
    },
  },
  {
    title: { id: "Pengerjaan", en: "Production" },
    steps: {
      id: ["Konfirmasi pembayaran", "Tim langsung gas", "Kirim maksimal 24 jam"],
      en: ["Confirm payment", "Team gets to work", "Deliver within 24 hours"],
    },
    description: {
      id: "Begitu pembayaran masuk, tim langsung garap sesuai brief-mu. Pengiriman pertama maksimal 24 jam.",
      en: "Once payment clears, the team starts right away. First delivery in max 24 hours.",
    },
  },
  {
    title: { id: "Penilaian", en: "Review" },
    steps: {
      id: ["Revisi sepuasnya", "Laporan tiap 3 bulan", "Penyesuaian strategi"],
      en: ["Revise freely", "Quarterly reports", "Strategy tune-ups"],
    },
    description: {
      id: "Minta revisi sepuasnya dari tiap hasil. Tiap 3 bulan kami kirim laporan biar strategimu makin tajam.",
      en: "Request all the revisions you want. Every 3 months we report back so your strategy stays sharp.",
    },
  },
] as const;

const SERVICE_CATEGORIES = [
  {
    name: { id: "Branding", en: "Branding" },
    items: {
      id: ["Logo", "Mascot", "Brand Strategy", "Market Research", "Competitor Analysis"],
      en: ["Logo", "Mascot", "Brand Strategy", "Market Research", "Competitor Analysis"],
    },
    tint: "rose",
    bundledImage: "/assets/img/ill/ic-branding.svg",
  },
  {
    name: { id: "Desain Grafis", en: "Graphic Design" },
    items: {
      id: ["Packaging", "Menu Book", "Company Profile", "Invitation", "Motion Graphics"],
      en: ["Packaging", "Menu Book", "Company Profile", "Invitation", "Motion Graphics"],
    },
    tint: "blue",
    bundledImage: "/assets/img/ill/ic-graphic.svg",
  },
  {
    name: { id: "Website", en: "Website" },
    items: {
      id: [
        "Personal & Company Website",
        "E-Commerce",
        "UI Design",
        "UX Research",
        "Development",
        "Maintenance",
      ],
      en: [
        "Personal & Company Website",
        "E-Commerce",
        "UI Design",
        "UX Research",
        "Development",
        "Maintenance",
      ],
    },
    tint: "purple",
    bundledImage: "/assets/img/ill/ic-website.svg",
  },
  {
    name: { id: "Sosial Media", en: "Social Media" },
    items: {
      id: [
        "Content Design",
        "Social Media Management",
        "Food & Product Photography",
        "Video Editing",
      ],
      en: [
        "Content Design",
        "Social Media Management",
        "Food & Product Photography",
        "Video Editing",
      ],
    },
    tint: "yellow",
    bundledImage: "/assets/img/ill/ic-social.svg",
  },
] as const;

const PLANS = [
  {
    name: "Basic",
    color: "rose",
    best: false,
    price: { id: "Rp 2.900k", en: "USD 299" },
    normalPrice: { id: "Rp 5.900k", en: "USD 599" },
    features: {
      id: ["2 request aktif sekaligus", "Branding", "Sosial Media", "Riset", "Laporan Kuartalan"],
      en: [
        "2 active requests at a time",
        "Branding",
        "Social Media",
        "Research",
        "Quarterly Report",
      ],
    },
  },
  {
    name: "Standard",
    color: "purple",
    best: true,
    price: { id: "Rp 5.900k", en: "USD 599" },
    normalPrice: { id: "Rp 8.900k", en: "USD 899" },
    features: {
      id: ["3 request aktif sekaligus", "Semua di Basic", "Video Editing", "Packaging", "Website"],
      en: ["3 active requests at a time", "All in Basic", "Video Editing", "Packaging", "Website"],
    },
  },
  {
    name: "Premium",
    color: "gold",
    best: false,
    price: { id: "Rp 8.900k", en: "USD 899" },
    normalPrice: { id: "Rp 11.900k", en: "USD 1199" },
    features: {
      id: [
        "4 request aktif sekaligus",
        "Semua di Standard",
        "Ilustrasi",
        "UI/UX Design",
        "Motion Graphics",
      ],
      en: [
        "4 active requests at a time",
        "All in Standard",
        "Illustration",
        "UI/UX Design",
        "Motion Graphics",
      ],
    },
  },
] as const;

export const FALLBACK_FAQS: Record<Locale, FaqItemData[]> = byLocale((locale) =>
  FAQS.map((item, i) => ({
    id: `faq-${i}`,
    question: item.question[locale],
    answer: item.answer[locale],
  })),
);

export const FALLBACK_INDUSTRIES: Record<Locale, IndustryItemData[]> = byLocale((locale) =>
  INDUSTRIES.map((item, i) => ({
    id: `industry-${i}`,
    name: item.name[locale],
    tag: item.tag[locale],
  })),
);

export const FALLBACK_SECTION_CARDS: Record<Locale, SectionCardData[]> = byLocale((locale) =>
  SECTION_CARDS.map((card, i) => ({
    id: `section-${i}`,
    section: card.section,
    color: card.color,
    icon: card.icon ?? null,
    heading: card.heading[locale],
    paragraph: card.paragraph[locale],
  })),
);

export const FALLBACK_WHYSUB_CARDS: Record<Locale, WhysubCardData[]> = byLocale((locale) =>
  WHYSUB_CARDS.map((card) => ({
    icon: card.icon,
    color: card.color,
    heading: card.heading[locale],
    paragraph: card.paragraph[locale],
  })),
);

export const FALLBACK_PROCESS_PHASES: Record<Locale, ProcessPhaseData[]> = byLocale((locale) =>
  PROCESS_PHASES.map((phase, i) => ({
    id: `phase-${i}`,
    title: phase.title[locale],
    description: phase.description[locale],
    steps: [...phase.steps[locale]],
  })),
);

export const FALLBACK_SERVICE_CATEGORIES: Record<Locale, ServiceCategoryData[]> = byLocale(
  (locale) =>
    SERVICE_CATEGORIES.map((category, i) => ({
      id: `service-${i}`,
      name: category.name[locale],
      tint: category.tint,
      image: null,
      bundledImage: category.bundledImage,
      items: [...category.items[locale]],
    })),
);

export const FALLBACK_MARQUEE: Record<Locale, string[]> = byLocale((locale) =>
  SERVICE_CATEGORIES.flatMap((category) => [category.name[locale], ...category.items[locale]])
    .filter((item, i, all) => all.indexOf(item) === i)
    .slice(0, 12),
);

export const FALLBACK_PLANS: Record<Locale, PlanItem[]> = byLocale((locale) =>
  PLANS.map((plan) => ({
    id: `plan-${plan.name}`,
    name: plan.name,
    color: plan.color,
    price: plan.price[locale],
    normalPrice: plan.normalPrice[locale],
    best: plan.best,
    ctaUrl:
      WHATSAPP_URL +
      encodeURIComponent(
        locale === "id"
          ? `Halo Forkumi! Saya tertarik dengan paket ${plan.name}.`
          : `Hi Forkumi! I'm interested in the ${plan.name} plan.`,
      ),
    features: [...plan.features[locale]],
  })),
);

export const FALLBACK_PLAN_OPTIONS: PlanOfInterestOption[] = PLANS.map((plan) => ({
  id: `plan-${plan.name}`,
  name: plan.name,
}));

/** Images live in `public/bundled`, which `resolveAssetUrl` leaves on the web origin. */
const PORTFOLIOS = [
  {
    id: "fallback-jajanpedia",
    name: "Jajanpedia",
    sub: "Cerita Rasa & Kuliner Nusantara",
    blurb: {
      id: "Branding & website untuk platform kuliner Nusantara. Dari logo & identitas visual sampai desain web, kami bangun brand Jajanpedia dari nol biar cerita rasanya makin hidup.",
      en: "Branding & website for a Nusantara culinary platform. From logo & visual identity to web design, we built the Jajanpedia brand from the ground up.",
    },
    image: "/bundled/portfolio/jajanpedia-homepage.webp",
    logoBg: null,
    tags: ["Branding", "Website", "F&B"],
    url: "https://jajanpedia.com/",
    igUrl: null,
  },
  {
    id: "fallback-kak-yah-rasa",
    name: "Kak-Yah Rasa",
    sub: "Asian Cuisine Restaurant",
    blurb: {
      id: "Branding & logo untuk restoran masakan Asia Kak-Yah Rasa. Kami racik identitas visualnya biar terasa hangat, autentik, dan gampang diingat.",
      en: "Branding & logo for the Asian cuisine restaurant Kak-Yah Rasa. We crafted a visual identity that feels warm, authentic, and memorable.",
    },
    image: "/bundled/portfolio/kak-yah-rasa.svg",
    logoBg: "#F6F0E1",
    tags: ["Branding", "Logo", "F&B"],
    url: null,
    igUrl: null,
  },
  {
    id: "fallback-hoz-pasta",
    name: "Hoz Pasta",
    sub: "Pasta, Pizza & Coffee",
    blurb: {
      id: "Website untuk restoran pasta & pizza dengan harga terjangkau. Kami rancang desain web-nya biar menunya langsung bikin lapar.",
      en: "Website for an affordable pasta and pizza restaurant. We designed the site to make you hungry at first glance.",
    },
    image: "/bundled/portfolio/hoz-pasta-website.webp",
    logoBg: null,
    tags: ["Website", "F&B"],
    url: "https://hozpasta.com/",
    igUrl: "https://www.instagram.com/hozpasta/",
  },
];

export const FALLBACK_PORTFOLIOS: Record<Locale, PortfolioItem[]> = byLocale((locale) =>
  PORTFOLIOS.map((item) => ({ ...item, blurb: item.blurb[locale] })),
);

const COMPARE_ROWS = [
  { label: { id: "Harga terjangkau", en: "Affordable price" }, cells: ["y", "n", "l"] },
  {
    label: { id: "Pengerjaan cepat (≤24 jam)", en: "Fast turnaround (≤24h)" },
    cells: ["y", "l", "l"],
  },
  { label: { id: "Revisi sepuasnya", en: "Unlimited revisions" }, cells: ["y", "l", "l"] },
  { label: { id: "Fleksibel & bebas ikatan", en: "Flexible, no lock-in" }, cells: ["y", "n", "y"] },
  {
    label: { id: "Kualitas profesional & konsisten", en: "Professional, consistent quality" },
    cells: ["y", "y", "n"],
  },
  {
    label: { id: "Tanpa drama rekrut & admin", en: "No hiring or admin hassle" },
    cells: ["y", "n", "y"],
  },
  {
    label: { id: "Fokus penuh ke bisnismu", en: "Stay focused on your business" },
    cells: ["y", "l", "n"],
  },
];

export const FALLBACK_COMPARE: Record<Locale, CompareData> = byLocale((locale) => ({
  categories: ["Forkumi", "In-House", "AI"],
  rows: COMPARE_ROWS.map((row) => ({ label: row.label[locale], cells: row.cells })),
}));

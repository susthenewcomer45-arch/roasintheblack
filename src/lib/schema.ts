import { SITE_URL, SITE_NAME, SITE_FULL_NAME, SITE_DESCRIPTION } from "./site";

export function generateWebSiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    alternateName: SITE_FULL_NAME,
    url: SITE_URL,
    description: SITE_DESCRIPTION,
    inLanguage: ["en", "es", "pt", "it", "el"],
  };
}

export function generateWebApplicationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: `${SITE_NAME} (${SITE_FULL_NAME})`,
    url: SITE_URL,
    applicationCategory: "FinanceApplication",
    operatingSystem: "Any modern web browser",
    isAccessibleForFree: true,
    inLanguage: ["en", "es", "pt", "it", "el"],
    description: SITE_DESCRIPTION,
    featureList: [
      "One row per reservation from the Airbnb earnings CSV",
      "Monthly summary for each listing",
      "Printable owner statement",
      "English, Spanish, Portuguese, Italian and Greek",
      "Runs in your browser, nothing is uploaded",
    ],
  };
}

export function generateArticleSchema(a: { title: string; description: string; url: string; date?: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: a.title,
    description: a.description,
    mainEntityOfPage: a.url,
    ...(a.date ? { datePublished: a.date, dateModified: a.date } : {}),
    publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
  };
}

export function generateFaqSchema(items: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((i) => ({
      "@type": "Question",
      name: i.q,
      acceptedAnswer: { "@type": "Answer", text: i.a },
    })),
  };
}

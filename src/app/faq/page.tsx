import type { Metadata } from "next";
import Link from "next/link";
import ConverterCta from "@/components/ConverterCta";
import { generateFaqSchema } from "@/lib/schema";

export const metadata: Metadata = {
  title: "FAQ: Airbnb Earnings CSV Converter",
  description:
    "Answers about the free Airbnb earnings CSV converter: privacy, which file to use, languages, owner statements and what it does not do.",
  alternates: { canonical: "/faq" },
};

const FAQS: { q: string; a: string }[] = [
  {
    "q": "What does this tool do?",
    "a": "It reads the earnings CSV you download from Airbnb and turns it into one row per reservation, a monthly summary for each listing and a printable owner statement."
  },
  {
    "q": "Is my file uploaded anywhere?",
    "a": "No. Your own browser reads the file. Nothing you load is sent to a server or saved, so guest names and amounts stay on your computer. Once the page has loaded, the converter keeps working even with the internet off."
  },
  {
    "q": "Does it cost anything?",
    "a": "No. The converter is free to use and there is no sign up."
  },
  {
    "q": "Which file do I need?",
    "a": "The earnings CSV from Airbnb: Today, then Menu, then Earnings, then Paid or Upcoming, then Export CSV. The guide on downloading your earnings CSV has the full steps. The old reservations report also works if you still have copies."
  },
  {
    "q": "Airbnb removed the reservations export. Is this the same thing?",
    "a": "It gives you a report per booking again, built from the earnings file that Airbnb still offers. It may not have every detail the old report had, such as guest counts, because the earnings file is a list of transactions, not bookings."
  },
  {
    "q": "Which languages does it support?",
    "a": "The screen is available in English, Spanish, Portuguese, Italian and Greek. It also reads files that use semicolons and decimal commas, which is common outside the US."
  },
  {
    "q": "What if a column is not recognized?",
    "a": "Airbnb does not publish a fixed column list and names can differ by language. If the converter cannot match a column, it shows a picker so you can choose the right one by hand."
  },
  {
    "q": "Why do some payout dates have a ~ next to them?",
    "a": "When a row has no payout date, the converter estimates it from the next payout in the file and marks it with ~ so you know it is an estimate."
  },
  {
    "q": "Does it work with Vrbo or Booking.com files?",
    "a": "It was built for Airbnb files. Other files might load through the column picker, but that has not been tested."
  },
  {
    "q": "Is this tax advice?",
    "a": "No. The converter organizes the numbers Airbnb gives you. It is not tax, legal or accounting advice. Check with a tax professional before you file."
  },
  {
    "q": "Is this site made by Airbnb?",
    "a": "No. It is independent and not connected to Airbnb. Airbnb is a trademark of its owner."
  }
];

export default function FaqPage() {
  const schema = generateFaqSchema(FAQS);
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <h1 className="text-3xl sm:text-4xl font-bold">Frequently asked questions</h1>
      <div className="prose-guide mt-8">
        {FAQS.map((f) => (
          <section key={f.q}>
            <h2>{f.q}</h2>
            <p className="mt-2">{f.a}</p>
          </section>
        ))}
        <p className="mt-8">
          Still stuck? See the <Link href="/guides">guides</Link> or <Link href="/contact">get in touch</Link>.
        </p>
      </div>
      <ConverterCta />
    </div>
  );
}

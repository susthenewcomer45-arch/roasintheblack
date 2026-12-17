import type { Metadata } from "next";
import Link from "next/link";
import Converter from "@/components/Converter";
import GuideList from "@/components/GuideList";
import { generateWebApplicationSchema } from "@/lib/schema";

export const metadata: Metadata = {
  title: { absolute: "ROAS: Free Airbnb Earnings CSV Converter and Owner Statements" },
  description:
    "Turn your Airbnb earnings CSV into one row per reservation, monthly totals per listing and a printable owner statement. Free, in 5 languages, and your file never leaves your browser.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "ROAS: Free Airbnb Earnings CSV Converter and Owner Statements",
    description:
      "Turn your Airbnb earnings CSV into one row per reservation, monthly totals per listing and a printable owner statement. Free, and your file never leaves your browser.",
    url: "/",
  },
};

export default function HomePage() {
  const schema = generateWebApplicationSchema();
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <Converter />

      <div className="no-print max-w-5xl mx-auto px-4 sm:px-6 mt-14 space-y-14">
        <section>
          <h2 className="text-2xl font-bold">What it does</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-line bg-white p-5">
              <h3 className="font-semibold">One row per reservation</h3>
              <p className="mt-2 text-sm text-muted">
                The earnings file lists every payout, fee and adjustment on its own line. ROAS groups them by
                confirmation code so each booking shows its dates, nights, gross, fees, adjustments and net.
              </p>
            </div>
            <div className="rounded-xl border border-line bg-white p-5">
              <h3 className="font-semibold">Monthly totals per listing</h3>
              <p className="mt-2 text-sm text-muted">
                See each listing month by month, grouped by check-in, check-out or earnings date. Download it as
                a CSV for Excel or Google Sheets.
              </p>
            </div>
            <div className="rounded-xl border border-line bg-white p-5">
              <h3 className="font-semibold">Printable owner statement</h3>
              <p className="mt-2 text-sm text-muted">
                Pick a listing and a month, add the owner name and notes, hide guest names if you want, and
                print it or save it as a PDF.
              </p>
            </div>
          </div>
        </section>

        <section className="prose-guide max-w-3xl">
          <h2>Why this exists</h2>
          <p>
            Many hosts report that the reservations spreadsheet they used to download from Airbnb stopped
            showing up in 2026. The earnings CSV is still there, but it is a list of transactions, so one booking
            can be spread over several rows. People have been rebuilding their reports by hand with pivot tables.
            ROAS does that part for you.{" "}
            <Link href="/guides/airbnb-reservations-csv-missing">Read what changed and what still works.</Link>
          </p>
          <h2>Who it is for</h2>
          <ul>
            <li>Hosts who want a simple record of every booking for their books or their taxes</li>
            <li>Co-hosts and property managers who send owners a statement every month</li>
            <li>Bookkeepers who get an Airbnb file from a client and need it in a usable shape</li>
          </ul>
          <h2>How to use it</h2>
          <ol>
            <li>
              Download your earnings CSV from Airbnb.{" "}
              <Link href="/guides/download-airbnb-earnings-csv">Here is where to find it.</Link>
            </li>
            <li>Drop the file on the box above, or click Choose files. You can load more than one file.</li>
            <li>Open the tab you need: reservations, monthly summary or owner statement.</li>
            <li>Download the CSV or print the statement.</li>
          </ol>
          <p>
            Want to see it first? Click one of the sample buttons. The samples use made up bookings, not real
            guests.
          </p>
        </section>

        <section>
          <h2 className="mb-5 text-2xl font-bold">Guides</h2>
          <GuideList />
          <p className="mt-5 text-sm">
            <Link href="/faq" className="text-accent underline underline-offset-4">Read the FAQ</Link>
          </p>
        </section>
      </div>
    </>
  );
}

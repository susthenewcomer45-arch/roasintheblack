import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About",
  description:
    "ROAS (Rental Owner Accounting Statements) is a free, independent tool that turns an Airbnb earnings CSV into reports hosts and owners can read.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
      <h1 className="text-3xl sm:text-4xl font-bold">About ROAS</h1>
      <p className="mt-3 text-lg text-muted">Rental Owner Accounting Statements</p>
      <div className="prose-guide mt-8 border-t border-line pt-6">
        <p>
          In 2026 a lot of Airbnb hosts lost the reservations spreadsheet they used to run their business. The
          earnings file that is left is a list of transactions, so people started rebuilding their booking
          reports by hand every month.
        </p>
        <p>
          ROAS is a small, independent tool built to fix that one problem. You load the earnings CSV and get one
          row per reservation, monthly totals for each listing and an owner statement you can print. It works in
          English, Spanish, Portuguese, Italian and Greek, because hosts in those countries were asking for help
          too.
        </p>
        <h2>How it handles your data</h2>
        <p>
          The converter runs in your browser. Your file is not uploaded or stored anywhere. Read the{" "}
          <Link href="/privacy-policy">privacy policy</Link> for the details.
        </p>
        <h2>What it is not</h2>
        <p>
          ROAS is not made by or connected to Airbnb. It is not tax, legal or accounting advice. It organizes the
          numbers Airbnb gives you so they are easier to check, share and file.
        </p>
        <p>
          Questions or ideas? <Link href="/contact">Get in touch.</Link>
        </p>
      </div>
    </div>
  );
}

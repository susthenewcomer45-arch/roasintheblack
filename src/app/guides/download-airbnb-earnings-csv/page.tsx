import type { Metadata } from "next";
import Link from "next/link";
import GuideLayout from "@/components/GuideLayout";
import { GUIDES } from "@/lib/site";

const slug = "download-airbnb-earnings-csv";
const g = GUIDES.find((x) => x.slug === slug)!;

export const metadata: Metadata = {
  title: g.title,
  description: g.description,
  alternates: { canonical: `/guides/${slug}` },
  openGraph: { title: g.title, description: g.description, url: `/guides/${slug}`, type: "article" },
};

export default function Page() {
  return (
    <GuideLayout slug={slug} updated="2026-12-16">
      <p>
        Airbnb lets you export your earnings to a spreadsheet file (a CSV). It is the file you need for your
        books, for your tax preparer, or for the <Link href="/">converter on this site</Link>. These steps
        follow{" "}
        <a href="https://www.airbnb.com/help/article/3632" rel="nofollow noopener" target="_blank">
          Airbnb&apos;s own help article on downloading your earnings
        </a>{" "}
        as of December 2026.
      </p>

      <h2>Steps on a computer</h2>
      <ol>
        <li>Log in to Airbnb and switch to hosting.</li>
        <li>Click <strong>Today</strong>, then <strong>Menu</strong>, then <strong>Earnings</strong>.</li>
        <li>
          Click <strong>Paid</strong> for money that has already been paid out, or <strong>Upcoming</strong>{" "}
          for bookings that have not paid out yet.
        </li>
        <li>Filter the dates, listings and earnings types you want.</li>
        <li>Click <strong>Export CSV</strong>.</li>
        <li>Choose how to export the report and what to include, then click <strong>Export CSV</strong> again.</li>
      </ol>
      <p>
        Airbnb&apos;s help article also has tabs for the iOS app, the Android app and a mobile browser. Menus
        change from time to time, so if a button has moved, search the Airbnb help center for &quot;export
        earnings to a spreadsheet&quot;.
      </p>

      <h2>Which options to pick</h2>
      <ul>
        <li>
          <strong>Dates:</strong> pick a full month or a full year. If you are making owner statements, take a
          few extra days on each side so bookings that cross the month line are included.
        </li>
        <li><strong>Listings:</strong> all of them, unless you only manage one owner&apos;s property.</li>
        <li>
          <strong>Paid vs Upcoming:</strong> for past months use Paid. Upcoming is useful for forecasting, but
          those amounts can still change.
        </li>
      </ul>

      <h2>What is in the file</h2>
      <p>
        Airbnb says the spreadsheet includes your earnings, host service fees, cleaning fees, gross earnings and
        any taxes withheld for each earning. In practice each line is one transaction, with a Type column that
        says what it is, such as Reservation, Payout, Adjustment, Resolution Payout, Co-Host Payout or a tax
        row. Most rows also carry a confirmation code, the listing name, and the stay dates.
      </p>
      <p>
        That is why one booking can take up several lines.{" "}
        <Link href="/guides/airbnb-reservations-csv-missing">This guide explains how to turn it back into one row per booking.</Link>
      </p>

      <h2>Files from accounts outside the US</h2>
      <p>
        If your Airbnb account is set to Spanish, Portuguese, Italian, Greek or another language, the column
        names may be translated, the separator may be a semicolon instead of a comma, and amounts may use a
        decimal comma. If you open it in Excel and everything lands in one column, use the Data, Text to
        Columns option, or just load it into the converter, which detects this for you.
      </p>

      <h2>Keep a copy</h2>
      <p>
        Save each month&apos;s file in one folder with the month in the name. If you ever need to rebuild a
        statement or answer a question from your tax preparer, you will have the original.
      </p>
    </GuideLayout>
  );
}

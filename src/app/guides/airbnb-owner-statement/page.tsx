import type { Metadata } from "next";
import Link from "next/link";
import GuideLayout from "@/components/GuideLayout";
import { GUIDES } from "@/lib/site";

const slug = "airbnb-owner-statement";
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
        If you co-host or manage a place for someone else, they will want to know what their property earned
        each month. A good owner statement answers that on one page without making them dig through Airbnb.
      </p>

      <h2>What a clean owner statement shows</h2>
      <ul>
        <li>The property or listing name and the month it covers</li>
        <li>The owner&apos;s name, so it is clear who it is for</li>
        <li>Each booking: dates, nights and, if the owner should see them, the guest name</li>
        <li>For each booking: gross earnings, Airbnb&apos;s host fee, the cleaning fee and any adjustments</li>
        <li>The net amount for each booking and a total for the month</li>
        <li>A short notes line for anything unusual, like a refund or a damage claim</li>
      </ul>
      <p>
        Your own management fee, repairs and supplies are not in the Airbnb file. Most managers list those
        separately or in the notes so the owner can see what came from Airbnb and what came from you.
      </p>

      <h2>Pick the month rule before you start</h2>
      <p>A stay that starts on the 30th and ends on the 3rd belongs to two months. You need one rule and you need to stick to it:</p>
      <table>
        <thead>
          <tr><th>Rule</th><th>When it fits</th></tr>
        </thead>
        <tbody>
          <tr><td>By check-in date</td><td>Simple to explain. Most owners understand it right away.</td></tr>
          <tr><td>By check-out date</td><td>Matches the idea that a stay is earned once it is over.</td></tr>
          <tr><td>By earnings or payout date</td><td>Lines up with what actually hit the bank account that month.</td></tr>
        </tbody>
      </table>
      <p>
        If your agreement with the owner says how to count it, follow that. If it does not, pick one and write
        it on the statement.
      </p>

      <h2>Watch for these rows</h2>
      <ul>
        <li>
          <strong>Adjustments and resolution payouts.</strong> A refund to a guest or a payout for damage can
          land weeks after the stay. Tie it to the booking with the confirmation code so the owner sees the
          whole story.
        </li>
        <li>
          <strong>Co-host payouts.</strong> If Airbnb splits money with a co-host, those rows reduce what the
          owner gets from that booking.
        </li>
        <li>
          <strong>Taxes.</strong> Occupancy taxes that Airbnb collects and passes through, and any tax withheld,
          should be shown on their own so they are not mistaken for income.
        </li>
        <li>
          <strong>Payout rows.</strong> These are transfers to the bank, not earnings. Do not add them to the
          total or you will count the same money twice.
        </li>
      </ul>

      <h2>Making it with the converter</h2>
      <ol>
        <li>
          <Link href="/guides/download-airbnb-earnings-csv">Download the earnings CSV</Link> for the month, with
          a few extra days on each side.
        </li>
        <li>Load it in the <Link href="/">converter</Link>.</li>
        <li>Open the Owner statement tab and pick the listing and the month.</li>
        <li>Choose your month rule, type the owner name and any notes, and hide guest names if you want.</li>
        <li>Click print. In the print window choose Save as PDF to email it.</li>
      </ol>
      <p className="note">
        The statement is a summary of the Airbnb data you loaded. It is not an accounting or tax document, so
        keep the original CSV with it in case anyone needs to check a number.
      </p>
    </GuideLayout>
  );
}

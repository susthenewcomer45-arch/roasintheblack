import type { Metadata } from "next";
import Link from "next/link";
import GuideLayout from "@/components/GuideLayout";
import { GUIDES } from "@/lib/site";

const slug = "airbnb-reservations-csv-missing";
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
        If you used to open your Reservations page in Airbnb and download a spreadsheet of every booking, you
        are not imagining things. Since around August and September 2026, hosts in the US, Spain, Portugal,
        Italy, Greece, Brazil and other countries have been posting that the export is gone and asking how to
        get their booking list back.
      </p>
      <p>Some of those threads, if you want to compare notes with other hosts:</p>
      <ul>
        <li>
          <a href="https://communitycenter.airbnb.com/forum/074005e0-0626-4b7e-92f9-8bd3b1daab97/post/bGVnYWN5X2Nj_2293756" rel="nofollow noopener" target="_blank">
            Airbnb Community Center thread with dozens of replies
          </a>
        </li>
        <li>
          <a href="https://communitycenter.airbnb.com/forum/074005e0-0626-4b7e-92f9-8bd3b1daab97/post/bGVnYWN5X2Nj_2298971" rel="nofollow noopener" target="_blank">
            A second Community Center thread on the same problem
          </a>
        </li>
        <li>
          <a href="https://community.withairbnb.com/t5/Support-with-your-bookings/Reservations-list-with-CSV-export-and-invoices-has-disappeared/td-p/2300463" rel="nofollow noopener" target="_blank">
            Reservations list with CSV export and invoices has disappeared
          </a>
        </li>
        <li>
          <a href="https://www.reddit.com/r/airbnb_hosts/comments/1wcrwl8/airbnb_has_silently_removed_the_export_csv/" rel="nofollow noopener" target="_blank">
            r/airbnb_hosts: Airbnb has silently removed the export CSV
          </a>
        </li>
      </ul>
      <p>
        Airbnb has not said whether it will bring the old export back. A few hosts say an older link still works
        for them, but that is not something you can count on.
      </p>

      <h2>What still works: the earnings CSV</h2>
      <p>
        The earnings export is still in Airbnb&apos;s help center as the way to get your numbers into a
        spreadsheet. You go to Earnings, open Paid or Upcoming, filter the dates and listings, and click Export
        CSV.{" "}
        <Link href="/guides/download-airbnb-earnings-csv">Step by step instructions are here.</Link>
      </p>

      <h2>Why the earnings CSV feels wrong at first</h2>
      <p>
        The old reservations report gave you one line per booking. The earnings file is a list of money
        movements. A single stay can show up as several rows:
      </p>
      <ul>
        <li>a Reservation row with the gross, the host fee and the cleaning fee</li>
        <li>a Payout row when the money went to your bank, often a few days later</li>
        <li>Adjustment or Resolution rows if something was refunded or paid out later</li>
        <li>Co-Host Payout rows if you split earnings with a co-host</li>
        <li>tax rows, such as occupancy taxes Airbnb passed through or tax withheld</li>
      </ul>
      <p>
        So if you sort by date and add up the Amount column, the totals look right but you cannot tell at a
        glance what each booking earned. The old report also had details like guest counts and booking status
        that the earnings file may not have.
      </p>

      <h2>Option 1: rebuild it yourself with a pivot table</h2>
      <p>This is what a lot of hosts have been doing in Excel or Google Sheets:</p>
      <ol>
        <li>Open the earnings CSV and turn the data into a table.</li>
        <li>Filter out the Payout rows, since they are bank transfers and not earnings.</li>
        <li>Make a pivot table with Confirmation Code as the rows.</li>
        <li>Add Amount, Host Fee, Cleaning Fee and Gross Earnings as summed values.</li>
        <li>Pull in the start date, end date, nights and listing name for each code with a lookup.</li>
      </ol>
      <p>
        It works, but you have to redo it every time you download a new file, and files from Spanish, Portuguese,
        Italian or Greek accounts can use different column names, semicolons and decimal commas.
      </p>

      <h2>Option 2: let the converter do it</h2>
      <p>
        The <Link href="/">converter on this site</Link> reads the earnings CSV and groups everything by
        confirmation code for you. You get one row per reservation with dates, nights, listing, gross, fees,
        adjustments, co-host payouts, taxes and net, plus a monthly summary per listing and a printable owner
        statement. It reads US files and European files with semicolons and decimal commas, and the screen is
        available in English, Spanish, Portuguese, Italian and Greek.
      </p>
      <p className="note">
        The file is read by your own browser. Nothing is uploaded, so guest names and amounts stay on your
        computer.
      </p>

      <h2>If your file does not look right</h2>
      <p>
        Airbnb does not publish a fixed list of columns for this file, and the names can change by language.
        If the converter does not recognize a column, it shows a picker so you can match it by hand. If
        something still looks off, check that you exported earnings and not a PDF report, and that your date
        filter covers the whole period you need.
      </p>
    </GuideLayout>
  );
}

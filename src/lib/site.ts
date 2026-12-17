export const SITE_URL = "https://roasintheblack.com";
export const SITE_NAME = "ROAS";
export const SITE_FULL_NAME = "Rental Owner Accounting Statements";
export const SITE_DESCRIPTION =
  "Free tool for Airbnb hosts, co-hosts and property managers. Turn your Airbnb earnings CSV into one row per reservation, monthly totals per listing and a printable owner statement. Your file never leaves your browser.";

export interface Guide {
  slug: string;
  title: string;
  description: string;
}

export const GUIDES: Guide[] = [
  {
    slug: "airbnb-reservations-csv-missing",
    title: "Airbnb Reservations CSV Export Missing? How to Rebuild a Report per Booking",
    description:
      "Many hosts say the reservations spreadsheet download disappeared in 2026. Here is what still works and how to get one row per booking from the earnings CSV.",
  },
  {
    slug: "download-airbnb-earnings-csv",
    title: "How to Download Your Airbnb Earnings CSV",
    description:
      "Step by step: where the Export CSV button lives in Airbnb, which options to pick, and what the columns in the file mean.",
  },
  {
    slug: "airbnb-owner-statement",
    title: "How to Make a Monthly Owner Statement From Airbnb Data",
    description:
      "What a clean owner statement shows, how to pick the right month for each booking, and how to print one from your Airbnb earnings CSV.",
  },
];

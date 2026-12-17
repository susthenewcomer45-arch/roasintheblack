import Link from "next/link";

export default function ConverterCta() {
  return (
    <div className="no-print mt-10 rounded-xl border border-accent/30 bg-accent-soft p-6 text-center">
      <p className="text-lg font-semibold text-ink">Turn your Airbnb earnings CSV into clean reports</p>
      <p className="mt-2 text-sm text-muted">
        One row per reservation, monthly totals per listing and a printable owner statement.
        Free, and your file never leaves your browser.
      </p>
      <Link
        href="/"
        className="mt-4 inline-block rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-white hover:opacity-90"
      >
        Open the converter
      </Link>
    </div>
  );
}

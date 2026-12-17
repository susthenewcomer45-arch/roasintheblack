import type { Metadata } from "next";
import GuideList from "@/components/GuideList";
import ConverterCta from "@/components/ConverterCta";

export const metadata: Metadata = {
  title: "Guides for Airbnb Hosts: Earnings CSV, Reports and Owner Statements",
  description:
    "Plain guides on downloading your Airbnb earnings CSV, rebuilding a report per booking and making monthly owner statements.",
  alternates: { canonical: "/guides" },
};

export default function GuidesPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
      <h1 className="text-3xl sm:text-4xl font-bold">Guides for Airbnb hosts</h1>
      <p className="mt-3 text-lg text-muted">
        How to get your numbers out of Airbnb and into a shape you can use.
      </p>
      <div className="mt-8">
        <GuideList />
      </div>
      <ConverterCta />
    </div>
  );
}

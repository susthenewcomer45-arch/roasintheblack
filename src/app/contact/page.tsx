import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact",
  description: "Questions, a file that will not load, or an idea for the converter? Email hello@roasintheblack.com.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
      <h1 className="text-3xl sm:text-4xl font-bold">Get in touch</h1>
      <div className="prose-guide mt-8 border-t border-line pt-6">
        <p>
          Questions, a file that will not load, or an idea for the converter? Email{" "}
          <a href="mailto:hello@roasintheblack.com">hello@roasintheblack.com</a>.
        </p>
        <p>
          Please do not send your Airbnb CSV by email unless you have removed guest names and other personal
          details first. A description of the problem and the column names are usually enough.
        </p>
      </div>
    </div>
  );
}

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How ROAS handles your data. The converter reads your Airbnb file in your browser and never uploads it. This page also covers cookies from Google AdSense.",
  alternates: { canonical: "/privacy-policy" },
};

export default function PrivacyPolicyPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
      <h1 className="text-3xl sm:text-4xl font-bold">Privacy Policy</h1>
      <p className="mt-3 text-muted">Last updated: December 16, 2026</p>
      <div className="prose-guide mt-8 border-t border-line pt-6">
        <h2>Files you load in the converter</h2>
        <p>
          The converter on this site runs entirely in your web browser. When you choose or drop a CSV file, your
          browser reads it on your own device. The file and everything in it, including guest names and amounts,
          is not uploaded, sent to us, or stored on any server. When you close or reload the page, it is gone.
        </p>
        <p>
          The converter saves one small setting in your browser, the language you picked, so the page opens in
          that language next time. It does not save your data.
        </p>

        <h2>What we collect</h2>
        <p>
          You do not need an account and we do not ask for your name or email to use the site. Like most
          websites, the servers that host this site receive standard technical data when you visit, such as your
          IP address, browser type and the pages you open.
        </p>

        <h2>Google AdSense and cookies</h2>
        <p>
          This site loads Google AdSense (publisher ID ca-pub-4437016471828719). Google AdSense may use cookies and
          web beacons to serve ads based on your visits to this site and other sites. You can opt out of
          personalized advertising in{" "}
          <a href="https://www.google.com/settings/ads" target="_blank" rel="noopener noreferrer">Google Ads Settings</a>.
          To learn how Google uses data from sites that use its services, see{" "}
          <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">
            Google&apos;s Privacy and Terms
          </a>
          .
        </p>

        <h2>Third party links</h2>
        <p>
          Guides on this site link to other websites, such as Airbnb&apos;s help center and host forums. We are not
          responsible for their privacy practices.
        </p>

        <h2>Your rights</h2>
        <p>
          Depending on where you live, you may have the right to access, correct or delete personal information
          about you. Since we do not collect or store personal data ourselves, most requests should go to the
          third party services named above. California and EU or EEA residents can opt out of personalized
          advertising through the Google Ads Settings link above.
        </p>
        <p>
          Visitors from the EEA and the UK are shown a consent message for ads, and they can change or withdraw
          their consent at any time. They also have rights under the GDPR, including the right to complain to
          their local data protection authority.
        </p>

        <h2>Contact</h2>
        <p>
          Questions about this policy: <a href="mailto:privacy@roasintheblack.com">privacy@roasintheblack.com</a>.
        </p>
      </div>
    </div>
  );
}

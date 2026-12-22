import type { Metadata } from "next";
import { Section, SimplePage, Soon, Steps } from "@/components/Simple";
import { PLACEMENT_LIVE } from "@/lib/engine";

const TITLE = "Put the placement test on your site";
const DESCRIPTION = "A free inbox placement test in your brand, for agencies and sending tools. Your logo, your colours, your button, and every tester is your lead.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/partners" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: "https://burnedinbox.com/partners", siteName: "Burned Inbox", type: "website", images: ["/opengraph-image"] },
  ...(PLACEMENT_LIVE ? {} : { robots: { index: false } }),
};

export default function PartnersPage() {
  return (
    <SimplePage title={TITLE} intro="Your logo, your colours, your button. Everyone who runs a test is your lead.">
      {!PLACEMENT_LIVE && <Soon />}
      <Section title="What you get">
        <ul style={{ paddingLeft: 20, display: "flex", flexDirection: "column", gap: 8 }}>
          <li>A test page at your own address, or embedded on your site.</li>
          <li>Reports, shared pages and PDFs in your brand.</li>
          <li>A list of who tested and how they did, with a CSV download and a webhook.</li>
          <li>Your own button after each result.</li>
          <li>An API, if you&apos;d rather build the screens yourself.</li>
        </ul>
      </Section>
      <Section title="How it works">
        <Steps items={["We set up your brand and send you a login.", "You switch the page on and share the link, or paste the embed code.", "Visitors test their mailbox. You see each lead and result."]} />
        <p style={{ marginTop: 10 }}>We run the seed inboxes.</p>
        <a className="btn btn-red" style={{ marginTop: 16 }} href="https://deliverabilitymonitor.com/white-label?utm_source=burnedinbox&utm_medium=partners">Ask for a white-label</a>
      </Section>
    </SimplePage>
  );
}

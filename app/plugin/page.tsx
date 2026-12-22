import type { Metadata } from "next";
import { Code, Section, SimplePage, Soon, Steps } from "@/components/Simple";
import { PLACEMENT_LIVE } from "@/lib/engine";

const TITLE = "Placement tests in Claude and ChatGPT";
const DESCRIPTION = "Add BurnedInbox to Claude or ChatGPT and run a free inbox placement test from the chat. No account and no password.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/plugin" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: "https://burnedinbox.com/plugin", siteName: "Burned Inbox", type: "website", images: ["/opengraph-image"] },
  ...(PLACEMENT_LIVE ? {} : { robots: { index: false } }),
};

export default function PluginPage() {
  return (
    <SimplePage title="Run placement tests in Claude and ChatGPT" intro="Ask where your email lands. You send one email, and the answer comes back in the chat.">
      {!PLACEMENT_LIVE && <Soon />}
      <Section title="Claude">
        <Steps items={[
          <>Open <strong>Customize</strong>, then <strong>Connectors</strong>, and choose <strong>Add custom connector</strong>.</>,
          <>Name it BurnedInbox and paste this address:<Code>https://burnedinbox.com/mcp</Code></>,
          <>Choose <strong>Add</strong>. There is no sign-in.</>,
        ]} />
      </Section>
      <Section title="Claude Code">
        <p>Add the plugin, which includes the connector and a guide for Claude:</p>
        <Code>/plugin marketplace add upscaleb2b-dev/burnedinbox</Code>
        <Code>/plugin install burnedinbox@burnedinbox</Code>
      </Section>
      <Section title="ChatGPT">
        <Steps items={[
          <>Open <strong>Settings</strong>, then <strong>Plugins</strong> (called <strong>Apps</strong> on some accounts), and add a custom MCP server. If you don&apos;t see it, turn on <strong>Developer mode</strong> under Advanced settings.</>,
          <>Paste this address and choose no authentication:<Code>https://burnedinbox.com/mcp</Code></>,
          <>Start a chat with BurnedInbox switched on.</>,
        ]} />
        <p style={{ marginTop: 10, color: "var(--ink-3)", fontSize: 14 }}>Some ChatGPT plans only allow tools that read. On those, you can check a mailbox&apos;s DNS but not start a test.</p>
      </Section>
      <Section title="Then ask">
        <Code>Run a placement test for sam@acme.com. We email businesses.</Code>
        <Code>I&apos;ve sent it. Where did it land?</Code>
        <Code>Make a public link of the result for my client.</Code>
      </Section>
      <Section title="What it can see">
        <p>Only what you type, and the test email you send to our seed inboxes. It never asks for a mailbox password and it can&apos;t send email. A result stays private until you ask for a public link.</p>
      </Section>
    </SimplePage>
  );
}

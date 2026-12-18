import type { Metadata } from "next";
import PlacementResults from "./PlacementResults";

export const metadata: Metadata = {
  title: "Inbox Placement Test Results",
  robots: { index: false, follow: false },
};

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <PlacementResults id={id} />;
}

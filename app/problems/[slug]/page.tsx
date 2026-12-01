import { notFound } from "next/navigation";
import ProblemArticle, { problemMetadata } from "@/components/ProblemArticle";
import { PROBLEMS, getProblem } from "@/lib/problems";

export const dynamicParams = false;

export function generateStaticParams() {
  return PROBLEMS.map(p => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getProblem(slug);
  return p ? problemMetadata(p) : {};
}

export default async function ProblemPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getProblem(slug);
  if (!p) notFound();
  return <ProblemArticle problem={p} />;
}

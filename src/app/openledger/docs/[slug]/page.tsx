import { notFound } from "next/navigation";
import {
  OPENLEDGER_DOCS,
  getDocBySlug,
} from "@/data/openledger-docs";
import { OpenLedgerDocsView } from "@/components/openledger/docs-view";

export function generateStaticParams() {
  return OPENLEDGER_DOCS.map((doc) => ({ slug: doc.slug }));
}

export default async function OpenLedgerDocSlugPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const doc = getDocBySlug(slug);
  if (!doc) {
    notFound();
  }
  return <OpenLedgerDocsView doc={doc} />;
}

import { OPENLEDGER_DOCS } from "@/data/openledger-docs";
import { OpenLedgerDocsView } from "@/components/openledger/docs-view";

export default function OpenLedgerDocsIndexPage() {
  return <OpenLedgerDocsView doc={OPENLEDGER_DOCS[0]} />;
}

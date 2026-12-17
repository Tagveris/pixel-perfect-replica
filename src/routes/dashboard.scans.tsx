import { createFileRoute, Link } from "@tanstack/react-router";
import { ScanLine } from "lucide-react";

import { PageHeader, Panel, noindexHead } from "@/components/app/AppUI";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/dashboard/scans")({
  head: () => noindexHead("Scan History — TAGVERIS Dashboard", "Verification scans of your products."),
  component: ScansPage,
});

function ScansPage() {
  return (
    <>
      <PageHeader title="Verification scan history" description="Every time a customer taps or scans one of your products." />
      <Panel>
        <div className="flex flex-col items-center px-6 py-16 text-center">
          <div className="grid h-14 w-14 place-items-center rounded-2xl bg-teal-soft text-teal-strong"><ScanLine className="h-7 w-7" /></div>
          <h2 className="mt-5 text-lg font-semibold">Detailed scan history is not available yet</h2>
          <p className="mt-2 max-w-md text-sm text-muted-foreground">Product verification events are recorded by TAGVERIS, and aggregate totals are shown on your overview. The account API does not yet expose the per-scan history needed for this table.</p>
          <Button asChild variant="outline" className="mt-5"><Link to="/dashboard">Back to overview</Link></Button>
        </div>
      </Panel>
    </>
  );
}

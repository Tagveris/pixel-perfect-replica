import { useCallback, useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { MoreHorizontal } from "lucide-react";
import { toast } from "sonner";

import { PageHeader, Panel, StatusBadge, TableWrap, noindexHead } from "@/components/app/AppUI";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { apiRequest } from "@/lib/api";

export const Route = createFileRoute("/admin/manufacturers")({
  head: () => noindexHead("Manufacturers — TAGVERIS Admin", "Manage manufacturer accounts."),
  component: AdminManufacturers,
});

type Manufacturer = {
  id: string;
  company_name: string;
  contact_email: string;
  country: string | null;
  status: string;
  created_at: string;
  products_count: number;
};

function AdminManufacturers() {
  const [rows, setRows] = useState<Manufacturer[]>([]);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const result = await apiRequest<{ manufacturers: Manufacturer[] }>("/api/admin/manufacturers");
      setRows(result.manufacturers || []);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load manufacturers.");
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  async function setStatus(id: string, status: "active" | "suspended") {
    try {
      await apiRequest(`/api/admin/manufacturers/${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify({ status }) });
      toast.success(status === "active" ? "Manufacturer approved." : "Manufacturer suspended.");
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Manufacturer status could not be updated.");
    }
  }

  return (
    <>
      <PageHeader title="Manufacturer management" description="Review and manage live manufacturer accounts." />
      {error && <p role="alert" className="mb-5 text-sm text-destructive">{error}</p>}
      <Panel>
        <TableWrap>
          <Table>
            <TableHeader><TableRow><TableHead>Company</TableHead><TableHead>Country</TableHead><TableHead>Email</TableHead><TableHead className="text-right">Products</TableHead><TableHead>Joined</TableHead><TableHead>Status</TableHead><TableHead><span className="sr-only">Actions</span></TableHead></TableRow></TableHeader>
            <TableBody>
              {rows.map((m) => (
                <TableRow key={m.id}>
                  <TableCell className="font-medium">{m.company_name}</TableCell>
                  <TableCell>{m.country || "—"}</TableCell>
                  <TableCell>{m.contact_email}</TableCell>
                  <TableCell className="text-right font-mono">{m.products_count}</TableCell>
                  <TableCell className="font-mono text-xs">{m.created_at}</TableCell>
                  <TableCell><StatusBadge status={m.status} /></TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger className="grid h-8 w-8 place-items-center rounded-md hover:bg-muted" aria-label={`Actions for ${m.company_name}`}><MoreHorizontal className="h-4 w-4" /></DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        {m.status !== "active" && <DropdownMenuItem onClick={() => void setStatus(m.id, "active")}>Approve company</DropdownMenuItem>}
                        {m.status !== "suspended" && <DropdownMenuItem onClick={() => void setStatus(m.id, "suspended")} className="text-destructive">Suspend company</DropdownMenuItem>}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
              {!rows.length && <TableRow><TableCell colSpan={7} className="py-10 text-center text-muted-foreground">{error ? "Unable to load manufacturers." : "Loading manufacturers…"}</TableCell></TableRow>}
            </TableBody>
          </Table>
        </TableWrap>
      </Panel>
    </>
  );
}

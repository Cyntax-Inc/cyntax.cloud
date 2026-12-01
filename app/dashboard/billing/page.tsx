"use client";

import { useCallback, useEffect, useState } from "react";
import PortalHeader from "../../../components/dashboard/PortalHeader";
import InvoiceList from "../../../components/dashboard/InvoiceList";
import { usePortalAccess } from "../../../components/dashboard/PortalAccessProvider";

type Invoice = {
  id: string;
  description: string;
  amount: number;
  currency: string;
  dueDate: string;
  status: "paid" | "open" | "past_due" | "void" | "expired";
  invoiceNumber?: string;
};

export default function BillingPage() {
  const { readOnly } = usePortalAccess();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [payingId, setPayingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const loadInvoices = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/invoices", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Unable to load invoices");
      setInvoices(Array.isArray(data.invoices) ? data.invoices : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load invoices");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void loadInvoices(); }, [loadInvoices]);

  async function handlePay(invoiceId: string) {
    if (readOnly || payingId) return;
    setPayingId(invoiceId);
    setError("");
    try {
      const res = await fetch("/api/billing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ invoiceId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Unable to start payment");
      if (!data.url) throw new Error("Payment link was unavailable");
      window.location.assign(data.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to start payment");
      setPayingId(null);
    }
  }

  return (
    <div className="space-y-5">
      <PortalHeader eyebrow="Workspace / Billing" title="Invoices and payments" description="Secure checkout for open balances and active service invoices." />
      {readOnly && <div className="rounded-md bg-portal-accent-soft px-4 py-3 text-sm text-portal-foreground">View-only access. Your invoices are available to review or download.</div>}
      {error && <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-rose-400/20 bg-rose-500/10 p-4 text-sm text-rose-200"><span>{error}</span> <button type="button" className="portal-btn portal-btn-secondary" onClick={() => void loadInvoices()}>Retry</button></div>}
      {loading ? <div className="portal-panel p-6 text-sm text-portal-muted">Loading invoices...</div> : <InvoiceList invoices={invoices} onPay={readOnly ? undefined : handlePay} payingId={payingId} />}
    </div>
  );
}

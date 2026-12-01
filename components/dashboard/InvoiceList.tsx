"use client";

import { CreditCard, Download } from "lucide-react";

type Invoice = {
  id: string;
  description: string;
  amount: number;
  currency: string;
  dueDate: string;
  status: "paid" | "open" | "past_due" | "void" | "expired";
  invoiceNumber?: string;
};

const statusStyles: Record<Invoice["status"], string> = {
  paid: "border-emerald-400/20 bg-emerald-500/10 text-emerald-300",
  open: "border-violet-400/20 bg-violet-500/10 text-violet-300",
  past_due: "border-rose-400/20 bg-rose-500/10 text-rose-300",
  void: "border-portal-outline bg-portal-surface-raised text-portal-muted",
  expired: "border-amber-400/20 bg-amber-500/10 text-amber-300",
};

function formatMoney(amount: number, currency = "usd") {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency.toUpperCase(),
  }).format((amount || 0) / 100);
}

export default function InvoiceList({
  invoices,
  onPay,
  payingId,
}: {
  invoices: Invoice[];
  onPay?: (invoiceId: string) => void;
  payingId?: string | null;
}) {
  return (
    <section aria-label="Invoices" className="portal-panel portal-list overflow-hidden">
      <div className="flex items-center justify-between gap-3 border-b border-portal-outline p-4">
        <h2 className="text-base font-semibold">Invoice history</h2>
        <span className="text-xs tabular-nums text-portal-subtle">{invoices.length} {invoices.length === 1 ? "invoice" : "invoices"}</span>
      </div>
      {invoices.length === 0 ? (
        <div className="px-5 py-12 text-center text-sm text-portal-muted">No invoices available.</div>
      ) : (
        <>
          <div aria-hidden="true" className="portal-invoice-row portal-columns border-b border-portal-outline"><span>Invoice</span><span>Status</span><span className="text-right">Amount</span><span className="text-right">Actions</span></div>
          <div className="divide-y divide-portal-outline">
            {invoices.map((invoice) => (
              <div key={invoice.id} className="portal-invoice-row">
                <div className="min-w-0">
                  <p className="break-words text-sm font-medium text-portal-foreground">{invoice.description}</p>
                  <p className="mt-1 break-words text-xs leading-5 text-portal-subtle">{invoice.invoiceNumber ? `${invoice.invoiceNumber} · ` : ""}Due: {invoice.dueDate}</p>
                </div>
                <div><span className={`portal-badge capitalize ${statusStyles[invoice.status]}`}>{invoice.status.replaceAll("_", " ")}</span></div>
                <div className="min-w-0 text-right">
                  <p className="break-words text-sm font-semibold text-portal-foreground tabular-nums">{formatMoney(invoice.amount, invoice.currency)}</p>
                  <p className="mt-0.5 text-xs text-portal-subtle">{invoice.currency.toUpperCase()}</p>
                </div>
                <div className="portal-invoice-actions flex flex-wrap items-center justify-end gap-2">
                  <a href={`/api/invoices/${invoice.id}/pdf`} target="_blank" rel="noopener noreferrer" className="portal-btn portal-btn-secondary" aria-label={`Download invoice PDF${invoice.invoiceNumber ? ` ${invoice.invoiceNumber}` : ""}`}>
                    <Download className="h-4 w-4" aria-hidden="true" /> PDF
                  </a>
                  {onPay && invoice.status !== "paid" && invoice.status !== "void" ? (
                    <button type="button" disabled={Boolean(payingId)} onClick={() => onPay?.(invoice.id)} className="portal-btn portal-btn-primary">
                      <CreditCard className="h-4 w-4" aria-hidden="true" />{payingId === invoice.id ? "Redirecting..." : "Pay now"}
                    </button>
                  ) : (
                    <span className="px-2 text-xs font-medium text-portal-muted">{invoice.status === "paid" ? "Paid" : invoice.status === "void" ? "Void" : "View only"}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
}

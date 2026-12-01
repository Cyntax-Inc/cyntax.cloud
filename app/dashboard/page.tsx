"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle, ArrowRight, CircleAlert, Clock3, CreditCard, LifeBuoy,
  Plus, RefreshCw, TicketCheck, TicketPlus,
} from "lucide-react";
import PortalHeader from "../../components/dashboard/PortalHeader";
import { usePortalAccess } from "../../components/dashboard/PortalAccessProvider";
import {
  type TicketSummary, formatTicketDate, isActiveTicket,
  sortTickets, ticketStatusLabel, ticketStatusStyle,
} from "../../lib/ticketPresentation";

type Invoice = { id: string; amount: number; currency: string; status: string };

const priorityStyles: Record<string, string> = {
  urgent: "border-rose-500/50 bg-rose-500/15 text-rose-300",
  high: "border-orange-400/40 bg-orange-400/10 text-orange-300",
  normal: "border-sky-400/35 bg-sky-400/10 text-sky-300",
  low: "border-slate-400/30 bg-slate-400/10 text-slate-300",
};

function PriorityBadge({ priority, status }: { priority?: string; status: TicketSummary["status"] }) {
  const label = priority?.trim() || "Normal";
  const level = label.toLowerCase();
  const closed = status === "closed";
  const style = closed
    ? "border-portal-outline bg-portal-surface-raised text-portal-subtle"
    : priorityStyles[level] || priorityStyles.normal;

  return (
    <span className={`portal-badge ${style}`}>
      {level === "urgent" && !closed ? (
        <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      ) : (
        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-current" aria-hidden="true" />
      )}
      {label}
    </span>
  );
}

export default function DashboardPage() {
  const { readOnly } = usePortalAccess();
  const [tickets, setTickets] = useState<TicketSummary[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      setLoading(true);
      setError("");
      try {
        const [ticketsRes, invoicesRes] = await Promise.all([
          fetch("/api/tickets", { cache: "no-store", signal: controller.signal }),
          fetch("/api/invoices", { cache: "no-store", signal: controller.signal }),
        ]);
        const [ticketData, invoiceData] = await Promise.all([ticketsRes.json(), invoicesRes.json()]);
        if (!ticketsRes.ok) throw new Error(ticketData.error || "Unable to load tickets");
        if (!invoicesRes.ok) throw new Error(invoiceData.error || "Unable to load billing summary");
        if (controller.signal.aborted) return;
        setTickets(Array.isArray(ticketData.tickets) ? ticketData.tickets : []);
        setInvoices(Array.isArray(invoiceData.invoices) ? invoiceData.invoices : []);
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(err instanceof Error ? err.message : "Unable to load your overview");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void load();
    return () => controller.abort();
  }, [refresh]);
  const activeTickets = useMemo(() => tickets.filter(isActiveTicket).sort(sortTickets), [tickets]);
  const summary = useMemo(() => ({
    total: activeTickets.length,
    open: activeTickets.filter((ticket) => ticket.status === "open").length,
    inProgress: activeTickets.filter((ticket) => ticket.status === "in_progress").length,
    awaiting: activeTickets.filter((ticket) => ticket.status === "waiting_on_client").length,
  }), [activeTickets]);
  const outstandingInvoices = invoices.filter((invoice) => invoice.status === "open" || invoice.status === "past_due" || invoice.status === "expired");
  const balances = outstandingInvoices.reduce<Record<string, number>>((acc, invoice) => {
    const currency = (invoice.currency || "usd").toUpperCase();
    acc[currency] = (acc[currency] || 0) + (Number(invoice.amount) || 0);
    return acc;
  }, {});
  const balanceSummary = Object.keys(balances).length
    ? Object.entries(balances).map(([currency, amount]) =>
        new Intl.NumberFormat("en-US", { style: "currency", currency }).format(amount / 100)).join(" / ")
    : "$0.00";
  const stats = [
    { label: "Active tickets", count: summary.total, hint: "Open, in progress, or awaiting a reply", icon: LifeBuoy },
    { label: "Awaiting your reply", count: summary.awaiting, hint: "Requests that need your attention", icon: CircleAlert },
    { label: "In progress", count: summary.inProgress, hint: "Currently being worked on", icon: Clock3 },
    { label: "Open invoices", count: outstandingInvoices.length, hint: balanceSummary + " outstanding", icon: CreditCard },
  ];
  return (
    <div className="space-y-5">
      <PortalHeader
        eyebrow="Workspace / Overview"
        title="Your service overview"
        description="Manage support requests, conversations, and account billing."
        actions={!readOnly && <Link href="/dashboard/tickets/new" className="portal-btn portal-btn-primary"><Plus className="h-4 w-4" aria-hidden="true" /> New ticket</Link>}
      />
      {readOnly && <p role="status" className="rounded-md bg-portal-accent-soft px-4 py-3 text-sm text-portal-foreground">View-only account</p>}
      {error && <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-rose-400/20 bg-rose-500/10 p-4 text-sm text-rose-200"><span>{error}</span><button type="button" onClick={() => setRefresh((n) => n + 1)} className="portal-btn portal-btn-secondary"><RefreshCw className="h-4 w-4" aria-hidden="true" /> Retry</button></div>}
      <section aria-label="Account snapshot" className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {stats.map(({ label, count, hint, icon: Icon }) => (
          <div key={label} className="portal-panel p-3.5 sm:p-4">
            <div className="flex items-start justify-between gap-2">
              <p className="text-xs font-medium leading-5 text-portal-muted sm:text-sm">{label}</p>
              <Icon className="mt-0.5 h-4 w-4 shrink-0 text-portal-accent" aria-hidden="true" />
            </div>
            <p className="mt-3 text-2xl font-semibold tracking-tight text-portal-foreground tabular-nums sm:text-3xl">{loading || error ? "—" : count}</p>
            <p className="mt-2 break-words text-xs leading-5 text-portal-subtle">{label === "Open invoices" && (loading || error) ? "Invoice balance" : hint}</p>
          </div>
        ))}
      </section>
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(250px,0.4fr)]">
        <section className="portal-panel portal-list overflow-hidden" aria-label="Active requests">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-portal-outline p-4">
            <div><h2 className="text-base font-semibold">Active requests</h2><p className="mt-1 text-xs leading-5 text-portal-subtle">Prioritized by urgency, status, and recent activity</p></div>
            <Link className="portal-btn portal-btn-secondary" href="/dashboard/tickets">All tickets <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
          </div>
          {loading ? <p className="p-6 text-sm text-portal-muted">Loading support activity...</p>
            : error ? <p className="p-6 text-sm text-portal-muted">Activity is temporarily unavailable.</p>
            : activeTickets.length === 0 ? <div className="px-4 py-12 text-center"><TicketCheck className="mx-auto h-8 w-8 text-emerald-300" aria-hidden="true" /><h3 className="mt-3 text-base font-semibold">All caught up</h3><p className="mt-1 text-sm text-portal-muted">You have no active support requests.</p>{!readOnly && <Link href="/dashboard/tickets/new" className="portal-btn portal-btn-secondary mt-4"><TicketPlus className="h-4 w-4" aria-hidden="true" /> Create a ticket</Link>}</div>
            : <>
                <div aria-hidden="true" className="portal-ticket-row portal-columns border-b border-portal-outline"><span>Request</span><span>Priority</span><span>Status</span><span /></div>
                <div className="divide-y divide-portal-outline">{activeTickets.slice(0, 6).map((ticket) => (
                  <Link key={ticket.id} href={`/dashboard/tickets/${encodeURIComponent(ticket.id)}`} className="portal-ticket-row portal-row">
                    <div className="min-w-0"><p className="break-words text-sm font-medium text-portal-foreground">{ticket.subject}</p><p className="mt-1 text-xs leading-5 text-portal-subtle">{ticket.category || "General support"} · Updated {formatTicketDate(ticket.updatedAt || ticket.createdAt)}</p></div>
                    <div><PriorityBadge priority={ticket.priority} status={ticket.status} /></div>
                    <div><span className={`portal-badge ${ticketStatusStyle[ticket.status] || ticketStatusStyle.open}`}>{ticketStatusLabel[ticket.status] || "Open"}</span></div>
                    <ArrowRight className="portal-row-arrow h-4 w-4 text-portal-subtle" aria-hidden="true" />
                  </Link>
                ))}</div>
              </>}
        </section>
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-1">
          <section className="portal-panel p-4">
            <div className="flex items-center justify-between gap-3"><h2 className="text-base font-semibold">Billing overview</h2><CreditCard className="h-4 w-4 shrink-0 text-portal-accent" aria-hidden="true" /></div>
            <p className="mt-1 text-xs text-portal-subtle">Invoices linked to your account</p>
            <div className="my-4 border-y border-portal-outline py-4"><p className="text-xs font-medium text-portal-muted">Outstanding balance</p><p className="mt-2 break-words text-2xl font-semibold tracking-tight tabular-nums">{loading || error ? "—" : balanceSummary}</p><p className="mt-1 text-xs text-portal-subtle">{loading ? "Loading..." : error ? "Balance unavailable" : `${outstandingInvoices.length} unpaid invoice${outstandingInvoices.length === 1 ? "" : "s"}`}</p></div>
            <Link href="/dashboard/billing" className="portal-btn portal-btn-secondary w-full">View billing <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
          </section>
          <section className="portal-panel p-4">
            <h2 className="text-base font-semibold">Ticket status</h2><p className="mt-1 text-xs text-portal-subtle">Only active requests are counted</p>
            <div className="mt-4 divide-y divide-portal-outline">
              {[{ label: "Open", count: summary.open, color: "bg-sky-500" }, { label: "In progress", count: summary.inProgress, color: "bg-violet-500" }, { label: "Awaiting client", count: summary.awaiting, color: "bg-amber-500" }].map((item) => (
                <div key={item.label} className="flex items-center justify-between gap-3 py-2.5 text-sm"><span className="flex items-center gap-2 text-portal-muted"><span className={`h-2 w-2 shrink-0 rounded-full ${item.color}`} aria-hidden="true" />{item.label}</span><span className="font-semibold tabular-nums">{loading || error ? "—" : item.count}</span></div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

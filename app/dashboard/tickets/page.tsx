"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Plus, RotateCw } from "lucide-react";
import PortalHeader from "../../../components/dashboard/PortalHeader";
import TicketList from "../../../components/dashboard/TicketList";
import { usePortalAccess } from "../../../components/dashboard/PortalAccessProvider";
import { type TicketSummary, isActiveTicket, sortTickets } from "../../../lib/ticketPresentation";

export default function TicketsPage() {
  const { readOnly } = usePortalAccess();
  const [tickets, setTickets] = useState<TicketSummary[]>([]);
  const [showClosed, setShowClosed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      setLoading(true);
      setError("");
      try {
        const res = await fetch("/api/tickets", { cache: "no-store", signal: controller.signal });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Unable to load tickets");
        if (!controller.signal.aborted) setTickets(Array.isArray(data.tickets) ? data.tickets : []);
      } catch (err) {
        if (!controller.signal.aborted) setError(err instanceof Error ? err.message : "Unable to load tickets");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void load();
    return () => controller.abort();
  }, [refresh]);

  const active = useMemo(() => tickets.filter(isActiveTicket).sort(sortTickets), [tickets]);
  const historical = useMemo(() => tickets.filter((ticket) => !isActiveTicket(ticket)).sort((a, b) => (b.updatedAt || b.createdAt || 0) - (a.updatedAt || a.createdAt || 0)), [tickets]);

  return (
    <div className="space-y-5">
      <PortalHeader eyebrow="Workspace / Support" title="Your tickets" description="View requests, track progress, and continue conversations."
        actions={!readOnly && <Link href="/dashboard/tickets/new" className="portal-btn portal-btn-primary"><Plus className="h-4 w-4" aria-hidden="true" /> New ticket</Link>}
      />
      {readOnly && <div className="rounded-md bg-portal-accent-soft px-4 py-3 text-sm text-portal-foreground">View-only access: only requests created by your account are visible.</div>}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="Filter ticket status" className="inline-flex flex-wrap gap-2">
          <button type="button" onClick={() => setShowClosed(false)} aria-pressed={!showClosed} className="portal-btn portal-btn-secondary">Active ({loading ? "—" : active.length})</button>
          <button type="button" onClick={() => setShowClosed(true)} aria-pressed={showClosed} className="portal-btn portal-btn-secondary">Resolved / Closed ({loading ? "—" : historical.length})</button>
        </div>
        <button type="button" onClick={() => setRefresh((n) => n + 1)} className="portal-btn portal-btn-secondary"><RotateCw className="h-4 w-4"/>Refresh</button>
      </div>
      {error ? <div role="alert" className="rounded-md border border-rose-400/20 bg-rose-500/10 p-5 text-sm text-rose-200">{error}</div>
        : loading ? <div className="portal-panel p-6 text-sm text-portal-muted">Loading your tickets...</div>
        : <TicketList tickets={showClosed ? historical : active} readOnly={readOnly} />}
    </div>
  );
}

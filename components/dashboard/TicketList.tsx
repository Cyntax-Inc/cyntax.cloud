
import Link from "next/link";
import { AlertTriangle, ArrowUpRight, TicketPlus } from "lucide-react";
import {
  type TicketSummary,
  formatTicketDate,
  ticketStatusLabel,
  ticketStatusStyle,
} from "../../lib/ticketPresentation";

const priorityStyles: Record<string, string> = {
  urgent: "border-rose-500/50 bg-rose-500/15 text-rose-300",
  high: "border-orange-400/40 bg-orange-400/10 text-orange-300",
  normal: "border-sky-400/35 bg-sky-400/10 text-sky-300",
  low: "border-slate-400/30 bg-slate-400/10 text-slate-300",
};

const closedPriorityStyle =
  "border-portal-outline bg-portal-surface-raised text-portal-subtle";

export default function TicketList({
  tickets,
  readOnly,
}: {
  tickets: TicketSummary[];
  readOnly: boolean;
}) {
  return (
    <div className="portal-panel portal-list overflow-hidden">
      {tickets.length === 0 ? (
        <div className="px-6 py-14 text-center">
          <p className="text-base font-semibold text-portal-foreground">
            No requests in this view
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-portal-muted">
            Tickets will appear here as you create them and our team works through them.
          </p>
          {!readOnly && (
            <Link
              href="/dashboard/tickets/new"
              className="portal-btn portal-btn-secondary mt-4"
            >
              <TicketPlus className="h-4 w-4" />
              Create support ticket
            </Link>
          )}
        </div>
      ) : (
        <>
          <div aria-hidden="true" className="portal-ticket-row portal-columns border-b border-portal-outline"><span>Request</span><span>Priority</span><span>Status</span><span /></div>
          <div className="divide-y divide-portal-outline">
          {tickets.map((ticket) => {
            const priority = (ticket.priority || "Normal").trim();
            const priorityKey = priority.toLowerCase();
            const isClosed = ticket.status.toLowerCase() === "closed";

            const priorityClass = isClosed
              ? closedPriorityStyle
              : priorityStyles[priorityKey] || priorityStyles.normal;

            return (
              <Link
                href={`/dashboard/tickets/${encodeURIComponent(ticket.id)}`}
                key={ticket.id}
                className="portal-ticket-row portal-row"
              >
                <div className="min-w-0">
                  <p className="break-words text-sm font-medium text-portal-foreground">
                    {ticket.subject}
                  </p>
                  <p className="mt-1 text-xs leading-5 text-portal-subtle">
                    {ticket.category || "General support"} · Created {formatTicketDate(ticket.createdAt)} · Updated {formatTicketDate(ticket.updatedAt || ticket.createdAt)}
                  </p>
                </div>

                <div>
                  <span
                    className={`portal-badge ${priorityClass}`}
                  >
                    {priorityKey === "urgent" && !isClosed ? (
                      <AlertTriangle
                        className="h-3.5 w-3.5 shrink-0"
                        aria-hidden="true"
                      />
                    ) : (
                      <span
                        className="h-1.5 w-1.5 shrink-0 rounded-full bg-current"
                        aria-hidden="true"
                      />
                    )}
                    {priority} priority
                  </span>
                </div>
                <div>
                  <span
                    className={`portal-badge ${ticketStatusStyle[ticket.status] || ticketStatusStyle.open}`}
                  >
                    {ticketStatusLabel[ticket.status] || ticket.status}
                  </span>
                </div>
                <ArrowUpRight className="portal-row-arrow h-4 w-4 text-portal-subtle" aria-hidden="true" />
              </Link>
            );
          })}
          </div>
        </>
      )}
    </div>
  );
}

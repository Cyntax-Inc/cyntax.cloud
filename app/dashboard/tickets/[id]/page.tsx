"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, ArrowUpRight, Clock3, Send } from "lucide-react";
import { usePortalAccess } from "../../../../components/dashboard/PortalAccessProvider";
import { type TicketStatus, ticketStatusLabel, ticketStatusStyle } from "../../../../lib/ticketPresentation";

type Ticket = {
  id: string;
  subject: string;
  description: string;
  category: string;
  priority: string;
  status: TicketStatus;
  createdAt?: number | null;
  updatedAt?: number | null;
};
type Activity = { id: string; type: string; changes?: { status?: string; priority?: string }; createdAt?: number | null };
type Message = { id: string; text: string; isOwnMessage?: boolean; createdAt?: number | null };

function formatDate(value?: number | null): string {
  return value ? new Date(value).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" }) : "Not yet";
}

function LinkedText({ text }: { text: string }) {
  return <>{text.split(/(https?:\/\/[^\s<>]+)/gi).map((part, index) => /^https?:\/\//i.test(part)
    ? <a key={index} href={part} target="_blank" rel="noopener noreferrer nofollow" className="inline-flex max-w-full items-center gap-1 break-all text-portal-accent underline decoration-portal-accent/40 underline-offset-2 hover:decoration-portal-accent">{part}<ArrowUpRight className="inline h-3 w-3 shrink-0"/></a>
    : <span key={index}>{part}</span>)}</>;
}

export default function TicketDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { readOnly } = usePortalAccess();
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [activity, setActivity] = useState<Activity[]>([]);
  const [reply, setReply] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async (signal?: AbortSignal) => {
    const res = await fetch(`/api/tickets/${encodeURIComponent(id)}`, { cache: "no-store", signal });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Unable to load ticket");
    if (signal?.aborted) return;
    setTicket(data.ticket);
    setMessages(Array.isArray(data.messages) ? data.messages : []);
    setActivity(Array.isArray(data.activity) ? data.activity : []);
  }, [id]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");
    void load(controller.signal).catch((err) => {
      if (!controller.signal.aborted) setError(err instanceof Error ? err.message : "Unable to load ticket");
    }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [load]);

  async function sendMessage(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (readOnly || busy || !reply.trim() || ticket?.status === "closed") return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/tickets/${encodeURIComponent(id)}/messages`, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message: reply }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Unable to send message");
      setReply("");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to send message");
    } finally { setBusy(false); }
  }

  if (loading) return <div className="portal-panel p-6 text-sm text-portal-muted">Loading ticket...</div>;
  if (!ticket) return <div className="space-y-4"><Link className="portal-btn portal-btn-secondary" href="/dashboard/tickets"><ArrowLeft className="h-4 w-4"/>Back to tickets</Link><div role="alert" className="rounded-md border border-rose-400/20 bg-rose-500/10 p-6 text-rose-200">{error || "Ticket unavailable"}</div></div>;

  return (
    <div className="space-y-5">
      <Link className="portal-btn portal-btn-secondary" href="/dashboard/tickets"><ArrowLeft className="h-4 w-4"/>All tickets</Link>
      <header className="portal-panel p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-3 text-xs text-portal-subtle"><span>Support request</span><span className="max-w-full break-all rounded-md bg-portal-surface-raised px-2 py-1 font-mono text-portal-muted">{ticket.id}</span><span>Opened {formatDate(ticket.createdAt)}</span></div>
        <h1 className="mt-3 break-words text-2xl font-semibold tracking-tight text-portal-foreground">{ticket.subject}</h1>
        <div className="mt-4 flex flex-wrap items-center gap-2"><span className={`portal-badge ${ticketStatusStyle[ticket.status] || ticketStatusStyle.open}`}>{ticketStatusLabel[ticket.status] || ticket.status}</span><span className="portal-badge border-portal-outline text-portal-muted">{ticket.priority || "Normal"} priority</span><span className="portal-badge border-portal-outline text-portal-muted">{ticket.category || "General Support"}</span></div>
        <div className="mt-5 border-t border-portal-outline pt-5"><h2 className="text-xs font-semibold text-portal-subtle">Original request</h2><p className="mt-3 whitespace-pre-wrap break-words text-sm leading-7 text-portal-foreground"><LinkedText text={ticket.description || ""}/></p></div>
      </header>

      <section className="portal-panel p-4 sm:p-5" aria-label="Ticket conversation">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-portal-outline pb-5"><div><h2 className="text-base font-semibold">Conversation</h2><p className="mt-1 text-xs text-portal-subtle">Messages between you and Cyntax support</p></div><span className="text-xs text-portal-subtle">{messages.length} {messages.length === 1 ? "message" : "messages"}</span></div>
        <div className="mt-6 space-y-4">
          {messages.length === 0 && <div className="rounded-md border border-dashed border-portal-outline px-5 py-10 text-center text-sm text-portal-muted">No messages yet. Your support conversation will appear here.</div>}
          {messages.map((message) => <div key={message.id} className={`flex ${message.isOwnMessage ? "justify-end" : "justify-start"}`}><div className={`max-w-[94%] min-w-0 rounded-lg border px-4 py-3 sm:max-w-[86%] ${message.isOwnMessage ? "border-violet-400/25 bg-violet-500/10" : "border-portal-outline bg-portal-surface-raised"}`}><div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-1 text-xs"><span className={`font-semibold ${message.isOwnMessage ? "text-violet-200" : "text-portal-foreground"}`}>{message.isOwnMessage ? "You" : "Cyntax support"}</span><time className="text-portal-subtle">{formatDate(message.createdAt)}</time></div><p className="mt-3 whitespace-pre-wrap break-words text-sm leading-7 text-portal-foreground"><LinkedText text={message.text}/></p></div></div>)}
        </div>
        {error && <div role="alert" className="mt-5 rounded-md border border-rose-400/20 bg-rose-500/10 p-4 text-sm text-rose-200">{error}</div>}
        {readOnly ? <div className="mt-7 rounded-md bg-portal-accent-soft p-4 text-sm text-portal-foreground">View-only access. You can review this conversation but cannot send new messages.</div>
          : ticket.status === "closed" ? <div className="mt-7 rounded-md border border-portal-outline bg-portal-surface-raised p-4 text-sm text-portal-muted">This ticket is closed. Contact support if you need it reopened.</div>
          : <form onSubmit={sendMessage} className="mt-7 space-y-3 border-t border-portal-outline pt-6"><label htmlFor="ticket-reply" className="block text-sm font-medium text-portal-foreground">Add a reply</label><textarea id="ticket-reply" className="portal-field min-h-28 resize-y" maxLength={10000} value={reply} onChange={(event) => setReply(event.target.value)} placeholder="Describe an update, add details, or ask a question..." required /><div className="flex flex-wrap items-center justify-between gap-3"><span className="text-xs text-portal-subtle">{reply.length.toLocaleString()} / 10,000 characters</span><button type="submit" disabled={busy || !reply.trim()} className="portal-btn portal-btn-primary"><Send className="h-4 w-4"/>{busy ? "Sending..." : "Send reply"}</button></div></form>}
      </section>

      {activity.length > 0 && <details className="portal-panel p-4"><summary className="cursor-pointer text-sm font-medium text-portal-muted">Ticket activity ({activity.length})</summary><div className="mt-5 space-y-3 border-l border-portal-outline pl-4">{activity.map((event) => <p key={event.id} className="flex flex-wrap items-center gap-2 text-xs text-portal-muted"><Clock3 className="h-3.5 w-3.5"/><time>{formatDate(event.createdAt)}</time><span>·</span><span>{event.changes?.status ? `Status changed to ${event.changes.status.replaceAll("_", " ")}` : event.changes?.priority ? `Priority changed to ${event.changes.priority}` : "Ticket updated"}</span></p>)}</div></details>}
    </div>
  );
}

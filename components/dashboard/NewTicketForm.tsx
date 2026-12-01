"use client";

import { useState } from "react";
import Link from "next/link";
import PortalHeader from "./PortalHeader";
import { ArrowLeft, Send } from "lucide-react";
import { useRouter } from "next/navigation";

const categories = [
  "General Support",
  "Website Change",
  "Hosting",
  "Security",
  "Infrastructure",
  "Deployment",
  "Billing",
];

export default function NewTicketForm() {
  const router = useRouter();
  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState(categories[0]);
  const [priority, setPriority] = useState("Normal");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setSubmitted(false);
    setError("");

    try {
      const res = await fetch("/api/ticket", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          subject,
          category,
          priority,
          description,
        }),
      });

      const contentType = res.headers.get("content-type") || "";

      let data: any = null;

      if (contentType.includes("application/json")) {
        data = await res.json();
      } else {
        const text = await res.text();
        console.error("Non-JSON response from /api/ticket:", text);
        throw new Error("Server returned a non-JSON response.");
      }

      if (!res.ok) {
        throw new Error(data.error || "Ticket submission failed");
      }

      setSubmitted(true);
      if (typeof data.id === "string") {
        router.push(`/dashboard/tickets/${encodeURIComponent(data.id)}`);
        router.refresh();
      }
    } catch (err: any) {
      console.error(err);
      setError(err?.message || "Unable to submit ticket.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-5">
      <PortalHeader eyebrow="Workspace / Support" title="Submit a support request" description="Provide a clear summary and relevant details so our team can review and respond efficiently."
        actions={<Link href="/dashboard/tickets" className="portal-btn portal-btn-secondary"><ArrowLeft className="h-4 w-4" aria-hidden="true" /> All tickets</Link>}
      />
      <form onSubmit={submit} className="portal-panel grid max-w-4xl gap-5 p-4 sm:p-6">
        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label htmlFor="ticket-subject" className="mb-1.5 block text-sm font-medium text-portal-foreground">Subject</label>
            <input
              id="ticket-subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              required
              maxLength={160}
              placeholder="Example: VPS deployment issue"
              className="portal-field"
            />
          </div>

          <div>
            <label htmlFor="ticket-category" className="mb-1.5 block text-sm font-medium text-portal-foreground">Category</label>
            <select
              id="ticket-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="portal-field"
            >
              {categories.map((item) => (
                <option key={item} value={item} >
                  {item}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="ticket-priority" className="mb-1.5 block text-sm font-medium text-portal-foreground">Priority</label>
          <select
            id="ticket-priority"
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            className="portal-field"
          >
            {["Low", "Normal", "High", "Urgent"].map((item) => (
              <option key={item} value={item} >
                {item}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="ticket-description" className="mb-1.5 block text-sm font-medium text-portal-foreground">
            Description
          </label>
          <textarea
            id="ticket-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
            rows={8}
            maxLength={10000}
            placeholder="Describe the issue, timeline, affected systems, and any relevant details."
            className="portal-field resize-y"
          />
        </div>

        {error ? (
          <div className="rounded-md border border-rose-400/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
            {error}
          </div>
        ) : null}

        <div className="flex flex-col-reverse gap-3 border-t border-portal-outline pt-4 sm:flex-row sm:items-center sm:justify-end">
          <button
            type="submit"
            disabled={loading}
            className="portal-btn portal-btn-primary"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            {loading ? "Submitting..." : "Submit ticket"}
          </button>

          {submitted ? (
            <p className="text-sm text-portal-accent">
              Your ticket has been submitted successfully.
            </p>
          ) : null}
        </div>
      </form>
    </div>
  );
}
import Link from "next/link";
import NewTicketForm from "../../../../components/dashboard/NewTicketForm";
import { getCurrentUserProfile } from "../../../../lib/currentUser";
import { isPortalReadOnly } from "../../../../lib/portalAccess";

export default async function NewTicketPage() {
  const user = await getCurrentUserProfile();
  if (isPortalReadOnly(user.role)) {
    return (
      <div className="portal-panel p-6">
        <p className="text-xs font-semibold text-portal-accent">View-only access</p>
        <h1 className="mt-3 text-2xl font-semibold">New tickets are unavailable</h1>
        <p className="mt-3 max-w-xl text-sm leading-6 text-portal-muted">This account can review its existing tickets, but cannot create or change requests in the client portal.</p>
        <Link className="portal-btn portal-btn-secondary mt-5" href="/dashboard/tickets">Back to your tickets &rarr;</Link>
      </div>
    );
  }
  return <NewTicketForm />;
}

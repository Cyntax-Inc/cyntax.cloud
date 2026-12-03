import { redirect } from "next/navigation";

// Preserve existing login links, logout and protected-route redirects.
export default function LoginPage() {
  redirect("/?login=1");
}

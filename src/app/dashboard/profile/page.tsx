import { redirect } from "next/navigation";

/** Legacy Profile tab — My Profile is a single `/dashboard` surface. */
export default function DashboardProfileRedirect() {
  redirect("/dashboard");
}

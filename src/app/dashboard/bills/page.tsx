import { redirect } from "next/navigation";

/** Legacy Bills tab — Applications / Registrations live on `/dashboard`. */
export default function DashboardBillsRedirect() {
  redirect("/dashboard");
}

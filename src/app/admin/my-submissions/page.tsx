import { redirect } from "next/navigation";

/** Admins are a maintenance role - member My Profile lives under /dashboard. */
export default function AdminMySubmissionsRedirect() {
  redirect("/admin/applications");
}

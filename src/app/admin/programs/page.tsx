import { redirect } from "next/navigation";

/** Legacy admin Programs route — program registrations live at /admin/registrations. */
export default function AdminProgramsRedirect() {
  redirect("/admin/registrations");
}

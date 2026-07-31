import { redirect } from "next/navigation";

/** Admin home lands on applications - no separate overview surface. */
export default function AdminHomePage() {
  redirect("/admin/applications");
}

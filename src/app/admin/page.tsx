import { redirect } from "next/navigation";

/** Admin home lands on registrations — distinctions Applications removed. */
export default function AdminHomePage() {
  redirect("/admin/registrations");
}

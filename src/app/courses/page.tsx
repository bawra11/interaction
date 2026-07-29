import { redirect } from "next/navigation";

/** Legacy courses index — courses live under Programs. */
export default function CoursesPage() {
  redirect("/programs#courses");
}

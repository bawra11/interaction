import { redirect } from "next/navigation";

/** Legacy camps index - tours live under Programs → Tours & Walk. */
export default function CampsPage() {
  redirect("/programs#tours");
}

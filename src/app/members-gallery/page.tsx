import { redirect } from "next/navigation";

/** Legacy route — Members tab now lives at /members */
export default function MembersGalleryRedirect() {
  redirect("/members");
}

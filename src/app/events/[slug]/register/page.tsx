import { redirect } from "next/navigation";

export default async function EventRegisterRedirect({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  redirect(`/events/${slug}#register`);
}

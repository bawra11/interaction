import { redirect } from "next/navigation";

export default async function SessionRegisterRedirect({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  redirect(`/sessions/${slug}#register`);
}

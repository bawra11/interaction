import { redirect } from "next/navigation";

export default async function CampRegisterRedirect({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  redirect(`/camps/${slug}#register`);
}

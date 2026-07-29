import Link from "next/link";
import { getRegistration } from "@/lib/store";
import { PAGE_COPY } from "@/lib/content";
import { getProgramById } from "@/lib/content-store";
import { PageHero } from "@/components/PageHero";

export default async function RegistrationSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  const { id } = await searchParams;
  const reg = id ? await getRegistration(id) : null;
  const program = reg ? await getProgramById(reg.program_id) : null;
  const copy = PAGE_COPY.registrationSuccess;

  return (
    <>
      <PageHero eyebrow={copy.eyebrow} title={copy.title} description={copy.description} />
      <section className="py-16 bg-black">
        <div className="container mx-auto px-6 max-w-xl border border-zinc-900 rounded-2xl p-8">
          {reg && program ? (
            <>
              <h2 className="text-2xl font-bold mb-2">{program.title}</h2>
              <p className="text-zinc-400 text-sm mb-4">{reg.full_name} · {reg.email}</p>
              <p className="text-xs uppercase tracking-widest text-zinc-500">
                Status: {reg.status} · Payment: {reg.payment_status}
              </p>
            </>
          ) : (
            <p className="text-zinc-400">{copy.recorded}</p>
          )}
          <Link href="/" className="inline-block mt-8 text-sm uppercase tracking-widest underline">
            {copy.backHome}
          </Link>
        </div>
      </section>
    </>
  );
}

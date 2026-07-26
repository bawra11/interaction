import Link from "next/link";
import { getRegistration } from "@/lib/store";
import { PROGRAMS } from "@/lib/data/seed";
import { PageHero } from "@/components/PageHero";

export default async function RegistrationSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  const { id } = await searchParams;
  const reg = id ? await getRegistration(id) : null;
  const program = reg ? PROGRAMS.find((p) => p.id === reg.program_id) : null;

  return (
    <>
      <PageHero
        eyebrow="Confirmed"
        title="Registration successful"
        description="You are registered. A confirmation email will be sent when mail delivery is configured."
      />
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
            <p className="text-zinc-400">Registration recorded.</p>
          )}
          <Link href="/" className="inline-block mt-8 text-sm uppercase tracking-widest underline">
            Back home
          </Link>
        </div>
      </section>
    </>
  );
}

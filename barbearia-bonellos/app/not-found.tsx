import Link from "next/link";
import { Monogram } from "@/components/brand/Logo";

export default function NotFound() {
  return (
    <main className="grid min-h-[100svh] place-items-center bg-ink px-6 text-center">
      <div>
        <Monogram className="mx-auto h-16 w-auto" title="Bonellos" />
        <h1 className="mt-8 text-[clamp(3rem,10vw,7rem)] text-bone">Página não encontrada</h1>
        <p className="mx-auto mt-4 max-w-[40ch] text-bone-dim">O endereço pode ter mudado. Volte para o início e agende seu horário por lá.</p>
        <Link href="/" className="mt-8 inline-flex h-12 items-center rounded-full bg-gold px-6 text-sm font-semibold text-ink hover:bg-gold-light">
          Voltar ao início
        </Link>
      </div>
    </main>
  );
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { recruitment } from "@/data/bonellos";
import { LogoLockup } from "@/components/brand/Logo";
import { Recruitment } from "@/components/recruitment/Recruitment";
import { Footer } from "@/components/sections/Footer";
import { routes } from "@/lib/routes";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: routes.careers,
  title: "Trabalhe conosco — Barbearia Bonellos | Cascavel-PR",
  description: "A Barbearia Bonellos está selecionando barbeiros em Cascavel-PR. Veja o perfil procurado e envie seu portfólio pelo WhatsApp.",
});

export default function CareersPage() {
  if (!recruitment.active) notFound();
  return (
    <>
      <header className="absolute inset-x-0 top-0 z-10">
        <div className="mx-auto flex h-20 max-w-[1600px] items-center justify-between px-5 md:px-10">
          <a href={routes.home} aria-label="Barbearia Bonellos — página inicial">
            <LogoLockup />
          </a>
          <a href={routes.home} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-bone-dim hover:text-gold-light">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Voltar ao site
          </a>
        </div>
      </header>
      <main id="conteudo">
        <Recruitment />
      </main>
      <Footer base={routes.home} />
    </>
  );
}

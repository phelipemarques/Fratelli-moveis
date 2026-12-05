import { Check } from "lucide-react";
import { recruitment } from "@/data/bonellos";
import { ButtonLink } from "@/components/ui/Button";
import { WhatsAppIcon } from "@/components/brand/Icons";
import { waLink } from "@/lib/whatsapp";

/**
 * Seleção de barbeiros — fora da jornada de agendamento (página própria).
 * Os benefícios só aparecem com `recruitment.offeringConfirmed`.
 */
export function Recruitment() {
  const columns = [
    { title: "Buscamos profissionais com", items: recruitment.seeking },
    ...(recruitment.offeringConfirmed ? [{ title: "A Bonellos oferece", items: recruitment.offering }] : []),
  ];
  return (
    <section aria-labelledby="vagas-title" className="mx-auto grid max-w-[1600px] gap-12 px-5 pb-24 pt-36 md:px-10 md:pb-32 md:pt-44 lg:grid-cols-12">
      <div className="lg:col-span-5">
        <p className="kicker">Trabalhe conosco</p>
        <h1 id="vagas-title" className="mt-6 text-[clamp(3rem,6.5vw,6.5rem)] text-bone">
          Estamos selecionando <span className="text-gold-light">barbeiros.</span>
        </h1>
        <p className="mt-8 max-w-[42ch] text-lg leading-relaxed text-bone-dim">{recruitment.lead}</p>
        <div className="mt-8">
          <ButtonLink
            href={waLink(recruitment.whatsapp, "Olá! Vi no site que a Bonellos está selecionando barbeiros e quero participar do processo seletivo. Segue meu portfólio:")}
            target="_blank"
            rel="noopener noreferrer"
            icon={<WhatsAppIcon className="h-4 w-4" />}
          >
            Enviar portfólio pelo WhatsApp
          </ButtonLink>
        </div>
      </div>
      <div className={`grid gap-px self-end overflow-hidden border border-line bg-line lg:col-span-6 lg:col-start-7 ${columns.length > 1 ? "sm:grid-cols-2" : ""}`}>
        {columns.map((col) => (
          <div key={col.title} className="bg-ink-2 p-7 md:p-9">
            <h2 className="text-[1.9rem] text-bone">{col.title}</h2>
            <ul className="mt-6 space-y-3">
              {col.items.map((it) => (
                <li key={it} className="flex gap-3 text-[15px] text-bone-dim">
                  <Check className="mt-1 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
                  {it}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

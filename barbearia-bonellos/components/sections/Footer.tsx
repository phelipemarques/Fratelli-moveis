import { business, navLinks, recruitment } from "@/data/bonellos";
import { routes } from "@/lib/routes";
import { LogoFull } from "@/components/brand/Logo";
import { InstagramIcon, WhatsAppIcon } from "@/components/brand/Icons";

/** `base` = "" na página inicial (âncoras locais) ou "/" nas demais páginas. */
export function Footer({ base = "" }: { base?: string }) {
  const a = business.address;
  return (
    <footer className="border-t border-line bg-ink-2">
      <div className="mx-auto grid max-w-[1600px] gap-12 px-5 py-16 md:grid-cols-12 md:px-10 md:py-20">
        <div className="md:col-span-4">
          <LogoFull className="items-start" />
        </div>
        <nav aria-label="Rodapé" className="md:col-span-3">
          <h2 className="font-sans text-sm font-semibold normal-case leading-normal tracking-normal text-bone-dim">Navegação</h2>
          <ul className="mt-4 space-y-1">
            {[...navLinks, { id: "agendar", label: "Agendar" }].map((l) => (
              <li key={l.id}>
                <a href={`${base}#${l.id}`} className="inline-flex min-h-10 items-center text-bone transition-colors hover:text-gold-light">
                  {l.label}
                </a>
              </li>
            ))}
            {recruitment.active && (
              <li>
                <a href={routes.careers} className="inline-flex min-h-10 items-center text-bone-dim transition-colors hover:text-gold-light">
                  Trabalhe conosco
                </a>
              </li>
            )}
          </ul>
        </nav>
        <div className="md:col-span-5">
          <h2 className="font-sans text-sm font-semibold normal-case leading-normal tracking-normal text-bone-dim">Visite e fale com a Bonellos</h2>
          <address className="mt-4 not-italic leading-relaxed text-bone">
            {a.street} — {a.district}
            <br />
            {a.city} - {a.state}, {a.zip}
          </address>
          <ul className="mt-5 space-y-1">
            <li>
              <a href={business.instagram.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-3 text-bone hover:text-gold-light">
                <InstagramIcon className="h-5 w-5 text-gold" /> Instagram @{business.instagram.handle}
              </a>
            </li>
            <li>
              <a href={`https://wa.me/${business.phone.whatsapp}`} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-3 text-bone hover:text-gold-light">
                <WhatsAppIcon className="h-5 w-5 text-gold" /> WhatsApp {business.phone.display}
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-[1600px] flex-wrap justify-between gap-3 px-5 py-6 text-[13px] text-mute md:px-10">
          <p>© {new Date().getFullYear()} Barbearia Bonellos. Todos os direitos reservados.</p>
          <p>{business.tagline} · Cascavel, PR</p>
        </div>
      </div>
    </footer>
  );
}

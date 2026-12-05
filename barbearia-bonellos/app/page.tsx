import { Suspense } from "react";
import { Providers } from "@/components/Providers";
import { Navbar } from "@/components/sections/Navbar";
import { Hero } from "@/components/sections/Hero";
import { Marquee } from "@/components/sections/Marquee";
import { Services } from "@/components/sections/Services";
import { Booking } from "@/components/sections/Booking";
import { Experience } from "@/components/sections/Experience";
import { Differential } from "@/components/sections/Differential";
import { Timeline } from "@/components/sections/Timeline";
import { Team } from "@/components/sections/Team";
import { Gallery } from "@/components/sections/Gallery";
import { Reviews } from "@/components/sections/Reviews";
import { Location } from "@/components/sections/Location";
import { FinalCTA } from "@/components/sections/FinalCTA";
import { Footer } from "@/components/sections/Footer";

/*
 * Cada seção abaixo da primeira tela fica no próprio limite <Suspense>. Nada
 * aqui suspende — o HTML é o mesmo —, mas o React passa a hidratar a página
 * em partes, devolvendo a vez ao navegador entre uma seção e outra, em vez de
 * uma única tarefa longa (celular modesto: TBT/INP).
 */
const Part = ({ children }: { children: React.ReactNode }) => <Suspense fallback={null}>{children}</Suspense>;

export default function Home() {
  return (
    <Providers>
      <Navbar />
      <main id="conteudo">
        <Hero />
        <Part>
          <Marquee />
        </Part>
        <Part>
          <Services />
        </Part>
        <Part>
          <Booking />
        </Part>
        <Part>
          <Experience />
        </Part>
        <Part>
          <Differential />
        </Part>
        <Part>
          <Timeline />
        </Part>
        <Part>
          <Team />
        </Part>
        <Part>
          <Gallery />
        </Part>
        <Part>
          <Reviews />
        </Part>
        <Part>
          <Location />
        </Part>
        <Part>
          <FinalCTA />
        </Part>
      </main>
      <Part>
        <Footer />
      </Part>
    </Providers>
  );
}

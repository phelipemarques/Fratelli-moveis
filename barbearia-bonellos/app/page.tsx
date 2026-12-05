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

export default function Home() {
  return (
    <Providers>
      <Navbar />
      <main id="conteudo">
        <Hero />
        <Marquee />
        <Services />
        <Booking />
        <Experience />
        <Differential />
        <Timeline />
        <Team />
        <Gallery />
        <Reviews />
        <Location />
        <FinalCTA />
      </main>
      <Footer />
    </Providers>
  );
}

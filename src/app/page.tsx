import { Barbers } from "@/components/site/Barbers";
import { BookingProvider } from "@/components/site/BookingContext";
import { BookingWizard } from "@/components/site/BookingWizard";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { Hero } from "@/components/site/Hero";
import { MobileBar } from "@/components/site/MobileBar";
import { Services } from "@/components/site/Services";
import { Reveal } from "@/components/Reveal";
import { getPublicData } from "@/lib/public";
import { nowInShop } from "@/lib/time";

export const dynamic = "force-dynamic";

export default async function Home() {
  const { barbers, services } = await getPublicData();
  const today = nowInShop().date;

  return (
    <BookingProvider>
      <Header />
      <main className="relative z-10">
        <Hero barberCount={barbers.length} />
        <Barbers barbers={barbers} />
        <Services services={services} />
        <section id="booking" className="scroll-mt-16 py-20 sm:py-28">
          <div className="container-x max-w-4xl">
            <Reveal>
              <p className="eyebrow">Онлайн-запись</p>
              <h2 className="h-section mt-3">Записаться</h2>
              <p className="mb-8 mt-4 text-cream-dim">Мастер → услуга → время → контакты. Занятые слоты уже скрыты.</p>
            </Reveal>
            <BookingWizard barbers={barbers} services={services} today={today} />
          </div>
        </section>
      </main>
      <Footer />
      <MobileBar />
    </BookingProvider>
  );
}

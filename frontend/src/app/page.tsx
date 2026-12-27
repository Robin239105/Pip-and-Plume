import { Hero } from "@/components/Hero";
import { CareInAction } from "@/components/home/CareInAction";
import { House } from "@/components/home/House";
import { PickAPet } from "@/components/home/PickAPet";
import { DaycareDay, Facts, GentleHands, Questions, Reviews, VisitUs } from "@/components/home/sections";
import { VisitStory } from "@/components/home/VisitStory";
import { Peek } from "@/components/Cutout";
import { Fluff, PawTrail } from "@/components/Doodles";
import { PreviewScroll } from "@/components/PreviewScroll";
import { Scene } from "@/components/Scene";
import { StampCard } from "@/components/StampCard";
import { getServices } from "@/lib/services";

export default async function Home() {
  const services = await getServices();
  return (
    <>
      <PreviewScroll />
      <Hero />
      <Facts />

      <section className="py-20 sm:py-28">
        <PawTrail className="mb-10 text-apricot" />
        <h2 className="big mb-14 px-5 text-center">Good hands, happy faces</h2>
        <CareInAction />
      </section>

      <GentleHands />
      <PickAPet services={services} />

      <Fluff color="var(--color-sky)" />
      <section className="bg-sky pt-20 pb-10 sm:pt-28 lg:pb-60">
        <div className="wrap">
          <h2 className="big">You&rsquo;ll always know how they&rsquo;re doing</h2>
          <div className="mt-8"><VisitStory /></div>
        </div>
      </section>

      <div className="relative h-0"><Peek who="terrier" className="right-[4vw] w-[22rem] max-lg:hidden sm:w-[34rem]" /></div>
      <Fluff color="var(--color-milk)" />
      <PawTrail className="mt-14 text-pink" />
      <section className="wrap py-16 sm:py-20">
        <h2 className="big mb-12">Everyone gets their own kind of care</h2>
        <House />
      </section>

      <DaycareDay />
      <Reviews />

      <Scene inline pet="dog" word="20% OFF" title="Five visits, then a treat for you">
        <p className="mb-5">Every visit earns a stamp. Collect five and your next booking is 20% off, taken off automatically.</p>
        <StampCard stamps={3} />
      </Scene>

      <Questions />
      <VisitUs />
    </>
  );
}

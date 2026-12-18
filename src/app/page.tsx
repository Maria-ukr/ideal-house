import Header from '@/src/components/Header/Header';
import Footer from '@/src/components/Footer/Footer';
import ServicesSlider from '@/src/components/ServicesSlider/ServicesSlider';

import { getPageBySlug } from '@/src/lib/content';
import AnimatedSection from '@/src/components/AnimatedSection/AnimatedSection';
import VideoBg from '@/src/components/VideoBg/VideoBg';
import { PageLoadReveal, RevealItem } from '@/src/components/Reveal/Reveal';

export default async function Home() {
  const page = await getPageBySlug('home');
  const pageContent = page?.body as { title?: string; subtitle?: string; bgImage?: string; bgVideo?: string };
  return (
    <>
      <Header />
      <main className="flex flex-col w-full min-h-full relative m-0 h-screen overflow-y-auto snap-y snap-mandatory">
        <VideoBg videoSrc={pageContent?.bgVideo ?? ''} poster={pageContent?.bgImage ?? page?.backgroundUrl ?? ''} />
        <section className="flex flex-1 min-h-dvh w-full flex-col items-center justify-center relative home-page__hero snap-start">
          <PageLoadReveal className="container w-full md:w-3/4 lg:w-1/2 flex flex-col items-center">
            <RevealItem className="mb-4">
              <h1 className='uppercase text-3xl max-md:text-xl max-md:leading-5 leading-7 tracking-tight text-center'>{pageContent?.title ?? page?.title}</h1>
            </RevealItem>
            <RevealItem>
              <p className='text-sm leading-4 text-center in-brackets'>{pageContent?.subtitle ?? page?.subtitle}</p>
            </RevealItem>
          </PageLoadReveal>
          <RevealItem className="uppercase text-base tracking-wide absolute bottom-2">scroll</RevealItem>
        </section>
        <section className="min-h-screen snap-start">
          <AnimatedSection>
            <ServicesSlider />
            <div className="absolute bottom-0 right-0 left-0">
              <Footer />
            </div>
          </AnimatedSection>
        </section>
      </main>
    </>
  );
}

import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';

// import ProjectItem from '@/src/components/ProjectItem/ProjectItem';
import pagesData from "@/src/data.json";
import { CONSTANTS } from '@/src/constants';
import { ProjectItem } from "@/src/types/index";
import { PageLoadReveal, RevealItem, ScrollReveal } from "@/src/components/Reveal/Reveal";
import { WorksSharedElement } from "@/src/components/WorksMotion/WorksMotion";

export const dynamicParams = false;

export async function generateStaticParams() {
  return Object.values(pagesData.works.projects).map(el => ({
    slug: el.slug,
  }))
}

async function Page({params}: {params: Promise<{slug: string}>}) {
  const {BASE_URL} = CONSTANTS;
  const {slug} = await params;

  const project: ProjectItem | undefined =
    pagesData.works.projects[slug as keyof typeof pagesData.works.projects];

  if (!project) {
    notFound();
  };

  return (
    <main className="pb-20 flex flex-col gap-20 md:gap-40 w-full min-h-full">
      <section className="relative flex flex-1 min-h-screen w-full flex-col items-center justify-center bg-cover bg-center bg-no-repeat darken-bg" style={{backgroundImage: `url(${BASE_URL}${project.heroImage})`}}>
        <WorksSharedElement id={`works-${project.slug}-image`} className="absolute inset-0 -z-1">
          <Image src={`${BASE_URL}${project.heroImage}`} alt="" fill priority className="object-cover" />
        </WorksSharedElement>
        <PageLoadReveal className="container w-full md:w-3/4 lg:w-1/2 z-2 flex flex-col items-center">
          <RevealItem className="mb-8"><WorksSharedElement id={`works-${project.slug}-title`}><h1 className='uppercase text-6xl max-md:text-4xl tracking-tight text-center'>{project.title}</h1></WorksSharedElement></RevealItem>
          <RevealItem><p className='text-sm leading-4 text-center in-brackets'>{project.subtitle}</p></RevealItem>
        </PageLoadReveal>
      </section>
      <section className="container">
        <ScrollReveal><p className='max-w-lg mx-auto in-brackets'>{project.introDescription}</p></ScrollReveal>
      </section>
    </main>
  )
}

export default Page;

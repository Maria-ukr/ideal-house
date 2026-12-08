"use client";

import Header from "@/src/components/Header/Header";
import Footer from "@/src/components/Footer/Footer";
import { PageLoadReveal, RevealItem } from "@/src/components/Reveal/Reveal";

export default function BlogPage() {
  return (
    <>
      <Header />
      <main className="flex min-h-screen flex-col items-center justify-between p-24">
        <PageLoadReveal className="mx-auto flex max-w-4xl flex-col items-center gap-8 text-center">
          <RevealItem><p className="text-sm uppercase tracking-[0.35em] text-accent">Journal</p></RevealItem>
          <RevealItem><h1 className="text-6xl uppercase tracking-tight max-md:text-3xl">Blog</h1></RevealItem>
          <RevealItem><p className="max-w-2xl text-lg leading-8">
            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer vitae
            justo nec neque finibus tincidunt. Curabitur interdum, sapien at
            tincidunt consequat, lorem ipsum dolor sit amet, consectetur adipiscing
            elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.
          </p></RevealItem>
        </PageLoadReveal>
      </main>
      <Footer />
    </>
  );
}

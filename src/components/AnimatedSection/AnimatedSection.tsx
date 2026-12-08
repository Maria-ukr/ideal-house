import { ScrollReveal } from "@/src/components/Reveal/Reveal";

export default function AnimatedSection({ children }: { children: React.ReactNode }) {
  return (
    <ScrollReveal className="relative min-h-dvh" amount={0.3}>
      {children}
    </ScrollReveal>
  );
}

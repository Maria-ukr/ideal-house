import { Metadata } from 'next';
import Header from '@/src/components/Header/Header';
import { WorksLayoutGroup } from '@/src/components/WorksMotion/WorksMotion';

export const metadata: Metadata = {
  title: 'Works | Interior Design',
  description: 'Works | Interior Design - description',
}

function WorksLayout({children}: React.PropsWithChildren) {
  return (
    <>
      <Header />
      <main>
        <WorksLayoutGroup>{children}</WorksLayoutGroup>
      </main>
    </>
  )
}

export default WorksLayout

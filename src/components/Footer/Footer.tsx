import Link from 'next/link';
import Image from 'next/image';
import pagesData from '@/src/data.json';
import { CONSTANTS } from '@/src/constants';

function Footer() {
  const currentYear = new Date().getFullYear();
  const {BASE_URL} = CONSTANTS;

  return (
    <footer className="border-t-1 border-accent">
      <div className="container flex justify-between items-center py-2">
        <Link href="/">
          <Image 
            src={`${BASE_URL}${pagesData.main["logo-dark"]}`} 
            alt="Logo" 
            width={120}
            height={100}
            className="h-auto w-[120px]"
          />
        </Link>
        <p className="uppercase font-heading">© {currentYear} Ideal House</p>
        <p className="uppercase font-heading">Site by <Link href="https://github.com/Maria-ukr">Maria-ukr</Link></p>
      </div>
    </footer>
  )
}

export default Footer;
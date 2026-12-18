"use client";

import Link from "next/link";
import Image from 'next/image';
import { Fragment, useState } from 'react';
import {motion, useScroll, useMotionValueEvent} from 'motion/react';
import { NavigationMenu, NavigationMenuItem, NavigationMenuList, NavigationMenuTrigger, NavigationMenuContent, NavigationMenuLink, NavigationMenuPositioner } from '../ui/navigation-menu';
import { Sheet, SheetContent, SheetHeader, SheetTrigger } from '../ui/sheet';
import pagesData from '@/src/data.json';
import { CONSTANTS } from '@/src/constants';

type NavigationPage = {
  link?: string;
  title?: string;
};

const interiorDesignSubmenu = Object.values(pagesData as Record<string, NavigationPage>)
  .filter((page) => page.link?.startsWith('/interior-design/'))
  .map((page) => ({
    title: page.title ?? '',
    path: page.link!,
  }));

const navLinks = [
  {
    title: "Home",
    path: "/",
  },
  {
    title: "Interior Design",
    path: "/interior-design",
    submenu: interiorDesignSubmenu,
  },
  {
    title: "The brand",
    path: "/about",
  },
  {
    title: "Renovation",
    path: "/renovation",
    submenu: [
      {
        title: "Design And Build",
        path: "/renovation/design-and-build",
      },
      {
        title: "Construction Company",
        path: "/renovation/construction-company",
      },
      {
        title: "Dream Kitchen",
        path: "/renovation/dream-kitchen",
      },
      {
        title: "Bathroom Renovation",
        path: "/renovation/bathroom",
      },
    ]
  },
  {
    title: "Careers",
    path: "/careers",
  },
  {
    title: "Works",
    path: "/works",
  },
  {
    title: "Blog",
    path: "/blog",
  },
  {
    title: "Contact",
    path: "/contact",
  },
]

const Header = () => {
  const {BASE_URL} = CONSTANTS;
  const {scrollY} = useScroll();

  const [navOpen, setNavOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  
  useMotionValueEvent(scrollY, 'change', (current: number) => {
      const previous = scrollY.getPrevious() ?? 0;
      const isScrollingDown = current > previous && current > 150;
      setHidden((prevHidden) => {
        if (prevHidden !== isScrollingDown) {
          return isScrollingDown;
        }
        return prevHidden;
      });
  })

  return (
    <motion.header variants={{
        visible: { y: 0 },
        hidden: { y: '-100%' },
      }}
      animate={hidden ? 'hidden' : 'visible'}
      transition={{ duration: 0.35, ease: 'easeInOut' }} className="fixed top-0 left-0 z-90 w-full bg-foreground/90 backdrop-blur-md">
      <div className="container flex items-center justify-between mx-auto text-background">
        <Link href="/" className="mr-auto py-1 text-xl tracking-tight font-montaga">
        <Image 
          src={`${BASE_URL}${pagesData.main["logo-light"]}`} 
          alt="Logo" 
          width={120}
          height={100}
          loading="eager"
          className="h-auto w-[120px] object-contain"
        />
        </Link>
        <nav className="flex items-center justify-between">
        <NavigationMenu className="hidden md:flex">
          <NavigationMenuList>
            {navLinks && navLinks.map((link) => {
            return (
              <NavigationMenuItem key={link.title} className="uppercase">
                  {!link?.submenu ? <NavigationMenuLink className="uppercase" render={<Link href={link.path} />}>
                    {link.title}
                  </NavigationMenuLink> : <>
                  <NavigationMenuTrigger className="uppercase">{link.title}</NavigationMenuTrigger>
                <NavigationMenuContent>
                  {link?.submenu && link?.submenu.map((sublink) => {
                    return (
                      <NavigationMenuLink key={sublink?.title} render={<Link href={sublink?.path} />}>{sublink?.title}
                      </NavigationMenuLink>
                    )
                  })}
                </NavigationMenuContent></>}
              </NavigationMenuItem>
            )
            })}
            <NavigationMenuPositioner />
          </NavigationMenuList>
        </NavigationMenu>
        <div className="md:hidden">
          <Sheet open={navOpen} onOpenChange={setNavOpen}>
            <SheetTrigger>
              <p className="p-2 md:hidden" aria-label="Toggle Menu">
                {navOpen ? 'Close' : 'Menu'}
              </p>
            </SheetTrigger>
            <SheetContent side="right" className="w-full sm:max-w-full md:max-w-md pl-4 h-full overflow-y-auto">
              <SheetHeader>
                <Link href="/">
                  Header menu mobile
                </Link>
              </SheetHeader>
              <nav className="flex flex-col space-y-2">
                {navLinks && navLinks.map((link) => {
                  return (
                    <Fragment key={link.title}>
                      <Link href={link.path} className="text-sm hover:text-accent">{link.title}</Link>
                      {link?.submenu && (
                        <div className="flex flex-col gap-2 pl-4">
                          {link?.submenu.map((subItem) => (
                            <Link
                              key={subItem?.title}
                              href={subItem?.path}
                              className="text-sm text-muted-foreground hover:text-accent"
                            >
                              {subItem?.title}
                            </Link>
                          ))}
                        </div>
                      )}
                    </Fragment>
                  )
                })}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
        </nav>
      </div>
    </motion.header>
  )
}

export default Header;

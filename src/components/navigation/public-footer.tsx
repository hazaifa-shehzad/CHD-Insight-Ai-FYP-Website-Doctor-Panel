import Image from "next/image";
import Link from "next/link";

import { HeartCredits } from "@/features/heart/components/heart-credits";

const footerLinks = [
  {
    title: "Explore",
    links: [
      { href: "/heart-atlas", label: "3D Heart" },
      { href: "/how-it-works", label: "How It Works" },
      { href: "/model-scope", label: "Model Scope" },
      { href: "/research", label: "Research" },
    ],
  },
  {
    title: "Project",
    links: [
      { href: "/about", label: "About" },
      { href: "/contact", label: "Contact" },
      { href: "/login", label: "Clinical Portal" },
    ],
  },
  {
    title: "Legal",
    links: [
      { href: "/privacy", label: "Privacy" },
      { href: "/disclaimer", label: "Medical Disclaimer" },
      { href: "/#academic-acknowledgment", label: "Academic Acknowledgment" },
    ],
  },
] as const;

export function PublicFooter() {
  return (
    <footer className="room">
      <div className="mx-auto grid w-full max-w-7xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:px-10 lg:py-[clamp(2.5rem,7svh,5rem)]">
        <div>
          <Image
            src="/brand/logo-light.webp"
            alt="CHD Insight AI"
            width={720}
            height={267}
            className="h-20 w-auto"
          />
          <p className="mt-6 max-w-sm leading-7">
            Clinical decision support for prenatal congenital heart disease.
          </p>
          <p
            id="academic-acknowledgment"
            className="mt-3 max-w-sm scroll-mt-24 leading-7 text-navy-muted"
          >
            Research project developed as a Final Year Project at Iqra
            University Islamabad.
          </p>
        </div>
        <nav
          aria-label="Footer navigation"
          className="grid grid-cols-2 gap-10 sm:grid-cols-3"
        >
          {footerLinks.map((group) => (
            <div key={group.title}>
              <h2 className="text-base font-semibold tracking-normal">
                {group.title}
              </h2>
              <ul className="mt-3">
                {group.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="inline-flex min-h-10 items-center text-navy-muted transition-colors hover:text-white"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
        <HeartCredits
          className="max-w-3xl text-sm leading-6 text-navy-muted lg:col-span-2"
          linkClassName="hover:text-white"
        />
      </div>
    </footer>
  );
}

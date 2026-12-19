"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Phone, Menu } from "lucide-react";

export default function Header({ phone }: { phone: string }) {
  const pathname = usePathname();

  if (pathname.startsWith("/admin")) return null;

  const phoneDigits = phone.replace(/\D/g, "");
  const phoneHref = phoneDigits
    ? `tel:${phoneDigits.startsWith("0") ? phoneDigits : `0${phoneDigits}`}`
    : "#iletisim";

  return (
    <header className="header">
      <div className="container nav">
        <Link href="/" className="brand">
          <span className="brand-mark">D</span>
          <span>
            DEMİR <b>KONAKLAMA</b>
            <small>GAZİANTEP</small>
          </span>
        </Link>

        <nav>
          <a href="/#daireler">Dairelerimiz</a>
          <a href="/#hakkimizda">Hakkımızda</a>
          <a href="/#iletisim">İletişim</a>
        </nav>

        <a className="nav-call" href={phoneHref}>
          <Phone size={17} />
          Bizi Arayın
        </a>

        <button className="mobile-menu" aria-label="Menü">
          <Menu />
        </button>
      </div>
    </header>
  );
}
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { X } from "lucide-react";

const ISLAND_LINKS = [
  { label: "Home", href: "/" },
  { label: "PeopleHub", href: "/peoplehub" },
  { label: "Healthcare ERP", href: "/healthcare" },
  { label: "Logistics ERP", href: "/erp" },
  { label: "University ERP", href: "#modules" },
  { label: "Manufacturing", href: "#modules" },
  { label: "Retail ERP", href: "#modules" },
];

export function DynamicIslandNav() {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClickOutside);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClickOutside);
    };
  }, []);

  return (
    <div className="fixed top-4 inset-x-0 z-50 flex justify-center px-3 pointer-events-none">
      <div
        ref={containerRef}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        className="pointer-events-auto relative bg-[#000000] text-white rounded-full shadow-[0_14px_38px_rgba(0,0,0,0.42)] border border-white/15 overflow-hidden transition-[max-width,height,box-shadow] duration-500 ease-[cubic-bezier(0.32,0.72,0,1)]"
        style={{
          maxWidth: open ? "900px" : "104px",
          width: "100%",
          height: open ? "50px" : "44px",
        }}
      >
        {/* Closed "Menu" Pill Button */}
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-hidden={open}
          tabIndex={open ? -1 : 0}
          className={`absolute inset-0 w-full h-full flex items-center justify-center text-xs font-medium tracking-wide text-white hover:text-zinc-200 cursor-pointer transition-all duration-300 ease-out ${
            open ? "opacity-0 scale-90 pointer-events-none" : "opacity-100 scale-100"
          }`}
          aria-label="Open Dynamic Island Menu"
        >
          Menu
        </button>

        {/* Expanded Dynamic Island Content */}
        <div
          aria-hidden={!open}
          className={`h-full px-1.5 flex items-center justify-between gap-1.5 overflow-x-auto no-scrollbar transition-all duration-400 ease-[cubic-bezier(0.32,0.72,0,1)] ${
            open ? "opacity-100 scale-100 delay-75" : "opacity-0 scale-95 pointer-events-none"
          }`}
        >
          <nav className="flex items-center gap-1 bg-[#121316] border border-white/10 rounded-full px-2 py-1 shrink-0">
            {ISLAND_LINKS.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                tabIndex={open ? 0 : -1}
                onClick={() => setOpen(false)}
                className="px-3 py-1.5 rounded-full text-xs font-medium text-zinc-300 hover:text-white hover:bg-white/10 transition-colors whitespace-nowrap"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-1.5 shrink-0">
            <a
              href="#modules"
              tabIndex={open ? 0 : -1}
              onClick={() => setOpen(false)}
              className="h-9 px-4 rounded-full bg-white hover:bg-zinc-100 text-[#0B0C0F] text-xs font-semibold inline-flex items-center justify-center shrink-0 transition-colors whitespace-nowrap"
            >
              Modules
            </a>

            <button
              type="button"
              tabIndex={open ? 0 : -1}
              onClick={() => setOpen(false)}
              className="h-9 w-9 rounded-full bg-[#1F2026] hover:bg-[#2A2C34] text-white inline-flex items-center justify-center shrink-0 cursor-pointer transition-colors"
              aria-label="Close Dynamic Island Menu"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

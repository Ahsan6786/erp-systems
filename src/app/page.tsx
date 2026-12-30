import Link from "next/link";
import { DynamicIslandNav } from "@/components/DynamicIslandNav";

interface IndustryCard {
  name: string;
  subtitle: string;
  description: string;
  modules: number;
  status: "ACTIVE" | "COMING SOON";
  href: string | null;
}

const INDUSTRIES: IndustryCard[] = [
  {
    name: "PeopleHub",
    subtitle: "Employee Self-Service & HR Management",
    description:
      "Employee directory, attendance check-in/out, leave approvals, payroll, documents, and HR support tickets.",
    modules: 13,
    status: "ACTIVE",
    href: "/peoplehub",
  },
  {
    name: "Healthcare ERP",
    subtitle: "Hospital & Healthcare Management",
    description:
      "OPD/IPD workflows, bed & ward allocation, laboratory, radiology, pharmacy, billing, and clinical records.",
    modules: 24,
    status: "ACTIVE",
    href: "/healthcare",
  },
  {
    name: "Logistics ERP",
    subtitle: "Transportation & Supply Chain Management",
    description:
      "Fleet management, drivers, shipments, route planning, warehouse operations, inventory, and invoicing.",
    modules: 22,
    status: "ACTIVE",
    href: "/erp",
  },
  {
    name: "University ERP",
    subtitle: "Education & Campus Management",
    description:
      "Admissions, academic scheduling, student records, examinations, faculty management, and fee billing.",
    modules: 18,
    status: "COMING SOON",
    href: null,
  },
  {
    name: "Manufacturing ERP",
    subtitle: "Production & Operations Management",
    description:
      "Bill of materials, shop floor scheduling, work orders, quality control, and raw material procurement.",
    modules: 20,
    status: "COMING SOON",
    href: null,
  },
  {
    name: "Retail ERP",
    subtitle: "Retail & Distribution Management",
    description:
      "Multi-store POS, omnichannel inventory, vendor replenishment, promotions, and store accounting.",
    modules: 16,
    status: "COMING SOON",
    href: null,
  },
];

export default function EnterpriseSuiteLandingPage() {
  return (
    <div className="min-h-screen bg-[#0B0C0F] text-white flex flex-col">
      <DynamicIslandNav />
      {/* Full-Viewport Hero Section */}
      <section
        className="relative min-h-screen flex items-center justify-center px-4 sm:px-6 overflow-hidden"
        style={{
          background:
            "radial-gradient(120% 80% at 50% 45%, #C2410C 0%, #7C2D12 36%, #1A0E0A 72%, #0B0C0F 100%), linear-gradient(180deg, #FFF7ED 0%, #FDBA74 30%, #0B0C0F 100%)",
        }}
      >
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-[320px]"
          style={{
            background:
              "linear-gradient(180deg, #FFFBF2 0%, rgba(255, 247, 237, 0.85) 28%, rgba(234, 88, 12, 0.35) 68%, rgba(11, 12, 15, 0) 100%)",
          }}
        />

        <div className="relative z-10 max-w-2xl mx-auto text-center">
          <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-[#FFFDF9] border border-amber-900/15 text-[11px] font-medium text-[#431407] mb-6">
            <span className="flex -space-x-1.5">
              <span className="h-4 w-4 rounded-full bg-[#1E293B] border border-white" />
              <span className="h-4 w-4 rounded-full bg-[#EA580C] border border-white" />
              <span className="h-4 w-4 rounded-full bg-[#2563EB] border border-white" />
            </span>
            <span>Trusted by 3000+ individuals for seamless user experience</span>
          </div>

          <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-white leading-[1.12]">
            <span className="block font-normal text-white/95">AI-Powered</span>
            <span className="block font-bold">Enterprise Solutions</span>
          </h1>

          <p className="mt-4 text-sm sm:text-base text-amber-50/90 max-w-xl mx-auto leading-relaxed">
            A unified enterprise ERP suite built on intelligence, operations, and automation to
            transform the way your organization works.
          </p>

          <div className="mt-7 flex flex-col items-center">
            <a
              href="#modules"
              className="h-10 px-5 rounded-xl bg-[#F7F5F0] hover:bg-[#EDEAE2] border border-[#E5E0D8] text-[#172B4D] text-xs font-semibold inline-flex items-center gap-2 transition-colors shadow-sm"
            >
              <span>Get Started — Explore Modules</span>
              <span>&rsaquo;</span>
            </a>
          </div>
        </div>
      </section>

      {/* Black Section seamlessly matching Hero bottom + Off-White Cards (No Glassmorphism) */}
      <main id="modules" className="bg-[#0B0C0F] w-full flex-1">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-14">
          <div className="mb-7">
            <h2 className="text-xl font-semibold text-white tracking-tight">
              Enterprise ERP Platforms
            </h2>
            <p className="text-xs text-zinc-400 mt-1">
              Choose an industry module to enter its live operational dashboard.
            </p>
          </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {INDUSTRIES.map((ind) => {
            const isActive = ind.status === "ACTIVE" && ind.href;
            return (
              <div
                key={ind.name}
                className={`flex flex-col justify-between p-5 rounded-xl border ${
                  isActive
                    ? "bg-[#F7F5F0] border-[#E5E0D8]"
                    : "bg-[#F3F1EC] border-[#E5E0D8] opacity-85"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-[11px] font-medium text-[#6B7280] uppercase tracking-wider">
                      {ind.modules} Modules
                    </span>
                    {!isActive && (
                      <span className="px-2 py-0.5 text-[10px] font-semibold rounded bg-[#E7E4DC] text-[#4B5563]">
                        COMING SOON
                      </span>
                    )}
                  </div>

                  <h3 className="text-base font-semibold text-[#172B4D]">{ind.name}</h3>
                  <div className="text-xs font-medium text-[#C2410C] mt-0.5">{ind.subtitle}</div>
                  <p className="text-xs text-[#4B5563] mt-2.5 leading-relaxed">{ind.description}</p>
                </div>

                <div className="mt-5 pt-4 border-t border-[#E5E0D8]">
                  {isActive && ind.href ? (
                    <Link
                      href={ind.href}
                      className="w-full h-9 inline-flex items-center justify-center rounded-lg bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-medium transition-colors"
                    >
                      Launch {ind.name}
                    </Link>
                  ) : (
                    <button
                      type="button"
                      disabled
                      className="w-full h-9 inline-flex items-center justify-center rounded-lg bg-[#E7E4DC] text-[#6B7280] text-xs font-medium cursor-not-allowed"
                    >
                      Coming Soon
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
        </div>
      </main>
    </div>
  );
}

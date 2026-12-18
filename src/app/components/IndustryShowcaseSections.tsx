"use client";

import { useId, type ReactNode } from "react";
import { Link } from "react-router";

function IbmLogo() {
  const uid = useId().replace(/:/g, "");
  const patternId = `ibm-pat-${uid}`;
  const maskId = `ibm-mask-${uid}`;

  return (
    <svg className="h-7 w-16 shrink-0 select-none" viewBox="0 0 84 34" aria-label="IBM">
      <defs>
        <pattern id={patternId} width="84" height="4" patternUnits="userSpaceOnUse">
          <rect width="84" height="2.2" fill="#ffffff" />
        </pattern>
        <mask id={maskId}>
          <rect width="84" height="34" fill={`url(#${patternId})`} />
        </mask>
      </defs>
      <text
        x="42"
        y="28"
        textAnchor="middle"
        mask={`url(#${maskId})`}
        fill="#1F70C1"
        fontFamily="Georgia, 'Times New Roman', serif"
        fontWeight="900"
        fontSize="33"
        letterSpacing="1"
      >
        IBM
      </text>
    </svg>
  );
}

interface PartnerLogo {
  name: string;
  query: string;
  renderLogo: () => ReactNode;
}

const PARTNER_LOGOS: PartnerLogo[] = [
  {
    name: "Stanford",
    query: "Algorithms",
    renderLogo: () => (
      <span
        className="text-[21px] font-semibold tracking-tight text-[#8C1515] dark:text-rose-300 select-none"
        style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}
      >
        Stanford
      </span>
    ),
  },
  {
    name: "Microsoft",
    query: "TypeScript",
    renderLogo: () => (
      <span className="inline-flex items-center gap-2 select-none">
        <svg className="h-5 w-5 shrink-0" viewBox="0 0 21 21" aria-hidden="true">
          <rect x="1" y="1" width="9" height="9" fill="#F25022" />
          <rect x="11" y="1" width="9" height="9" fill="#7FBA00" />
          <rect x="1" y="11" width="9" height="9" fill="#00A4EF" />
          <rect x="11" y="11" width="9" height="9" fill="#FFB900" />
        </svg>
        <span className="text-[19px] font-semibold tracking-tight text-[#5E5E5E] dark:text-slate-200">
          Microsoft
        </span>
      </span>
    ),
  },
  {
    name: "IBM",
    query: "Cloud",
    renderLogo: () => <IbmLogo />,
  },
  {
    name: "Google",
    query: "AI",
    renderLogo: () => (
      <span className="text-[22px] font-bold tracking-[-0.03em] select-none">
        <span className="text-[#4285F4]">G</span>
        <span className="text-[#EA4335]">o</span>
        <span className="text-[#FBBC05]">o</span>
        <span className="text-[#4285F4]">g</span>
        <span className="text-[#34A853]">l</span>
        <span className="text-[#EA4335]">e</span>
      </span>
    ),
  },
  {
    name: "MIT",
    query: "DSA",
    renderLogo: () => (
      <span className="inline-flex items-center gap-2 select-none">
        <svg className="h-6 w-10 shrink-0" viewBox="0 0 42 24" aria-hidden="true">
          <rect x="1" y="2" width="4" height="20" fill="#A31F34" />
          <rect x="7" y="2" width="4" height="13" fill="#A31F34" />
          <rect x="13" y="2" width="4" height="20" fill="#A31F34" />
          <rect x="19" y="2" width="4" height="4" fill="#A31F34" />
          <rect x="19" y="8" width="4" height="14" fill="#8A8B8C" />
          <rect x="25" y="2" width="14" height="4" fill="#A31F34" />
          <rect x="25" y="8" width="4" height="14" fill="#A31F34" />
        </svg>
        <span className="flex flex-col text-[9px] font-semibold leading-[1.1] text-[#A31F34] dark:text-rose-300">
          <span>Massachusetts</span>
          <span>Institute of</span>
          <span>Technology</span>
        </span>
      </span>
    ),
  },
  {
    name: "Cambridge",
    query: "Architecture",
    renderLogo: () => (
      <span className="inline-flex items-center gap-2 select-none">
        <span className="grid h-6 w-6 place-items-center rounded border border-[#8C1515]/30 bg-white text-[10px] font-black text-[#8C1515]">
          UC
        </span>
        <span
          className="flex flex-col text-[10px] font-bold leading-tight tracking-wide text-[#1E293B] dark:text-slate-200"
          style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}
        >
          <span>UNIVERSITY OF</span>
          <span>CAMBRIDGE</span>
        </span>
      </span>
    ),
  },
  {
    name: "GitHub",
    query: "Full-Stack",
    renderLogo: () => (
      <span className="inline-flex items-center gap-2 select-none">
        <svg className="h-5 w-5 text-[#24292F] dark:text-white" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 2C6.48 2 2 6.48 2 12.02c0 4.42 2.87 8.17 6.84 9.5.5.09.68-.22.68-.48 0-.24-.01-.87-.01-1.7-2.78.6-3.37-1.34-3.37-1.34-.45-1.15-1.11-1.46-1.11-1.46-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.89 1.53 2.34 1.09 2.91.83.09-.65.35-1.09.64-1.34-2.22-.25-4.56-1.11-4.56-4.95 0-1.09.39-1.99 1.03-2.69-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.03A9.6 9.6 0 0 1 12 6.84c.85 0 1.71.11 2.5.34 1.91-1.3 2.75-1.03 2.75-1.03.55 1.38.2 2.4.1 2.65.64.7 1.03 1.6 1.03 2.69 0 3.85-2.34 4.7-4.57 4.94.36.31.68.92.68 1.86 0 1.34-.01 2.42-.01 2.75 0 .27.18.58.69.48A10.02 10.02 0 0 0 22 12.02C22 6.48 17.52 2 12 2Z" />
        </svg>
        <span className="text-[19px] font-bold tracking-tight text-[#24292F] dark:text-slate-100">
          GitHub
        </span>
      </span>
    ),
  },
  {
    name: "OpenAI",
    query: "LLM",
    renderLogo: () => (
      <span className="inline-flex items-center gap-2 select-none">
        <span className="h-5 w-5 rounded-full bg-gradient-to-tr from-emerald-500 to-teal-400 grid place-items-center text-[10px] font-extrabold text-white">
          AI
        </span>
        <span className="text-[19px] font-bold tracking-tight text-[#0F172A] dark:text-slate-100">
          OpenAI
        </span>
      </span>
    ),
  },
];

export function IndustryPartnersMarquee() {
  const repeated = [...PARTNER_LOGOS, ...PARTNER_LOGOS];

  return (
    <section
      aria-label="Course partner leaders carousel"
      className="group w-full overflow-hidden border-y border-slate-200/70 bg-gray-50 py-12 sm:py-14 dark:border-white/10 dark:bg-[#111726]"
    >
      <style>{`
        @keyframes astraExpertMarquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .astra-partner-track {
          display: flex;
          width: max-content;
          animation: astraExpertMarquee 32s linear infinite;
        }
        .group:hover .astra-partner-track {
          animation-play-state: paused;
        }
      `}</style>

      <div className="mx-auto max-w-[1340px] px-4 sm:px-6 lg:px-8 text-center">
        <h2 className="text-lg font-bold tracking-tight text-[#0F172A] dark:text-white sm:text-xl">
          Learn Skills Trusted by{" "}
          <span className="text-[#124189] dark:text-sky-400">Global Tech &amp; AI Leaders</span>
        </h2>
        <p className="mx-auto mt-1 max-w-xl text-xs font-medium text-[#64748B] dark:text-slate-400 sm:text-[13.5px]">
          Industry-aligned engineering tracks shaped around real production stacks.
        </p>
      </div>

      <div
        className="relative mx-auto mt-7 max-w-[1440px] overflow-hidden py-1"
        style={{
          maskImage: "linear-gradient(to right, transparent, black 8%, black 92%, transparent)",
          WebkitMaskImage: "linear-gradient(to right, transparent, black 8%, black 92%, transparent)",
        }}
      >
        <div className="astra-partner-track items-center gap-12 sm:gap-16">
          {repeated.map((partner, idx) => (
            <Link
              key={`${partner.name}-${idx}`}
              to={`/courses?q=${encodeURIComponent(partner.query)}`}
              aria-label={`Explore ${partner.name} related courses`}
              className="shrink-0 opacity-90 transition-all duration-200 hover:-translate-y-0.5 hover:opacity-100 hover:scale-105 focus-visible:outline-none"
            >
              {partner.renderLogo()}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export function TeamUpskillBanner() {
  return (
    <section
      aria-label="Upskill your team with Astra Academy"
      className="relative overflow-hidden rounded-[22px] border border-[#D8E8F8] bg-gradient-to-r from-[#ECFBF4] via-[#F2F9FF] to-[#E6F1FF] px-6 py-7 shadow-xs dark:border-white/10 dark:from-[#0C1D2E] dark:via-[#0F1E35] dark:to-[#101C36] sm:px-10 sm:py-8"
    >
      <div className="grid items-center gap-8 md:grid-cols-12">
        <div className="flex flex-col items-start gap-3 md:col-span-7">
          <h2 className="text-2xl font-extrabold tracking-tight text-[#0F172A] dark:text-white sm:text-[28px]">
            Upskill Your Team With Astra
          </h2>
          <p className="max-w-xl text-[14px] leading-relaxed text-[#334155] dark:text-slate-300 sm:text-[15px]">
            Make workplace engineering and AI skills training accessible to all your employees with Astra Academy’s structured Learning Management System.
          </p>
          <Link
            to="/pricing"
            style={{ color: "#ffffff" }}
            className="mt-2 inline-flex items-center justify-center rounded-xl bg-[#1E3354] px-7 py-3 text-[13.5px] font-bold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#124189] hover:shadow-md"
          >
            Activate your Team LMS now
          </Link>
        </div>

        <div className="flex justify-center md:col-span-5 md:justify-end md:pr-2">
          <img
            src="/images/team-upskill-puzzle.jpg"
            alt="Engineering team collaboration puzzle illustration"
            loading="lazy"
            className="h-44 w-44 rounded-2xl object-cover shadow-xs mix-blend-multiply dark:mix-blend-normal sm:h-52 sm:w-52"
          />
        </div>
      </div>
    </section>
  );
}

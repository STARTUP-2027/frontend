"use client";

import { useState, type FormEvent } from "react";
import { Link } from "react-router";
import {
  ArrowUp,
  BookOpen,
  GraduationCap,
  LayoutGrid,
  Mail,
  Send,
  Sparkles,
  Star,
} from "lucide-react";
import AstraLogoMark from "./AstraLogoMark";

const quickLinks = [
  { name: "Home", to: "/" },
  { name: "All Courses", to: "/courses" },
  { name: "About Us", to: "/learning-paths" },
  { name: "Blog", to: "/arena" },
  { name: "FAQs", to: "/pricing" },
  { name: "Contact Us", to: "mailto:support@astra.edu" },
];

const popularCourses = [
  { name: "React Development", to: "/courses?q=React" },
  { name: "Next.js Mastery", to: "/courses?q=Next.js" },
  { name: "Web Development", to: "/courses?category=fullstack" },
  { name: "Data Science", to: "/courses?category=ai" },
  { name: "UI/UX Design", to: "/courses?q=Design" },
  { name: "Digital Marketing", to: "/courses?q=Marketing" },
];

export default function Footer() {
  const [email, setEmail] = useState("");
  const [statusMessage, setStatusMessage] = useState("");

  const handleSubscribe = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const val = email.trim();
    if (!val) return;
    setStatusMessage(`Subscribed ${val} to Astra Academy updates.`);
    setEmail("");
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="relative w-full overflow-hidden bg-white text-[#191B23] dark:bg-[#0C0E15] dark:text-[#E1E2EC]">
      {/* Background Study Illustration Layer */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
        <img
          src="/images/footer-bg-full.jpg"
          alt=""
          className="h-full w-full object-cover object-center opacity-75 dark:opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-white/55 via-white/20 to-white/40 dark:from-[#0C0E15]/75 dark:via-[#0C0E15]/55 dark:to-[#0C0E15]/75" />
      </div>

      {/* Ambient Background Waves (matching reference composition) */}
      <svg
        className="pointer-events-none absolute inset-0 z-0 h-full w-full opacity-70 dark:opacity-15"
        preserveAspectRatio="none"
        viewBox="0 0 1280 700"
        fill="none"
        aria-hidden="true"
      >
        {/* Soft sweeping blue arcs behind top-right study props */}
        <path
          d="M740 0C705 110 770 215 940 240C1095 262 1200 205 1280 135V0H740Z"
          fill="#EDF3FF"
        />
        <path
          d="M440 250C640 195 890 225 1280 175V245C940 265 670 245 440 250Z"
          fill="#F4F8FF"
        />
        {/* Bottom-left soft blue wave */}
        <path d="M0 570C120 600 220 630 330 645H0V570Z" fill="#DCEBFF" />
        <path d="M0 605C95 622 180 638 260 645H0V605Z" fill="#C7DFFE" />
      </svg>

      {/* Main Content Wrapper */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-8 pt-8 sm:px-6 sm:pt-10 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          {/* LEFT SIDE (4 cols): Dot Grid + Cap Watermark + Brand + Bio + Socials + Trust Pill */}
          <div className="flex flex-col gap-4 lg:col-span-4">
            {/* Top-left Dots & Graduation Cap Watermark directly above Astra Academy */}
            <div
              className="-mb-5 hidden select-none items-end justify-start gap-2 sm:flex"
              aria-hidden="true"
            >
              <svg
                className="h-12 w-14 shrink-0 self-start text-[#DAE2FF] dark:text-[#324575]"
                viewBox="0 0 56 48"
                fill="currentColor"
              >
                <circle cx="5" cy="5" r="2" />
                <circle cx="16" cy="5" r="2" />
                <circle cx="27" cy="5" r="2" />
                <circle cx="38" cy="5" r="2" />
                <circle cx="49" cy="5" r="2" />
                <circle cx="5" cy="16" r="2" />
                <circle cx="16" cy="16" r="2" />
                <circle cx="27" cy="16" r="2" />
                <circle cx="38" cy="16" r="2" />
                <circle cx="49" cy="16" r="2" />
                <circle cx="5" cy="27" r="2" />
                <circle cx="16" cy="27" r="2" />
                <circle cx="27" cy="27" r="2" />
                <circle cx="38" cy="27" r="2" />
                <circle cx="49" cy="27" r="2" />
                <circle cx="5" cy="38" r="2" />
                <circle cx="16" cy="38" r="2" />
                <circle cx="27" cy="38" r="2" />
                <circle cx="38" cy="38" r="2" />
                <circle cx="49" cy="38" r="2" />
              </svg>
              <svg
                className="-ml-4 h-24 w-40 shrink-0 text-[#DAE2FF] opacity-80 dark:text-[#324575] dark:opacity-50"
                viewBox="0 0 160 100"
                fill="currentColor"
              >
                <path d="M80 10L12 36L80 62L148 36L80 10Z" />
                <path d="M40 53V76C40 86 58 93 80 93C102 93 120 86 120 76V53L80 69L40 53Z" />
                <path
                  d="M132 42V68"
                  stroke="currentColor"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
                <circle cx="132" cy="72" r="4.5" />
                <path d="M128 76L125 95H139L136 76H128Z" />
              </svg>
            </div>

            {/* Astra Academy Logo */}
            <Link
              to="/"
              className="group inline-flex w-fit items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0040A1]"
            >
              <AstraLogoMark
                size={64}
                className="shrink-0 transition-transform duration-200 group-hover:scale-[1.03]"
              />
              <div className="flex flex-col">
                <span className="font-serif text-[30px] font-extrabold italic leading-[0.98] tracking-tight text-[#0B1F4B] dark:text-[#E1E2EC] md:text-[34px]">
                  Astra
                </span>
                <span className="text-[30px] font-extrabold leading-[1.02] tracking-tight text-[#0056D2] dark:text-[#B2C5FF] md:text-[34px]">
                  Academy
                </span>
                <div className="mt-1 inline-flex w-fit flex-col">
                  <span className="text-[12.5px] font-medium italic leading-4 tracking-wide text-[#424654] dark:text-[#C3C6D6]">
                    Learn. Build. Grow.
                  </span>
                  <svg
                    className="ml-auto mt-0.5 h-2 w-14"
                    viewBox="0 0 56 8"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M2 6C18 2 38 2 54 5"
                      stroke="#F59E0B"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>
              </div>
            </Link>

            <p className="max-w-prose text-[15px] leading-6 text-[#424654] dark:text-[#C3C6D6]">
              Your trusted platform for modern courses, skill development and career growth. Join Astra Academy and take the next step towards a brighter future.
            </p>

            {/* Social Icon Row */}
            <div className="flex flex-wrap items-center gap-2">
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Astra Academy on YouTube"
                style={{ color: "#0040A1" }}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#DAE2FF] text-[#0040A1] transition-colors duration-150 hover:bg-[#0040A1] hover:!text-white dark:bg-[#324575] dark:!text-[#B2C5FF] dark:hover:bg-[#0056D2] dark:hover:!text-white"
              >
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M21.8 8.001a2.75 2.75 0 0 0-1.94-1.94C18.15 5.6 12 5.6 12 5.6s-6.15 0-7.86.46A2.75 2.75 0 0 0 2.2 8a28.6 28.6 0 0 0-.46 4 28.6 28.6 0 0 0 .46 4 2.75 2.75 0 0 0 1.94 1.94c1.71.46 7.86.46 7.86.46s6.15 0 7.86-.46A2.75 2.75 0 0 0 21.8 16a28.6 28.6 0 0 0 .46-4 28.6 28.6 0 0 0-.46-4ZM10 14.8V9.2L15.2 12 10 14.8Z" />
                </svg>
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Astra Academy on LinkedIn"
                style={{ color: "#0040A1" }}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#DAE2FF] text-[#0040A1] transition-colors duration-150 hover:bg-[#0040A1] hover:!text-white dark:bg-[#324575] dark:!text-[#B2C5FF] dark:hover:bg-[#0056D2] dark:hover:!text-white"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.39 6.35 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.16 8.22C14.37 8.22 13.48 9.2 13.02 9.93V8.5H9.65C9.7 9.48 9.65 19.5 9.65 19.5H13.02V13.36C13.02 13.02 13.05 12.69 13.15 12.45C13.42 11.78 14.03 11.09 15.07 11.09C16.41 11.09 17.06 12.11 17.06 13.6V19.5H20.44V13.02Z" />
                </svg>
              </a>
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Astra Academy on X"
                style={{ color: "#0040A1" }}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#DAE2FF] text-[#0040A1] transition-colors duration-150 hover:bg-[#0040A1] hover:!text-white dark:bg-[#324575] dark:!text-[#B2C5FF] dark:hover:bg-[#0056D2] dark:hover:!text-white"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              <a
                href="https://github.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Astra Academy on GitHub"
                style={{ color: "#0040A1" }}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#DAE2FF] text-[#0040A1] transition-colors duration-150 hover:bg-[#0040A1] hover:!text-white dark:bg-[#324575] dark:!text-[#B2C5FF] dark:hover:bg-[#0056D2] dark:hover:!text-white"
              >
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
                </svg>
              </a>
              <a
                href="https://discord.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Astra Academy on Discord"
                style={{ color: "#0040A1" }}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#DAE2FF] text-[#0040A1] transition-colors duration-150 hover:bg-[#0040A1] hover:!text-white dark:bg-[#324575] dark:!text-[#B2C5FF] dark:hover:bg-[#0056D2] dark:hover:!text-white"
              >
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M19.27 5.33C17.94 4.71 16.5 4.26 15 4a.09.09 0 0 0-.07.03c-.18.33-.39.76-.53 1.09a16.09 16.09 0 0 0-4.8 0c-.14-.34-.35-.76-.54-1.09-.01-.02-.04-.03-.07-.03-1.5.26-2.93.71-4.27 1.33-.01 0-.02.01-.03.02-2.72 4.07-3.47 8.03-3.1 11.95 0 .02.01.04.03.05 1.8 1.32 3.53 2.12 5.24 2.65.03.01.06 0 .07-.02.4-.55.76-1.13 1.07-1.74.02-.04 0-.08-.04-.09-.57-.22-1.11-.48-1.64-.78-.04-.02-.04-.08-.01-.11.11-.08.22-.17.33-.25.02-.02.05-.02.07-.01 3.44 1.57 7.15 1.57 10.55 0 .02-.01.05-.01.07.01.11.09.22.17.33.26.04.03.04.09-.01.11-.52.31-1.07.56-1.64.78-.04.01-.05.06-.04.09.32.61.68 1.19 1.07 1.74.03.01.06.02.09.01 1.72-.53 3.45-1.33 5.25-2.65.02-.01.03-.03.03-.05.44-4.53-.73-8.46-3.1-11.95-.01-.01-.02-.02-.04-.02ZM8.52 14.91c-1.03 0-1.89-.95-1.89-2.12s.84-2.12 1.89-2.12c1.06 0 1.9.96 1.89 2.12 0 1.17-.84 2.12-1.89 2.12Zm6.97 0c-1.03 0-1.89-.95-1.89-2.12s.84-2.12 1.89-2.12c1.06 0 1.9.96 1.89 2.12 0 1.17-.83 2.12-1.89 2.12Z" />
                </svg>
              </a>
            </div>

            {/* Trust Pill Badge (2-line text + 5 stars) */}
            <div className="inline-flex w-fit items-center gap-2 rounded-full bg-[#F2F3FE] px-4 py-2.5 dark:bg-[#191B23]">
              <GraduationCap
                size={24}
                className="shrink-0 text-[#0056D2] dark:text-[#B2C5FF]"
                aria-hidden="true"
              />
              <div className="flex flex-col border-r border-[#C3C6D6] pr-2 leading-tight dark:border-[#424654]">
                <span className="text-[12px] font-medium tabular-nums tracking-[0.4px] text-[#191B23] dark:text-[#E1E2EC]">
                  Trusted by 50K+ Learners
                </span>
                <span className="text-[12px] font-medium tracking-[0.4px] text-[#191B23] dark:text-[#E1E2EC]">
                  Worldwide
                </span>
              </div>
              <div className="flex shrink-0 items-center gap-0.5 text-[#F59E0B]" aria-label="5 out of 5 stars">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star key={star} size={15} fill="currentColor" />
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT SIDE (8 cols): 3 Link/Newsletter Columns directly over background */}
          <div className="flex flex-col lg:col-span-8 lg:pt-14">
            {/* 3 Columns: Quick Links | Popular Courses | Stay Updated */}
            <div className="grid grid-cols-1 items-start gap-8 md:grid-cols-12">
              {/* Quick Links */}
              <div className="flex flex-col gap-4 md:col-span-3">
                <div className="flex items-center gap-2 whitespace-nowrap">
                  <BookOpen
                    size={20}
                    className="shrink-0 text-[#0056D2] dark:text-[#B2C5FF]"
                    aria-hidden="true"
                  />
                  <h2 className="text-[16px] font-semibold leading-6 text-[#191B23] dark:text-[#E1E2EC]">
                    Quick Links
                  </h2>
                </div>
                <ul className="flex flex-col gap-2.5">
                  {quickLinks.map((item) => (
                    <li key={item.name}>
                      {item.to.startsWith("mailto:") ? (
                        <a
                          href={item.to}
                          className="inline-flex items-center py-0.5 text-[15px] leading-6 text-[#424654] transition-all duration-150 hover:translate-x-1 hover:text-[#0040A1] dark:text-[#C3C6D6] dark:hover:text-[#B2C5FF]"
                        >
                          <span>{item.name}</span>
                        </a>
                      ) : (
                        <Link
                          to={item.to}
                          className="inline-flex items-center py-0.5 text-[15px] leading-6 text-[#424654] transition-all duration-150 hover:translate-x-1 hover:text-[#0040A1] dark:text-[#C3C6D6] dark:hover:text-[#B2C5FF]"
                        >
                          <span>{item.name}</span>
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Popular Courses */}
              <div className="flex flex-col gap-4 md:col-span-4">
                <div className="flex items-center gap-2 whitespace-nowrap">
                  <LayoutGrid
                    size={20}
                    fill="currentColor"
                    className="shrink-0 text-[#0056D2] dark:text-[#B2C5FF]"
                    aria-hidden="true"
                  />
                  <h2 className="text-[16px] font-semibold leading-6 text-[#191B23] dark:text-[#E1E2EC]">
                    Popular Courses
                  </h2>
                </div>
                <ul className="flex flex-col gap-2.5">
                  {popularCourses.map((course) => (
                    <li key={course.name}>
                      <Link
                        to={course.to}
                        className="inline-flex items-center py-0.5 text-[15px] leading-6 text-[#424654] transition-all duration-150 hover:translate-x-1 hover:text-[#0040A1] dark:text-[#C3C6D6] dark:hover:text-[#B2C5FF]"
                      >
                        <span>{course.name}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Stay Updated & Handwritten Callout */}
              <div className="flex flex-col gap-4 md:col-span-5">
                <div className="flex items-center gap-2 whitespace-nowrap">
                  <Send
                    size={19}
                    fill="currentColor"
                    className="shrink-0 text-[#0056D2] dark:text-[#B2C5FF]"
                    aria-hidden="true"
                  />
                  <h2 className="text-[16px] font-semibold leading-6 text-[#191B23] dark:text-[#E1E2EC]">
                    Stay Updated
                  </h2>
                </div>

                <p className="text-[15px] leading-6 text-[#424654] dark:text-[#C3C6D6]">
                  Subscribe to our newsletter and get the latest courses &amp; updates.
                </p>

                {/* Newsletter Pill Form */}
                <form
                  onSubmit={handleSubscribe}
                  className="flex items-center rounded-full border border-[#C3C6D6] bg-white p-1 shadow-sm focus-within:ring-2 focus-within:ring-[#0040A1] dark:border-[#424654] dark:bg-[#191B23]"
                >
                  <Mail
                    size={17}
                    className="shrink-0 pl-3 pr-1.5 text-[#424654] dark:text-[#C3C6D6]"
                    style={{ boxSizing: "content-box" }}
                    aria-hidden="true"
                  />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    aria-label="Email address"
                    className="w-full min-w-0 border-0 bg-transparent px-1 py-2 text-[13px] text-[#191B23] outline-none placeholder:text-[#424654] dark:text-[#E1E2EC] dark:placeholder:text-[#8D90A0]"
                  />
                  <button
                    type="submit"
                    style={{ color: "#ffffff" }}
                    className="shrink-0 cursor-pointer rounded-full bg-[#0056D2] px-4 py-2 text-[13px] font-semibold tracking-[0.1px] text-white shadow-sm transition-colors duration-150 hover:bg-[#0040A1]"
                  >
                    Subscribe
                  </button>
                </form>

                {statusMessage && (
                  <p
                    className="text-[13px] font-medium text-[#15803D] dark:text-emerald-400"
                    role="status"
                  >
                    {statusMessage}
                  </p>
                )}

                {/* Learning Slogan */}
                <div className="relative mt-10 self-end pr-2 text-right">
                  <p className="font-serif text-[27px] italic text-[#102653] dark:text-[#E1E2EC] sm:text-[30px]">
                    Keep Learning,
                  </p>

                  <p className="mt-1 font-serif text-[27px] font-bold italic text-blue-600 dark:text-[#B2C5FF] sm:text-[30px]">
                    Keep Growing!
                  </p>

                  <div className="ml-auto mt-3 h-1 w-32 rotate-[-8deg] rounded-full bg-yellow-400" />

                  <span className="pointer-events-none absolute -right-2 -top-3 inline-flex h-7 w-7 items-center justify-center">
                    <span className="absolute h-5 w-5 animate-ping rounded-full bg-yellow-400/35" />
                    <Sparkles className="footer-sparkle-anim relative h-6 w-6 text-yellow-400 drop-shadow-[0_0_6px_rgba(250,204,21,0.6)]" />
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Copyright & Legal Bar */}
      <div className="relative z-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-4 sm:flex-row sm:px-6 lg:px-8">
          <p className="text-center text-[13px] leading-5 text-[#424654] dark:text-[#C3C6D6] sm:text-left">
            © {new Date().getFullYear()}{" "}
            <span className="font-semibold text-[#0056D2] dark:text-[#B2C5FF]">
              Astra Academy
            </span>
            . All rights reserved.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 pr-12 lg:pr-14">
            <Link
              to="/pricing"
              className="text-[13px] leading-5 text-[#424654] transition-colors hover:text-[#0040A1] dark:text-[#C3C6D6] dark:hover:text-[#B2C5FF]"
            >
              Privacy Policy
            </Link>
            <span className="text-[#C3C6D6] dark:text-[#424654]" aria-hidden="true">
              |
            </span>
            <Link
              to="/verify"
              className="text-[13px] leading-5 text-[#424654] transition-colors hover:text-[#0040A1] dark:text-[#C3C6D6] dark:hover:text-[#B2C5FF]"
            >
              Terms of Service
            </Link>
            <span className="text-[#C3C6D6] dark:text-[#424654]" aria-hidden="true">
              |
            </span>
            <a
              href="mailto:support@astra.edu"
              className="text-[13px] leading-5 text-[#424654] transition-colors hover:text-[#0040A1] dark:text-[#C3C6D6] dark:hover:text-[#B2C5FF]"
            >
              Support
            </a>

            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Scroll to top"
              style={{ color: "#0040A1" }}
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[#DAE2FF] text-[#0040A1] transition-colors duration-150 hover:bg-[#0040A1] hover:!text-white dark:bg-[#324575] dark:!text-[#B2C5FF] dark:hover:bg-[#0056D2] dark:hover:!text-white"
            >
              <ArrowUp size={16} />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}

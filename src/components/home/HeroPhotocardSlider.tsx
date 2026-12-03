"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";

export interface PhotocardItem {
  id: string;
  title: string;
  subtitle: string | null;
  tag: string;
  image_url: string | null;
  link_url: string | null;
}

const FALLBACK_CARDS: PhotocardItem[] = [
  {
    id: "fallback-1",
    title: "আজকের ডেইলি ফটোকার্ড: কোষ ও কোষের গঠন",
    subtitle:
      "মাইটোকন্ড্রিয়া (পাওয়ার হাউস) ও রাইবোজোম (প্রোটিন ফ্যাক্টরি) — JU D ইউনিটে প্রতি বছর এখান থেকে প্রশ্ন আসে!",
    tag: "★ ডেইলি বায়োলজি বুস্টার",
    image_url: null,
    link_url: "/free-exams",
  },
  {
    id: "fallback-2",
    title: "জাবি D ইউনিট এক্সাম স্ট্র্যাটেজি",
    subtitle:
      "প্রতিদিন চ্যাপ্টারভিত্তিক ক্লাস, নোট এবং লাইভ MCQ এক্সামের মাধ্যমে প্রস্তুতিকে শতভাগ গুছিয়ে নাও।",
    tag: "JU D ইউনিট গাইডলাইন",
    image_url: null,
    link_url: "/courses",
  },
];

export function HeroPhotocardSlider({ cards }: { cards: PhotocardItem[] }) {
  const items = cards.length > 0 ? cards : FALLBACK_CARDS;
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || items.length <= 1) return;
    const timer = setInterval(() => {
      setActive((prev) => (prev + 1) % items.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [paused, items.length]);

  const current = items[active] ?? items[0];

  const prevSlide = () =>
    setActive((prev) => (prev - 1 + items.length) % items.length);
  const nextSlide = () => setActive((prev) => (prev + 1) % items.length);

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="bg-white text-slate-900 rounded-3xl shadow-2xl border border-white/50 overflow-hidden max-w-md w-full mx-auto"
    >
      {/* Top Bar */}
      <div className="bg-[#0A2540] text-white px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#38B6FF]" />
          <span className="text-xs font-bold text-sky-100">
            RemEdu · ডেইলি ফটোকার্ড
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={prevSlide}
            aria-label="Previous photocard"
            className="h-7 w-7 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="text-[11px] font-bold text-sky-200 px-1">
            {active + 1}/{items.length}
          </span>
          <button
            type="button"
            onClick={nextSlide}
            aria-label="Next photocard"
            className="h-7 w-7 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Card Body */}
      <div className="p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-sky-50 text-[#0284C7] border border-sky-100 text-xs font-bold">
            <Sparkles className="h-3.5 w-3.5 text-[#38B6FF]" />
            {current.tag}
          </span>
        </div>

        {current.image_url ? (
          <div className="rounded-2xl overflow-hidden border border-sky-100 bg-slate-50">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={current.image_url}
              alt={current.title}
              className="w-full h-56 object-cover"
            />
          </div>
        ) : (
          <div className="rounded-2xl bg-gradient-to-br from-sky-50 via-white to-sky-100/70 border border-sky-200/80 p-5 min-h-[180px] flex flex-col justify-between gap-3">
            <h3 className="text-lg sm:text-xl font-bold text-[#0F3D6E] leading-snug">
              {current.title}
            </h3>
            {current.subtitle && (
              <p className="text-sm text-slate-700 leading-relaxed">
                {current.subtitle}
              </p>
            )}
          </div>
        )}

        {current.image_url && (
          <div className="space-y-1">
            <h3 className="font-bold text-[#0F3D6E] text-base">
              {current.title}
            </h3>
            {current.subtitle && (
              <p className="text-xs text-slate-600 line-clamp-2">
                {current.subtitle}
              </p>
            )}
          </div>
        )}

        {/* Dots + CTA */}
        <div className="flex items-center justify-between pt-1">
          <div className="flex items-center gap-1.5">
            {items.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                aria-label={`Slide ${idx + 1}`}
                onClick={() => setActive(idx)}
                className={`h-2 rounded-full transition-all ${
                  idx === active
                    ? "w-6 bg-[#38B6FF]"
                    : "w-2 bg-slate-200 hover:bg-sky-200"
                }`}
              />
            ))}
          </div>

          <Link
            href={current.link_url || "/free-exams"}
            className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-[#38B6FF] hover:bg-[#0284C7] text-white font-bold text-xs shadow-xs transition-colors"
          >
            বিস্তারিত দেখুন
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}

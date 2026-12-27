import React, { useEffect, useState } from "react";
import uin1 from "../assets/uin-1.jpg";
import uin2 from "../assets/uin-2.jpg";
import uin3 from "../assets/uin-3.jpg";
import uin4 from "../assets/uin-4.jpg";

const INTERVAL_MS = 6000;

const SLIDES = [
  {
    src: uin1,
    position: "object-[70%_center]",
    label: "Tugu & Gedung UIN Sunan Kalijaga",
  },
  {
    src: uin2,
    position: "object-center",
    label: "Masjid Sunan Kalijaga",
  },
  {
    src: uin3,
    position: "object-[50%_58%]",
    label: "Taman & Prasasti Kampus UIN",
  },
  {
    src: uin4,
    position: "object-center",
    label: "Monumen UIN Sunan Kalijaga Yogyakarta",
  },
];

export default function BackgroundSlideshow({ activeIndex, onChangeIndex }) {
  const [internalIndex, setInternalIndex] = useState(0);
  const currentIndex =
    typeof activeIndex === "number" ? activeIndex : internalIndex;

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (typeof onChangeIndex === "function") {
        onChangeIndex((prev) => (prev + 1) % SLIDES.length);
      } else {
        setInternalIndex((prev) => (prev + 1) % SLIDES.length);
      }
    }, INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [onChangeIndex, currentIndex]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#166347]"
    >
      {SLIDES.map((slide, idx) => {
        const isActive = idx === currentIndex;
        return (
          <img
            key={slide.label}
            src={slide.src}
            alt=""
            style={{
              transitionProperty: "opacity, transform",
              transitionDuration: isActive ? "1500ms, 7500ms" : "1500ms, 1500ms",
              transitionTimingFunction: "ease-in-out, ease-out",
            }}
            className={`absolute inset-0 h-full w-full object-cover ${slide.position} will-change-[opacity,transform] ${
              isActive ? "scale-[1.06] opacity-100" : "scale-100 opacity-0"
            }`}
          />
        );
      })}

      {/* Overlay hijau muda transparan agar semua foto UIN tetap jelas */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#1C7856]/60 via-[#2E956E]/45 to-[#166347]/65" />
      {/* Scrim gelap lokal lembut di kiri atas agar teks Hero tetap tajam */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_45%_at_18%_18%,rgba(11,53,39,0.55),transparent_70%)]" />
    </div>
  );
}

export const SLIDE_COUNT = SLIDES.length;
export const SLIDE_LABELS = SLIDES.map((s) => s.label);

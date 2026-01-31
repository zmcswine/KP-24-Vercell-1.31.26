"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";

export type CarouselImage = { src: string; alt: string; variant?: "banner" | "photo" };

type Props = {
  images?: CarouselImage[];
  autoPlayInterval?: number;
};

const DEFAULT_IMAGES: CarouselImage[] = [
  { src: "/images/kp-youtube-banner.png", alt: "KP YouTube Banner", variant: "banner" },
  { src: "/images/kp-confident.png", alt: "KP - Confident", variant: "photo" },
  { src: "/images/kp-fierce.png", alt: "KP - Fierce", variant: "photo" },
  { src: "/images/kp-silhouette.png", alt: "KP brand badge", variant: "photo" },
];

export default function ImageCarousel({ images, autoPlayInterval = 4500 }: Props) {
  const slides = useMemo(() => (images && images.length ? images : DEFAULT_IMAGES), [images]);
  const [index, setIndex] = useState(0);
  const startX = useRef<number | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  const clampIndex = (i: number) => {
    const n = slides.length || 1;
    return (i % n + n) % n;
  };

  const goNext = () => setIndex((i) => clampIndex(i + 1));
  const goPrev = () => setIndex((i) => clampIndex(i - 1));

  useEffect(() => {
    if (!autoPlayInterval || slides.length <= 1) return;
    const t = setInterval(goNext, autoPlayInterval);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoPlayInterval, slides.length]);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const onScroll = () => {
      const rect = el.getBoundingClientRect();
      const center = rect.top + rect.height / 2;
      const vh = window.innerHeight || 800;
      const delta = (center - vh / 2) / vh;
      const y = Math.max(-18, Math.min(18, delta * 22));
      el.style.setProperty("--kpParallaxY", `${y}px`);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const onTouchStart = (e: React.TouchEvent) => {
    startX.current = e.touches[0]?.clientX ?? null;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (startX.current == null) return;
    const endX = e.changedTouches[0]?.clientX ?? startX.current;
    const dx = endX - startX.current;
    startX.current = null;
    if (Math.abs(dx) < 40) return;
    if (dx < 0) goNext();
    else goPrev();
  };

  const current = slides[index] ?? slides[0];

  return (
    <div className="kpCarouselWrap" ref={wrapRef}>
      <div className="kpCarouselGlow" aria-hidden="true" />
      <div
        className={`kpCarouselViewport ${current?.variant === "banner" ? "kpSlideBanner" : ""}`}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        style={{ position: "relative" }}
      >
        <div style={{ position: "relative", width: "100%", aspectRatio: "16/9" }}>
          <Image
            src={current?.src || "/images/kp-youtube-banner.png"}
            alt={current?.alt || "KP image"}
            fill
            priority
            sizes="(max-width: 768px) 100vw, 900px"
            style={{ objectFit: current?.variant === "banner" ? "cover" : "contain" }}
          />
        </div>

        <button
          type="button"
          aria-label="Previous image"
          onClick={goPrev}
          style={{
            position: "absolute",
            left: 12,
            top: "50%",
            transform: "translateY(-50%)",
            zIndex: 3,
            borderRadius: 999,
            border: "1px solid rgba(255,255,255,0.18)",
            background: "rgba(0,0,0,0.40)",
            padding: "10px 12px",
            cursor: "pointer",
          }}
        >
          ◀
        </button>

        <button
          type="button"
          aria-label="Next image"
          onClick={goNext}
          style={{
            position: "absolute",
            right: 12,
            top: "50%",
            transform: "translateY(-50%)",
            zIndex: 3,
            borderRadius: 999,
            border: "1px solid rgba(255,255,255,0.18)",
            background: "rgba(0,0,0,0.40)",
            padding: "10px 12px",
            cursor: "pointer",
          }}
        >
          ▶
        </button>

        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 10,
            display: "flex",
            justifyContent: "center",
            gap: 8,
            zIndex: 3,
          }}
        >
          {slides.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Go to image ${i + 1}`}
              onClick={() => setIndex(i)}
              style={{
                width: 10,
                height: 10,
                borderRadius: 999,
                border: "1px solid rgba(255,255,255,0.25)",
                background: i === index ? "rgba(255,79,216,0.85)" : "rgba(255,255,255,0.22)",
                cursor: "pointer",
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

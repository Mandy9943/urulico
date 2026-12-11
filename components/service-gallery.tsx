"use client";

import AdPlaceholder from "@/components/AdPlaceholder";
import { cn } from "@/lib/utils";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";

interface Props {
  images: string[];
  title: string;
  icon: string;
}

/** Swipeable on phones (scroll-snap), arrows and thumbnails on desktop. */
export default function ServiceGallery({ images, title, icon }: Props) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);

  if (images.length === 0) {
    return (
      <div className="aspect-[4/3] overflow-hidden rounded-3xl border">
        <AdPlaceholder title={title} icon={icon} />
      </div>
    );
  }

  const goTo = (index: number) => {
    const track = trackRef.current;
    if (!track) return;
    const target = (index + images.length) % images.length;
    track.scrollTo({ left: target * track.clientWidth, behavior: "smooth" });
  };

  const onScroll = () => {
    const track = trackRef.current;
    if (!track) return;
    setCurrent(Math.round(track.scrollLeft / track.clientWidth));
  };

  return (
    <div className="space-y-3">
      <div className="group relative overflow-hidden rounded-3xl border bg-card">
        <div
          ref={trackRef}
          onScroll={onScroll}
          className="scrollbar-none flex aspect-[4/3] snap-x snap-mandatory overflow-x-auto"
        >
          {images.map((src, index) => (
            <div key={`${index}-${src}`} className="relative h-full w-full shrink-0 snap-center">
              <Image
                src={src}
                alt={`${title} — foto ${index + 1}`}
                fill
                priority={index === 0}
                sizes="(max-width: 1024px) 100vw, 60vw"
                className="object-contain"
              />
            </div>
          ))}
        </div>

        {images.length > 1 && (
          <>
            <span className="absolute bottom-3 right-3 rounded-full bg-background/80 px-2.5 py-1 text-xs font-medium backdrop-blur">
              {current + 1} / {images.length}
            </span>
            <GalleryArrow side="left" onClick={() => goTo(current - 1)} />
            <GalleryArrow side="right" onClick={() => goTo(current + 1)} />
          </>
        )}
      </div>

      {images.length > 1 && (
        <div className="scrollbar-none flex gap-2 overflow-x-auto">
          {images.map((src, index) => (
            <button
              key={`${index}-${src}`}
              type="button"
              onClick={() => goTo(index)}
              aria-label={`Ver foto ${index + 1}`}
              aria-current={index === current}
              className={cn(
                "relative h-16 w-20 shrink-0 overflow-hidden rounded-xl border-2 transition",
                index === current
                  ? "border-primary"
                  : "border-transparent opacity-60 hover:opacity-100"
              )}
            >
              <Image src={src} alt="" fill sizes="80px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function GalleryArrow({
  side,
  onClick,
}: {
  side: "left" | "right";
  onClick: () => void;
}) {
  const Icon = side === "left" ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={side === "left" ? "Foto anterior" : "Foto siguiente"}
      className={cn(
        "absolute top-1/2 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-background/80 opacity-0 backdrop-blur transition hover:bg-background group-hover:opacity-100 focus-visible:opacity-100 md:flex",
        side === "left" ? "left-3" : "right-3"
      )}
    >
      <Icon className="h-5 w-5" />
    </button>
  );
}

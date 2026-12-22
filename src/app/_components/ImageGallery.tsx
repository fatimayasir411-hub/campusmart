"use client";
// Big photo with clickable thumbnails to switch between photos
import { useState } from "react";
import Image from "next/image";

export default function ImageGallery({ images, title }: { images: { id: number; url: string }[]; title: string }) {
  const [current, setCurrent] = useState(0);
  const list = images.length ? images : [{ id: 0, url: "/placeholder.png" }];
  return (
    <div>
      <div className="glass relative aspect-square overflow-hidden bg-white/90">
        <Image src={list[current].url} alt={`${title} photo ${current + 1}`} fill priority className="object-contain p-6" sizes="(max-width: 768px) 100vw, 50vw" />
      </div>
      {list.length > 1 && (
        <div className="mt-3 flex gap-2">
          {list.map((img, i) => (
            <button key={img.id} type="button" onClick={() => setCurrent(i)} aria-label={`Show photo ${i + 1}`} aria-pressed={i === current}
              className={`relative h-16 w-16 overflow-hidden rounded-xl border-2 bg-white/90 ${i === current ? "border-sky-400" : "border-transparent opacity-60"}`}>
              <Image src={img.url} alt="" fill className="object-contain p-1" sizes="64px" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

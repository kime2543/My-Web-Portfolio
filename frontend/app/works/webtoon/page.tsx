"use client"

import { GalleryGrid } from "@/components/gallery-grid"

export default function WebtoonPage() {
  return (
    <div className="mx-auto max-w-7xl">
      <GalleryGrid category="webtoon" categoryLabel="웹툰" />
    </div>
  )
}

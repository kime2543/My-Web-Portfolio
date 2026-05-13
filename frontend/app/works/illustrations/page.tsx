"use client"

import { GalleryGrid } from "@/components/gallery-grid"

export default function IllustrationsPage() {
  return (
    <div className="mx-auto max-w-7xl">
      <GalleryGrid category="illustrations" categoryLabel="일러스트" />
    </div>
  )
}

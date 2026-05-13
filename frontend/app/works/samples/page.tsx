"use client"

import { GalleryGrid } from "@/components/gallery-grid"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export default function SamplesPage() {
  return (
    <div className="mx-auto max-w-7xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-foreground">파트별 샘플</h1>
      </div>
      
      <Tabs defaultValue="conti" className="w-full">
        <TabsList className="mb-8 w-auto justify-start border-b border-border bg-transparent p-0 flex gap-4 h-auto">
          <TabsTrigger
            value="conti"
            className="rounded-none border-b-2 border-transparent px-2 py-3 text-base font-medium data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=shadow-none]"
          >
            콘티
          </TabsTrigger>
          <TabsTrigger
            value="lineart"
            className="rounded-none border-b-2 border-transparent px-2 py-3 text-base font-medium data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=shadow-none]"
          >
            선화
          </TabsTrigger>
          <TabsTrigger
            value="color"
            className="rounded-none border-b-2 border-transparent px-2 py-3 text-base font-medium data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=shadow-none]"
          >
            후보정&채색
          </TabsTrigger>
        </TabsList>
        <TabsContent value="conti" className="mt-0">
          <GalleryGrid category="conti" categoryLabel="콘티" hideTitle />
        </TabsContent>
        <TabsContent value="lineart" className="mt-0">
          <GalleryGrid category="lineart" categoryLabel="선화" hideTitle />
        </TabsContent>
        <TabsContent value="color" className="mt-0">
          <GalleryGrid category="color" categoryLabel="후보정&채색" hideTitle />
        </TabsContent>
      </Tabs>
    </div>
  )
}

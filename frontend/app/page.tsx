"use client"

import { useState, useRef } from "react"
import Link from "next/link"
import Image from "next/image"
import { User, ImageIcon, Mail, ArrowRight, Upload, Save, X, Edit2 } from "lucide-react"
import { useAdmin } from "@/lib/admin-context"
import { useData } from "@/lib/data-store"
import { Button } from "@/components/ui/button"
import { fileToBase64 } from "@/lib/utils"
// import stampImg from "@/scr/assets/01.webp"

export default function HomePage() {
  const { isAdmin } = useAdmin()
  const { banner, updateBanner } = useData()
  const [isEditingBanner, setIsEditingBanner] = useState(false)
  const [previewBanner, setPreviewBanner] = useState(banner.image)
  const bannerInputRef = useRef<HTMLInputElement>(null)

  const handleBannerChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const base64 = await fileToBase64(file)
      setPreviewBanner(base64)
    }
  }
  const handleSaveBanner = () => {
    updateBanner({ image: previewBanner })
    setIsEditingBanner(false)
  }

  const handleCancelBanner = () => {
    setPreviewBanner(banner.image)
    setIsEditingBanner(false)
  }

  return (
    <div className="mx-auto max-w-5xl relative">
      {/* Newspaper-style Header */}
      <div className="mb-8 border-b-4 border-double border-foreground pb-4 text-center">
        <h1 className="mt-2 font-serif text-5xl font-bold tracking-tight text-foreground md:text-6xl px-8">
          PORTFOLIO
        </h1>
        <p className="mt-2 font-serif text-sm text-muted-foreground">
          Webtoon &amp; Manga &amp; Illustration
        </p>
        <div className="mt-4 flex items-center justify-center gap-4 font-serif text-xs text-muted-foreground">
          <span>Vol. 1</span>
          <span className="h-1 w-1 rounded-full bg-muted-foreground" />
          <span>{new Date().toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
          <span className="h-1 w-1 rounded-full bg-muted-foreground" />
          <span>Edition 1</span>
        </div>
      </div>

      {/* Banner Section */}
      <div className="mb-10">
        {isEditingBanner ? (
          <div className="space-y-4">
            <div
              className="relative flex h-[200px] w-full cursor-pointer items-center justify-center overflow-hidden border-2 border-dashed border-border bg-muted transition-colors hover:border-primary md:h-[300px]"
              onClick={() => bannerInputRef.current?.click()}
              style={{ maxWidth: "1920px", aspectRatio: "1920/600" }}
            >
              {previewBanner ? (
                <Image
                  src={previewBanner}
                  alt="Banner"
                  fill
                  className="object-cover"
                />
              ) : (
                <div className="text-center">
                  <Upload className="mx-auto h-10 w-10 text-muted-foreground" />
                  <span className="mt-2 block font-serif text-sm text-muted-foreground">
                    배너 이미지 업로드 (1920 x 600px)
                  </span>
                </div>
              )}
            </div>
            <input
              ref={bannerInputRef}
              type="file"
              accept="image/*"
              onChange={handleBannerChange}
              className="hidden"
            />
            <div className="flex gap-2">
              <Button onClick={handleSaveBanner} className="gap-2">
                <Save className="h-4 w-4" />
                저장
              </Button>
              <Button variant="outline" onClick={handleCancelBanner} className="gap-2">
                <X className="h-4 w-4" />
                취소
              </Button>
            </div>
          </div>
        ) : (
          <div className="relative">
            <div
              className="relative flex h-[180px] w-full items-center justify-center overflow-hidden border border-border bg-muted md:h-[250px]"
              style={{ maxWidth: "1920px", aspectRatio: "1920/600" }}
            >
              {banner.image ? (
                <Image
                  src={banner.image}
                  alt="Banner"
                  fill
                  className="object-cover"
                />
              ) : (
                <div className="text-center text-muted-foreground">
                  <ImageIcon className="mx-auto h-12 w-12" />
                  <p className="mt-2 font-serif text-sm">Featured Image</p>
                </div>
              )}
            </div>
            {isAdmin && (
              <Button
                variant="secondary"
                size="sm"
                className="absolute right-3 top-3 gap-2 font-serif text-xs"
                onClick={() => setIsEditingBanner(true)}
              >
                <Edit2 className="h-3 w-3" />
                Edit
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Section Divider */}
      <div className="mb-8 flex items-center gap-4">
        <div className="h-px flex-1 bg-border" />
        <span className="font-serif text-xs uppercase tracking-widest text-muted-foreground">Sections</span>
        <div className="h-px flex-1 bg-border" />
      </div>

      {/* Quick Links - Newspaper Column Style */}
      <div className="grid gap-6 md:grid-cols-3">
        <Link
          href="/profile"
          className="group border border-border bg-card p-5 transition-all hover:border-primary hover:shadow-md"
        >
          <div className="mb-3 flex items-center gap-2">
            <User className="h-4 w-4 text-primary" />
            <span className="font-serif text-xs uppercase tracking-wider text-muted-foreground">Section A</span>
          </div>
          <h2 className="mb-2 font-serif text-xl font-semibold text-card-foreground">프로필</h2>
          <p className="mb-4 font-serif text-sm leading-relaxed text-muted-foreground">
            작가 소개와 AI 챗봇을 통해 더 많은 이야기를 만나보세요.
          </p>
          <div className="flex items-center font-serif text-sm font-medium text-primary">
            <span>Read More</span>
            <ArrowRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-1" />
          </div>
        </Link>

        <Link
          href="/works/illustrations"
          className="group border border-border bg-card p-5 transition-all hover:border-primary hover:shadow-md"
        >
          <div className="mb-3 flex items-center gap-2">
            <ImageIcon className="h-4 w-4 text-primary" />
            <span className="font-serif text-xs uppercase tracking-wider text-muted-foreground">Section B</span>
          </div>
          <h2 className="mb-2 font-serif text-xl font-semibold text-card-foreground">작품</h2>
          <p className="mb-4 font-serif text-sm leading-relaxed text-muted-foreground">
            일러스트, 웹툰, 출판 등 다양한 작품을 감상하세요.
          </p>
          <div className="flex items-center font-serif text-sm font-medium text-primary">
            <span>Read More</span>
            <ArrowRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-1" />
          </div>
        </Link>

        <Link
          href="/inquiry"
          className="group border border-border bg-card p-5 transition-all hover:border-primary hover:shadow-md"
        >
          <div className="mb-3 flex items-center gap-2">
            <Mail className="h-4 w-4 text-primary" />
            <span className="font-serif text-xs uppercase tracking-wider text-muted-foreground">Section C</span>
          </div>
          <h2 className="mb-2 font-serif text-xl font-semibold text-card-foreground">문의</h2>
          <p className="mb-4 font-serif text-sm leading-relaxed text-muted-foreground">
            작업 의뢰나 문의사항을 남겨주세요.
          </p>
          <div className="flex items-center font-serif text-sm font-medium text-primary">
            <span>Read More</span>
            <ArrowRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-1" />
          </div>
        </Link>
      </div>

      {/* Footer Note */}
      <div className="mt-12 border-t border-border pt-6 text-center">
        <p className="font-serif text-xs text-muted-foreground">
          Thank you for visiting. More stories await.
        </p>
      </div>
    </div>
  )
}

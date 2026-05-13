"use client"

import { useState, useEffect, useCallback } from "react"
import Image from "next/image"
import { useData, type Post } from "@/lib/data-store"
import { useAdmin } from "@/lib/admin-context"
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Trash2, ChevronLeft, ChevronRight, X, Image as ImageIcon } from "lucide-react"

interface PublishingModalProps {
  post: Post
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function PublishingModal({ post, open, onOpenChange }: PublishingModalProps) {
  const { isAdmin } = useAdmin()
  const { deletePost } = useData()
  const [currentImageIndex, setCurrentImageIndex] = useState(0)

  const images = post.images.length > 0 ? post.images : [post.thumbnail].filter(Boolean)

  const handleDelete = () => {
    if (confirm("정말로 이 게시물을 삭제하시겠습니까?")) {
      deletePost(post.id)
      onOpenChange(false)
    }
  }

  // 페이지 인덱스 보정 (항상 짝수로 유지하여 왼쪽 페이지로)
  useEffect(() => {
    if (currentImageIndex % 2 !== 0) {
      setCurrentImageIndex(curr => Math.max(0, curr - 1))
    }
  }, [currentImageIndex])

  const nextImage = useCallback(() => {
    setCurrentImageIndex((prev) => {
      const nextIdx = prev + 2
      return nextIdx >= images.length ? prev : nextIdx
    })
  }, [images.length])

  const prevImage = useCallback(() => {
    setCurrentImageIndex((prev) => Math.max(prev - 2, 0))
  }, [])

  // Add keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!open) return
      if (e.key === "ArrowRight") nextImage()
      if (e.key === "ArrowLeft") prevImage()
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [open, nextImage, prevImage])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent 
        className="sm:max-w-[1500px] w-[95vw] h-[85vh] lg:h-[900px] p-0 rounded-xl overflow-hidden bg-primary border border-primary flex flex-col shadow-2xl"
        showCloseButton={false}
      >
        <DialogTitle className="sr-only">{post.title} 미리보기</DialogTitle>
        <DialogDescription className="sr-only">웹 출판만화 뷰어 모달창입니다.</DialogDescription>
        
        {/* Top Navigation Bar */}
        <div className="absolute top-0 left-0 w-full h-14 bg-primary/95 flex items-center justify-between px-4 z-50 shadow-sm border-b border-white/20 backdrop-blur-md">
          <div className="flex items-center text-white flex-1 gap-3">
            <span className="font-semibold text-lg truncate">{post.title}</span>
            {post.genre && (
              <span className="inline-flex items-center rounded-full bg-white px-2 py-0.5 text-xs font-bold text-primary border border-white/20">
                {post.genre}
              </span>
            )}
          </div>
          
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onOpenChange(false)}
              className="text-white/80 hover:bg-white/20 hover:text-white"
            >
              <X className="h-6 w-6" />
            </Button>
          </div>
        </div>

        {/* Main Viewer Area */}
        <div className="flex-1 relative flex items-center justify-center bg-primary/95 overflow-hidden select-none touch-none mt-14">
          {images.length > 0 ? (
            <>
              {/* Two-page Image Container */}
              <div className="relative w-full h-full max-w-[1700px] flex items-center justify-center p-8 gap-1">
                {/* Left Page */}
                <div className="relative w-1/2 h-full flex items-center justify-end bg-white shadow-2xl rounded-l-sm overflow-hidden border border-zinc-200/50">
                  <Image
                    src={images[currentImageIndex]}
                    alt={`${post.title} - ${currentImageIndex + 1}`}
                    fill
                    className="object-contain object-right"
                    priority
                  />
                  {/* Book spine shadow effect */}
                  <div className="absolute right-0 top-0 w-8 h-full bg-gradient-to-l from-black/10 to-transparent z-10 pointer-events-none"></div>
                </div>

                {/* Right Page */}
                <div className="relative w-1/2 h-full flex items-center justify-start bg-white shadow-2xl rounded-r-sm overflow-hidden border border-zinc-200/50">
                  {currentImageIndex + 1 < images.length ? (
                    <>
                      <Image
                        src={images[currentImageIndex + 1]}
                        alt={`${post.title} - ${currentImageIndex + 2}`}
                        fill
                        className="object-contain object-left"
                        priority
                      />
                      {/* Book spine shadow effect */}
                      <div className="absolute left-0 top-0 w-8 h-full bg-gradient-to-r from-black/10 to-transparent z-10 pointer-events-none"></div>
                    </>
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-zinc-50">
                      <p className="text-zinc-400 text-sm">마지막 페이지입니다.</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Clickable Navigation Areas */}
              <div 
                className="absolute top-0 left-0 w-1/2 h-full cursor-pointer z-10 flex items-center group/left px-4 sm:px-12"
                onClick={prevImage}
              >
                <div className="opacity-0 group-hover/left:opacity-100 transition-opacity bg-black/50 p-4 rounded-full text-white backdrop-blur-sm">
                  <ChevronLeft className="h-8 w-8" />
                </div>
              </div>
              
              <div 
                className="absolute top-0 right-0 w-1/2 h-full cursor-pointer z-10 flex items-center justify-end group/right px-4 sm:px-12"
                onClick={nextImage}
              >
                <div className="opacity-0 group-hover/right:opacity-100 transition-opacity bg-black/50 p-4 rounded-full text-white backdrop-blur-sm">
                  <ChevronRight className="h-8 w-8" />
                </div>
              </div>

              {/* Bottom Page Indicator */}
              <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex items-center gap-4">
                <div className="bg-black/60 px-4 py-1.5 rounded-full text-white backdrop-blur-md text-sm tracking-widest font-medium shadow-md">
                  {currentImageIndex + 1} - {Math.min(currentImageIndex + 2, images.length)} / {images.length}
                </div>
                {isAdmin && (
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={handleDelete}
                    className="gap-2 rounded-full shadow-md backdrop-blur-md"
                  >
                    <Trash2 className="h-4 w-4" />
                    삭제
                  </Button>
                )}
              </div>
            </>
          ) : (
            <div className="text-center text-zinc-400">
              <ImageIcon className="mx-auto h-16 w-16 opacity-50 mb-4" />
              <p>이미지 없음</p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}

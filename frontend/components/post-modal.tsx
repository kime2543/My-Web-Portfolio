"use client"

import { useState } from "react"
import Image from "next/image"
import { useData, type Post } from "@/lib/data-store"
import { useAdmin } from "@/lib/admin-context"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Trash2, ChevronLeft, ChevronRight, Image as ImageIcon } from "lucide-react"
import { format } from "date-fns"
import { ko } from "date-fns/locale"
import { cn } from "@/lib/utils"

interface PostModalProps {
  post: Post
  open: boolean
  onOpenChange: (open: boolean) => void
  onPostChange?: (post: Post) => void
}

export function PostModal({ post, open, onOpenChange, onPostChange }: PostModalProps) {
  const { isAdmin } = useAdmin()
  const { posts, deletePost } = useData()
  const [currentImageIndex, setCurrentImageIndex] = useState(0)

  const images = post.images.length > 0 ? post.images : [post.thumbnail].filter(Boolean)

  const categoryPosts = posts.filter(p => p.category === post.category)
  const currentIndex = categoryPosts.findIndex(p => p.id === post.id)
  
  const prevIndex = (currentIndex - 1 + categoryPosts.length) % categoryPosts.length
  const nextIndex = (currentIndex + 1) % categoryPosts.length

  const prevPost = categoryPosts.length > 1 ? categoryPosts[prevIndex] : null
  const nextPost = categoryPosts.length > 1 ? categoryPosts[nextIndex] : null

  const handlePrevPost = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (prevPost && onPostChange) {
      setCurrentImageIndex(0)
      onPostChange(prevPost)
    }
  }

  const handleNextPost = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (nextPost && onPostChange) {
      setCurrentImageIndex(0)
      onPostChange(nextPost)
    }
  }

  const handleDelete = () => {
    if (confirm("정말로 이 게시물을 삭제하시겠습니까?")) {
      deletePost(post.id)
      onOpenChange(false)
    }
  }

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % images.length)
  }

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length)
  }

  const isSampleCategory = ["conti", "lineart", "color"].includes(post.category)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent 
        className={cn(
          "max-h-[90vh] overflow-hidden p-0",
          isSampleCategory ? "bg-background" : "bg-primary text-white border-primary",
          post.category === "illustrations" 
            ? "sm:max-w-[1500px] w-[95vw] h-[90vh] lg:h-[1000px]" 
            : "sm:max-w-4xl"
        )}
      >
        <div className="flex h-full flex-col lg:flex-row relative">

          {/* Image Section */}
          <div className={cn(
            "relative flex min-h-[300px] flex-1 items-center justify-center lg:min-h-[500px]",
            isSampleCategory ? "bg-zinc-50 dark:bg-zinc-900" : "bg-primary/10"
          )}>
            {images.length > 0 && images[0] ? (
              <>
                <Image
                  src={images[currentImageIndex]}
                  alt={post.title}
                  fill
                  className="object-contain"
                />
                {images.length > 1 && (
                  <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center justify-center gap-4 rounded-full bg-background/80 px-4 py-2 text-foreground shadow-sm">
                    <button
                      onClick={prevImage}
                      className="p-1 transition-colors hover:text-primary"
                      aria-label="Previous image"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <span className="text-sm font-medium">
                      {currentImageIndex + 1} / {images.length}
                    </span>
                    <button
                      onClick={nextImage}
                      className="p-1 transition-colors hover:text-primary"
                      aria-label="Next image"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center text-muted-foreground">
                <ImageIcon className="mx-auto h-16 w-16 opacity-50" />
                <p className="mt-2">이미지 없음</p>
              </div>
            )}
          </div>

          {/* Content Section */}
          <div className={cn(
            "flex w-full flex-col lg:w-[360px]",
            isSampleCategory ? "bg-background" : "bg-primary text-white"
          )}>
            <DialogHeader className={cn(
              "border-b p-4",
              isSampleCategory ? "border-border" : "border-white/20"
            )}>
              <div className="flex items-start justify-between">
                <div>
                  <DialogTitle className={cn("text-lg", isSampleCategory ? "" : "text-white")}>{post.title}</DialogTitle>
                  <DialogDescription className="sr-only">
                    작품 상세 보기
                  </DialogDescription>
                  <div className="mt-1 flex flex-wrap items-center gap-2">
                    <p className={cn("text-sm", isSampleCategory ? "text-muted-foreground" : "text-white/80")}>
                      {format(post.createdAt, "PPP", { locale: ko })}
                    </p>
                    {post.category !== "illustrations" && post.genre && (
                      <span className={cn(
                        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-bold border",
                        isSampleCategory 
                          ? "bg-primary/10 text-primary border-primary/20" 
                          : "bg-white text-primary border-white/20"
                      )}>
                        {post.genre}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </DialogHeader>

            {/* Description */}
            <div className="flex-1 overflow-y-auto p-4 flex flex-col">
              <p className={cn(
                "whitespace-pre-wrap text-sm flex-1",
                isSampleCategory ? "text-muted-foreground" : "text-white/90"
              )}>{post.description}</p>
            </div>

            {/* Navigate Next/Prev Post Arrows inside Description Panel */}
            {onPostChange && (
              <div className={cn(
                "mt-auto flex items-center justify-between border-t p-4 gap-2",
                isSampleCategory ? "border-border" : "border-white/20"
              )}>
                <Button
                  onClick={handlePrevPost}
                  disabled={!prevPost}
                  variant={isSampleCategory ? "outline" : "secondary"}
                  className="flex-1 justify-center gap-2"
                >
                  <ChevronLeft className="h-4 w-4" />
                  이전 작품
                </Button>

                <Button
                  onClick={handleNextPost}
                  disabled={!nextPost}
                  variant={isSampleCategory ? "outline" : "secondary"}
                  className="flex-1 justify-center gap-2"
                >
                  다음 작품
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            )}

            {/* Admin Delete Action */}
            {isAdmin && (
              <div className={cn(
                "flex justify-end p-4 border-t",
                onPostChange ? "pt-4" : "",
                isSampleCategory ? "border-border" : "border-white/20"
              )}>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={handleDelete}
                  className="gap-2 w-full sm:w-auto"
                >
                  <Trash2 className="h-4 w-4" />
                  게시물 삭제
                </Button>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

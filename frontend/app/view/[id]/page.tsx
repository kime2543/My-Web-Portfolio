"use client"

import { useAdmin } from "@/lib/admin-context"
import { useData } from "@/lib/data-store"
import { notFound, useRouter } from "next/navigation"
import Image from "next/image"
import { ImageIcon, ChevronLeft, ChevronRight, Share2, Heart, MessageCircle, Trash2, Edit } from "lucide-react"
import { Button } from "@/components/ui/button"
import { format } from "date-fns"
import { ko } from "date-fns/locale"
import { use, useState } from "react"
import { PostEditModal } from "@/components/post-edit-modal"

export default function WebtoonViewer({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter()
  const { id } = use(params)
  const { posts, deletePost, updatePost, isInitialized } = useData()
  const { isAdmin } = useAdmin()
  const [isEditing, setIsEditing] = useState(false)
  
  const post = posts.find((p) => p.id === id)

  if (!isInitialized) {
    return <div className="flex h-screen items-center justify-center bg-background"><div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" /></div>
  }

  if (!post) {
    notFound()
  }

  const categoryPosts = posts.filter(p => p.category === post.category)
  const currentIndex = categoryPosts.findIndex(p => p.id === post.id)
  
  // Wrap-around navigation
  const prevIndex = (currentIndex - 1 + categoryPosts.length) % categoryPosts.length
  const nextIndex = (currentIndex + 1) % categoryPosts.length

  const prevPost = categoryPosts.length > 1 ? categoryPosts[prevIndex] : null
  const nextPost = categoryPosts.length > 1 ? categoryPosts[nextIndex] : null

  const getCategoryLabel = (category: string) => {
    switch (category) {
      case "webtoon": return "웹툰"
      case "samples": return "샘플"
      case "conti": return "콘티"
      case "lineart": return "선화"
      case "color": return "채색"
      default: return "작품"
    }
  }

  const handleDelete = () => {
    if (confirm("정말로 이 게시물을 삭제하시겠습니까?")) {
      deletePost(post.id)
      router.back()
    }
  }

  const isSampleCategory = ["conti", "lineart", "color", "webtoon"].includes(post.category)
  const images = post.images.length > 0 ? post.images : [post.thumbnail].filter(Boolean)

  const theme = {
    root: isSampleCategory ? "flex min-h-screen flex-col bg-background" : "flex min-h-screen flex-col bg-primary text-white",
    header: isSampleCategory ? "sticky top-0 z-50 flex h-14 items-center justify-between border-b bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/60" : "sticky top-0 z-50 flex h-14 items-center justify-between border-b border-white/20 bg-primary/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-primary/80",
    button: isSampleCategory ? "" : "text-white/80 hover:bg-white/20 hover:text-white",
    editBtn: isSampleCategory ? "text-primary hover:bg-primary/10 hover:text-primary" : "text-white hover:bg-white/20 hover:text-white",
    deleteBtn: isSampleCategory ? "text-destructive hover:bg-destructive/10 hover:text-destructive" : "text-red-300 hover:bg-red-400/20 hover:text-red-200",
    date: isSampleCategory ? "text-sm text-muted-foreground" : "text-sm text-white/80",
    genre: isSampleCategory ? "inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary border border-primary/20" : "inline-flex items-center rounded-full bg-white px-3 py-1 text-xs font-bold text-primary border border-white/20",
    desc: isSampleCategory ? "mt-6 text-base text-muted-foreground whitespace-pre-wrap" : "mt-6 text-base text-white/90 whitespace-pre-wrap",
    viewer: isSampleCategory ? "mx-auto flex w-full max-w-[740px] flex-col items-center border-t bg-zinc-50/50 dark:bg-zinc-900/50 pb-20" : "mx-auto flex w-full max-w-[740px] flex-col items-center border-t border-white/10 bg-primary/90 pb-20",
    empty: isSampleCategory ? "py-32 text-center text-muted-foreground" : "py-32 text-center text-white/60",
    navBtn: isSampleCategory 
      ? "fixed top-1/2 z-40 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-background/60 text-foreground shadow-md backdrop-blur transition-all sm:h-16 sm:w-16 disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-background/60 disabled:hover:scale-100 hover:bg-background hover:scale-110" 
      : "fixed top-1/2 z-40 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-black/20 text-white shadow-md backdrop-blur transition-all sm:h-16 sm:w-16 disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-black/20 disabled:hover:scale-100 hover:bg-black/40 hover:scale-110"
  }

  return (
    <div className={theme.root}>
      {/* Top Header */}
      <header className={theme.header}>
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()} className={theme.button}>
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <span className="font-semibold">{post.title}</span>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" className={theme.button}>
            <Share2 className="h-4 w-4" />
          </Button>
        </div>
      </header>

      {/* Navigation Arrows */}
      <button
        onClick={() => prevPost && router.push(`/view/${prevPost.id}`)}
        disabled={!prevPost}
        className={`${theme.navBtn} left-4 sm:left-8`}
        aria-label="이전 게시물"
        title="이전 게시물"
      >
        <ChevronLeft className="h-6 w-6 sm:h-8 sm:w-8" />
      </button>

      <button
        onClick={() => nextPost && router.push(`/view/${nextPost.id}`)}
        disabled={!nextPost}
        className={`${theme.navBtn} right-4 sm:right-8`}
        aria-label="다음 게시물"
        title="다음 게시물"
      >
        <ChevronRight className="h-6 w-6 sm:h-8 sm:w-8" />
      </button>

      {/* Main Content Area */}
      <main className="flex-1">
        {/* Title Section */}
        <div className="mx-auto max-w-[740px] px-4 py-8 text-center sm:py-12">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{post.title}</h1>
          <div className="mt-4 flex flex-col items-center justify-center gap-2">
            <span className={theme.date}>{format(post.createdAt, "PPP", { locale: ko })}</span>
            {post.genre && (
              <span className={theme.genre}>
                {post.genre}
              </span>
            )}
          </div>
          {post.description && (
            <p className={theme.desc}>{post.description}</p>
          )}
        </div>

        {/* Image Viewer Section */}
        <div className={theme.viewer}>
          {images.length > 0 ? (
            images.map((image, i) => (
              <div key={i} className="relative w-full">
                <Image 
                  src={image} 
                  alt={`${post.title} page ${i + 1}`}
                  width={740}
                  height={1000}
                  className="h-auto w-full object-contain"
                  priority={i === 0}
                />
              </div>
            ))
          ) : (
            <div className={theme.empty}>
              <ImageIcon className="mx-auto mb-4 h-16 w-16 opacity-50" />
              <p>등록된 이미지가 없습니다.</p>
            </div>
          )}

          {/* Admin Controls */}
          {isAdmin && (
            <div className="mt-12 flex w-full justify-end gap-2 px-4">
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => setIsEditing(true)}
                className="gap-2 text-foreground"
              >
                <Edit className="h-4 w-4" />
                수정
              </Button>
              <Button 
                variant="destructive" 
                size="sm" 
                onClick={handleDelete}
                className="gap-2"
              >
                <Trash2 className="h-4 w-4" />
                삭제
              </Button>
            </div>
          )}
        </div>
      </main>

      {isEditing && (
        <PostEditModal
          post={post}
          categoryLabel={getCategoryLabel(post.category)}
          open={isEditing}
          onOpenChange={setIsEditing}
        />
      )}
    </div>
  )
}

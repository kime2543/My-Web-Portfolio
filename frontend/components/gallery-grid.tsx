"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { useData, type Post } from "@/lib/data-store"
import { useAdmin } from "@/lib/admin-context"
import { PostModal } from "@/components/post-modal"
import { PublishingModal } from "@/components/publishing-modal"
import { SampleModal } from "@/components/sample-modal"
import { PostUploadModal } from "@/components/post-upload-modal"
import { PostEditModal } from "@/components/post-edit-modal"
import { Image as ImageIcon, Trash2, Edit } from "lucide-react"

interface GalleryGridProps {
  category: string
  categoryLabel: string
  hideTitle?: boolean
}

export function GalleryGrid({ category, categoryLabel, hideTitle }: GalleryGridProps) {
  const { isAdmin } = useAdmin()
  const { getPostsByCategory, deletePost } = useData()
  const router = useRouter()
  const [selectedPost, setSelectedPost] = useState<Post | null>(null)
  const [editingPost, setEditingPost] = useState<Post | null>(null)
  
  const isSampleCategory = ["conti", "lineart", "color"].includes(category)
  
  const posts = getPostsByCategory(category)

  return (
    <div>
      {!hideTitle && (
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-3xl font-bold text-foreground">{categoryLabel}</h1> 
          {isAdmin && (
            <PostUploadModal category={category} categoryLabel={categoryLabel} /> 
          )}
        </div>
      )}
      {hideTitle && isAdmin && (
        <div className="mb-4 flex justify-end">
          <PostUploadModal category={category} categoryLabel={categoryLabel} />
        </div>
      )}

      {posts.length === 0 ? (
        <div className="flex min-h-[400px] flex-col items-center justify-center rounded-xl border border-dashed border-border">
          <ImageIcon className="mb-4 h-16 w-16 text-muted-foreground opacity-50" />
          <p className="text-lg text-muted-foreground">아직 등록된 작품이 없습니다</p>
          {isAdmin && (
            <p className="mt-2 text-sm text-muted-foreground">
              상단의 &quot;작품 등록&quot; 버튼을 클릭하여 작품을 추가하세요
            </p>
          )}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {posts.map((post) => (
            <div key={post.id} className="relative group">
              <button
                onClick={() => {
                  if (category === "webtoon" || isSampleCategory) {
                    router.push(`/view/${post.id}`)
                  } else {
                    setSelectedPost(post)
                  }
                }}
                className="w-full h-full overflow-hidden rounded-xl border border-border bg-card text-left transition-all hover:border-primary hover:shadow-lg flex flex-col"
              >
                <div className="relative aspect-square w-full overflow-hidden bg-muted">
                  {post.thumbnail ? (
                    <Image
                      src={post.thumbnail}
                      alt={post.title}
                      fill
                      className="object-cover transition-transform group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <ImageIcon className="h-12 w-12 text-muted-foreground opacity-50" />
                    </div>
                  )}
                </div>
                <div className="p-4 flex-1 flex flex-col">
                  <div className="flex items-center justify-between gap-2 overflow-hidden mb-1">
                    <h3 className="font-medium text-card-foreground line-clamp-1 flex-1">
                      {post.title}
                    </h3>
                    {post.genre && (
                      <span className="shrink-0 inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold bg-primary/10 text-primary border-primary/20">
                        {post.genre}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
                    {post.description}
                  </p>
                </div>
              </button>
              
              {/* Admin Quick Actions */}
              {isAdmin && (
                <div className="absolute top-2 right-2 z-10 flex gap-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      setEditingPost(post)
                    }}
                    className="rounded-full bg-primary/90 p-2 text-primary-foreground opacity-0 shadow-md transition-all hover:bg-primary group-hover:opacity-100"
                    title="게시물 수정"
                  >
                    <Edit className="h-4 w-4" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      if (confirm(`'${post.title}' 게시물을 정말 삭제하시겠습니까?`)) {
                        deletePost(post.id)
                      }
                    }}
                    className="rounded-full bg-destructive/90 p-2 text-destructive-foreground opacity-0 shadow-md transition-all hover:bg-destructive group-hover:opacity-100"
                    title="게시물 삭제"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {selectedPost && category === "publishing" ? (
        <PublishingModal
          post={selectedPost}
          open={!!selectedPost}
          onOpenChange={(open) => (!open ? setSelectedPost(null) : undefined)}
        />
      ) : selectedPost && isSampleCategory ? (
        <SampleModal
          post={selectedPost}
          open={!!selectedPost}
          onOpenChange={(open) => (!open ? setSelectedPost(null) : undefined)}
        />
      ) : selectedPost ? (
        <PostModal
          post={selectedPost}
          open={!!selectedPost}
          onOpenChange={(open) => (!open ? setSelectedPost(null) : undefined)}
          onPostChange={(post) => setSelectedPost(post)}
        />
      ) : null}

      {editingPost && (
        <PostEditModal
          post={editingPost}
          categoryLabel={categoryLabel}
          open={!!editingPost}
          onOpenChange={(open) => !open && setEditingPost(null)}
        />
      )}
    </div>
  )
}

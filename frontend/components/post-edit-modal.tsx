"use client"

import { useState, useRef, useEffect } from "react"
import { useData } from "@/lib/data-store"
import { Post } from "@/lib/data-store"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Upload, X, Image as ImageIcon } from "lucide-react"

import { fileToBase64 } from "@/lib/utils"

interface PostEditModalProps {
  post: Post
  categoryLabel: string
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function PostEditModal({ post, categoryLabel, open, onOpenChange }: PostEditModalProps) {
  const { updatePost } = useData()
  const isSampleCategory = ["conti", "lineart", "color"].includes(post.category)
  const [title, setTitle] = useState(post.title)
  const [description, setDescription] = useState(post.description)
  const [genre, setGenre] = useState(post.genre || "")
  const [images, setImages] = useState<string[]>(post.images || [])
  const [thumbnailIndex, setThumbnailIndex] = useState(() => {
    if (post.thumbnail && post.images) {
      const idx = post.images.indexOf(post.thumbnail)
      return idx >= 0 ? idx : 0
    }
    return 0
  })
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open) {
      setTitle(post.title)
      setDescription(post.description)
      setGenre(post.genre || "")
      setImages(post.images || [])
      if (post.thumbnail && post.images) {
        const idx = post.images.indexOf(post.thumbnail)
        setThumbnailIndex(idx >= 0 ? idx : 0)
      } else {
        setThumbnailIndex(0)
      }
    }
  }, [open, post])

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    const files = e.dataTransfer.files
    if (!files) return
    processFiles(files)
  }

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files) return
    processFiles(files)
  }

  const processFiles = async (files: FileList | File[]) => {
    const newImages: string[] = []

    for (let i = 0; i < files.length; i++) {
      const file = files[i]
      if (!file.type.startsWith('image/')) continue

      const base64 = await fileToBase64(file)
      newImages.push(base64)
    }

    setImages((prev) => [...prev, ...newImages])
  }

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index))
    if (thumbnailIndex === index) {
      setThumbnailIndex(0)
    } else if (thumbnailIndex > index) {
      setThumbnailIndex((prev) => prev - 1)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return

    updatePost(post.id, {
      title,
      description,
      genre, // 이제 모든 카테고리에서 장르 사용 가능
      images,
      thumbnail: images[thumbnailIndex] || "",
    })

    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{categoryLabel} 수정</DialogTitle>
          <DialogDescription>
            해당 작품을 수정합니다.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">제목</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="작품 제목을 입력하세요"
              required
            />
          </div>

          {post.category !== "illustrations" && (
            <div className="space-y-2">
              <Label htmlFor="genre">장르</Label>
              <Input
                id="genre"
                value={genre}
                onChange={(e) => setGenre(e.target.value)}
                placeholder="예: 판타지, 로맨스, SF 등"
              />
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="description">설명</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="작품에 대한 설명을 입력하세요"
              className="min-h-[100px]"
            />
          </div>

          <div className="space-y-2">
            <Label>이미지 (복수 선택 및 드래그 앤 드롭 가능)</Label>
            <div
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDrop}
              className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-border p-6 transition-colors hover:border-primary hover:bg-muted/50"
            >
              <Upload className="mb-2 h-8 w-8 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">
                클릭하거나 이미지를 이곳으로 드래그하여 업로드
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                업로드된 이미지는 자동으로 .webp로 변환됩니다
              </p>
            </div>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleImageChange}
              multiple
              accept="image/*"
              className="hidden"
            />
          </div>

          {images.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>업로드된 이미지 ({images.length})</Label>
                <span className="text-xs text-muted-foreground">클릭하여 썸네일로 지정할 수 있습니다.</span>
              </div>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
                {images.map((img, i) => (
                  <div 
                    key={i} 
                    onClick={() => setThumbnailIndex(i)}
                    className={`group relative aspect-square cursor-pointer overflow-hidden rounded-md border-2 transition-colors ${thumbnailIndex === i ? 'border-primary ring-2 ring-primary/20' : 'border-border hover:border-primary/50'}`}
                  >
                    {img ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={img} alt={`Preview ${i + 1}`} className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-muted">
                        <ImageIcon className="h-6 w-6 text-muted-foreground" />
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        removeImage(i)
                      }}
                      className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-destructive text-destructive-foreground opacity-0 transition-opacity group-hover:opacity-100 z-10"
                    >
                      <X className="h-4 w-4" />
                    </button>
                    {thumbnailIndex === i && (
                      <span className="absolute bottom-1 left-1 rounded bg-primary px-1.5 py-0.5 text-xs text-primary-foreground font-semibold shadow-sm">
                        대표 썸네일
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              취소
            </Button>
            <Button type="submit">저장</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

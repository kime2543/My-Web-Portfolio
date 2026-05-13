"use client"

import { useState, useRef } from "react"
import { useData } from "@/lib/data-store"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Plus, Upload, X, Image as ImageIcon } from "lucide-react"
import Image from "next/image"

import { fileToBase64 } from "@/lib/utils"

interface PostUploadModalProps {
  category: string
  categoryLabel: string
}

export function PostUploadModal({ category, categoryLabel }: PostUploadModalProps) {
  const { addPost } = useData()
  const isSampleCategory = ["conti", "lineart", "color"].includes(category)
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [genre, setGenre] = useState("")
  const [images, setImages] = useState<string[]>([])
  const [thumbnailIndex, setThumbnailIndex] = useState(0)
  const fileInputRef = useRef<HTMLInputElement>(null)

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

      // Use base64 for persistent storage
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

    addPost({
      title,
      description,
      genre, // 모든 카테고리에 장르 추가
      images,
      thumbnail: images[thumbnailIndex] || "",
      category,
    })

    // Reset form
    setTitle("")
    setDescription("")
    setGenre("")
    setImages([])
    setThumbnailIndex(0)
    setOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          작품 등록
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{categoryLabel} 등록</DialogTitle>
          <DialogDescription>
            새로운 작품을 등록합니다. 제목과 설명을 입력하고 이미지를 업로드하세요.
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

          {category !== "illustrations" && (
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
              {(category === "webtoon" || category === "conti") && (
                <p className="mt-2 text-xs font-semibold text-primary">권장 파일 사이즈: 가로 740px × 세로 10000px</p>
              )}
              {category === "publishing" && (
                <p className="mt-2 text-xs font-semibold text-primary">권장 비율: A5 도서 사이즈 (예: 874px × 1240px)</p>
              )}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageChange}
              className="hidden"
            />
          </div>

          {images.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>업로드된 이미지 ({images.length})</Label>
                <span className="text-xs text-muted-foreground">클릭하여 썸네일로 지정할 수 있습니다.</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {images.map((image, index) => (
                  <div 
                    key={index} 
                    onClick={() => setThumbnailIndex(index)}
                    className={`group relative aspect-square cursor-pointer overflow-hidden rounded-lg border-2 transition-colors ${thumbnailIndex === index ? 'border-primary ring-2 ring-primary/20' : 'border-border hover:border-primary/50'}`}
                  >
                    <Image
                      src={image}
                      alt={`Upload ${index + 1}`}
                      fill
                      className="object-cover"
                    />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        removeImage(index)
                      }}
                      className="absolute right-1 top-1 rounded-full bg-destructive p-1 opacity-0 transition-opacity group-hover:opacity-100 z-10"
                    >
                      <X className="h-3 w-3 text-destructive-foreground" />
                    </button>
                    {thumbnailIndex === index && (
                      <span className="absolute bottom-1 left-1 rounded bg-primary px-1.5 py-0.5 text-xs text-primary-foreground font-semibold shadow-sm">
                        대표 썸네일
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              취소
            </Button>
            <Button type="submit" disabled={!title.trim()}>
              등록하기
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

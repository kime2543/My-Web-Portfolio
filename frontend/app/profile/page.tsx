"use client"

import { useState, useRef } from "react"
import { useAdmin } from "@/lib/admin-context"
import { useData } from "@/lib/data-store"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Chatbot } from "@/components/chatbot"
import { Upload, Save, X, Stamp } from "lucide-react"
import Image from "next/image"
import { fileToBase64 } from "@/lib/utils"

export default function ProfilePage() {
  const { isAdmin } = useAdmin()
  const { profile, updateProfile } = useData()
  const [isEditing, setIsEditing] = useState(false)
  const [editData, setEditData] = useState({
    penName: profile.penName,
    contact: profile.contact,
    awards: profile.awards,
    activities: profile.activities
  })
  const [previewStampImage, setPreviewStampImage] = useState(profile.stampImage)
  const stampImageInputRef = useRef<HTMLInputElement>(null)

  const handleStampImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const base64 = await fileToBase64(file)
      setPreviewStampImage(base64)
    }
  }
  const handleSave = () => {
    updateProfile({
      stampImage: previewStampImage,
      ...editData
    })
    setIsEditing(false)
  }

  const handleCancel = () => {
    setEditData({
      penName: profile.penName,
      contact: profile.contact,
      awards: profile.awards,
      activities: profile.activities
    })
    setPreviewStampImage(profile.stampImage)
    setIsEditing(false)
  }

  return (
    <div className="mx-auto max-w-4xl">
      {/* Newspaper-style Header */}
      <div className="mb-8 border-b-4 border-double border-foreground pb-4">
        <h1 className="text-center font-serif text-4xl font-bold tracking-tight text-foreground">
          PROFILE
        </h1>
        <p className="mt-2 text-center font-serif text-sm uppercase tracking-widest text-muted-foreground">
          Artist Introduction
        </p>
      </div>

      {/* Author Introduction Section */}
      <div className="mb-10 border border-border bg-card p-6">
        <div className="mb-6 flex items-center justify-between border-b border-border pb-4">
          <h2 className="font-serif text-xl font-semibold text-card-foreground">작가 소개</h2>
          {isAdmin && !isEditing && (
            <Button variant="outline" size="sm" onClick={() => setIsEditing(true)}>
              수정
            </Button>
          )}
        </div>

        {isEditing ? (
          <div className="space-y-6">
            <div className="grid gap-8 md:grid-cols-[300px_1fr]">
              {/* Stamp Image Upload */}
              <div className="flex flex-col items-center gap-3">
                <p className="font-serif text-sm font-medium text-muted-foreground">인장 이미지</p>
                <div
                  className="relative flex h-[300px] w-[300px] cursor-pointer items-center justify-center overflow-hidden rounded border-2 border-dashed border-border bg-muted transition-colors hover:border-primary"
                  onClick={() => stampImageInputRef.current?.click()}
                >
                  {previewStampImage ? (
                    <Image
                      src={previewStampImage}
                      alt="Stamp"
                      fill
                      className="object-contain p-1"
                    />
                  ) : (
                    <div className="text-center">
                      <Stamp className="mx-auto h-6 w-6 text-muted-foreground" />
                      <span className="mt-1 block text-xs text-muted-foreground">업로드</span>
                    </div>
                  )}
                </div>
                <input
                  ref={stampImageInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleStampImageChange}
                  className="hidden"
                />
              </div>

              {/* Form Fields */}
              <div className="space-y-6">
                <div className="grid gap-6 sm:grid-cols-2">
                  <div>
                    <label className="mb-3 block font-serif text-base font-medium text-foreground">필명</label>
                    <Input
                      value={editData.penName}
                      onChange={(e) => setEditData({ ...editData, penName: e.target.value })}
                      placeholder="필명을 입력하세요"
                      className="text-lg py-6"
                    />
                  </div>
                  <div>
                    <label className="mb-3 block font-serif text-base font-medium text-foreground">연락처</label>
                    <Input
                      value={editData.contact}
                      onChange={(e) => setEditData({ ...editData, contact: e.target.value })}
                      placeholder="이메일 또는 연락처"
                      className="text-lg py-6"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-3 block font-serif text-base font-medium text-foreground">수상내역</label>
                  <Textarea
                    value={editData.awards}
                    onChange={(e) => setEditData({ ...editData, awards: e.target.value })}
                    placeholder="수상내역을 입력하세요"
                    className="min-h-[120px] font-serif text-lg leading-relaxed"
                  />
                </div>

                <div>
                  <label className="mb-3 block font-serif text-base font-medium text-foreground">활동내역</label>
                  <Textarea
                    value={editData.activities}
                    onChange={(e) => setEditData({ ...editData, activities: e.target.value })}
                    placeholder="활동내역을 입력하세요"
                    className="min-h-[120px] font-serif text-lg leading-relaxed"
                  />
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-2 border-t border-border pt-4">
              <Button onClick={handleSave} className="gap-2">
                <Save className="h-4 w-4" />
                저장
              </Button>
              <Button variant="outline" onClick={handleCancel} className="gap-2">
                <X className="h-4 w-4" />
                취소
              </Button>
            </div>
          </div>
        ) : (
          <div className="grid gap-8 md:grid-cols-[300px_1fr]">
            {/* Stamp Image Display */}
            <div className="flex flex-col items-center gap-2">
              <div className="relative flex h-[300px] w-[300px] items-center justify-center overflow-hidden rounded border border-border bg-muted/50">
                {profile.stampImage ? (
                  <Image
                    src={profile.stampImage}
                    alt="Stamp"
                    fill
                    className="object-contain p-1"
                  />
                ) : (
                  <Stamp className="h-10 w-10 text-muted-foreground/50" />
                )}
              </div>
              <p className="font-serif text-xs text-muted-foreground">인장</p>
            </div>

            {/* Profile Info */}
            <div className="space-y-6 font-serif">
              <div className="grid gap-6 sm:grid-cols-2">
                <div className="border-l-4 border-primary pl-5">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">필명</h3>
                  <p className="mt-2 text-2xl font-medium text-foreground">{profile.penName || "미등록"}</p>
                </div>
                <div className="border-l-4 border-primary pl-5">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">연락처</h3>
                  <p className="mt-2 text-2xl font-medium text-foreground">{profile.contact || "미등록"}</p>
                </div>
              </div>

              <div className="border-l-4 border-primary pl-5">
                <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">수상내역</h3>
                <p className="mt-2 whitespace-pre-wrap text-xl leading-relaxed text-foreground">
                  {profile.awards || "아직 등록된 수상내역이 없습니다."}
                </p>
              </div>

              <div className="border-l-4 border-primary pl-5">
                <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">활동내역</h3>
                <p className="mt-2 whitespace-pre-wrap text-xl leading-relaxed text-foreground">
                  {profile.activities || "아직 등록된 활동내역이 없습니다."}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* AI Chatbot Section - Bottom */}
      <div className="border border-border bg-card p-6">
        <div className="mb-4 border-b border-border pb-4">
          <h2 className="font-serif text-xl font-semibold text-card-foreground">AI 챗봇</h2>
          <p className="mt-1 font-serif text-sm text-muted-foreground">작가에 대해 궁금한 점을 물어보세요</p>
        </div>
        <Chatbot />
      </div>
    </div>
  )
}

"use client"

import { useState } from "react"
import { useAdmin } from "@/lib/admin-context"
import { useData, type Post } from "@/lib/data-store"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { PostModal } from "@/components/post-modal"
import { Send, Mail, MessageSquare, Trash2 } from "lucide-react"
import { format } from "date-fns"
import { ko } from "date-fns/locale"

export default function InquiryPage() {
  const { isAdmin } = useAdmin()
  const { getPostsByCategory, addPost, deletePost } = useData()
  const [selectedPost, setSelectedPost] = useState<Post | null>(null)
  
  // Form state
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [subject, setSubject] = useState("")
  const [message, setMessage] = useState("")
  const [submitted, setSubmitted] = useState(false)

  const inquiries = getPostsByCategory("inquiry")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !message.trim()) return

    addPost({
      title: subject || "문의",
      description: `이름: ${name}\n이메일: ${email}\n\n${message}`,
      images: [],
      thumbnail: "",
      category: "inquiry",
    })

    // Reset form
    setName("")
    setEmail("")
    setSubject("")
    setMessage("")
    setSubmitted(true)

    setTimeout(() => setSubmitted(false), 3000)
  }

  const handleDelete = (id: string) => {
    if (confirm("이 문의를 삭제하시겠습니까?")) {
      deletePost(id)
    }
  }

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="mb-8 text-3xl font-bold text-foreground">문의</h1>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Inquiry Form */}
        <Card>
          <CardHeader>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <Mail className="h-5 w-5 text-primary" />
            </div>
            <CardTitle className="mt-4">문의하기</CardTitle>
            <CardDescription>
              작업 의뢰나 궁금한 점이 있으시면 아래 양식을 통해 문의해주세요.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {submitted ? (
              <div className="rounded-lg bg-primary/10 p-6 text-center">
                <div className="mb-2 text-2xl">✓</div>
                <p className="font-medium text-primary">문의가 접수되었습니다</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  빠른 시일 내에 답변드리겠습니다.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">이름 *</Label>
                  <Input
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="이름을 입력하세요"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">이메일</Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="답변 받으실 이메일"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="subject">제목</Label>
                  <Input
                    id="subject"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="문의 제목"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="message">내용 *</Label>
                  <Textarea
                    id="message"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="문의 내용을 입력하세요"
                    className="min-h-[120px]"
                    required
                  />
                </div>

                <Button type="submit" className="w-full gap-2">
                  <Send className="h-4 w-4" />
                  문의 보내기
                </Button>
              </form>
            )}
          </CardContent>
        </Card>

        {/* Inquiry List (Admin Only) */}
        {isAdmin && (
          <Card>
            <CardHeader>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <MessageSquare className="h-5 w-5 text-primary" />
              </div>
              <CardTitle className="mt-4">받은 문의</CardTitle>
              <CardDescription>
                방문자들이 보낸 문의 목록입니다.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {inquiries.length === 0 ? (
                <div className="rounded-lg border border-dashed border-border p-6 text-center">
                  <MessageSquare className="mx-auto h-8 w-8 text-muted-foreground opacity-50" />
                  <p className="mt-2 text-sm text-muted-foreground">
                    아직 받은 문의가 없습니다
                  </p>
                </div>
              ) : (
                <div className="space-y-3 max-h-[400px] overflow-y-auto">
                  {inquiries.map((inquiry) => (
                    <div
                      key={inquiry.id}
                      className="group rounded-lg border border-border p-4 transition-colors hover:bg-muted/50"
                    >
                      <div className="flex items-start justify-between">
                        <button
                          onClick={() => setSelectedPost(inquiry)}
                          className="flex-1 text-left"
                        >
                          <h4 className="font-medium text-foreground">
                            {inquiry.title}
                          </h4>
                          <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
                            {inquiry.description}
                          </p>
                          <p className="mt-2 text-xs text-muted-foreground">
                            {format(inquiry.createdAt, "PPP p", { locale: ko })}
                          </p>
                        </button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(inquiry.id)}
                          className="opacity-0 group-hover:opacity-100 text-destructive hover:bg-destructive/10 hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Info Card for non-admin */}
        {!isAdmin && (
          <Card>
            <CardHeader>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <MessageSquare className="h-5 w-5 text-primary" />
              </div>
              <CardTitle className="mt-4">작업 문의 안내</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-lg bg-muted p-4">
                <h4 className="mb-2 font-medium text-foreground">작업 의뢰</h4>
                <p className="text-sm text-muted-foreground">
                  일러스트, 웹툰, 출판 작업 등 다양한 의뢰를 받고 있습니다.
                  작업 내용과 희망 일정을 함께 알려주시면 빠른 답변 드리겠습니다.
                </p>
              </div>
              <div className="rounded-lg bg-muted p-4">
                <h4 className="mb-2 font-medium text-foreground">응답 시간</h4>
                <p className="text-sm text-muted-foreground">
                  문의 주신 내용은 영업일 기준 1-2일 내로 답변드립니다.
                </p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {selectedPost && (
        <PostModal
          post={selectedPost}
          open={!!selectedPost}
          onOpenChange={(open) => !open && setSelectedPost(null)}
        />
      )}
    </div>
  )
}

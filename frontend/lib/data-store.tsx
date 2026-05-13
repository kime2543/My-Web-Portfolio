"use client"

import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from "react"
import defaultStamp from "@/scr/assets/02.webp"
import { localDB } from "@/lib/local-db"

export interface Comment {
  id: string
  author: string
  content: string
  createdAt: Date
}

export interface Post {
  id: string
  title: string
  description: string
  genre?: string
  images: string[]
  thumbnail: string
  category: string
  comments: Comment[]
  createdAt: Date
}

export interface Profile {
  stampImage: string
  penName: string
  contact: string
  awards: string
  activities: string
}

export interface Banner {
  image: string
}

interface DataContextType {
  profile: Profile
  banner: Banner
  posts: Post[]
  isInitialized: boolean
  updateProfile: (profile: Profile) => void
  updateBanner: (banner: Banner) => void
  addPost: (post: Omit<Post, "id" | "createdAt" | "comments">) => void
  updatePost: (id: string, post: Partial<Omit<Post, "id" | "createdAt" | "comments">>) => void
  deletePost: (id: string) => void
  addComment: (postId: string, author: string, content: string) => void
  getPostsByCategory: (category: string) => Post[]
}

const DataContext = createContext<DataContextType | undefined>(undefined)

const initialProfile: Profile = {
  stampImage: defaultStamp.src || "",
  penName: "",
  contact: "",
  awards: "",
  activities: ""
}

const initialBanner: Banner = {
  image: ""
}

const initialPosts: Post[] = [
  {
    id: "1",
    title: "샘플 일러스트",
    description: "이것은 샘플 일러스트입니다. 관리자 모드에서 새로운 작품을 추가할 수 있습니다.",
    images: [],
    thumbnail: "",
    category: "illustrations",
    comments: [],
    createdAt: new Date()
  }
]

export function DataProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<Profile>(initialProfile)
  const [banner, setBanner] = useState<Banner>(initialBanner)
  const [posts, setPosts] = useState<Post[]>(initialPosts)

  const [isInitialized, setIsInitialized] = useState(false)

  // Load from local storage / IndexedDB
  useEffect(() => {
    const loadData = async () => {
      try {
        // Fallback checks from localStorage to IndexedDB (migration)
        let storedProfileInfo = await localDB.getItem<any>("KIMSEO_PROFILE")
        if (!storedProfileInfo) {
          const lsProfile = localStorage.getItem("KIMSEO_PROFILE")
          if (lsProfile) storedProfileInfo = JSON.parse(lsProfile)
        }

        if (storedProfileInfo) {
          if (!storedProfileInfo.stampImage) {
            storedProfileInfo.stampImage = defaultStamp.src || ""
          }
          setProfile(storedProfileInfo)
        }

        let storedBannerInfo = await localDB.getItem<any>("KIMSEO_BANNER")
        if (!storedBannerInfo) {
          const lsBanner = localStorage.getItem("KIMSEO_BANNER")
          if (lsBanner) storedBannerInfo = JSON.parse(lsBanner)
        }
        if (storedBannerInfo) setBanner(storedBannerInfo)

        let storedPostsData = await localDB.getItem<any[]>("KIMSEO_POSTS")
        if (!storedPostsData) {
          const lsPosts = localStorage.getItem("KIMSEO_POSTS")
          if (lsPosts) storedPostsData = JSON.parse(lsPosts)
        }
        
        if (storedPostsData) {
          const parsedPosts = storedPostsData.map((post: any) => ({
            ...post,
            createdAt: new Date(post.createdAt),
            comments: post.comments.map((comment: any) => ({
              ...comment,
              createdAt: new Date(comment.createdAt)
            }))
          }))
          setPosts(parsedPosts)
        }
      } catch (err) {
        console.error("데이터 로드 오류:", err)
      } finally {
        setIsInitialized(true)
      }
    }
    loadData()
  }, [])

  // Save to IndexedDB on change
  useEffect(() => {
    if (isInitialized) {
      localDB.setItem("KIMSEO_PROFILE", profile).catch(console.error)
    }
  }, [profile, isInitialized])

  useEffect(() => {
    if (isInitialized) {
      localDB.setItem("KIMSEO_BANNER", banner).catch(console.error)
    }
  }, [banner, isInitialized])

  useEffect(() => {
    if (isInitialized) {
      localDB.setItem("KIMSEO_POSTS", posts).catch(console.error)
    }
  }, [posts, isInitialized])

  const updateProfile = useCallback((newProfile: Profile) => {
    setProfile(newProfile)
  }, [])

  const updateBanner = useCallback((newBanner: Banner) => {
    setBanner(newBanner)
  }, [])

  const addPost = useCallback((post: Omit<Post, "id" | "createdAt" | "comments">) => {
    const newPost: Post = {
      ...post,
      id: Date.now().toString(),
      comments: [],
      createdAt: new Date()
    }
    setPosts(prev => [newPost, ...prev])
  }, [])

  const deletePost = useCallback((id: string) => {
    setPosts(prev => prev.filter(post => post.id !== id))
  }, [])

  const updatePost = useCallback((id: string, updatedPost: Partial<Omit<Post, "id" | "createdAt" | "comments">>) => {
    setPosts(prev => prev.map(post => 
      post.id === id ? { ...post, ...updatedPost } : post
    ))
  }, [])

  const addComment = useCallback((postId: string, author: string, content: string) => {
    setPosts(prev => prev.map(post => {
      if (post.id === postId) {
        return {
          ...post,
          comments: [
            ...post.comments,
            {
              id: Date.now().toString(),
              author,
              content,
              createdAt: new Date()
            }
          ]
        }
      }
      return post
    }))
  }, [])

  const getPostsByCategory = useCallback((category: string) => {
    return posts.filter(post => post.category === category)
  }, [posts])

  return (
    <DataContext.Provider value={{
      profile,
      banner,
      posts,
      isInitialized,
      updateProfile,
      updateBanner,
      addPost,
      updatePost,
      deletePost,
      addComment,
      getPostsByCategory
    }}>
      {children}
    </DataContext.Provider>
  )
}

export function useData() {
  const context = useContext(DataContext)
  if (context === undefined) {
    throw new Error("useData must be used within a DataProvider")
  }
  return context
}

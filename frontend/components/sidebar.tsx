"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { User, Image, FileText, Mail, ChevronDown, Menu, X } from "lucide-react"
import { useState } from "react"

const menuItems = [
  {
    title: "프로필",
    href: "/profile",
    icon: User
  },
  {
    title: "일러스트",
    href: "/works/illustrations",
    icon: Image
  },
  {
    title: "원고",
    icon: FileText,
    children: [
      { title: "웹툰", href: "/works/webtoon" },
      { title: "출판", href: "/works/publishing" },
      { title: "파트별 샘플", href: "/works/samples" }
    ]
  },
  {
    title: "문의",
    href: "/inquiry",
    icon: Mail
  }
]

interface SubMenuItemProps {
  item: {
    title: string
    href?: string
    children?: { title: string; href?: string; children?: { title: string; href: string }[] }[]
  }
  pathname: string
  level?: number
  onNavigate?: () => void
}

function SubMenuItem({ item, pathname, level = 0, onNavigate }: SubMenuItemProps) {
  const [isOpen, setIsOpen] = useState(false)
  const hasChildren = item.children && item.children.length > 0

  if (hasChildren) {
    return (
      <div className="w-full">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className={cn(
            "flex w-full items-center justify-between py-2 font-serif text-sm transition-colors hover:text-sidebar-primary",
            "text-sidebar-foreground/80",
            level > 0 && "pl-4"
          )}
        >
          <span>{item.title}</span>
          <ChevronDown className={cn("h-4 w-4 transition-transform", isOpen && "rotate-180")} />
        </button>
        {isOpen && (
          <div className="ml-2 border-l border-sidebar-border pl-2">
            {item.children?.map((child) => (
              <SubMenuItem key={child.title} item={child} pathname={pathname} level={level + 1} onNavigate={onNavigate} />
            ))}
          </div>
        )}
      </div>
    )
  }

  return (
    <Link
      href={item.href || "#"}
      onClick={onNavigate}
      className={cn(
        "block py-2 font-serif text-sm transition-colors hover:text-sidebar-primary",
        pathname === item.href ? "font-medium text-sidebar-primary" : "text-sidebar-foreground/80",
        level > 0 && "pl-4"
      )}
    >
      {item.title}
    </Link>
  )
}

export function Sidebar() {
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <>
      {/* Mobile menu button */}
      <button
        onClick={() => setMobileOpen(!mobileOpen)}
        className="fixed left-4 top-4 z-50 rounded border border-border bg-card p-2 shadow-sm lg:hidden"
        aria-label="Toggle menu"
      >
        {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>

      {/* Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-foreground/20 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed left-0 top-0 z-40 h-full w-64 border-r border-sidebar-border bg-sidebar transition-transform lg:translate-x-0",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex h-full flex-col">
          {/* Logo / Title */}
          <div className="border-b border-sidebar-border p-6">
            <Link href="/" className="block" onClick={() => setMobileOpen(false)}>
              <h1 className="font-serif text-2xl font-bold tracking-tight text-sidebar-foreground">
                PORTFOLIO
              </h1>
              <p className="mt-1 font-serif text-xs uppercase tracking-widest text-sidebar-foreground/60">
                Artist&apos;s Newsletter
              </p>
            </Link>
          </div>

          {/* Navigation */}
          <nav className="flex-1 overflow-y-auto p-4">
            <div className="mb-4 border-b border-sidebar-border pb-2">
              <p className="font-serif text-xs uppercase tracking-wider text-sidebar-foreground/50">Navigation</p>
            </div>
            <ul className="space-y-1">
              {menuItems.map((item) => (
                <li key={item.title}>
                  {item.href ? (
                    <Link
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        "flex items-center gap-3 border-l-2 px-3 py-2.5 font-serif text-sm transition-colors",
                        pathname === item.href
                          ? "border-sidebar-primary bg-sidebar-accent text-sidebar-primary font-medium"
                          : "border-transparent text-sidebar-foreground hover:border-sidebar-foreground/30 hover:bg-sidebar-accent/50"
                      )}
                    >
                      {item.icon && <item.icon className="h-4 w-4" />}
                      {item.title}
                    </Link>
                  ) : (
                    <div>
                      <div
                        className={cn(
                          "flex items-center gap-3 border-l-2 border-transparent px-3 py-2.5 font-serif text-sm",
                          "text-sidebar-foreground"
                        )}
                      >
                        {item.icon && <item.icon className="h-4 w-4" />}
                        {item.title}
                      </div>
                      {item.children && (
                        <div className="ml-8 mt-1 space-y-0.5">
                          {item.children.map((child) => (
                            <SubMenuItem
                              key={child.title}
                              item={child}
                              pathname={pathname}
                              onNavigate={() => setMobileOpen(false)}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </nav>

          {/* Footer */}
          <div className="border-t border-sidebar-border p-4">
            <p className="font-serif text-xs text-sidebar-foreground/50 text-center">
              Est. 2024
            </p>
          </div>
        </div>
      </aside>
    </>
  )
}

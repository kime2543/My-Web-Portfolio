"use client"

import { AdminLoginButton } from "@/components/admin-login-modal"
import { useAdmin } from "@/lib/admin-context"

export function Header() {
  const { isAdmin } = useAdmin()

  return (
    <header className="sticky top-0 z-20 border-b border-border bg-background/95 backdrop-blur">
      <div className="flex h-14 items-center justify-between px-6">
        <div className="flex items-center">
          <span className="hidden font-serif text-xs uppercase tracking-widest text-muted-foreground sm:block">
            The Artist&apos;s Gazette
          </span>
        </div>
        <div className="flex items-center gap-4">
          {isAdmin && (
            <span className="rounded border border-primary/30 bg-primary/5 px-3 py-1 font-serif text-xs font-medium text-primary">
              Admin Mode
            </span>
          )}
          <AdminLoginButton />
        </div>
      </div>
    </header>
  )
}

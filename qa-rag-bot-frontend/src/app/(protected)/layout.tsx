"use client"

import type { ReactNode } from "react"

import AuthProvider from "../providers/AuthProvider"
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import ChatSidebar from "./chat/Sidebar"

export default function MainLayout({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <SidebarProvider>
        <ChatSidebar />
        <main className="flex-1 w-full">
          <SidebarTrigger />

          {children}
        </main>
      </SidebarProvider>
    </AuthProvider>
  )
}
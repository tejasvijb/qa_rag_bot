"use client"

import type { ReactNode } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import AuthProvider from "../providers/AuthProvider"
import { useAuth } from "../hooks/useAuth"



export default function MainLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const { logout, isLoggingOut, currentUserData } = useAuth();


  console.log(currentUserData)



  // const userInitials = currentUserData?.data?.user
  //   ? `${currentUserData.data.user.firstName[0]}${currentUserData.data.user.lastName[0]}`.toUpperCase()
  //   : "?";

  return (
    <AuthProvider>
      <div>
        Sidebar
        {children}
        {currentUserData?.data.firstName && currentUserData?.data.firstName}
      </div>
    </AuthProvider>
  )
}
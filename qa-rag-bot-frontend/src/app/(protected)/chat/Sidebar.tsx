"use client";

import { useRouter } from "next/navigation";
import { Plus, LogOut } from "lucide-react";
import { useAuth } from "@/app/hooks/useAuth";
import { Button } from "@/components/ui/button";
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

export default function ChatSidebar() {
  const router = useRouter();
  const { currentUserData, logout, isLoggingOut } = useAuth();

  const handleNewChat = () => {
    // TODO: Implement new chat functionality
    router.push("/chat");
  };

  const handleLogout = () => {
    logout();
  };

  const userInitial = currentUserData?.data.firstName
    ? currentUserData.data.firstName.charAt(0).toUpperCase()
    : "?";

  const userName = `${currentUserData?.data.firstName} ${currentUserData?.data.lastName}`;

  return (
    <Sidebar>
      <SidebarHeader className="p-4">
        <Button
          onClick={handleNewChat}
          variant="outline"
          className="w-full justify-start gap-2"
        >
          <Plus className="h-4 w-4" />
          New Chat
        </Button>
      </SidebarHeader>

      <SidebarContent className="flex-1" />

      <SidebarFooter className="p-4">
        <Popover>
          <PopoverTrigger asChild>
            <button className="flex w-full items-center gap-3 rounded-lg p-2 hover:bg-gray-100 transition-colors cursor-pointer">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-linear-to-br from-blue-500 to-red-500 text-white font-semibold">
                {userInitial}
              </div>
              <div className="flex flex-col items-start flex-1 min-w-0">
                <span className="text-sm font-medium text-gray-900 truncate">
                  {userName}
                </span>
                <span className="text-xs text-gray-500 truncate">
                  {currentUserData?.data.email}
                </span>
              </div>
            </button>
          </PopoverTrigger>
          <PopoverContent
            align="end"
            className="w-56"
          >
            <div className="space-y-4">
              <div className="space-y-1">
                <p className="text-sm font-medium text-gray-900">
                  {userName}
                </p>
                <p className="text-xs text-gray-500">{currentUserData?.data.email}</p>
              </div>
              <Button
                onClick={handleLogout}
                disabled={isLoggingOut}
                variant="destructive"
                className="w-full justify-start gap-2"
              >
                <LogOut className="h-4 w-4" />
                {isLoggingOut ? "Logging out..." : "Logout"}
              </Button>
            </div>
          </PopoverContent>
        </Popover>
      </SidebarFooter>
    </Sidebar>
  );
}

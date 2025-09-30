"use client";

import { Hash, MessageSquare } from "lucide-react";
import NotificationMenu from "@/components/navbar-components/notification-menu";
import UserMenu from "@/components/navbar-components/user-menu";
import { SidebarTrigger } from "@/components/ui/sidebar";
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

interface NavbarProps {
  currentChannel?: {
    name: string;
    description?: string;
  };
  user?: {
    email: string;
    name?: string | null;
  };
  onSignOut: () => void;
}

export default function Navbar({ currentChannel, user, onSignOut }: NavbarProps) {
  return (
    <header className="border-b px-4">
      <div className="flex h-14 items-center justify-between gap-4">
        {/* Left side */}
        <div className="flex flex-1 items-center gap-3">
          <SidebarTrigger />

          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <MessageSquare className="h-4 w-4" />
                <span className="ml-2">Slack Clone</span>
              </BreadcrumbItem>
              {currentChannel && (
                <>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbPage className="flex items-center gap-1">
                      <Hash className="h-3.5 w-3.5" />
                      {currentChannel.name}
                    </BreadcrumbPage>
                  </BreadcrumbItem>
                </>
              )}
            </BreadcrumbList>
          </Breadcrumb>
        </div>

        {/* Right side */}
        <div className="flex flex-1 items-center justify-end gap-2">
          <NotificationMenu />
          <UserMenu user={user} onSignOut={onSignOut} />
        </div>
      </div>
    </header>
  );
}

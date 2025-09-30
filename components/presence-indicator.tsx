"use client";

import { api } from "@/convex/_generated/api";
import usePresence from "@convex-dev/presence/react";
import { Users } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";

interface PresenceIndicatorProps {
  userId: string;
  userName: string;
  roomId?: string;
}

export function PresenceIndicator({
  userId,
  userName,
  roomId = "global",
}: PresenceIndicatorProps) {
  const presenceState = usePresence(api.presence, roomId, userId, {
    name: userName,
  });

  // Filter out current user from the list
  const otherUsers = presenceState?.filter((user) => user.user !== userId) ?? [];
  const totalOnline = otherUsers.length + 1; // +1 for current user

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((part) => part[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const getTimeAgo = (timestamp: number) => {
    const seconds = Math.floor((Date.now() - timestamp) / 1000);
    if (seconds < 60) return "just now";
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="gap-2 text-muted-foreground hover:text-foreground transition-colors"
        >
          <div className="relative">
            <Users className="h-4 w-4" />
            {totalOnline > 0 && (
              <div className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-green-500 border border-background" />
            )}
          </div>
          <span className="text-sm font-medium hidden sm:inline">
            {totalOnline}
          </span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-72" align="end">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="font-semibold text-sm">Online Users</h4>
            <span className="text-xs text-muted-foreground">
              {totalOnline} {totalOnline === 1 ? "user" : "users"}
            </span>
          </div>

          <div className="space-y-2 max-h-80 overflow-y-auto">
            {/* Current user */}
            <div className="flex items-center gap-3 p-2 rounded-md bg-muted/50">
              <div className="relative">
                <Avatar className="h-8 w-8">
                  <AvatarFallback className="text-xs bg-primary text-primary-foreground">
                    {getInitials(userName)}
                  </AvatarFallback>
                </Avatar>
                <div className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-green-500 border-2 border-background" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">
                  {userName} (You)
                </p>
                <p className="text-xs text-muted-foreground">Active now</p>
              </div>
            </div>

            {/* Other users */}
            {otherUsers.map((user) => {
              const userData = user.data as { name?: string };
              const displayName = userData?.name || user.user;
              const isActive = Date.now() - user.updated < 30000; // Active if updated within 30s

              return (
                <div
                  key={user.user}
                  className="flex items-center gap-3 p-2 rounded-md hover:bg-muted/50 transition-colors"
                >
                  <div className="relative">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="text-xs">
                        {getInitials(displayName)}
                      </AvatarFallback>
                    </Avatar>
                    <div
                      className={`absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-background ${
                        isActive ? "bg-green-500" : "bg-gray-400"
                      }`}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">
                      {displayName}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {isActive ? "Active now" : getTimeAgo(user.updated)}
                    </p>
                  </div>
                </div>
              );
            })}

            {otherUsers.length === 0 && (
              <div className="text-center py-4 text-sm text-muted-foreground">
                No other users online
              </div>
            )}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}

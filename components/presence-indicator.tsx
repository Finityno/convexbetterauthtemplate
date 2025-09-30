"use client";

import { useMemo } from "react";
import usePresence from "@convex-dev/presence/react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { api } from "@/convex/_generated/api";

interface PresenceIndicatorProps {
  userId: string;
  userName: string;
  roomId?: string;
}

interface PresenceUser {
  userId: string;
  userName: string;
  updated?: number;
}

export function PresenceIndicator({
  userId,
  userName,
  roomId = "global",
}: PresenceIndicatorProps) {
  const presenceState = usePresence(api.presence, roomId, userId);

  // Memoize user list to prevent unnecessary re-renders
  const { allUsers, visibleUsers, remainingCount, totalOnline } = useMemo(() => {
    // Create list of all users including current user
    const otherUsers: PresenceUser[] =
      presenceState?.filter((user: any) => user.userId !== userId).map((user: any) => ({
        userId: user.userId,
        userName: user.userName || "Unknown User",
        updated: user.updated,
      })) ?? [];

    const users: (PresenceUser & { isSelf?: boolean })[] = [
      {
        userId,
        userName,
        updated: Date.now(),
        isSelf: true,
      },
      ...otherUsers,
    ];

    const total = users.length;
    const maxVisibleAvatars = 3;
    const visible = users.slice(0, maxVisibleAvatars);
    const remaining = Math.max(0, total - maxVisibleAvatars);

    return {
      allUsers: users,
      visibleUsers: visible,
      remainingCount: remaining,
      totalOnline: total,
    };
  }, [presenceState, userId, userName]);

  const getInitials = (name: string) => {
    if (!name) return "?";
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

  const isUserActive = (updated?: number) =>
    updated ? Date.now() - updated < 30000 : false;

  // Don't render until we have data to prevent flashing
  if (!presenceState) {
    return (
      <div className="flex items-center gap-1">
        <div className="flex items-center -space-x-2">
          <Avatar className="h-8 w-8 border-2 border-background ring-1 ring-border">
            <AvatarFallback className="text-xs bg-primary text-primary-foreground">
              {getInitials(userName)}
            </AvatarFallback>
          </Avatar>
        </div>
      </div>
    );
  }

  return (
    <Popover>
      <PopoverTrigger asChild>
        <div className="flex items-center gap-1 cursor-pointer">
          {/* Avatar Stack */}
          <div className="flex items-center -space-x-2">
            {visibleUsers.map((user) => {
              const isActive = user.isSelf || isUserActive(user.updated);

              return (
                <div key={user.userId} className="relative">
                  <Avatar className="h-8 w-8 border-2 border-background ring-1 ring-border">
                    <AvatarFallback
                      className={`text-xs ${
                        user.isSelf
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted"
                      }`}
                    >
                      {getInitials(user.userName)}
                    </AvatarFallback>
                  </Avatar>
                  <span
                    className={`absolute -end-0.5 -bottom-0.5 size-3 rounded-full border-2 border-background ${
                      isActive ? "bg-emerald-500" : "bg-muted-foreground"
                    }`}
                  >
                    <span className="sr-only">
                      {isActive ? "Online" : "Offline"}
                    </span>
                  </span>
                </div>
              );
            })}
          </div>

          {/* Remaining Count Button */}
          {remainingCount > 0 && (
            <Button
              variant="secondary"
              size="icon"
              className="h-8 w-8 rounded-full text-xs font-medium bg-secondary text-muted-foreground hover:bg-secondary hover:text-foreground ring-1 ring-border"
            >
              +{remainingCount}
            </Button>
          )}
        </div>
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
            {allUsers.map((user) => {
              const isActive = user.isSelf || isUserActive(user.updated);

              return (
                <div
                  key={user.userId}
                  className={`flex items-center gap-3 p-2 rounded-md hover:bg-muted/50 transition-colors ${
                    user.isSelf ? "bg-muted/50" : ""
                  }`}
                >
                  <div className="relative">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback
                        className={`text-xs ${
                          user.isSelf
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted"
                        }`}
                      >
                        {getInitials(user.userName)}
                      </AvatarFallback>
                    </Avatar>
                    <span
                      className={`absolute -end-0.5 -bottom-0.5 size-2.5 rounded-full border-2 border-background ${
                        isActive ? "bg-emerald-500" : "bg-muted-foreground"
                      }`}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">
                      {user.userName}
                      {user.isSelf && " (You)"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {isActive
                        ? "Active now"
                        : user.updated
                          ? getTimeAgo(user.updated)
                          : "Offline"}
                    </p>
                  </div>
                </div>
              );
            })}

            {allUsers.length === 1 && (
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

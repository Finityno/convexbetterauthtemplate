"use client";

import { api } from "@/convex/_generated/api";
import usePresence from "@convex-dev/presence/react";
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

  // All users including current user
  const allUsers = [
    {
      user: userId,
      data: { name: userName },
      updated: Date.now(),
      isSelf: true,
    },
    ...(presenceState?.filter((user) => user.user !== userId) ?? []),
  ];

  const totalOnline = allUsers.length;
  const maxVisibleAvatars = 3;
  const visibleUsers = allUsers.slice(0, maxVisibleAvatars);
  const remainingCount = Math.max(0, totalOnline - maxVisibleAvatars);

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

  const isUserActive = (updated: number) => Date.now() - updated < 30000;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <div className="flex items-center gap-1 cursor-pointer">
          {/* Avatar Stack */}
          <div className="flex items-center -space-x-2">
            {visibleUsers.map((user) => {
              const userData = user.data as { name?: string };
              const displayName = userData?.name || user.user;
              const isActive = (user as any).isSelf || isUserActive(user.updated);

              return (
                <div key={user.user} className="relative">
                  <Avatar className="h-8 w-8 border-2 border-background ring-1 ring-border">
                    <AvatarFallback
                      className={`text-xs ${
                        (user as any).isSelf
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted"
                      }`}
                    >
                      {getInitials(displayName)}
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
              const userData = user.data as { name?: string };
              const displayName = userData?.name || user.user;
              const isSelf = (user as any).isSelf;
              const isActive = isSelf || isUserActive(user.updated);

              return (
                <div
                  key={user.user}
                  className={`flex items-center gap-3 p-2 rounded-md hover:bg-muted/50 transition-colors ${
                    isSelf ? "bg-muted/50" : ""
                  }`}
                >
                  <div className="relative">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback
                        className={`text-xs ${
                          isSelf
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted"
                        }`}
                      >
                        {getInitials(displayName)}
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
                      {displayName}
                      {isSelf && " (You)"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {isActive ? "Active now" : getTimeAgo(user.updated)}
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

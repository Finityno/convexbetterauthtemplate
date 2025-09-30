"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Hash, Plus, Loader2 } from "lucide-react";
import type { Id } from "@/convex/_generated/dataModel";

interface ChannelListProps {
  selectedChannelId?: Id<"channels">;
  onChannelSelect: (channelId: Id<"channels">) => void;
  onCreateChannel: () => void;
}

export function ChannelList({
  selectedChannelId,
  onChannelSelect,
  onCreateChannel,
}: ChannelListProps) {
  const channels = useQuery(api.channels.list);

  if (channels === undefined) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-sidebar border-r border-sidebar-border">
      {/* Header */}
      <div className="p-4 border-b border-sidebar-border">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-sidebar-foreground">
            Channels
          </h2>
          <button
            onClick={onCreateChannel}
            className="p-1.5 rounded-md hover:bg-sidebar-accent text-sidebar-foreground transition-colors"
            title="Create Channel"
          >
            <Plus className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Channel List */}
      <div className="flex-1 overflow-y-auto">
        {channels.length === 0 ? (
          <div className="p-4 text-center text-sm text-muted-foreground">
            No channels yet. Create one to get started!
          </div>
        ) : (
          <div className="py-2">
            {channels.map((channel) => (
              <button
                key={channel._id}
                onClick={() => onChannelSelect(channel._id)}
                className={`w-full flex items-center gap-2 px-4 py-2 text-left transition-colors ${
                  selectedChannelId === channel._id
                    ? "bg-sidebar-accent text-sidebar-accent-foreground"
                    : "text-sidebar-foreground hover:bg-sidebar-accent/50"
                }`}
              >
                <Hash className="h-4 w-4 flex-shrink-0" />
                <span className="truncate font-medium">{channel.name}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
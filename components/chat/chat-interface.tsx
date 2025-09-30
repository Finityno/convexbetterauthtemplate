"use client";

import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { ChannelList } from "./channel-list";
import { MessageList } from "./message-list";
import { MessageInput } from "./message-input";
import { CreateChannelDialog } from "./create-channel-dialog";
import { Hash, Menu, X } from "lucide-react";

export function ChatInterface() {
  const [selectedChannelId, setSelectedChannelId] = useState<
    Id<"channels"> | undefined
  >();
  const [isCreateChannelOpen, setIsCreateChannelOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const channels = useQuery(api.channels.list);
  const selectedChannel = useQuery(
    api.channels.get,
    selectedChannelId ? { channelId: selectedChannelId } : "skip"
  );

  // Auto-select first channel when channels load
  if (channels && channels.length > 0 && !selectedChannelId) {
    setSelectedChannelId(channels[0]._id);
  }

  const handleChannelCreated = () => {
    // The channel list will automatically update via Convex reactivity
  };

  return (
    <div className="flex h-full bg-background">
      {/* Sidebar - Mobile Toggle */}
      {isSidebarOpen && (
        <div className="w-64 flex-shrink-0 lg:block">
          <ChannelList
            selectedChannelId={selectedChannelId}
            onChannelSelect={setSelectedChannelId}
            onCreateChannel={() => setIsCreateChannelOpen(true)}
          />
        </div>
      )}

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Header */}
        <div className="h-16 border-b border-border flex items-center px-4 gap-4 bg-background flex-shrink-0">
          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-2 rounded-md hover:bg-muted text-foreground lg:hidden"
          >
            {isSidebarOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>

          {selectedChannel ? (
            <div className="flex items-center gap-2">
              <Hash className="h-5 w-5 text-muted-foreground" />
              <div>
                <h1 className="font-semibold text-foreground">
                  {selectedChannel.name}
                </h1>
                {selectedChannel.description && (
                  <p className="text-xs text-muted-foreground">
                    {selectedChannel.description}
                  </p>
                )}
              </div>
            </div>
          ) : (
            <h1 className="font-semibold text-foreground">
              Select a channel to start chatting
            </h1>
          )}
        </div>

        {/* Messages + Input */}
        {selectedChannelId ? (
          <>
            <MessageList channelId={selectedChannelId} />
            <MessageInput channelId={selectedChannelId} />
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-muted-foreground">
            {channels === undefined ? (
              <p>Loading channels...</p>
            ) : channels.length === 0 ? (
              <div className="text-center">
                <p className="mb-4">No channels yet.</p>
                <button
                  onClick={() => setIsCreateChannelOpen(true)}
                  className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity"
                >
                  Create Your First Channel
                </button>
              </div>
            ) : (
              <p>Select a channel from the sidebar</p>
            )}
          </div>
        )}
      </div>

      {/* Create Channel Dialog */}
      <CreateChannelDialog
        isOpen={isCreateChannelOpen}
        onClose={() => setIsCreateChannelOpen(false)}
        onChannelCreated={handleChannelCreated}
      />
    </div>
  );
}
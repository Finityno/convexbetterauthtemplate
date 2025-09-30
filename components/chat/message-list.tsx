"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Loader2, File } from "lucide-react";
import type { Id } from "@/convex/_generated/dataModel";
import { useEffect, useRef } from "react";

interface MessageListProps {
  channelId: Id<"channels">;
}

function MessageAttachment({ storageId, fileType, fileName }: {
  storageId: Id<"_storage">;
  fileType?: string;
  fileName?: string;
}) {
  const fileUrl = useQuery(api.messages.getFileUrl, { storageId });

  if (!fileUrl) {
    return (
      <div className="mt-2 p-2 border rounded-lg bg-muted flex items-center gap-2">
        <Loader2 className="h-4 w-4 animate-spin" />
        <span className="text-sm text-muted-foreground">Loading attachment...</span>
      </div>
    );
  }

  // Check if it's an image
  const isImage = fileType?.startsWith("image/");

  if (isImage) {
    return (
      <div className="mt-2">
        <a href={fileUrl} target="_blank" rel="noopener noreferrer">
          <img
            src={fileUrl}
            alt={fileName || "Image attachment"}
            className="max-w-md max-h-96 rounded-lg border object-cover cursor-pointer hover:opacity-90 transition-opacity"
          />
        </a>
        {fileName && (
          <p className="mt-1 text-xs text-muted-foreground">{fileName}</p>
        )}
      </div>
    );
  }

  // For non-image files, show a download link
  return (
    <div className="mt-2 p-3 border rounded-lg bg-muted flex items-center gap-3 hover:bg-muted/80 transition-colors">
      <File className="h-5 w-5 text-muted-foreground" />
      <div className="flex-1 min-w-0">
        <a
          href={fileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm font-medium text-foreground hover:underline truncate block"
        >
          {fileName || "Attachment"}
        </a>
        {fileType && (
          <p className="text-xs text-muted-foreground">{fileType}</p>
        )}
      </div>
    </div>
  );
}

export function MessageList({ channelId }: MessageListProps) {
  const messages = useQuery(api.messages.getRecent, {
    channelId,
    limit: 50,
  });
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  if (messages === undefined) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (messages.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-muted-foreground">
        No messages yet. Be the first to say something!
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-4">
      {messages.map((message) => (
        <div key={message._id} className="group">
          <div className="flex items-start gap-3">
            {/* Avatar placeholder */}
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
              <span className="text-sm font-semibold text-primary">
                {message.userName?.[0]?.toUpperCase() || "?"}
              </span>
            </div>

            {/* Message content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-baseline gap-2">
                <span className="font-semibold text-foreground">
                  {message.userName || "Unknown User"}
                </span>
                <span className="text-xs text-muted-foreground">
                  {new Date(message._creationTime).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>
              <p className="mt-1 text-foreground break-words whitespace-pre-wrap">
                {message.text}
              </p>

              {/* Display attachment if present */}
              {message.storageId && (
                <MessageAttachment
                  storageId={message.storageId}
                  fileType={message.fileType}
                  fileName={message.fileName}
                />
              )}
            </div>
          </div>
        </div>
      ))}
      <div ref={messagesEndRef} />
    </div>
  );
}
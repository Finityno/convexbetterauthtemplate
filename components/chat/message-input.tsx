"use client";

import { useState, useRef } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { ArrowUp } from "lucide-react";
import {
  PromptInput,
  PromptInputBody,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputToolbar,
  PromptInputTools,
  PromptInputAttachments,
  PromptInputAttachment,
  type PromptInputMessage,
} from "@/src/components/ai-elements/prompt-input";

interface MessageInputProps {
  channelId: Id<"channels">;
}

export function MessageInput({ channelId }: MessageInputProps) {
  const [text, setText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submittingRef = useRef(false);
  const currentUser = useQuery(api.auth.getCurrentUser);

  const generateUploadUrl = useMutation(api.messages.generateUploadUrl);
  const sendMessage = useMutation(api.messages.send).withOptimisticUpdate(
    (localStore, args) => {
      const { channelId: msgChannelId, text: msgText } = args;

      // Get the current messages for this channel
      const existingMessages = localStore.getQuery(api.messages.getRecent, {
        channelId: msgChannelId,
        limit: 50,
      });

      // Only apply optimistic update if we have loaded messages
      if (existingMessages !== undefined && currentUser) {
        const now = Date.now();
        const optimisticMessage = {
          _id: crypto.randomUUID() as Id<"messages">,
          _creationTime: now,
          channelId: msgChannelId,
          userId: currentUser.userId,
          userName: currentUser.name || currentUser.email || "You",
          text: msgText,
          storageId: args.storageId,
          fileType: args.fileType,
          fileName: args.fileName,
          fileSize: args.fileSize,
        };

        // Add the optimistic message to the end of the list
        localStore.setQuery(
          api.messages.getRecent,
          { channelId: msgChannelId, limit: 50 },
          [...existingMessages, optimisticMessage]
        );
      }
    }
  );

  const handleSubmit = async (message: PromptInputMessage) => {
    // Trim and validate the message text
    const messageText = message.text?.trim() || "";

    // Prevent double submission using ref
    if (!messageText || submittingRef.current) {
      return;
    }

    // Mark as submitting immediately
    submittingRef.current = true;
    setIsSubmitting(true);

    // Clear input immediately for instant feedback
    setText("");

    try {
      let storageId: Id<"_storage"> | undefined;
      let fileType: string | undefined;
      let fileName: string | undefined;
      let fileSize: number | undefined;

      // Handle file upload if present
      if (message.files && message.files.length > 0) {
        const file = message.files[0]; // Take the first file

        // Generate upload URL
        const uploadUrl = await generateUploadUrl();

        // Upload the file
        const result = await fetch(uploadUrl, {
          method: "POST",
          headers: { "Content-Type": file.mediaType || "application/octet-stream" },
          body: file.data,
        });

        if (!result.ok) {
          throw new Error("Failed to upload file");
        }

        const { storageId: uploadedStorageId } = await result.json();
        storageId = uploadedStorageId;
        fileType = file.mediaType;
        fileName = file.filename;
        fileSize = file.data?.size;
      }

      await sendMessage({
        channelId,
        text: messageText,
        storageId,
        fileType,
        fileName,
        fileSize,
      });
    } catch (error) {
      console.error("Failed to send message:", error);
      // Restore text on error so user can retry
      setText(messageText);

      // Show user-friendly error message
      const errorMessage = error instanceof Error ? error.message : "Failed to send message";
      if (errorMessage !== "Message cannot be empty") {
        alert(errorMessage);
      }
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <div className="p-4 flex-shrink-0">
      <PromptInput
        onSubmit={handleSubmit}
        className="divide-y-0"
        accept="image/*"
        maxFiles={1}
        maxFileSize={10 * 1024 * 1024} // 10MB
      >
        <PromptInputAttachments>
          {(attachment) => <PromptInputAttachment data={attachment} />}
        </PromptInputAttachments>
        <PromptInputBody>
          <PromptInputTextarea
            onChange={(e) => setText(e.target.value)}
            value={text}
            placeholder="Type a message... (Shift+Enter for new line)"
          />
        </PromptInputBody>
        <PromptInputToolbar>
          <PromptInputTools />
          <PromptInputSubmit
            disabled={!text.trim() || isSubmitting}
            status={isSubmitting ? "streaming" : "ready"}
          >
            <ArrowUp className="size-4" />
          </PromptInputSubmit>
        </PromptInputToolbar>
      </PromptInput>
    </div>
  );
}
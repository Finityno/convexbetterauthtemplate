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
      await sendMessage({
        channelId,
        text: messageText,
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
      <PromptInput onSubmit={handleSubmit} className="divide-y-0">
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
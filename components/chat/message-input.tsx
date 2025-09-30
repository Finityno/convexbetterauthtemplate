"use client";

import { useState } from "react";
import { useMutation } from "convex/react";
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
  const sendMessage = useMutation(api.messages.send);

  const handleSubmit = async (message: PromptInputMessage) => {
    const hasText = Boolean(message.text);

    if (!hasText || isSubmitting) {
      return;
    }

    setIsSubmitting(true);
    try {
      await sendMessage({
        channelId,
        text: message.text!,
      });
      setText("");
    } catch (error) {
      console.error("Failed to send message:", error);
      alert(error instanceof Error ? error.message : "Failed to send message");
    } finally {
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
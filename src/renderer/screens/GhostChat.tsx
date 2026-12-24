import { useEffect, useRef, useState, type ReactNode } from "react";
import { SendIcon } from "../components/Icons";
import ScreenHeader from "../components/ScreenHeader";
import ScrollArea from "../components/ScrollArea";
import { GHOST_LOOKS } from "../nudges/ghostLooks";
import NudgeGhost, { type GhostMood } from "../nudges/NudgeGhost";
import type {
  ChatEntry,
  GhostMascotState,
  GhostMessagePayload,
  ChatResponsePayload,
} from "../../shared/ipc-contract";
import { IPC } from "../../shared/ipc-contract";
import {
  isChatResponsePayload,
  isGhostMessagePayload,
} from "../../shared/ipc-validators";

// Matches Ghost Chat in DESIGN.md

interface Props {
  task: string;
  trigger?: string;
  prefillMessage?: string;
  ghostState: GhostMascotState; // the session state, shown in the header
  onBack: () => void;
}

// English like the rest of the app, with 12 or 24 hours from the system
const TIME_FORMAT = new Intl.DateTimeFormat("en-US", {
  hour: "numeric",
  minute: "2-digit",
  hourCycle: window.electronAPI.uses24HourTime ? "h23" : "h12",
});

export default function GhostChat({
  task,
  trigger,
  prefillMessage,
  ghostState,
  onBack,
}: Props) {
  const [chatHistory, setChatHistory] = useState<ChatEntry[]>([]);
  const [input, setInput] = useState("");
  const [isThinking, setIsThinking] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  // Track whether we've already shown the opening greeting
  const greeted = useRef(false);

  useEffect(() => {
    // Ghost greeting on first open — only once per mount
    if (!greeted.current) {
      greeted.current = true;
      const greeting: ChatEntry = {
        role: "ghost",
        content:
          trigger === "stuck"
            ? `looks like you might be stuck on "${task}". what's blocking you?`
            : `hey, i'm here while you work on "${task}". i'll stay quiet unless something changes.`,
        timestamp: Date.now(),
      };

      if (prefillMessage) {
        // Chip was tapped — add the chip text as the user's first message and auto-send it
        const userMsg: ChatEntry = {
          role: "user",
          content: prefillMessage,
          timestamp: Date.now() + 1,
        };
        const initialHistory = [greeting, userMsg];
        setChatHistory(initialHistory);
        setIsThinking(true);
        window.electronAPI.sendChat({
          message: prefillMessage,
          chatHistory: initialHistory,
        });
      } else {
        setChatHistory([greeting]);
      }
    }

    window.electronAPI.onGhostMessage((d) => {
      if (!isGhostMessagePayload(d)) {
        console.warn("[electronAPI] Ignored invalid GHOST_MESSAGE payload");
        return;
      }

      setChatHistory((h) => [
        ...h,
        { role: "ghost", content: d.message, timestamp: d.timestamp },
      ]);
    });
    window.electronAPI.onChatResponse((d) => {
      if (!isChatResponsePayload(d)) {
        console.warn("[electronAPI] Ignored invalid CHAT_RESPONSE payload");
        return;
      }

      setIsThinking(false);
      setChatHistory((h) => [
        ...h,
        { role: "ghost", content: d.message, timestamp: d.timestamp },
      ]);
    });

    return () => {
      window.electronAPI.removeAllListeners(IPC.GHOST_MESSAGE);
      window.electronAPI.removeAllListeners(IPC.CHAT_RESPONSE);
    };
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chatHistory, isThinking]);

  const sendMessage = () => {
    const text = input.trim();
    if (!text || isThinking) return;
    setInput("");
    const entry: ChatEntry = {
      role: "user",
      content: text,
      timestamp: Date.now(),
    };
    const next = [...chatHistory, entry];
    setChatHistory(next);
    setIsThinking(true);
    window.electronAPI.sendChat({ message: text, chatHistory: next });
  };

  const canSend = input.trim() !== "" && !isThinking;
  const look = GHOST_LOOKS[ghostState];

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        fontFamily: "var(--fg-font)",
        color: "var(--fg-text)",
        overflow: "hidden",
      }}
    >
      <ScreenHeader
        title="ghost chat"
        backLabel="back to session"
        onBack={onBack}
      >
        <span
          style={{
            display: "flex",
            alignItems: "center",
            gap: 7,
            fontSize: 12.5,
            fontWeight: 500,
            color: look.state,
          }}
        >
          <span
            style={{
              width: 7,
              height: 7,
              borderRadius: "50%",
              background: look.state,
            }}
          />
          {look.word}
        </span>
      </ScreenHeader>

      <ScrollArea
        ref={scrollRef}
        fade={12}
        style={{
          padding: "12px 8px 16px 20px",
          display: "flex",
          flexDirection: "column",
          gap: 14,
        }}
      >
        {/* Screen readers read each new message. The thinking dots stay out,
            because they announce themselves. */}
        <div
          role="log"
          aria-label="chat"
          style={{ display: "flex", flexDirection: "column", gap: 14 }}
        >
          {chatHistory.map((msg, i) =>
            msg.role === "user" ? (
              <UserMessage key={i} entry={msg} />
            ) : (
              <GhostRow key={i} mood="happy">
                <div className="fg-chat-message fg-chat-message-ghost">
                  {msg.content}
                </div>
                <TimeSent timestamp={msg.timestamp} />
              </GhostRow>
            ),
          )}
        </div>
        {isThinking && (
          <GhostRow mood="thinking">
            <div className="fg-chat-message fg-chat-message-ghost">
              <div
                role="status"
                aria-label="ghost is thinking"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 5,
                  height: 20,
                }}
              >
                <span className="fg-chat-dot" />
                <span className="fg-chat-dot" />
                <span className="fg-chat-dot" />
              </div>
            </div>
          </GhostRow>
        )}
      </ScrollArea>

      <div style={{ flexShrink: 0, padding: "8px 12px 12px" }}>
        <div className="fg-chat-composer fg-focus-group">
          <input
            type="text"
            aria-label="message"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") sendMessage();
            }}
            placeholder="chat with your ghost"
          />
          {/* Not disabled, so it keeps keyboard focus after sending */}
          <button
            className="fg-chat-send"
            onClick={sendMessage}
            aria-disabled={!canSend}
            aria-label="send"
            title="send"
          >
            <SendIcon />
          </button>
        </div>
      </div>
    </div>
  );
}

function TimeSent({ timestamp }: { timestamp: number }) {
  return (
    <span
      style={{
        padding: "0 2px",
        font: "500 12px/16px var(--fg-mono)",
        fontVariantNumeric: "tabular-nums",
        color: "var(--fg-text-muted)",
      }}
    >
      {TIME_FORMAT.format(timestamp).toLowerCase()}
    </span>
  );
}

function GhostRow({ mood, children }: { mood: GhostMood; children: ReactNode }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "flex-start",
        gap: 10,
        paddingRight: 28,
      }}
    >
      <div style={{ flexShrink: 0 }}>
        <NudgeGhost
          tint="var(--fg-ghost-calm)"
          mood={mood}
          glow="none"
          size={28}
          still
        />
      </div>
      <div
        style={{
          minWidth: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          gap: 4,
        }}
      >
        {children}
      </div>
    </div>
  );
}

function UserMessage({ entry }: { entry: ChatEntry }) {
  return (
    <div
      style={{
        alignSelf: "flex-end",
        maxWidth: 270,
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-end",
        gap: 4,
      }}
    >
      <div className="fg-chat-message fg-chat-message-user">
        {entry.content}
      </div>
      <TimeSent timestamp={entry.timestamp} />
    </div>
  );
}

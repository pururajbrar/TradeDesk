import React, { useEffect, useRef, useState } from "react";
import {
  AutoAwesome,
  Close,
  Send,
  SmartToyOutlined,
} from "@mui/icons-material";

import api, { getErrorMessage } from "../api";
import { useAuth } from "./AuthContext";

import "./AiHelper.css";

const SUGGESTIONS = [
  "How is my portfolio doing?",
  "Show my holdings",
  "What are today's top gainers?",
  "Explain CNC vs MIS",
];

const AiHelper = () => {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [source, setSource] = useState(null);
  const [error, setError] = useState("");

  const messagesRef = useRef(null);
  const inputRef = useRef(null);
  const initializedRef = useRef(false);

  const firstName = (user?.name || "there").split(" ")[0];

  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;
    setMessages([
      {
        role: "assistant",
        content: `Hi ${firstName}! I'm your TradeDesk AI Coach. Ask me about your portfolio, funds, holdings, positions, orders, watchlist, stock quotes, or market movers.`,
      },
    ]);
  }, [firstName]);

  useEffect(() => {
    if (!open) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") setOpen(false);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const node = messagesRef.current;
    if (node) node.scrollTop = node.scrollHeight;
    if (inputRef.current) inputRef.current.focus();
  }, [open, messages, sending, error]);

  const requestReply = async (conversation) => {
    setSending(true);
    setError("");

    try {
      const payload = conversation
        .filter(
          (message) =>
            message.role === "user" || message.role === "assistant"
        )
        .slice(-12);

      const { data } = await api.post("/ai/chat", { messages: payload });

      setMessages([
        ...conversation,
        { role: "assistant", content: data.reply },
      ]);
      if (data.source) setSource(data.source);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSending(false);
    }
  };

  const sendMessage = (value) => {
    const content = String(value ?? input).trim();

    if (!content || sending) return;

    const conversation = [...messages, { role: "user", content }];
    setMessages(conversation);
    setInput("");
    setError("");

    if (inputRef.current) inputRef.current.style.height = "auto";

    requestReply(conversation);
  };

  const retry = () => {
    if (sending) return;

    const lastUserIndex = messages
      .map((message) => message.role)
      .lastIndexOf("user");

    if (lastUserIndex === -1) return;

    requestReply(messages.slice(0, lastUserIndex + 1));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    sendMessage(input);
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      sendMessage(input);
    }
  };

  const handleInputChange = (event) => {
    setInput(event.target.value);
    event.target.style.height = "auto";
    event.target.style.height = `${Math.min(event.target.scrollHeight, 96)}px`;
  };

  const subtitle =
    source === "ai"
      ? "AI provider connected"
      : source === "local"
        ? "Local coach · no API key needed"
        : "Portfolio-aware assistant";

  return (
    <>
      <button
        type="button"
        className={`ai-launcher ${open ? "is-open" : ""}`}
        onClick={() => setOpen((isOpen) => !isOpen)}
        aria-label={open ? "Close TradeDesk AI Coach" : "Open TradeDesk AI Coach"}
        aria-expanded={open}
        title={open ? "Close AI Coach" : "Ask the AI Coach"}
      >
        {open ? <Close /> : <AutoAwesome />}
        {!open && <span>AI Coach</span>}
      </button>

      {open && (
        <section
          className="ai-panel"
          role="dialog"
          aria-label="TradeDesk AI Coach"
        >
          <header className="ai-header">
            <div className="ai-brand">
              <span className="ai-avatar">
                <SmartToyOutlined />
              </span>
              <div>
                <h3>TradeDesk AI Coach</h3>
                <p>{subtitle}</p>
              </div>
            </div>
            <button
              type="button"
              className="ai-close"
              onClick={() => setOpen(false)}
              aria-label="Close AI coach"
            >
              <Close />
            </button>
          </header>

          <div
            className="ai-messages"
            ref={messagesRef}
            aria-live="polite"
            aria-busy={sending}
          >
            {messages.map((message, index) => (
              <div
                className={`ai-message ${message.role}`}
                key={`${message.role}-${index}`}
              >
                {message.role === "assistant" && (
                  <span className="ai-message-avatar">
                    <AutoAwesome />
                  </span>
                )}
                <div className="ai-bubble">{message.content}</div>
              </div>
            ))}

            {sending && (
              <div className="ai-message assistant">
                <span className="ai-message-avatar">
                  <AutoAwesome />
                </span>
                <div className="ai-bubble ai-typing" aria-label="Thinking">
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            )}

            {error && (
              <div className="ai-error">
                <span>{error}</span>
                <button type="button" onClick={retry} disabled={sending}>
                  Retry
                </button>
              </div>
            )}
          </div>

          {messages.length <= 1 && (
            <div className="ai-suggestions">
              {SUGGESTIONS.map((suggestion) => (
                <button
                  type="button"
                  key={suggestion}
                  onClick={() => sendMessage(suggestion)}
                  disabled={sending}
                >
                  {suggestion}
                </button>
              ))}
            </div>
          )}

          <form className="ai-input-row" onSubmit={handleSubmit}>
            <textarea
              ref={inputRef}
              value={input}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              rows={1}
              placeholder="Ask about your portfolio..."
              aria-label="Message the AI coach"
              disabled={sending}
            />
            <button
              type="submit"
              disabled={!input.trim() || sending}
              aria-label="Send message"
            >
              <Send />
            </button>
          </form>

          <p className="ai-disclaimer">
            Educational demo assistant. Not investment advice.
          </p>
        </section>
      )}
    </>
  );
};

export default AiHelper;

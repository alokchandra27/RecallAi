import { useEffect, useRef } from "react";
import "../styles/chatComposer.css";

const ChatComposer = ({ input, isThinking, onInputChange, onSubmit }) => {
  const textareaRef = useRef(null);

  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.style.height = "auto";
    textarea.style.height = `${Math.min(textarea.scrollHeight, 112)}px`;
  }, [input]);

  const handleKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      onSubmit(event);
    }
  };

  return (
    <div className="composer-wrap">
      <form className="composer" onSubmit={onSubmit}>
        <label className="sr-only" htmlFor="chat-message">Message Recall AI</label>
        <textarea ref={textareaRef} id="chat-message" value={input} onChange={onInputChange} placeholder="Continue a thought or start something new..." rows="1" onKeyDown={handleKeyDown} aria-describedby="composer-note" />
        <button type="submit" className="send-button" aria-label={isThinking ? "Recall AI is thinking" : "Send message"} disabled={!input.trim() || isThinking}>{isThinking ? <span className="send-spinner" aria-hidden="true" /> : <span aria-hidden="true">↑</span>}</button>
      </form>
      <p className="composer-note" id="composer-note">Recall AI can make mistakes. Check important information.</p>
    </div>
  );
};

export default ChatComposer;

import "../styles/chatComposer.css";

const ChatComposer = ({ input, isThinking, onInputChange, onSubmit }) => {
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
        <textarea id="chat-message" value={input} onChange={onInputChange} placeholder="Ask Recall AI anything..." rows="1" onKeyDown={handleKeyDown} />
        <button type="submit" className="send-button" aria-label="Send message" disabled={!input.trim() || isThinking}>↑</button>
      </form>
      <p className="composer-note">Recall AI can make mistakes. Check important information.</p>
    </div>
  );
};

export default ChatComposer;

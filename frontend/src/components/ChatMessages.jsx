import { useState } from "react";
import "../styles/chatMessages.css";

const suggestions = ["Product launch notes", "Q4 research ideas", "Onboarding flow review"];

const renderContent = (content) => {
  const blocks = content.split("```");
  return blocks.map((block, index) => {
    if (index % 2 === 1) return <pre key={`code-${index}`}><code>{block.replace(/^\w+\n/, "")}</code></pre>;
    return block.split("\n").map((line, lineIndex) => <span key={`${index}-${lineIndex}`}>{line}{lineIndex < block.split("\n").length - 1 && <br />}</span>);
  });
};

const ChatMessages = ({ messages, isThinking, messagesEndRef, onSuggestion, onRetry }) => {
  const [copiedId, setCopiedId] = useState(null);

  const copyMessage = async (message) => {
    await navigator.clipboard?.writeText(message.content);
    setCopiedId(message.id);
    window.setTimeout(() => setCopiedId(null), 1600);
  };

  return (
  <section className="conversation" aria-label="Chat conversation">
    <div className="conversation-content">
      {/* <div className="conversation-intro">
        <span className="intro-icon">✦</span>
        <span className="eyebrow">Recall AI assistant</span>
        <h2>What are you working on?</h2>
        <p>Search your memory, shape an idea, or pick up where you left off.</p>
        <div className="memory-context"><span className="context-spark">✦</span><span><strong>Recall AI remembers your work.</strong> Continue from a saved thread or start a new idea.</span></div>
        <div className="recent-memories"><div className="recent-heading"><span className="eyebrow">Recent memories</span><span className="memory-count">3 saved</span></div><div className="suggestion-list">{suggestions.map((suggestion) => <button type="button" key={suggestion} onClick={() => onSuggestion(suggestion)}><span aria-hidden="true">↗</span>{suggestion}</button>)}</div></div>
      </div> */}
      <div className="messages">
        {messages.map((message) => (
          <article className={`message message--${message.role}`} key={message.id}>
            {message.role === "assistant" && <span className="message-avatar">R</span>}
            <div className="message-body"><p>{renderContent(message.content)}</p><div className="message-meta"><time>{message.time}</time>{message.role === "assistant" && <div className="message-actions"><button type="button" aria-label="Copy response" onClick={() => copyMessage(message)}>{copiedId === message.id ? "Copied" : "Copy"}</button><button type="button" aria-label="Regenerate response" onClick={onRetry}>Retry</button></div>}</div></div>
          </article>
        ))}
        {isThinking && <article className="message message--assistant"><span className="message-avatar">R</span><div className="message-body thinking"><i /><i /><i /></div></article>}
        <div ref={messagesEndRef} />
      </div>
    </div>
  </section>
  );
};

export default ChatMessages;

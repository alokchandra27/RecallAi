import "../styles/chatMessages.css";

const ChatMessages = ({ messages, isThinking, messagesEndRef }) => (
  <section className="conversation" aria-label="Chat conversation">
    <div className="conversation-intro">
      <span className="intro-icon">✦</span>
      <span className="eyebrow">Recall AI assistant</span>
      <h2>What are you working on?</h2>
      <p>Search your memory, shape an idea, or pick up where you left off.</p>
    </div>
    <div className="messages">
      {messages.map((message) => (
        <article className={`message message--${message.role}`} key={message.id}>
          {message.role === "assistant" && <span className="message-avatar">R</span>}
          <div className="message-body"><p>{message.content}</p><time>{message.time}</time></div>
        </article>
      ))}
      {isThinking && <article className="message message--assistant"><span className="message-avatar">R</span><div className="message-body thinking"><i /><i /><i /></div></article>}
      <div ref={messagesEndRef} />
    </div>
  </section>
);

export default ChatMessages;

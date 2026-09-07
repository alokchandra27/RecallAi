import "../styles/chatSidebar.css";

const ChatSidebar = ({
  chats,
  activeChat,
  isOpen,
  onClose,
  onSelectChat,
  onNewChat,
}) => (
  <aside className={`chat-sidebar ${isOpen ? "is-open" : ""}`}>
    <div className="sidebar-heading">
      <div>
        <span className="eyebrow">Workspace</span>
        <h1>Conversations</h1>
      </div>
      <button
        type="button"
        className="icon-button close-button"
        aria-label="Close previous chats"
        onClick={onClose}
      >
        ×
      </button>
    </div>
    <button type="button" className="new-chat-button" onClick={onNewChat}>
      <span aria-hidden="true">+</span> New conversation
    </button>
    <div className="chat-list" aria-label="Recent conversations">
      <span className="eyebrow">Recent</span>
      {chats.map((chat) => (
        <button
          type="button"
          className={`chat-history-item ${activeChat === chat.id ? "is-active" : ""}`}
          key={chat.id}
          onClick={() => onSelectChat(chat._id)}
        >
          <span className="chat-history-icon" aria-hidden="true">
            ↗
          </span>
          <span className="chat-history-copy">
            <strong>{chat.title}</strong>
            <small>{chat.date}</small>
          </span>
        </button>
      ))}
    </div>
    <div className="sidebar-footer">
      <span className="avatar">A</span>
      <span>
        <strong>Personal workspace</strong>
        <small>Free plan · Memory active</small>
      </span>
      <button
        type="button"
        className="workspace-menu"
        aria-label="Open workspace menu"
      >
        •••
      </button>
    </div>
  </aside>
);

export default ChatSidebar;

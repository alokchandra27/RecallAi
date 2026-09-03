import { Link } from "react-router-dom";
import ThemeToggle from "./ThemeToggle";
import "../styles/chatHeader.css";

const ChatHeader = ({ onOpenSidebar }) => (
  <header className="chat-header">
    <button type="button" className="icon-button menu-button" aria-label="Open previous chats" onClick={onOpenSidebar}>
      <span aria-hidden="true">☰</span>
    </button>
    <Link to="/" className="chat-brand">
      <span className="brand-mark">R</span>
      <span>Recall AI</span>
    </Link>
    <div className="header-actions">
      <span className="status-label"><span className="status-dot" />Memory ready</span>
      <ThemeToggle />
    </div>
  </header>
);

export default ChatHeader;

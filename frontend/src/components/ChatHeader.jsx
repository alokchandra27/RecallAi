import { Link } from "react-router-dom";
import ThemeToggle from "./ThemeToggle";
import "../styles/chatHeader.css";

const ChatHeader = ({ onOpenSidebar, isMemoryOpen, onToggleMemory, onCloseMemory }) => (
  <header className="chat-header">
    <button type="button" className="icon-button menu-button" aria-label="Open previous chats" onClick={onOpenSidebar}>
      <span aria-hidden="true">☰</span>
    </button>
    <Link to="/" className="chat-brand">
      <span className="brand-mark">R</span>
      <span>Recall AI</span>
    </Link>
    <div className="header-actions">
        {/* <div className="memory-status-wrap">
          <button type="button" className={`status-label ${isMemoryOpen ? "is-open" : ""}`} aria-expanded={isMemoryOpen} aria-controls="memory-popover" onClick={onToggleMemory}>
            <span className="status-dot" />Memory ready <span className="status-chevron" aria-hidden="true">⌄</span>
          </button>
          {isMemoryOpen && (
            <div className="memory-popover" id="memory-popover" role="dialog" aria-label="Memory status">
              <div className="popover-heading"><span className="memory-popover-icon">✦</span><div><strong>Memory is active</strong><p>Recall AI can use saved context from your previous conversations.</p></div></div>
              <div className="popover-actions">
                <button type="button" onClick={onCloseMemory}>View memories <span aria-hidden="true">↗</span></button>
                <button type="button" onClick={onCloseMemory}>Manage memory <span aria-hidden="true">→</span></button>
                <button type="button" className="danger-action" onClick={onCloseMemory}>Clear memory</button>
              </div>
            </div>
          )}
        </div> */}
      <Link to="/login" className="auth-nav-link">
        Log in
      </Link>
      <Link to="/register" className="auth-nav-link">
        Register
      </Link>
      <ThemeToggle />
    </div>
  </header>
);

export default ChatHeader;

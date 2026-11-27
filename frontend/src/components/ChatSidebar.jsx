import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/AxiosConfig";
import "../styles/chatSidebar.css";

const ChatSidebar = ({ chats, activeChat, isOpen, onClose, onSelectChat, onNewChat }) => {
  const [user, setUser] = useState(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchCurrentUser = async () => {
      try {
        const res = await API.get("/auth/current");
        if (res.data?.user) {
          setUser(res.data.user);
        }
      } catch (error) {
        setUser(null);
      }
    };

    fetchCurrentUser();
  }, []);

  const handleLogout = async () => {
    try {
      await API.post("/auth/logout");
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      localStorage.removeItem("token");
      setUser(null);
      setIsMenuOpen(false);
      navigate("/login");
    }
  };

  const displayName = user?.fullName
    ? `${user.fullName.firstName} ${user.fullName.lastName}`
    : "Personal workspace";

  const avatarInitial = user?.fullName?.firstName
    ? user.fullName.firstName.charAt(0).toUpperCase()
    : "A";

  return (
    <aside className={`chat-sidebar ${isOpen ? "is-open" : ""}`}>
      <div className="sidebar-heading">
        <div>
          <span className="eyebrow">Workspace</span>
          <h1>Conversations</h1>
        </div>
        <button type="button" className="icon-button close-button" aria-label="Close previous chats" onClick={onClose}>
          ×
        </button>
      </div>
      <button type="button" className="new-chat-button" onClick={onNewChat}>
        <span aria-hidden="true">+</span> New conversation
      </button>
      <div className="chat-list" aria-label="Recent conversations">
        <span className="eyebrow">Recent</span>
        {chats.map((chat) => (
          <button type="button" className={`chat-history-item ${activeChat === chat.id ? "is-active" : ""}`} key={chat.id} onClick={() => onSelectChat(chat.id)}>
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
      <div className="sidebar-footer" style={{ position: "relative" }}>
        <span className="avatar">{avatarInitial}</span>
        <span>
          <strong>{displayName}</strong>
          {/* <small>Free plan · Memory active</small> */}
        </span>
        <button
          type="button"
          className="workspace-menu"
          aria-label="Open workspace menu"
          onClick={() => setIsMenuOpen((prev) => !prev)}
        >
          •••
        </button>

        {isMenuOpen && (
          <div
            style={{
              position: "absolute",
              bottom: "calc(100% + 8px)",
              right: "12px",
              backgroundColor: "var(--surface-elevated, #1e1e1e)",
              border: "1px solid rgba(128, 128, 128, 0.25)",
              borderRadius: "8px",
              padding: "4px",
              boxShadow: "0 4px 12px rgba(0, 0, 0, 0.25)",
              zIndex: 50,
              minWidth: "120px",
            }}
          >
            <button
              type="button"
              onClick={handleLogout}
              style={{
                width: "100%",
                padding: "8px 12px",
                textAlign: "left",
                background: "transparent",
                border: "none",
                color: "#ef4444",
                fontSize: "0.875rem",
                fontWeight: "500",
                cursor: "pointer",
                borderRadius: "6px",
              }}
            >
              Log out
            </button>
          </div>
        )}
      </div>
    </aside>
  );
};

export default ChatSidebar;

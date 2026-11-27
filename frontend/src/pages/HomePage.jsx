import { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import ChatComposer from "../components/ChatComposer";
import ChatHeader from "../components/ChatHeader";
import ChatMessages from "../components/ChatMessages";
import ChatSidebar from "../components/ChatSidebar";
import "../styles/homePage.css";
import API from "../api/AxiosConfig";

const getTime = (date = new Date()) =>
  new Intl.DateTimeFormat("en", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date));

const HomePage = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [chats, setChats] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [isMemoryOpen, setIsMemoryOpen] = useState(false);
  const messagesEndRef = useRef(null);
  const socketRef = useRef(null);
  const activeChatRef = useRef(activeChat);
  const pendingChatRef = useRef(null);
  const skipHistoryRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isThinking]);

  useEffect(() => {
    const closeMemoryPopover = (event) => {
      if (event.key === "Escape") setIsMemoryOpen(false);
    };
    window.addEventListener("keydown", closeMemoryPopover);
    return () => window.removeEventListener("keydown", closeMemoryPopover);
  }, []);

  useEffect(() => {
    const token =
      localStorage.getItem("token") || sessionStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return undefined;
    }

    const socketUrl = API.defaults.baseURL.replace(/\/api\/?$/, "");
    const socket = io(socketUrl, { auth: { token } });
    socketRef.current = socket;

    socket.on("connect_error", (error) => {
      console.error("Socket connection failed:", error.message);
      toast.error(error.message || "Could not connect to Recall AI.");
    });

    socket.on("ai-response", (data) => {
      if (String(data.chat) !== String(pendingChatRef.current)) return;

      if (String(data.chat) === String(activeChatRef.current)) {
        setMessages((currentMessages) => [
          ...currentMessages,
          {
            id: data.messageId || `assistant-${Date.now()}`,
            role: "assistant",
            content: data.content,
            time: getTime(data.createdAt),
          },
        ]);
      }

      pendingChatRef.current = null;
      setIsThinking(false);
    });

    socket.on("ai-response-error", (data) => {
      if (String(data.chat) !== String(pendingChatRef.current)) return;

      pendingChatRef.current = null;
      setIsThinking(false);
      toast.error(data.error || "Failed to get a response. Please try again.");
    });

    const fetchChats = async () => {
      try {
        const response = await API.get("/chat");
        const formattedChats = response.data.chats.map((chat) => ({
          id: chat._id,
          title: chat.title,
          date: getTime(chat.lastActivity || chat.updatedAt),
        }));

        setChats(formattedChats);
        if (formattedChats.length > 0) {
          activeChatRef.current = formattedChats[0].id;
          setActiveChat(formattedChats[0].id);
        }
      } catch (error) {
        if (error.response?.status === 401) {
          navigate("/login");
          return;
        }
        toast.error(
          error.response?.data?.message || "Could not load your conversations.",
        );
      }
    };

    fetchChats();

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [navigate]);

  useEffect(() => {
    if (!activeChat) return undefined;

    if (String(skipHistoryRef.current) === String(activeChat)) {
      skipHistoryRef.current = null;
      return undefined;
    }

    let isCurrent = true;

    const fetchMessages = async () => {
      try {
        const response = await API.get(`/chat/${activeChat}/messages`);
        if (!isCurrent) return;

        setMessages(
          response.data.messages.map((message) => ({
            id: message._id,
            role: message.role === "user_input" ? "user" : "assistant",
            content: message.content,
            time: getTime(message.createdAt),
          })),
        );
      } catch (error) {
        if (isCurrent) {
          toast.error(
            error.response?.data?.message || "Could not load this conversation.",
          );
        }
      }
    };

    fetchMessages();
    return () => {
      isCurrent = false;
    };
  }, [activeChat]);

  const sendMessage = async (content, { appendUser = true } = {}) => {
    const trimmedContent = content.trim();
    if (!trimmedContent || isThinking) return;

    const socket = socketRef.current;
    if (!socket?.connected) {
      toast.error("Connecting to Recall AI. Please try again in a moment.");
      return;
    }

    let chatId = activeChatRef.current;
    if (!chatId) {
      try {
        const response = await API.post("/chat", {
          title: trimmedContent.slice(0, 60),
        });
        const chat = response.data.chat;
        chatId = chat._id;
        activeChatRef.current = chatId;
        skipHistoryRef.current = chatId;
        setActiveChat(chatId);
        setMessages([]);
        setChats((currentChats) => [
          {
            id: chatId,
            title: chat.title,
            date: getTime(chat.lastActivity || chat.createdAt),
          },
          ...currentChats,
        ]);
      } catch (error) {
        toast.error(
          error.response?.data?.message || "Could not start a conversation.",
        );
        return;
      }
    }

    if (appendUser) {
      setMessages((currentMessages) => [
        ...currentMessages,
        {
          id: `user-${Date.now()}`,
          role: "user",
          content: trimmedContent,
          time: getTime(),
        },
      ]);
      setInput("");
    }

    pendingChatRef.current = chatId;
    setIsThinking(true);
    socket.emit("ai-message", { chat: chatId, content: trimmedContent });
  };

  const submitMessage = (event) => {
    event.preventDefault();
    sendMessage(input);
  };

  const retryResponse = () => {
    const lastUserMessage = [...messages]
      .reverse()
      .find((message) => message.role === "user");
    if (lastUserMessage) {
      sendMessage(lastUserMessage.content, { appendUser: false });
    }
  };

  const startNewChat = async () => {
    const title = window.prompt(
      "Enter a title for the new conversation:",
      "Untitled conversation",
    );
    if (title === null) return;

    try {
      const response = await API.post("/chat", {
        title: title.trim() || "Untitled conversation",
      });
      const chat = response.data.chat;
      const newChat = {
        id: chat._id,
        title: chat.title,
        date: getTime(chat.lastActivity || chat.createdAt),
      };

      setChats((currentChats) => [newChat, ...currentChats]);
      activeChatRef.current = newChat.id;
      skipHistoryRef.current = newChat.id;
      setActiveChat(newChat.id);
      setMessages([]);
      setIsSidebarOpen(false);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Could not create a conversation.",
      );
    }
  };

  const selectChat = (chatId) => {
    activeChatRef.current = chatId;
    setActiveChat(chatId);
    setMessages([]);
    setIsSidebarOpen(false);
  };

  return (
    <div className="chat-app">
      <ChatHeader
        onOpenSidebar={() => setIsSidebarOpen(true)}
        isMemoryOpen={isMemoryOpen}
        onToggleMemory={() => setIsMemoryOpen((isOpen) => !isOpen)}
        onCloseMemory={() => setIsMemoryOpen(false)}
      />

      <div className="chat-layout">
        <ChatSidebar
          chats={chats}
          activeChat={activeChat}
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
          onSelectChat={selectChat}
          onNewChat={startNewChat}
        />
        {isSidebarOpen && (
          <button
            type="button"
            className="sidebar-backdrop"
            aria-label="Close conversation menu"
            onClick={() => setIsSidebarOpen(false)}
          />
        )}

        <main className="chat-main">
          <ChatMessages
            messages={messages}
            isThinking={isThinking}
            messagesEndRef={messagesEndRef}
            onSuggestion={(suggestion) => setInput(suggestion)}
            onRetry={retryResponse}
          />
          <ChatComposer
            input={input}
            isThinking={isThinking}
            onInputChange={(event) => setInput(event.target.value)}
            onSubmit={submitMessage}
          />
        </main>
      </div>
    </div>
  );
};

export default HomePage;

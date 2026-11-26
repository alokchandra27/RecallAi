import { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import ChatComposer from "../components/ChatComposer";
import ChatHeader from "../components/ChatHeader";
import ChatMessages from "../components/ChatMessages";
import ChatSidebar from "../components/ChatSidebar";
import "../styles/homePage.css";
import API from "../api/AxiosConfig";

const initialChats = [
  { id: 1, title: "Product launch notes", date: "Today" },
  // { id: 2, title: "Research ideas for Q4", date: "Yesterday" },
  // { id: 3, title: "Onboarding flow review", date: "Aug 28" },
];

const initialMessages = [
  {
    id: 1,
    role: "assistant",
    content:
      "Hi, I’m Recall AI. Ask me anything about your work, ideas, or saved conversations.",
    time: "09:41",
  },
];

const getTime = () =>
  new Intl.DateTimeFormat("en", { hour: "2-digit", minute: "2-digit" }).format(
    new Date(),
  );

const HomePage = () => {
  const [messages, setMessages] = useState(initialMessages);
  const [input, setInput] = useState("");
  const [chats, setChats] = useState(initialChats);
  const [activeChat, setActiveChat] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [isMemoryOpen, setIsMemoryOpen] = useState(false);
  const messagesEndRef = useRef(null);
  const [socket, setSocket] = useState(null);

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

  const submitMessage = (event) => {
    console.log("Submitting message:", input);
    console.log("Active chat ID:", activeChat);
    event.preventDefault();
    const content = input.trim();

    if (!content || isThinking) return;

    socket?.emit("ai-message", { chat: activeChat, content });

    console.log("Message sent to socket:", { chat: activeChat, content });

    setMessages((currentMessages) => [
      ...currentMessages,
      { id: Date.now(), role: "user", content, time: getTime() },
    ]);
    setInput("");
    setIsThinking(true);

    window.setTimeout(() => {
      setMessages((currentMessages) => [
        ...currentMessages,
        {
          id: Date.now() + 1,
          role: "assistant",
          content: `I’ve noted that down. I can help you explore “${content}” once your Recall AI memory is connected.\n\nBased on your previous conversations, this could be a useful thread to keep developing.`,
          time: getTime(),
        },
      ]);
      setIsThinking(false);
    }, 700);
  };

  const retryResponse = () => {
    const lastUserMessage = [...messages]
      .reverse()
      .find((message) => message.role === "user");
    if (!lastUserMessage || isThinking) return;
    setIsThinking(true);
    window.setTimeout(() => {
      setMessages((currentMessages) => [
        ...currentMessages,
        {
          id: Date.now(),
          role: "assistant",
          content: `Here’s another pass on “${lastUserMessage.content}”. I’m keeping the thread connected to your saved context.`,
          time: getTime(),
        },
      ]);
      setIsThinking(false);
    }, 700);
  };

  const startNewChat = async () => {
    console.log("Starting a new chat...");
    let title = prompt(
      "Enter a title for the new conversation:",
      "Untitled conversation",
    );
    if (title === null) {
      return;
    }

    const trimmedTitle = title.trim();
    if (trimmedTitle === "") {
      title = "Untitled conversation";
    } else {
      title = trimmedTitle;
    }

    const response = await API.post("/chat", { title });

    console.log("Response from backend:", response.data);

    const newChat = {
      id: response.data.chat._id,
      title: response.data.chat.title,
      date: getTime(),
    };
    console.log("New chat created:", newChat);
    setChats((currentChats) => [newChat, ...currentChats]);
    setActiveChat(newChat.id);
    setMessages(initialMessages);
    setIsSidebarOpen(false);
  };

  // Sahi Socket.io Initialization aur API Fetching ka useEffect
  useEffect(() => {
    // 1. Socket Connection Create karein
    const tempSocket = io("http://localhost:3000", {
      withCredentials: true, // Agar backend cors allow karta hai cookies ke sath
    });

    // Check karein ki socket connect ho raha hai aur events listen karein
    tempSocket.on("connect", () => {
      console.log("Connected to Socket Server with ID:", tempSocket.id);
      setSocket(tempSocket);
    });

    // Naya message aane par handle karne ke liye (Example)
    tempSocket.on("ai-response", (data) => {
      console.log("Received AI Response:", data);
      // Yahan aap messages state update kar sakte hain
    });

    // 2. Chats Fetch karne ki API call
    // 2. Chats Fetch karne ki API call
    const fetchChats = async () => {
      try {
        const res = await API.get("/chat");
        console.log("Fetched chats from backend:", res.data);

        if (res.data && res.data.chats && res.data.chats.length > 0) {
          // Aapke backend se chats array map ho kar aa raha hai
          const formattedChats = res.data.chats.map((chat) => ({
            id: chat._id,
            title: chat.title,
            date: getTime(),
          }));

          setChats(formattedChats);

          // ✨ FIXED: Agar list mein chats hain, toh pehli wali ko active set kar do
          setActiveChat(formattedChats[0].id);
        }
      } catch (error) {
        console.error("Error fetching chats:", error);
      }
    };

    fetchChats();

    return () => {
      tempSocket.disconnect();
      setSocket(null);
    };
  }, []);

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
          onSelectChat={(chatId) => {
            setActiveChat(chatId);
            setIsSidebarOpen(false);
          }}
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

import { useEffect, useRef, useState } from "react";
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
    content: "Hi, I’m Recall AI. Ask me anything about your work, ideas, or saved conversations.",
    time: "09:41",
  },
];

const getTime = () =>
  new Intl.DateTimeFormat("en", { hour: "2-digit", minute: "2-digit" }).format(new Date());

const HomePage = () => {
  const [messages, setMessages] = useState(initialMessages);
  const [input, setInput] = useState("");
  const [chats, setChats] = useState(initialChats);
  const [activeChat, setActiveChat] = useState(initialChats[0].id);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [isMemoryOpen, setIsMemoryOpen] = useState(false);
  const messagesEndRef = useRef(null);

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
    event.preventDefault();
    const content = input.trim();

    if (!content || isThinking) return;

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
    const lastUserMessage = [...messages].reverse().find((message) => message.role === "user");
    if (!lastUserMessage || isThinking) return;
    setIsThinking(true);
    window.setTimeout(() => {
      setMessages((currentMessages) => [...currentMessages, {
        id: Date.now(),
        role: "assistant",
        content: `Here’s another pass on “${lastUserMessage.content}”. I’m keeping the thread connected to your saved context.`,
        time: getTime(),
      }]);
      setIsThinking(false);
    }, 700);
  };

  const startNewChat = async () => {
    console.log("Starting a new chat...");
    let title = prompt("Enter a title for the new conversation:", "Untitled conversation");
    if (title === null) {
      return;
    }

    const trimmedTitle = title.trim();
    if (trimmedTitle === "") {
      title = "Untitled conversation";
    } else {
      title = trimmedTitle;
    }

    const response =await API.post("/chat" , { title });

    console.log("Response from backend:", response.data);

    const newChat = { id: response.data.chat._id, title:response.data.chat.title, date: getTime() };
    setChats((currentChats) => [newChat, ...currentChats]);
    setActiveChat(newChat.id);
    setMessages(initialMessages);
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
          onSelectChat={(chatId) => { setActiveChat(chatId); setIsSidebarOpen(false); }}
          onNewChat={startNewChat}
        />
        {isSidebarOpen && <button type="button" className="sidebar-backdrop" aria-label="Close conversation menu" onClick={() => setIsSidebarOpen(false)} />}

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

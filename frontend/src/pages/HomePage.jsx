import { useEffect, useRef, useState } from "react";
import ChatComposer from "../components/ChatComposer";
import ChatHeader from "../components/ChatHeader";
import ChatMessages from "../components/ChatMessages";
import ChatSidebar from "../components/ChatSidebar";
import "../styles/homePage.css";

const initialChats = [
  { id: 1, title: "Product launch notes", date: "Today" },
  { id: 2, title: "Research ideas for Q4", date: "Yesterday" },
  { id: 3, title: "Onboarding flow review", date: "Aug 28" },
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
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isThinking]);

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
          content: `I’ve noted that down. I can help you explore “${content}” once your Recall AI memory is connected.`,
          time: getTime(),
        },
      ]);
      setIsThinking(false);
    }, 700);
  };

  const startNewChat = () => {
    const newChat = { id: Date.now(), title: "Untitled conversation", date: "Just now" };
    setChats((currentChats) => [newChat, ...currentChats]);
    setActiveChat(newChat.id);
    setMessages(initialMessages);
    setIsSidebarOpen(false);
  };

  return (
    <div className="chat-app">
      <ChatHeader onOpenSidebar={() => setIsSidebarOpen(true)} />

      <div className="chat-layout">
        <ChatSidebar
          chats={chats}
          activeChat={activeChat}
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
          onSelectChat={(chatId) => { setActiveChat(chatId); setIsSidebarOpen(false); }}
          onNewChat={startNewChat}
        />

        <main className="chat-main">
          <ChatMessages messages={messages} isThinking={isThinking} messagesEndRef={messagesEndRef} />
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

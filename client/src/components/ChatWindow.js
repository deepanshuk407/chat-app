import React, { useEffect, useRef, useState } from "react";

const ChatWindow = ({
  user,
  selectedChat,
  messages,
  onSendMessage,
  onTyping,
  typingStatus
}) => {
  const [input, setInput] = useState("");
  const messagesEndRef = useRef(null);

  useEffect(() => {
    // scroll to bottom on new messages
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  useEffect(() => {
    // clear input and typing when chat changes
    setInput("");
    onTyping(false);
  }, [selectedChat.chatId]); // eslint-disable-line

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    onSendMessage(input.trim());
    setInput("");
    onTyping(false);
  };

  const handleChange = (e) => {
    setInput(e.target.value);
    onTyping(true);
    setTimeout(() => onTyping(false), 1000);
  };

  const getTitle = () => {
    if (selectedChat.type === "public") return "Global Chat";
    return selectedChat.withUser?.username || "Private Chat";
  };

  return (
    <div className="chat-window">
      <div className="chat-header">
        <h3>{getTitle()}</h3>
      </div>
      <div className="chat-messages">
        {messages.map((m) => {
          const isMine = m.sender?._id === user.id;
          const senderName = m.sender?.username || "Unknown";
          const time = new Date(m.createdAt).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit"
          });

          return (
            <div
              key={m._id}
              className={`chat-message ${isMine ? "mine" : "theirs"}`}
            >
              <div className="chat-meta">
                <span className="chat-sender">{senderName}</span>
                <span className="chat-time">{time}</span>
              </div>
              <div className="chat-content">{m.content}</div>
            </div>
          );
        })}
        {typingStatus && (
          <div className="typing-indicator">{typingStatus}</div>
        )}
        <div ref={messagesEndRef} />
      </div>
      <form className="chat-input-area" onSubmit={handleSubmit}>
        <input
          placeholder="Type a message..."
          value={input}
          onChange={handleChange}
        />
        <button type="submit">Send</button>
      </form>
    </div>
  );
};

export default ChatWindow;

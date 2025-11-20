import React, { useEffect, useState } from "react";
import { io } from "socket.io-client";
import { SOCKET_URL, api } from "../api";
import UserList from "./UserList";
import ChatWindow from "./ChatWindow";

const ChatPage = ({ user, onLogout, theme, toggleTheme }) => {
  const [socket, setSocket] = useState(null);
  const [users, setUsers] = useState([]);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [selectedChat, setSelectedChat] = useState({
    type: "public",
    chatId: "public",
    withUser: null,
  });
  const [messages, setMessages] = useState([]);
  const [typingStatus, setTypingStatus] = useState(null);

  // init socket
  useEffect(() => {
    const token = localStorage.getItem("token");
    const s = io(SOCKET_URL, {
      auth: { token },
    });

    s.on("connect", () => {
      s.emit("join_public_room");
    });

    s.on("onlineUsers", (onlineIds) => {
      setOnlineUsers(onlineIds);
    });

    s.on("new_public_message", (msg) => {
      if (selectedChat.type === "public") {
        setMessages((prev) => [...prev, msg]);
      }
    });

    s.on("new_private_message", (msg) => {
      setMessages((prev) => {
        if (selectedChat.type === "private" && selectedChat.chatId === msg.chatId) {
          return [...prev, msg];
        }
        return prev;
      });
    });

    s.on("typing", (data) => {
      if (data.chatType === "public" && selectedChat.type === "public") {
        setTypingStatus(data.isTyping ? `${data.username} is typing...` : null);
      } else if (
        data.chatType === "private" &&
        selectedChat.type === "private" &&
        data.fromUserId === selectedChat.withUser?._id
      ) {
        setTypingStatus(data.isTyping ? `${data.username} is typing...` : null);
      }
      if (data.isTyping) {
        setTimeout(() => setTypingStatus(null), 2000);
      }
    });

    setSocket(s);

    return () => {
      s.disconnect();
    };
  }, [selectedChat.type, selectedChat.chatId, selectedChat.withUser]);

  // fetch users
  useEffect(() => {
    const fetchUsers = async () => {
      const res = await api.get("/users");
      setUsers(res.data.filter((u) => u._id !== user.id));
    };
    fetchUsers();
  }, [user.id]);

  // fetch messages for current chat
  useEffect(() => {
    const fetchMessages = async () => {
      try {
        const res = await api.get(`/messages/${selectedChat.chatId}`);
        setMessages(res.data);
      } catch (err) {
        console.error("Error fetching messages", err);
      }
    };
    fetchMessages();
  }, [selectedChat.chatId]);

  const selectPublicChat = () => {
    setSelectedChat({ type: "public", chatId: "public", withUser: null });
  };

  const selectPrivateChat = (otherUser) => {
    const chatId =
      user.id < otherUser._id
        ? `${user.id}_${otherUser._id}`
        : `${otherUser._id}_${user.id}`;

    setSelectedChat({
      type: "private",
      chatId,
      withUser: otherUser,
    });
  };

  const sendMessage = (text) => {
    if (!socket) return;
    if (selectedChat.type === "public") {
      socket.emit("send_public_message", text);
    } else {
      socket.emit("send_private_message", {
        toUserId: selectedChat.withUser._id,
        content: text,
      });
    }
  };

  const sendTyping = (isTyping) => {
    if (!socket) return;
    if (selectedChat.type === "public") {
      socket.emit("typing", { chatType: "public", isTyping });
    } else {
      socket.emit("typing", {
        chatType: "private",
        toUserId: selectedChat.withUser._id,
        isTyping,
      });
    }
  };

  return (
    <div className="chat-layout">
      <aside className="sidebar">
        <div className="sidebar-header">
          <div>
            <h3>Chat App</h3>
            <p>
              Logged in as <strong>{user.username}</strong>
            </p>
          </div>

          <div className="sidebar-header-actions">
            <button className="theme-toggle-btn" onClick={toggleTheme}>
              {theme === "light" ? "🌙" : "☀️"}
            </button>
            <button className="logout-btn" onClick={onLogout}>
              Logout
            </button>
          </div>
        </div>

        <div className="chat-list">
          <div
            className={`chat-list-item ${
              selectedChat.type === "public" ? "active" : ""
            }`}
            onClick={selectPublicChat}
          >
            🌍 Global Chat
          </div>

          <UserList
            users={users}
            onlineUsers={onlineUsers}
            selectedChat={selectedChat}
            onSelectUser={selectPrivateChat}
          />
        </div>
      </aside>

      <main className="chat-main">
        <ChatWindow
          user={user}
          selectedChat={selectedChat}
          messages={messages}
          onSendMessage={sendMessage}
          onTyping={sendTyping}
          typingStatus={typingStatus}
        />
      </main>
    </div>
  );
};

export default ChatPage;

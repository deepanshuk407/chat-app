import React from "react";

const UserList = ({ users, onlineUsers, selectedChat, onSelectUser }) => {
  return (
    <div>
      <h4>Users</h4>
      {users.map((u) => {
        const isOnline = onlineUsers.includes(u._id);
        const isActive =
          selectedChat.type === "private" &&
          selectedChat.withUser &&
          selectedChat.withUser._id === u._id;

        return (
          <div
            key={u._id}
            className={`chat-list-item ${isActive ? "active" : ""}`}
            onClick={() => onSelectUser(u)}
          >
            <span>{u.username}</span>
            <span className={`status-dot ${isOnline ? "online" : "offline"}`} />
          </div>
        );
      })}
    </div>
  );
};

export default UserList;

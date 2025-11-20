import React, { useEffect, useState } from "react";
import Login from "./components/Login";
import Register from "./components/Register";
import ChatPage from "./components/ChatPage";

function App() {
  const [user, setUser] = useState(null);
  const [page, setPage] = useState("login"); // "login" | "register" | "chat"

  // theme: "light" | "dark"
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("theme") || "light";
  });

  // apply theme to <body> and save in localStorage
  useEffect(() => {
    document.body.classList.remove("light", "dark");
    document.body.classList.add(theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  };

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    const token = localStorage.getItem("token");
    if (storedUser && token) {
      setUser(JSON.parse(storedUser));
      setPage("chat");
    }
  }, []);

  const handleAuthSuccess = ({ user, token }) => {
    localStorage.setItem("user", JSON.stringify(user));
    localStorage.setItem("token", token);
    setUser(user);
    setPage("chat");
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    setUser(null);
    setPage("login");
  };

  if (!user && page === "login") {
    return (
      <div className="auth-container">
        <div className="theme-toggle-top">
          <button className="theme-toggle-btn" onClick={toggleTheme}>
            {theme === "light" ? "🌙 Dark" : "☀️ Light"}
          </button>
        </div>
        <Login
          onSuccess={handleAuthSuccess}
          goRegister={() => setPage("register")}
        />
      </div>
    );
  }

  if (!user && page === "register") {
    return (
      <div className="auth-container">
        <div className="theme-toggle-top">
          <button className="theme-toggle-btn" onClick={toggleTheme}>
            {theme === "light" ? "🌙 Dark" : "☀️ Light"}
          </button>
        </div>
        <Register
          onSuccess={handleAuthSuccess}
          goLogin={() => setPage("login")}
        />
      </div>
    );
  }

  return (
    <ChatPage
      user={user}
      onLogout={handleLogout}
      theme={theme}
      toggleTheme={toggleTheme}
    />
  );
}

export default App;

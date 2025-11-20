import React, { useState } from "react";
import axios from "axios";
import { AUTH_API_BASE } from "../api";

const Login = ({ onSuccess, goRegister }) => {
  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState("");

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.username || !form.password) {
      return setError("Please fill all fields");
    }
    try {
      const res = await axios.post(`${AUTH_API_BASE}/login`, form);
      onSuccess(res.data);
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    }
  };

  return (
    <div className="auth-card">
      <h2>Login</h2>
      {error && <p className="error-text">{error}</p>}
      <form onSubmit={handleSubmit}>
        <input
          name="username"
          placeholder="Username"
          value={form.username}
          onChange={handleChange}
        />
        <input
          name="password"
          type="password"
          placeholder="Password"
          value={form.password}
          onChange={handleChange}
        />
        <button type="submit">Login</button>
      </form>
      <p>
        Don't have an account?{" "}
        <button className="link-btn" onClick={goRegister}>
          Register
        </button>
      </p>
    </div>
  );
};

export default Login;

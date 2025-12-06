import React, { useState } from "react";

export default function LoginPage({ onSuccess, goToSignup }) {
  const [userId, setUserId] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!userId.trim()) {
      alert("Please enter your user ID");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("http://localhost:8000/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || "Login failed");
        return;
      }
      onSuccess(data); // { _id, name }
    } catch (e) {
      alert("Login error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: 20, maxWidth: 320, margin: "auto", marginTop: 80, fontFamily: "sans-serif" }}>
      <h2>Login</h2>
      <input
        type="text"
        placeholder="Your user ID"
        value={userId}
        onChange={(e) => setUserId(e.target.value)}
        style={{ width: "100%", padding: 8, marginBottom: 10, boxSizing: "border-box" }}
        onKeyDown={(e) => { if (e.key === "Enter") handleLogin(); }}
      />
      <button onClick={handleLogin} style={{ width: "100%", padding: 8 }} disabled={loading}>
        {loading ? "Logging in..." : "Login"}
      </button>
      <p style={{ marginTop: 12, fontSize: 14 }}>
        New here?{" "}
        <button type="button" onClick={goToSignup} style={{ border: "none", background: "none", color: "blue", cursor: "pointer", padding: 0 }}>
          Create an account
        </button>
      </p>
    </div>
  );
}

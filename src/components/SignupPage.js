import React, { useState } from "react";

export default function SignupPage({ onSuccess, goToLogin }) {
  const [userId, setUserId] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSignup = async () => {
    if (!userId.trim() || !name.trim()) {
      alert("Please enter both ID and name");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("http://localhost:8000/api/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, name }),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || "Signup failed");
        return;
      }
      onSuccess(data); // { _id, name }
    } catch (e) {
      alert("Signup error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: 20, maxWidth: 320, margin: "auto", marginTop: 80, fontFamily: "sans-serif" }}>
      <h2>Sign up</h2>
      <input
        placeholder="Choose user ID"
        value={userId}
        onChange={(e) => setUserId(e.target.value)}
        style={{ width: "100%", padding: 8, marginBottom: 10, boxSizing: "border-box" }}
      />
      <input
        placeholder="Your name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        style={{ width: "100%", padding: 8, marginBottom: 10, boxSizing: "border-box" }}
      />
      <button onClick={handleSignup} style={{ width: "100%", padding: 8 }} disabled={loading}>
        {loading ? "Creating..." : "Create account"}
      </button>
      <p style={{ marginTop: 12, fontSize: 14 }}>
        Already have an account?{" "}
        <button type="button" onClick={goToLogin} style={{ border: "none", background: "none", color: "blue", cursor: "pointer", padding: 0 }}>
          Login
        </button>
      </p>
    </div>
  );
}

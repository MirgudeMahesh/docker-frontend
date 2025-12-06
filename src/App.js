import React, { useState } from "react";
import LoginPage from "./components/LoginPage";
import SignupPage from "./components/SignupPage";
import ChatPage from "./components/ChatPage";

export default function App() {
  const [user, setUser] = useState(null); // { _id, name }
  const [mode, setMode] = useState("login"); // "login" | "signup" | "chat"

  const handleLoggedIn = (userObj) => {
    setUser(userObj);
    setMode("chat");
  };

  const handleLogout = () => {
    setUser(null);
    setMode("login");
  };

  return (
    <>
      {mode === "login" && (
        <LoginPage
          onSuccess={handleLoggedIn}
          goToSignup={() => setMode("signup")}
        />
      )}

      {mode === "signup" && (
        <SignupPage
          onSuccess={handleLoggedIn}
          goToLogin={() => setMode("login")}
        />
      )}

      {mode === "chat" && user && (
        <ChatPage
          userId={user._id}
          userName={user.name}
          onLogout={handleLogout}
        />
      )}
    </>
  );
}

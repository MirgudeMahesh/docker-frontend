import React, { useEffect, useRef, useState } from "react";

export default function ChatPage({ userId, userName, onLogout }) {
  const [users, setUsers] = useState([]);        // all other users
  const [receiver, setReceiver] = useState(null); // selected user object
  const [messages, setMessages] = useState([]);   // chat messages
  const [messageInput, setMessageInput] = useState("");
  const wsRef = useRef(null);
  const messagesEndRef = useRef(null);

  // 1) Fetch user list from backend (except current user)
  useEffect(() => {
    fetch("http://localhost:8000/api/users")
      .then((res) => res.json())
      .then((data) => {
        const others = data.filter((u) => u._id !== userId);
        setUsers(others);
      })
      .catch((err) => {
        console.error("Error fetching users:", err);
        setUsers([]);
      });
  }, [userId]);

  // 2) Fetch chat history whenever receiver changes
  useEffect(() => {
    if (!receiver) return;

    fetch(`http://localhost:8000/api/messages/${userId}/${receiver._id}`)
      .then((res) => res.json())
      .then((data) => {
        setMessages(data);
      })
      .catch((err) => {
        console.error("Error fetching messages:", err);
        setMessages([]);
      });
  }, [receiver, userId]);

  // 3) Auto-scroll on new messages
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  // 4) WebSocket connection: login and receive messages
  useEffect(() => {
    if (!userId) return;

    const ws = new WebSocket("ws://localhost:8000");
    wsRef.current = ws;

    ws.onopen = () => {
      ws.send(JSON.stringify({ type: "login", userId }));
    };

    ws.onmessage = (evt) => {
      try {
        const msg = JSON.parse(evt.data);
        if (msg.type === "message" && msg.data) {
          const incoming = msg.data;
          if (
            receiver &&
            ((incoming.sender === receiver._id && incoming.receiver === userId) ||
              (incoming.sender === userId && incoming.receiver === receiver._id))
          ) {
            setMessages((prev) => [...prev, incoming]);
          }
        }
      } catch (e) {
        console.error("WS parse error:", e);
      }
    };

    ws.onclose = () => {
      console.log("WebSocket closed");
    };

    // cleanup: avoid closing before opened
    return () => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.close();
      } else {
        ws.addEventListener("open", () => ws.close());
      }
    };
  }, [userId, receiver]);

  // 5) Send message
  const sendMessage = () => {
    if (!messageInput.trim() || !receiver || !wsRef.current) return;

    const text = messageInput.trim();
    const payload = {
      type: "send-message",
      sender: userId,
      receiver: receiver._id,
      message: text,
    };

    wsRef.current.send(JSON.stringify(payload));

    // Optimistic update
    setMessages((prev) => [
      ...prev,
      {
        sender: userId,
        receiver: receiver._id,
        message: text,
        timestamp: new Date().toISOString(),
      },
    ]);

    setMessageInput("");
  };

  return (
    <div style={{ maxWidth: 600, margin: "auto", padding: 10, fontFamily: "sans-serif" }}>
      <div style={{ marginBottom: 20, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <strong>Logged in as: {userName} ({userId})</strong>
        <button onClick={onLogout}>Logout</button>
      </div>

      <h3>Select user to chat:</h3>
      <div style={{ display: "flex", gap: 8, marginBottom: 10, flexWrap: "wrap" }}>
        {users.map((u) => (
          <button
            key={u._id}
            style={{
              padding: 8,
              backgroundColor: receiver && receiver._id === u._id ? "#8ac4ff" : "#eee",
              borderRadius: 4,
              border: "none",
              cursor: "pointer",
            }}
            onClick={() => setReceiver(u)}
          >
            {u.name} ({u._id})
          </button>
        ))}
      </div>

      <div
        style={{
          height: 300,
          border: "1px solid #ccc",
          borderRadius: 6,
          padding: 10,
          marginBottom: 10,
          overflowY: "auto",
          background: "#fafafa",
        }}
      >
        {!receiver ? (
          <p>Select a user to start chatting</p>
        ) : messages.length === 0 ? (
          <p>No messages yet. Start the conversation!</p>
        ) : (
          messages.map((m, i) => {
            const isMe = m.sender === userId;
            return (
              <div
                key={m._id || i}
                style={{
                  textAlign: isMe ? "right" : "left",
                  marginBottom: 6,
                }}
              >
                <div
                  style={{
                    display: "inline-block",
                    backgroundColor: isMe ? "#daf8cb" : "#eee",
                    padding: "8px 12px",
                    borderRadius: 16,
                    maxWidth: "75%",
                    wordBreak: "break-word",
                  }}
                >
                  {m.message}
                  <div style={{ fontSize: 10, opacity: 0.7 }}>
                    {m.timestamp ? new Date(m.timestamp).toLocaleTimeString() : ""}
                  </div>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {receiver && (
        <div style={{ display: "flex", gap: 8 }}>
          <input
            type="text"
            placeholder={`Message to ${receiver.name}`}
            value={messageInput}
            onChange={(e) => setMessageInput(e.target.value)}
            style={{ flexGrow: 1, padding: 8, borderRadius: 4, border: "1px solid #ccc" }}
            onKeyDown={(e) => {
              if (e.key === "Enter") sendMessage();
            }}
          />
          <button onClick={sendMessage}>Send</button>
        </div>
      )}
    </div>
  );
}

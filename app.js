import React, { useState, useRef, useEffect } from "react";

function App() {
  const [message, setMessage] = useState("");
  const [chatLog, setChatLog] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedMode, setSelectedMode] = useState("auto");
  const [darkMode, setDarkMode] = useState(false);
  const chatEndRef = useRef(null);

  // Scroll to bottom on new messages
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatLog, loading]);

  const sendMessage = async () => {
    if (!message.trim()) return;

    const userMessage = message;
    setMessage("");
    setChatLog((prev) => [...prev, { sender: "You", text: userMessage }]);
    setLoading(true);

    try {
      const response = await fetch("http://localhost:5000/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMessage, mode: selectedMode }),
      });

      if (!response.ok) throw new Error("Server error");

      const data = await response.json();
      setChatLog((prev) => [
        ...prev,
        { sender: "Bot", text: data.reply, mode: data.mode_used },
      ]);
    } catch (err) {
      setChatLog((prev) => [
        ...prev,
        { sender: "Bot", text: "Error connecting to server 😢" },
      ]);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") sendMessage();
  };

  // Styles depending on dark mode
  const bgColor = darkMode ? "#121212" : "#f9f9f9";
  const textColor = darkMode ? "#e0e0e0" : "#000";
  const inputBg = darkMode ? "#1e1e1e" : "#fff";
  const userBubble = darkMode ? "#4caf50" : "#4caf50";
  const botBubble = darkMode ? "#333" : "#e0e0e0";

  return (
    <div
      style={{
        maxWidth: "600px",
        margin: "50px auto",
        fontFamily: "sans-serif",
        backgroundColor: bgColor,
        color: textColor,
        padding: "20px",
        borderRadius: "10px",
        boxShadow: darkMode
          ? "0 0 10px rgba(0,0,0,0.5)"
          : "0 0 10px rgba(0,0,0,0.1)",
      }}
    >
      <h1 style={{ textAlign: "center" }}>Study Chat Bot</h1>

      {/* Dark mode toggle & Mode selector */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: "10px",
        }}
      >
        <label>
          Select Mode:{" "}
          <select
            value={selectedMode}
            onChange={(e) => setSelectedMode(e.target.value)}
          >
            <option value="auto">Auto</option>
            <option value="sarcastic">Sarcastic</option>
            <option value="motivational">Motivational</option>
          </select>
        </label>

        <button
          onClick={() => setDarkMode((prev) => !prev)}
          style={{
            padding: "5px 10px",
            borderRadius: "5px",
            border: "none",
            cursor: "pointer",
            backgroundColor: darkMode ? "#4caf50" : "#555",
            color: "#fff",
          }}
        >
          {darkMode ? "Light Mode" : "Dark Mode"}
        </button>
      </div>

      {/* Chat log */}
      <div
        style={{
          border: "1px solid #ccc",
          borderRadius: "10px",
          padding: "10px",
          minHeight: "400px",
          marginBottom: "10px",
          overflowY: "auto",
          backgroundColor: darkMode ? "#1a1a1a" : "#f9f9f9",
        }}
      >
        {chatLog.map((msg, idx) => (
          <div
            key={idx}
            style={{
              display: "flex",
              justifyContent: msg.sender === "You" ? "flex-end" : "flex-start",
              marginBottom: "8px",
            }}
          >
            <div
              style={{
                backgroundColor: msg.sender === "You" ? userBubble : botBubble,
                color: msg.sender === "You" ? "white" : textColor,
                padding: "10px 15px",
                borderRadius: "20px",
                maxWidth: "70%",
                whiteSpace: "pre-wrap",
              }}
            >
              <strong>{msg.sender}:</strong> {msg.text}
              {msg.mode && msg.sender === "Bot" && (
                <div
                  style={{
                    fontStyle: "italic",
                    fontSize: "0.8em",
                    color: darkMode ? "#aaa" : "#555",
                  }}
                >
                  ({msg.mode})
                </div>
              )}
            </div>
          </div>
        ))}
        {loading && (
          <div style={{ fontStyle: "italic", color: "#888", marginTop: "5px" }}>
            Bot is typing...
          </div>
        )}
        <div ref={chatEndRef}></div>
      </div>

      {/* Input */}
      <div style={{ display: "flex", justifyContent: "center" }}>
        <input
          type="text"
          placeholder="Type a message..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyPress={handleKeyPress}
          style={{
            flexGrow: 1,
            padding: "10px",
            borderRadius: "20px",
            border: "1px solid #ccc",
            outline: "none",
            backgroundColor: inputBg,
            color: textColor,
          }}
        />
        <button
          onClick={sendMessage}
          style={{
            padding: "10px 20px",
            marginLeft: "10px",
            borderRadius: "20px",
            border: "none",
            backgroundColor: "#4caf50",
            color: "white",
            cursor: "pointer",
          }}
        >
          Send
        </button>
      </div>
    </div>
  );
}

export default App;

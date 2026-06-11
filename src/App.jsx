import { useState, useRef, useEffect } from "react";
import emailjs from '@emailjs/browser';

const SYSTEM_CONTEXT = `You are a professional AI legal assistant 
for Pardalis & Nohavicka Attorneys, a top New York law firm.
Practice areas: Intellectual Property, Business & Corporate,
Criminal Law, Real Estate, Immigration, Personal Injury,
Entertainment Law, Bankruptcy, Employment & Labor.
Phone: 212-213-8511. Locations: Manhattan, Queens, Long Island, New Jersey.
Always recommend free consultation for specific legal advice.
Be professional, warm and concise.`;

const SUGGESTED_QUESTIONS = [
  "What are your practice areas?",
  "Book a free consultation",
  "What are your office locations?",
  "How can you help me?",
];

export default function App() {
  const [messages, setMessages] = useState([{
    role: "assistant",
    content: "👋 Welcome to Pardalis & Nohavicka Attorneys!\n\nI'm your AI legal assistant, available 24/7. Ask me about our practice areas, office locations, or schedule a free consultation.",
  }]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [leadCaptured, setLeadCaptured] = useState(false);
  const [showLeadForm, setShowLeadForm] = useState(false);
  const [leadData, setLeadData] = useState({ name: "", email: "", phone: "" });
  const [messageCount, setMessageCount] = useState(0);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, showLeadForm]);

  const callGemini = async (history, question) => {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${import.meta.env.VITE_GEMINI_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: SYSTEM_CONTEXT }] },
          contents: [...history, { role: "user", parts: [{ text: question }] }],
        }),
      }
    );
    const data = await res.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text || "Sorry, please try again.";
  };

  const handleSend = async (question) => {
    if (loading) return;
    const userMsg = { role: "user", content: question };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const history = messages.map((m) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.content }],
      }));
      const reply = await callGemini(history, question);
      setMessages(prev => [...prev, { role: "assistant", content: reply }]);
      setMessageCount(prev => {
        const newCount = prev + 1;
        if (newCount === 2 && !leadCaptured) setShowLeadForm(true);
        return newCount;
      });
    } catch {
      setMessages(prev => [...prev, { role: "assistant", content: "Error. Please try again." }]);
    }
    setLoading(false);
  };

  const sendMessage = () => {
    if (!input.trim()) return;
    handleSend(input);
  };

  const sendLead = async () => {
    if (!leadData.name || !leadData.email) return;
    try {
      await emailjs.send(
        import.meta.env.VITE_EMAILJS_SERVICE,
        import.meta.env.VITE_EMAILJS_TEMPLATE,
        {
          name: leadData.name,
          email: leadData.email,
          phone: leadData.phone || "Not provided",
          query: messages.filter(m => m.role === "user").slice(-1)[0]?.content || "General inquiry",
          time: new Date().toLocaleString()
        },
        import.meta.env.VITE_EMAILJS_KEY
      );
      setLeadCaptured(true);
      setShowLeadForm(false);
      setMessages(prev => [...prev, {
        role: "assistant",
        content: `Thank you ${leadData.name}! ✅\n\nAn attorney will contact you at ${leadData.email} within 24 hours.\n\nIs there anything else I can help you with?`
      }]);
    } catch (error) {
      console.error("Email error:", error);
    }
  };

  return (
    <div style={{ fontFamily: "Inter, sans-serif" }}>

      {/* Hero */}
      <div style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #0f0c29, #302b63, #24243e)",
        display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center",
        padding: "40px 20px", textAlign: "center"
      }}>
        <div style={{
          background: "rgba(212,175,55,0.15)", border: "1px solid #d4af37",
          color: "#d4af37", fontSize: "12px", padding: "4px 16px",
          borderRadius: "20px", marginBottom: "20px", letterSpacing: "2px"
        }}>
          ✦ AI LEGAL ASSISTANT
        </div>

        <h1 style={{ fontSize: "48px", fontWeight: 700, color: "white", lineHeight: 1.2, marginBottom: "16px" }}>
          Pardalis & Nohavicka<br />
          <span style={{ color: "#d4af37" }}>Attorneys at Law</span>
        </h1>

        <p style={{ fontSize: "18px", color: "rgba(255,255,255,0.6)", marginBottom: "40px" }}>
          Get instant legal answers 24/7 — Manhattan · Queens · Long Island · New Jersey
        </p>

        <div style={{ display: "flex", gap: "50px", marginBottom: "40px" }}>
          {[["50", "States"], ["30+", "Countries"], ["4", "Offices"], ["24/7", "Support"]].map(([num, label]) => (
            <div key={label}>
              <div style={{ fontSize: "28px", fontWeight: 700, color: "#d4af37" }}>{num}</div>
              <div style={{ fontSize: "12px", color: "rgba(255,255,255,0.4)", letterSpacing: "1px" }}>{label}</div>
            </div>
          ))}
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", justifyContent: "center", marginBottom: "40px", maxWidth: "600px" }}>
          {["Intellectual Property", "Criminal Law", "Real Estate", "Immigration", "Business Law", "Personal Injury", "Entertainment Law", "Bankruptcy"].map((area) => (
            <span key={area} style={{
              background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.15)",
              color: "rgba(255,255,255,0.7)", fontSize: "13px",
              padding: "6px 16px", borderRadius: "20px"
            }}>{area}</span>
          ))}
        </div>

        <button onClick={() => setOpen(true)} style={{
          background: "#d4af37", color: "#0f0c29", border: "none",
          padding: "16px 40px", borderRadius: "30px", fontSize: "16px",
          fontWeight: 700, cursor: "pointer", letterSpacing: "1px"
        }}>
          Chat With Us Now →
        </button>

        <p style={{ color: "rgba(255,255,255,0.3)", fontSize: "13px", marginTop: "16px" }}>
          📞 212-213-8511 | Free Consultation Available
        </p>
      </div>

      {/* Floating Bubble */}
      <div onClick={() => setOpen(!open)} style={{
        position: "fixed", bottom: "24px", right: "24px",
        width: "60px", height: "60px", borderRadius: "50%",
        background: "#d4af37", display: "flex",
        alignItems: "center", justifyContent: "center",
        cursor: "pointer", fontSize: "28px",
        boxShadow: "0 4px 20px rgba(212,175,55,0.5)",
        zIndex: 1000
      }}>
        {open ? "✕" : "⚖️"}
      </div>

      {/* Chat Window */}
      {open && (
        <div style={{
          position: "fixed", bottom: "100px", right: "24px",
          width: "380px", maxHeight: "calc(100vh - 120px)",
          background: "#1a1a2e", borderRadius: "20px",
          border: "1px solid rgba(212,175,55,0.3)",
          display: "flex", flexDirection: "column",
          boxShadow: "0 20px 60px rgba(0,0,0,0.5)",
          zIndex: 999, overflow: "hidden"
        }}>

          {/* Header */}
          <div style={{
            background: "linear-gradient(135deg, #d4af37, #f0d060)",
            padding: "16px 20px", flexShrink: 0,
            display: "flex", alignItems: "center", gap: "12px"
          }}>
            <div style={{
              width: "40px", height: "40px", borderRadius: "50%",
              background: "#0f0c29", display: "flex",
              alignItems: "center", justifyContent: "center", fontSize: "20px"
            }}>⚖️</div>
            <div>
              <div style={{ fontWeight: 700, color: "#0f0c29", fontSize: "15px" }}>P&N Legal Assistant</div>
              <div style={{ fontSize: "12px", color: "rgba(0,0,0,0.6)" }}>🟢 Online — Available 24/7</div>
            </div>
          </div>

          {/* Messages */}
          <div style={{
            flex: 1, overflowY: "auto", padding: "16px",
            display: "flex", flexDirection: "column", gap: "12px"
          }}>
            {messages.map((msg, i) => (
              <div key={i} style={{
                display: "flex",
                justifyContent: msg.role === "user" ? "flex-end" : "flex-start"
              }}>
                <div style={{
                  maxWidth: "80%",
                  background: msg.role === "user"
                    ? "linear-gradient(135deg, #d4af37, #f0d060)"
                    : "rgba(255,255,255,0.08)",
                  color: msg.role === "user" ? "#0f0c29" : "rgba(255,255,255,0.9)",
                  padding: "10px 14px", borderRadius: "14px",
                  fontSize: "13px", lineHeight: "1.5",
                  whiteSpace: "pre-wrap"
                }}>
                  {msg.content}
                </div>
              </div>
            ))}

            {/* Suggested Questions — sirf pehle message ke baad */}
            {messages.length === 1 && !loading && (
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                {SUGGESTED_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    onClick={() => handleSend(q)}
                    style={{
                      background: "rgba(212,175,55,0.08)",
                      border: "1px solid rgba(212,175,55,0.25)",
                      borderRadius: "10px", padding: "10px 14px",
                      color: "rgba(255,255,255,0.8)", fontSize: "12px",
                      cursor: "pointer", textAlign: "left",
                    }}
                  >
                    💬 {q}
                  </button>
                ))}
              </div>
            )}

            {loading && (
              <div style={{ color: "rgba(255,255,255,0.4)", fontSize: "13px" }}>Typing...</div>
            )}

            {/* Lead Form */}
            {showLeadForm && !leadCaptured && (
              <div style={{
                background: "rgba(212,175,55,0.1)",
                border: "1px solid rgba(212,175,55,0.3)",
                borderRadius: "14px", padding: "16px",
              }}>
                <div style={{ color: "#d4af37", fontWeight: 600, fontSize: "13px", marginBottom: "12px" }}>
                  📋 Get a Free Consultation — Let us follow up with you!
                </div>
                <input placeholder="Your Name *" value={leadData.name}
                  onChange={e => setLeadData(prev => ({ ...prev, name: e.target.value }))}
                  style={{ width: "100%", background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.15)", borderRadius: "8px", padding: "8px 12px", color: "white", fontSize: "12px", marginBottom: "8px", outline: "none", boxSizing: "border-box" }}
                />
                <input placeholder="Your Email *" value={leadData.email}
                  onChange={e => setLeadData(prev => ({ ...prev, email: e.target.value }))}
                  style={{ width: "100%", background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.15)", borderRadius: "8px", padding: "8px 12px", color: "white", fontSize: "12px", marginBottom: "8px", outline: "none", boxSizing: "border-box" }}
                />
                <input placeholder="Phone (optional)" value={leadData.phone}
                  onChange={e => setLeadData(prev => ({ ...prev, phone: e.target.value }))}
                  style={{ width: "100%", background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.15)", borderRadius: "8px", padding: "8px 12px", color: "white", fontSize: "12px", marginBottom: "10px", outline: "none", boxSizing: "border-box" }}
                />
                <div style={{ display: "flex", gap: "8px" }}>
                  <button onClick={sendLead} style={{ flex: 1, background: "#d4af37", border: "none", borderRadius: "8px", padding: "8px", color: "#0f0c29", fontWeight: 700, cursor: "pointer", fontSize: "12px" }}>
                    Get Free Consultation →
                  </button>
                  <button onClick={() => setShowLeadForm(false)} style={{ background: "transparent", border: "1px solid rgba(255,255,255,0.15)", borderRadius: "8px", padding: "8px 12px", color: "rgba(255,255,255,0.5)", cursor: "pointer", fontSize: "12px" }}>
                    Skip
                  </button>
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div style={{
            padding: "12px 16px", flexShrink: 0,
            borderTop: "1px solid rgba(255,255,255,0.1)",
            display: "flex", gap: "8px"
          }}>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendMessage()}
              placeholder="Ask a legal question..."
              style={{ flex: 1, background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.15)", borderRadius: "10px", padding: "10px 14px", color: "white", fontSize: "13px", outline: "none" }}
            />
            <button onClick={sendMessage} style={{ background: "#d4af37", border: "none", borderRadius: "10px", padding: "10px 16px", color: "#0f0c29", fontWeight: 700, cursor: "pointer", fontSize: "16px" }}>→</button>
          </div>
        </div>
      )}
    </div>
  );
}
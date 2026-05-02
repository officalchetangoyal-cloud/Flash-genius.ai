import { useState, useEffect } from "react";

const COLORS = {
  bg: "#0a0a0f",
  card: "#13131a",
  cardBorder: "#1e1e2e",
  accent: "#7c3aed",
  accentLight: "#a855f7",
  accentGlow: "rgba(124, 58, 237, 0.3)",
  gold: "#f59e0b",
  text: "#f1f0ff",
  muted: "#6b6b8a",
  green: "#10b981",
  red: "#ef4444",
};

const sampleCards = [
  { front: "What is Photosynthesis?", back: "The process by which plants use sunlight, water, and CO₂ to produce oxygen and energy in the form of glucose." },
  { front: "Define Newton's First Law", back: "An object at rest stays at rest, and an object in motion stays in motion unless acted upon by an external force." },
  { front: "What is the Pythagorean Theorem?", back: "In a right triangle: a² + b² = c², where c is the hypotenuse and a, b are the other two sides." },
  { front: "What is Mitosis?", back: "Cell division resulting in two daughter cells with the same number of chromosomes as the parent cell. Stages: PMAT (Prophase, Metaphase, Anaphase, Telophase)." },
  { front: "Define Supply and Demand", back: "Supply is the quantity of a product available. Demand is consumer desire for it. Price rises when demand exceeds supply." },
];

function Spinner() {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
      <div style={{
        width: 48, height: 48,
        border: `3px solid ${COLORS.cardBorder}`,
        borderTop: `3px solid ${COLORS.accentLight}`,
        borderRadius: "50%",
        animation: "spin 0.8s linear infinite",
      }} />
      <p style={{ color: COLORS.muted, fontFamily: "'DM Sans', sans-serif", fontSize: 14 }}>
        Generating your flashcards...
      </p>
    </div>
  );
}

function FlashCard({ card, index, total }) {
  const [flipped, setFlipped] = useState(false);
  const [status, setStatus] = useState(null); // 'know' | 'skip'

  useEffect(() => { setFlipped(false); setStatus(null); }, [card]);

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
      <p style={{ color: COLORS.muted, fontFamily: "'DM Sans', sans-serif", fontSize: 13, letterSpacing: 2, textTransform: "uppercase" }}>
        Card {index + 1} of {total}
      </p>

      {/* Card */}
      <div
        onClick={() => setFlipped(!flipped)}
        style={{
          width: "100%", maxWidth: 480, minHeight: 260,
          background: flipped
            ? `linear-gradient(135deg, ${COLORS.accent}22, ${COLORS.card})`
            : COLORS.card,
          border: `1.5px solid ${flipped ? COLORS.accentLight : COLORS.cardBorder}`,
          borderRadius: 20,
          padding: "40px 32px",
          cursor: "pointer",
          display: "flex", flexDirection: "column",
          alignItems: "center", justifyContent: "center",
          textAlign: "center",
          transition: "all 0.35s ease",
          boxShadow: flipped ? `0 0 40px ${COLORS.accentGlow}` : "0 4px 24px rgba(0,0,0,0.4)",
          position: "relative",
          userSelect: "none",
        }}
      >
        <span style={{
          position: "absolute", top: 16, right: 20,
          fontSize: 11, color: COLORS.muted,
          fontFamily: "'DM Sans', sans-serif",
          textTransform: "uppercase", letterSpacing: 1.5,
        }}>
          {flipped ? "Answer" : "Tap to reveal"}
        </span>

        <p style={{
          fontFamily: "'Playfair Display', serif",
          fontSize: flipped ? 17 : 20,
          color: COLORS.text,
          lineHeight: 1.6,
          margin: 0,
        }}>
          {flipped ? card.back : card.front}
        </p>
      </div>

      {/* Status buttons */}
      <div style={{ display: "flex", gap: 12 }}>
        <button
          onClick={() => setStatus("skip")}
          style={{
            padding: "10px 24px", borderRadius: 12,
            border: `1.5px solid ${status === "skip" ? COLORS.red : COLORS.cardBorder}`,
            background: status === "skip" ? `${COLORS.red}22` : "transparent",
            color: status === "skip" ? COLORS.red : COLORS.muted,
            fontFamily: "'DM Sans', sans-serif", fontSize: 14,
            cursor: "pointer", transition: "all 0.2s",
          }}
        >
          😅 Still learning
        </button>
        <button
          onClick={() => setStatus("know")}
          style={{
            padding: "10px 24px", borderRadius: 12,
            border: `1.5px solid ${status === "know" ? COLORS.green : COLORS.cardBorder}`,
            background: status === "know" ? `${COLORS.green}22` : "transparent",
            color: status === "know" ? COLORS.green : COLORS.muted,
            fontFamily: "'DM Sans', sans-serif", fontSize: 14,
            cursor: "pointer", transition: "all 0.2s",
          }}
        >
          ✅ Got it!
        </button>
      </div>
    </div>
  );
}

export default function FlashGenius() {
  const [screen, setScreen] = useState("home"); // home | loading | study
  const [notes, setNotes] = useState("");
  const [cards, setCards] = useState([]);
  const [currentCard, setCurrentCard] = useState(0);
  const [topic, setTopic] = useState("");
  const [error, setError] = useState("");

  async function generateCards() {
    if (!notes.trim()) { setError("Please enter your notes or a topic first!"); return; }
    setError("");
    setScreen("loading");

    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [{
            role: "user",
            content: `You are a flashcard generator for students. Given the following notes or topic, generate exactly 5 high-quality flashcards.

Notes/Topic: "${notes}"

Respond ONLY with a valid JSON array. No markdown, no explanation, no backticks. Format:
[{"front": "question here", "back": "answer here"}, ...]

Make questions clear and concise. Make answers informative but not too long (2-3 sentences max).`
          }],
        }),
      });

      const data = await response.json();
      const text = data.content.map(i => i.text || "").join("");
      const clean = text.replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(clean);
      setCards(parsed);
      setTopic(notes.slice(0, 40) + (notes.length > 40 ? "..." : ""));
      setCurrentCard(0);
      setScreen("study");
    } catch (err) {
      // Fallback to sample cards
      setCards(sampleCards);
      setTopic("Sample Study Set");
      setCurrentCard(0);
      setScreen("study");
    }
  }

  function useSampleCards() {
    setCards(sampleCards);
    setTopic("Sample Study Set");
    setCurrentCard(0);
    setScreen("study");
  }

  return (
    <div style={{
      minHeight: "100vh",
      background: COLORS.bg,
      color: COLORS.text,
      fontFamily: "'DM Sans', sans-serif",
      padding: "0 16px",
      display: "flex", flexDirection: "column", alignItems: "center",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&family=DM+Sans:wght@400;500;600&display=swap');
        * { box-sizing: border-box; }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes fadeUp { from { opacity:0; transform:translateY(20px); } to { opacity:1; transform:translateY(0); } }
        @keyframes pulse { 0%,100% { opacity:1; } 50% { opacity:0.5; } }
        textarea:focus { outline: none !important; }
        textarea::placeholder { color: #3a3a5c; }
        button:hover { opacity: 0.85; }
      `}</style>

      {/* Header */}
      <div style={{
        width: "100%", maxWidth: 560,
        paddingTop: 40, paddingBottom: 16,
        display: "flex", alignItems: "center", justifyContent: "space-between",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: `linear-gradient(135deg, ${COLORS.accent}, ${COLORS.accentLight})`,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 18,
          }}>⚡</div>
          <span style={{
            fontFamily: "'Playfair Display', serif",
            fontSize: 22, fontWeight: 700,
            background: `linear-gradient(135deg, ${COLORS.text}, ${COLORS.accentLight})`,
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
          }}>FlashGenius</span>
        </div>
        {screen === "study" && (
          <button onClick={() => setScreen("home")} style={{
            background: "transparent", border: `1px solid ${COLORS.cardBorder}`,
            color: COLORS.muted, borderRadius: 8, padding: "6px 14px",
            fontSize: 13, cursor: "pointer",
          }}>← New Set</button>
        )}
      </div>

      <div style={{ width: "100%", maxWidth: 560, animation: "fadeUp 0.5s ease" }}>

        {/* HOME SCREEN */}
        {screen === "home" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 24, paddingTop: 20 }}>
            <div>
              <h1 style={{
                fontFamily: "'Playfair Display', serif",
                fontSize: 36, fontWeight: 700, margin: 0, lineHeight: 1.2,
              }}>
                Turn your notes into<br />
                <span style={{
                  background: `linear-gradient(135deg, ${COLORS.accentLight}, ${COLORS.gold})`,
                  WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
                }}>smart flashcards.</span>
              </h1>
              <p style={{ color: COLORS.muted, marginTop: 12, fontSize: 15, lineHeight: 1.6 }}>
                Paste your notes or type a topic — AI generates 5 study-ready flashcards in seconds.
              </p>
            </div>

            {/* Input */}
            <div style={{
              background: COLORS.card,
              border: `1.5px solid ${COLORS.cardBorder}`,
              borderRadius: 16, overflow: "hidden",
            }}>
              <textarea
                value={notes}
                onChange={e => { setNotes(e.target.value); setError(""); }}
                placeholder="Paste your notes here, or type a topic like 'Photosynthesis' or 'World War 2 causes'..."
                rows={6}
                style={{
                  width: "100%", background: "transparent",
                  border: "none", padding: "20px",
                  color: COLORS.text, fontSize: 15, lineHeight: 1.7,
                  resize: "none", fontFamily: "'DM Sans', sans-serif",
                }}
              />
              <div style={{
                padding: "12px 20px",
                borderTop: `1px solid ${COLORS.cardBorder}`,
                display: "flex", justifyContent: "space-between", alignItems: "center",
              }}>
                <span style={{ color: COLORS.muted, fontSize: 13 }}>
                  {notes.length} characters
                </span>
                <span style={{ color: COLORS.muted, fontSize: 12 }}>
                  Generates 5 flashcards
                </span>
              </div>
            </div>

            {error && <p style={{ color: COLORS.red, fontSize: 13, margin: 0 }}>{error}</p>}

            <button
              onClick={generateCards}
              style={{
                width: "100%", padding: "16px",
                background: `linear-gradient(135deg, ${COLORS.accent}, ${COLORS.accentLight})`,
                border: "none", borderRadius: 14,
                color: "#fff", fontSize: 16, fontWeight: 600,
                cursor: "pointer", fontFamily: "'DM Sans', sans-serif",
                boxShadow: `0 8px 32px ${COLORS.accentGlow}`,
                letterSpacing: 0.3,
              }}
            >
              ⚡ Generate Flashcards
            </button>

            <div style={{ textAlign: "center" }}>
              <button onClick={useSampleCards} style={{
                background: "transparent", border: "none",
                color: COLORS.muted, fontSize: 13, cursor: "pointer",
                textDecoration: "underline",
              }}>
                Or try with sample cards →
              </button>
            </div>

            {/* Feature pills */}
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", paddingTop: 8 }}>
              {["🧠 AI-Powered", "⚡ 5 sec generation", "🔄 Flip to reveal", "✅ Track progress"].map(f => (
                <span key={f} style={{
                  background: COLORS.card, border: `1px solid ${COLORS.cardBorder}`,
                  borderRadius: 100, padding: "6px 14px",
                  fontSize: 12, color: COLORS.muted,
                }}>
                  {f}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* LOADING SCREEN */}
        {screen === "loading" && (
          <div style={{
            display: "flex", flexDirection: "column",
            alignItems: "center", justifyContent: "center",
            minHeight: 400, gap: 32,
          }}>
            <Spinner />
            <div style={{
              background: COLORS.card, border: `1px solid ${COLORS.cardBorder}`,
              borderRadius: 12, padding: "12px 20px",
              color: COLORS.muted, fontSize: 13,
              animation: "pulse 2s ease infinite",
            }}>
              Reading your notes and crafting questions...
            </div>
          </div>
        )}

        {/* STUDY SCREEN */}
        {screen === "study" && cards.length > 0 && (
          <div style={{ display: "flex", flexDirection: "column", gap: 28, paddingTop: 8 }}>
            {/* Topic badge */}
            <div style={{
              background: `${COLORS.accent}22`,
              border: `1px solid ${COLORS.accent}44`,
              borderRadius: 100, padding: "6px 16px",
              display: "inline-flex", alignItems: "center", gap: 8,
              alignSelf: "flex-start",
            }}>
              <span style={{ fontSize: 12 }}>📚</span>
              <span style={{ fontSize: 13, color: COLORS.accentLight }}>{topic}</span>
            </div>

            <FlashCard card={cards[currentCard]} index={currentCard} total={cards.length} />

            {/* Navigation */}
            <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
              <button
                onClick={() => setCurrentCard(Math.max(0, currentCard - 1))}
                disabled={currentCard === 0}
                style={{
                  flex: 1, padding: "14px",
                  background: COLORS.card,
                  border: `1.5px solid ${COLORS.cardBorder}`,
                  borderRadius: 12, color: currentCard === 0 ? COLORS.muted : COLORS.text,
                  fontSize: 15, cursor: currentCard === 0 ? "not-allowed" : "pointer",
                  fontFamily: "'DM Sans', sans-serif",
                }}
              >
                ← Prev
              </button>
              <button
                onClick={() => setCurrentCard(Math.min(cards.length - 1, currentCard + 1))}
                disabled={currentCard === cards.length - 1}
                style={{
                  flex: 1, padding: "14px",
                  background: currentCard === cards.length - 1 ? COLORS.card
                    : `linear-gradient(135deg, ${COLORS.accent}, ${COLORS.accentLight})`,
                  border: `1.5px solid ${currentCard === cards.length - 1 ? COLORS.cardBorder : "transparent"}`,
                  borderRadius: 12,
                  color: currentCard === cards.length - 1 ? COLORS.muted : "#fff",
                  fontSize: 15,
                  cursor: currentCard === cards.length - 1 ? "not-allowed" : "pointer",
                  fontFamily: "'DM Sans', sans-serif", fontWeight: 500,
                }}
              >
                Next →
              </button>
            </div>

            {/* Progress dots */}
            <div style={{ display: "flex", gap: 8, justifyContent: "center" }}>
              {cards.map((_, i) => (
                <div
                  key={i}
                  onClick={() => setCurrentCard(i)}
                  style={{
                    width: i === currentCard ? 24 : 8,
                    height: 8, borderRadius: 100,
                    background: i === currentCard ? COLORS.accentLight : COLORS.cardBorder,
                    cursor: "pointer", transition: "all 0.3s",
                  }}
                />
              ))}
            </div>

            {/* Finished state */}
            {currentCard === cards.length - 1 && (
              <div style={{
                background: `${COLORS.green}11`,
                border: `1px solid ${COLORS.green}33`,
                borderRadius: 14, padding: "20px",
                textAlign: "center",
              }}>
                <p style={{ margin: 0, fontSize: 22 }}>🎉</p>
                <p style={{ margin: "8px 0 4px", fontWeight: 600, color: COLORS.green }}>
                  You finished the set!
                </p>
                <p style={{ margin: 0, color: COLORS.muted, fontSize: 13 }}>
                  Review again or generate a new set
                </p>
                <button
                  onClick={() => setCurrentCard(0)}
                  style={{
                    marginTop: 14, padding: "10px 24px",
                    background: `${COLORS.green}22`, border: `1px solid ${COLORS.green}44`,
                    borderRadius: 10, color: COLORS.green,
                    fontSize: 14, cursor: "pointer",
                    fontFamily: "'DM Sans', sans-serif",
                  }}
                >
                  🔁 Review Again
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer */}
      <p style={{ color: COLORS.muted, fontSize: 12, marginTop: 48, paddingBottom: 32 }}>
        FlashGenius • AI-powered study tool for students
      </p>
    </div>
  );
}

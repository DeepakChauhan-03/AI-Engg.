import { useState, useRef, useEffect } from "react";

const API_URL = "http://localhost:3000/ai";

async function askLLM(prompt) {
  if (!API_URL) {
    await new Promise((r) => setTimeout(r, 900));
    return `Demo reply.\n\nTumne pucha: "${prompt}"\n\nAsli LLM jodne ke liye API_URL set karo.`;
  }
  const res = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt }),
  });
  if (!res.ok) throw new Error(`Server error ${res.status}`);
  const data = await res.json();
  if (!data.reply) throw new Error("Response mein reply field nahi mila");
  return data.reply;
}

const samples = [
  "React mein useEffect simple words mein samjhao",
  "Express mein ek REST API ka example do",
  "Binary search ka code C++ mein likho",
];

function Orb({ busy, size = "h-28 w-28" }) {
  return (
    <div aria-hidden="true" className={`relative shrink-0 ${size}`}>
      <div className={`absolute inset-0 rounded-full blur-xl opacity-70 bg-gradient-to-tr from-cyan-400 via-teal-300 to-lime-400 ${busy ? "animate-pulse" : ""} motion-reduce:animate-none`} />
      <div style={{ background: "conic-gradient(#39ff14, #00f0ff, #000, #39ff14)", animationDuration: busy ? "1.2s" : "9s" }} className="absolute inset-1 rounded-full animate-spin motion-reduce:animate-none" />
      <div className="absolute inset-3 rounded-full bg-black backdrop-blur" />
    </div>
  );
}

// Reply ko dheere-dheere type hote hue dikhata hai
function Typed({ text }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    setN(0);
    const t = setInterval(() => {
      setN((v) => {
        if (v >= text.length) clearInterval(t);
        return v + 3;
      });
    }, 16);
    return () => clearInterval(t);
  }, [text]);
  return <p className="whitespace-pre-wrap break-words leading-7 text-white">{text.slice(0, n)}</p>;
}

export default function LLMDashboard() {
  const [input, setInput] = useState("");
  const [runs, setRuns] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const boxRef = useRef(null);

  const active = runs.find((r) => r.id === activeId);

  useEffect(() => setCopied(false), [activeId]);

  const update = (id, patch) =>
    setRuns((list) => list.map((r) => (r.id === id ? { ...r, ...patch } : r)));

  async function send() {
    const prompt = input.trim();
    if (!prompt || loading) return;
    const id = Date.now();
    setRuns((list) => [{ id, prompt }, ...list]);
    setActiveId(id);
    setInput("");
    setLoading(true);
    const start = performance.now();
    try {
      const reply = await askLLM(prompt);
      update(id, { reply, time: ((performance.now() - start) / 1000).toFixed(1) });
    } catch (e) {
      update(id, { error: e.message });
    } finally {
      setLoading(false);
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(active.reply);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-black text-white md:flex md:h-screen" style={{ backgroundColor: "#000" }}>
      <div aria-hidden="true" className="pointer-events-none absolute -top-40 right-0 h-96 w-96 rounded-full bg-cyan-400/10 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute bottom-0 left-1/4 h-96 w-96 rounded-full bg-lime-400/10 blur-3xl" />

      <aside className="relative md:w-64 md:shrink-0 border-b border-white/10 bg-white/5 p-4 backdrop-blur-xl md:overflow-y-auto md:border-b-0 md:border-r">
        <div className="flex items-center gap-3">
          <Orb busy={loading} size="h-9 w-9" />
          <h1 className="text-xl font-bold text-white">Prompt Desk</h1>
        </div>
        <button
          onClick={() => {
            setActiveId(null);
            boxRef.current.focus();
          }}
          className="mt-5 w-full rounded-full border border-cyan-400 text-cyan-300 shadow-lg shadow-cyan-400/40 py-2 font-semibold hover:bg-cyan-400/15"
        >
          New prompt
        </button>
        <ul className="mt-4 flex gap-2 overflow-x-auto md:block md:space-y-1">
          {runs.map((r) => (
            <li key={r.id} className="shrink-0">
              <button
                onClick={() => setActiveId(r.id)}
                className={`w-48 truncate rounded-xl px-3 py-2 text-left text-sm md:w-full ${
                  r.id === activeId ? "bg-cyan-400/15 text-white" : "text-zinc-400 hover:bg-white/5"
                }`}
              >
                {r.prompt}
              </button>
            </li>
          ))}
        </ul>
      </aside>

      <main className="relative flex min-h-screen min-w-0 flex-1 flex-col p-4 md:min-h-0 md:p-8">
        <section aria-live="polite" className="min-h-0 flex-1 overflow-y-auto">
          {!active && (
            <div className="mx-auto flex max-w-3xl flex-col items-center pt-6 text-center">
              <Orb busy={loading} />
              <h2 className="mt-8 bg-gradient-to-r from-cyan-300 via-teal-200 to-lime-300 bg-clip-text text-4xl font-bold text-transparent">
                Aaj kya banayein?
              </h2>
              <p className="mt-3 text-zinc-400">Kuch bhi pucho, ya in mein se ek chuno.</p>
              <div className="mt-8 grid w-full gap-3 sm:grid-cols-3">
                {samples.map((s) => (
                  <button
                    key={s}
                    onClick={() => {
                      setInput(s);
                      boxRef.current.focus();
                    }}
                    className="rounded-2xl border border-white/10 bg-white/5 p-4 text-left text-sm transition hover:-translate-y-1 hover:border-lime-300 hover:shadow-lg hover:shadow-lime-400/40 motion-reduce:transform-none"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {active && (
            <article className="mx-auto max-w-3xl space-y-6">
              <h2 className="ml-auto w-fit max-w-md break-words rounded-3xl rounded-br-md bg-gradient-to-br from-cyan-300 to-lime-300 px-5 py-3 text-black">
                {active.prompt}
              </h2>
              <div className="flex gap-4">
                <Orb busy={!active.reply && !active.error} size="h-10 w-10" />
                <div className="min-w-0 flex-1 rounded-3xl rounded-tl-md border border-white/10 bg-white/5 p-5 backdrop-blur">
                  {active.reply ? (
                    <>
                      <Typed key={active.id} text={active.reply} />
                      <div className="mt-5 flex items-center gap-4 text-sm text-zinc-400">
                        <button onClick={copy} className="rounded-full border border-white/15 px-4 py-1 hover:bg-white/10">
                          {copied ? "Copied" : "Copy reply"}
                        </button>
                        <span>{active.time}s laga</span>
                      </div>
                    </>
                  ) : active.error ? (
                    <p className="text-rose-300">Reply nahi aaya: {active.error}. Backend check karke dobara bhejo.</p>
                  ) : (
                    <p className="animate-pulse text-zinc-400 motion-reduce:animate-none">Soch raha hai…</p>
                  )}
                </div>
              </div>
            </article>
          )}
        </section>

        <div className="mx-auto mt-4 w-full max-w-3xl rounded-3xl bg-gradient-to-r from-cyan-400 via-teal-300 to-lime-400 p-px shadow-lg shadow-cyan-400/40 focus-within:from-cyan-200 focus-within:to-lime-200">
          <div className="flex items-end gap-2 rounded-3xl bg-black p-2">
            <textarea
              ref={boxRef}
              rows={2}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  send();
                }
              }}
              aria-label="Prompt"
              placeholder="Apna prompt likho (Shift+Enter se nayi line)"
              className="min-w-0 flex-1 resize-none bg-transparent px-3 py-2 text-white placeholder-zinc-400 outline-none"
            />
            <button
              onClick={send}
              disabled={loading || !input.trim()}
              className="rounded-full bg-gradient-to-r from-cyan-300 to-lime-300 px-6 py-3 font-semibold text-black hover:brightness-110 disabled:opacity-40"
            >
              Send
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}

import { useEffect, useMemo, useRef, useState } from "react";

const SENTENCES = [
  "The best interfaces disappear into the flow of the work.",
  "Great products feel simple because every detail has a purpose.",
  "Design is not just what something looks like, but how it works.",
  "Fast typing becomes useful when accuracy stays consistent.",
  "Good interfaces guide people without getting in their way.",
];

const MODES = [
  {
    name: "Daily Sprint",
    detail: "8 min",
  },
  {
    name: "Accuracy Lab",
    detail: "Focus",
  },
  {
    name: "Zen Mode",
    detail: "Relax",
  },
];

const KEY_ROWS = [
  ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
  ["A", "S", "D", "F", "G", "H", "J", "K", "L"],
  ["Z", "X", "C", "V", "B", "N", "M"],
];

function App() {
  const [activeTab, setActiveTab] = useState("Practice");
  const [activeMode, setActiveMode] = useState("Daily Sprint");

  const [sentenceIndex, setSentenceIndex] = useState(0);

  const [typed, setTyped] = useState("");
  const [isPaused, setIsPaused] = useState(false);
  const [timeLeft, setTimeLeft] = useState(138);

  const [activeKey, setActiveKey] = useState("");
  const [sessionStarted, setSessionStarted] = useState(false);
  const [sessionEnded, setSessionEnded] = useState(false);
  const [completedSentences, setCompletedSentences] = useState(3);
  const [sessionStartTime, setSessionStartTime] = useState(null);

  const typingRef = useRef(null);

  const sentence = SENTENCES[sentenceIndex];

  const correctChars = useMemo(() => {
    let correct = 0;

    for (let i = 0; i < typed.length; i++) {
      if (typed[i] === sentence[i]) {
        correct++;
      }
    }

    return correct;
  }, [typed, sentence]);

  const accuracy = typed.length
    ? Math.min(100, (correctChars / typed.length) * 100)
    : 97.2;

  const elapsedSeconds = sessionStarted && sessionStartTime
    ? Math.max(1, Math.floor((Date.now() - sessionStartTime) / 1000))
    : 1;

  const wpm = typed.length
    ? Math.max(
        1,
        Math.round((correctChars / 5 / (elapsedSeconds / 60)) * 1)
      )
    : 72;

  const progress = Math.min(
    100,
    (typed.length / sentence.length) * 100
  );

  const formattedTime = `${String(
    Math.floor(timeLeft / 60)
  ).padStart(2, "0")}:${String(timeLeft % 60).padStart(2, "0")}`;

  useEffect(() => {
    if (!sessionStarted || sessionEnded || isPaused || timeLeft <= 0) return;

    const timer = setInterval(() => {
      setTimeLeft((previous) => {
        if (previous <= 1) {
          clearInterval(timer);
          return 0;
        }

        return previous - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isPaused, timeLeft, sessionStarted, sessionEnded]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (!sessionStarted || sessionEnded || isPaused || timeLeft <= 0) return;

      if (event.key === " ") {
        event.preventDefault();
        setActiveKey("SPACE");

        setTimeout(() => {
          setActiveKey("");
        }, 130);
      } else if (event.key.length === 1) {
        setActiveKey(event.key.toUpperCase());

        setTimeout(() => {
          setActiveKey("");
        }, 130);
      }

      if (event.key === "Backspace") {
        event.preventDefault();

        setTyped((previous) => previous.slice(0, -1));
        return;
      }

      if (event.key.length !== 1) return;

      setSessionStarted(true);

      setTyped((previous) => {
        if (previous.length >= sentence.length) {
          return previous;
        }

        return previous + event.key;
      });
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isPaused, timeLeft, sentence, sessionStarted, sessionEnded]);

  useEffect(() => {
    if (sessionStarted && !sessionEnded && typed.length === sentence.length) {
      setCompletedSentences((value) => value + 1);

      setTimeout(() => {
        setSentenceIndex((value) => (value + 1) % SENTENCES.length);
        setTyped("");
      }, 500);
    }
  }, [typed, sentence.length, sessionStarted, sessionEnded]);

  const startSession = () => {
    setTyped("");
    setTimeLeft(138);
    setIsPaused(false);
    setSessionEnded(false);
    setSessionStarted(true);
    setSessionStartTime(Date.now());
    setSentenceIndex(0);

    setTimeout(() => {
      typingRef.current?.focus();
    }, 0);
  };

  const restartSession = () => {
    startSession();
  };

  const endSession = () => {
    setIsPaused(false);
    setSessionStarted(false);
    setSessionEnded(true);
  };

  const togglePause = () => {
    if (!sessionStarted || sessionEnded) return;
    setIsPaused((value) => !value);

    setTimeout(() => {
      typingRef.current?.focus();
    }, 0);
  };

  const handleModeChange = (mode) => {
    setActiveMode(mode);
    restartSession();
  };

  const renderSentence = () => {
    return (
      <div className="typing-text text-[26px] leading-[1.7] tracking-[-0.01em]">
        {sentence.split("").map((character, index) => {
          let className = "word-char pending";

          if (index < typed.length) {
            className =
              typed[index] === character
                ? "word-char correct"
                : "word-char incorrect";
          }

          return (
            <span key={`${character}-${index}`} className={className}>
              {character}
            </span>
          );
        })}

        {!isPaused && <span className="cursor" />}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#090b11] font-inter text-[#e8edf7]">
      {/* TOP NAVIGATION */}
      <header className="fixed left-0 right-0 top-0 z-50 h-[76px] border-b border-[#111520] bg-[#0b0e15]/95 backdrop-blur-xl">
        <div className="flex h-full items-center justify-between px-7">
          {/* BRAND */}
          <div className="flex w-[205px] items-center gap-3">
            <div className="relative flex h-7 w-7 items-center justify-center">
              <div className="h-7 w-7 rounded-full bg-[#638cff]" />
              <div className="absolute h-3 w-3 rounded-full bg-[#7197ff]" />
            </div>

            <div>
              <h1 className="text-[17px] font-bold tracking-[-0.02em]">
                TypeFlow
              </h1>

              <p className="text-[11px] text-[#71809c]">
                Typing, but smarter.
              </p>
            </div>
          </div>

          {/* NAV */}
          <nav className="hidden items-center gap-2 md:flex">
            {["Practice", "Stats", "History"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`nav-button rounded-full px-6 py-2.5 text-[12px] font-semibold ${
                  activeTab === tab
                    ? "bg-[#638cff] text-white shadow-[0_7px_22px_rgba(99,140,255,0.2)]"
                    : "bg-[#10141e] text-[#71809c] hover:text-[#b8c2d7]"
                }`}
              >
                {tab}
              </button>
            ))}
          </nav>

          {/* SETTINGS */}
          <button className="focus-ring relative flex h-11 w-[230px] items-center justify-center rounded-xl bg-[#7250c9] text-[12px] font-medium text-white shadow-[0_10px_30px_rgba(118,80,207,0.18)] transition hover:bg-[#7d59d4]">
            <span className="absolute left-4 text-[#bba8ec]">
              ⌘
            </span>

            <span>Settings</span>

            <span className="absolute right-4 rounded-full bg-[#8967e0] px-2 py-1 text-[10px]">
              R
            </span> 
            <span className="absolute -top-2 right-14 rounded-full bg-[#7955ce] px-2 py-1 text-[10px] text-white">
              ⌁ Focus pulse • 0.8s
            </span>
          </button>
        </div>
      </header>

      {/* MAIN */}
      <div className="flex min-h-screen pt-[76px]">
        {/* SIDEBAR */}
        <aside className="desktop-sidebar fixed bottom-0 left-0 top-[76px] w-[232px] border-r border-[#111520] bg-[#0d1018] px-5 py-8">
          <div className="space-y-8">
            {/* SESSION */}
            <section>
              <p className="mb-3 px-2 text-[11px] font-bold uppercase tracking-wide text-[#71809c]">
                Session
              </p>

              <div className="flex items-center justify-between rounded-full bg-[#151924] px-4 py-3 text-[12px] text-[#d6dcea]">
                <span>30 sec</span>

                <span className="text-[#71809c]">•</span>

                <span>Standard</span>
              </div>
            </section>

            {/* MODES */}
            <section>
              <p className="mb-3 px-2 text-[11px] font-bold uppercase tracking-wide text-[#71809c]">
                Modes
              </p>

              <div className="space-y-1">
                {MODES.map((mode) => (
                  <button
                    key={mode.name}
                    onClick={() => handleModeChange(mode.name)}
                    className={`side-mode flex w-full items-center justify-between rounded-xl px-3 py-3 text-left text-[13px] ${
                      activeMode === mode.name
                        ? "bg-[#151a25] text-[#e8edf7]"
                        : "text-[#8090ac] hover:bg-[#121620]"
                    }`}
                  >
                    <span>{mode.name}</span>

                    <span className="text-[11px] text-[#71809c]">
                      {mode.detail}
                    </span>
                  </button>
                ))}
              </div>
            </section>

            <div className="h-px bg-[#222735]" />

            {/* GOAL */}
            <section className="px-2">
              <p className="mb-3 text-[11px] font-bold uppercase tracking-wide text-[#71809c]">
                Goal
              </p>

              <div className="text-[27px] font-bold">1,000</div>

              <p className="text-[11px] text-[#71809c]">
                words this week
              </p>

              <div className="mt-4 h-2 overflow-hidden rounded-full bg-[#171c27]">
                <div
                  className="progress-line h-full rounded-full"
                  style={{ width: "68%" }}
                />
              </div>

              <p className="mt-3 text-[11px] font-semibold text-[#3ee2a0]">
                68% complete
              </p>
            </section>
          </div>

          {/* QUICK START */}
          <div className="absolute bottom-9 left-7 right-7 rounded-xl border border-[#1b202d] bg-[#121620] p-4">
            <p className="text-[10px] font-bold uppercase tracking-wide text-[#71809c]">
              Quick start
            </p>

            <p className="mt-2 text-[12px] text-[#d6dcea]">
              Press Space to pause
            </p>
          </div>
        </aside>

        {/* CONTENT */}
        <main className="ml-0 w-full px-6 py-8 md:ml-[232px]">
          <div className="mx-auto max-w-[1170px]">
            {/* HEADER */}
            <div className="mb-6 flex items-start justify-between">
              <div>
                <h2 className="text-[25px] font-bold tracking-[-0.025em]">
                  Morning typing session
                </h2>

                <p className="mt-1 text-[13px] text-[#71809c]">
                  Build speed without sacrificing accuracy.
                </p>
              </div>

              <div className={`flex items-center gap-2 rounded-full bg-[#121720] px-4 py-2 text-[11px] font-semibold ${sessionEnded ? "text-[#71809c]" : sessionStarted ? "text-[#3ee2a0]" : "text-[#638cff]"}`}>
                <span className={`h-2 w-2 rounded-full ${sessionEnded ? "bg-[#71809c]" : sessionStarted ? "animate-pulse bg-[#3ee2a0]" : "bg-[#638cff]"}`} />
                {sessionEnded ? "SESSION ENDED" : sessionStarted ? "LIVE SESSION" : "READY TO START"}
              </div>
            </div>

            {/* STATS */}
            <div className="mb-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
              <StatCard
                title="WPM"
                value={wpm}
                change="+8.4%"
              />

              <StatCard
                title="ACCURACY"
                value={`${accuracy.toFixed(1)}%`}
                change="+1.1%"
              />

              <StatCard
                title="STREAK"
                value="12 days"
                subtitle="Personal best"
              />

              <StatCard
                title="TIME"
                value={formattedTime}
                subtitle="Remaining"
              />
            </div>

            {/* MAIN GRID */}
            <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1fr_306px]">
              {/* LEFT */}
              <div className="space-y-5">
                {/* TYPING CARD */}
                <section
                  ref={typingRef}
                  tabIndex={0}
                  onClick={() => typingRef.current?.focus()}
                  className={`type-card typing-area rounded-2xl border border-[#181d28] p-6 shadow-[0_15px_50px_rgba(0,0,0,0.18)] transition ${
                    isPaused
                      ? "opacity-80"
                      : "focus-within:border-[#273451]"
                  }`}
                >
                  <div className="mb-7 flex items-center justify-between">
                    <p className="text-[10px] font-bold uppercase tracking-wide text-[#71809c]">
                      Sentence&nbsp; • &nbsp;
                      <span>
                        {String(sentenceIndex + 4).padStart(2, "0")} / 12
                      </span>
                    </p>

                    <span className="rounded-full bg-[#161c28] px-4 py-2 text-[11px] font-semibold text-[#8997b0]">
                      Easy&nbsp; • &nbsp;2.1k
                    </span>
                  </div>

                  <div className="min-h-[82px]">
                    {!sessionStarted && !sessionEnded ? (
                      <div className="flex min-h-[82px] items-center">
                        <div>
                          <p className="text-[26px] font-semibold">Ready when you are.</p>
                          <p className="mt-2 text-[12px] text-[#71809c]">Click Start Session below to begin typing.</p>
                        </div>
                      </div>
                    ) : sessionEnded ? (
                      <div className="flex min-h-[82px] items-center">
                        <div>
                          <p className="text-[26px] font-semibold">Session ended</p>
                          <p className="mt-2 text-[12px] text-[#71809c]">You completed {completedSentences} sentences. Restart to try again.</p>
                        </div>
                      </div>
                    ) : isPaused ? (
                      <div className="flex min-h-[82px] items-center">
                        <div>
                          <p className="text-[26px] font-semibold">Session paused</p>
                          <p className="mt-2 text-[12px] text-[#71809c]">Press Space or click Resume to continue.</p>
                        </div>
                      </div>
                    ) : (renderSentence())}
                  </div>

                  <p className="mt-4 text-[12px] text-[#71809c]">
                    Keep your eyes on the words — not the keyboard.
                  </p>

                  {/* PROGRESS */}
                  <div className="mt-9">
                    <div className="h-[6px] overflow-hidden rounded-full bg-[#181d27]">
                      <div
                        className="progress-line h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${progress || 68}%`,
                        }}
                      />
                    </div>

                    <div className="mt-3 flex justify-between text-[10px] text-[#71809c]">
                      <span>
                        {Math.round(progress)}% sentence complete
                      </span>

                      <span>
                        {typed.length} / {sentence.length} chars
                      </span>
                    </div>
                  </div>

                  {/* ACTIONS */}
                  <div className="mt-6 flex items-center justify-between">
                    <div className="flex gap-2">
                      {!sessionStarted && !sessionEnded ? (
                        <button onClick={startSession} className="rounded-full bg-[#638cff] px-6 py-2.5 text-[11px] font-semibold text-white shadow-[0_8px_22px_rgba(99,140,255,0.2)] transition hover:bg-[#7197ff]">
                          ▶&nbsp; Start Session
                        </button>
                      ) : (
                        <button onClick={restartSession} className="rounded-full bg-[#161b25] px-5 py-2.5 text-[11px] font-semibold text-[#71809c] transition hover:bg-[#1c2330] hover:text-[#aab5ca]">
                          ↻&nbsp; Restart
                        </button>
                      )}

                      {sessionStarted && !sessionEnded && (
                        <button onClick={endSession} className="rounded-full bg-[#161b25] px-5 py-2.5 text-[11px] font-semibold text-[#71809c] transition hover:bg-[#1c2330] hover:text-[#aab5ca]">
                          ■&nbsp; End
                        </button>
                      )}
                    </div>

                    {sessionStarted && !sessionEnded && (
                      <button onClick={togglePause} className="text-[11px] font-semibold text-[#d8deea] transition hover:text-[#638cff]">
                        SPACE&nbsp; {isPaused ? "Resume" : "Pause"}
                      </button>
                    )}
                  </div>
                </section>

                {/* KEYBOARD */}
                <section className="relative overflow-hidden rounded-2xl border border-[#181d28] bg-[#10131c] p-7">
                  <div className="orb" />

                  <div className="relative z-10 mb-4 flex items-center justify-between">
                    <p className="text-[10px] font-bold uppercase tracking-wide text-[#71809c]">
                      Live keyboard
                    </p>

                    <span className="rounded-full bg-[#151d24] px-4 py-2 text-[10px] font-semibold text-[#3ee2a0]">
                      <span className="mr-2 inline-block h-2 w-2 rounded-full bg-[#3ee2a0]" />
                      Listening
                    </span>
                  </div>

                  <div className="keyboard relative z-10 mx-auto max-w-[800px] space-y-2">
                    {KEY_ROWS.map((row, rowIndex) => (
                      <div
                        key={rowIndex}
                        className="flex justify-center gap-2"
                      >
                        {row.map((key) => (
                          <button
                            key={key}
                            className={`key flex h-[38px] w-[74px] items-center justify-center rounded-lg border border-[#181e2a] bg-[#151a24] text-[11px] font-medium text-[#8592aa] ${
                              activeKey === key ? "active" : ""
                            }`}
                          >
                            {key}
                          </button>
                        ))}
                      </div>
                    ))}

                    <div className="flex justify-center pt-1">
                      <button
                        className={`key h-[38px] w-[560px] rounded-lg border border-[#181e2a] bg-[#151a24] text-[10px] text-[#8592aa] ${
                          activeKey === "SPACE" ? "active" : ""
                        }`}
                      >
                        SPACE
                      </button>
                    </div>
                  </div>
                </section>
              </div>

              {/* RIGHT */}
              <aside className="rounded-2xl border border-[#181d28] bg-[#10131c] p-6">
                <div>
                  <h3 className="text-[16px] font-semibold">
                    Live insights
                  </h3>

                  <p className="mt-2 text-[11px] text-[#71809c]">
                    Small nudges, big gains.
                  </p>
                </div>

                <div className="mt-7 space-y-4">
                  <Insight
                    icon="ϟ"
                    title="Rhythm"
                    subtitle="Your pace is stable"
                    value="+6 WPM"
                  />

                  <Insight
                    icon="◉"
                    title="Accuracy"
                    subtitle="Only 2 corrections"
                    value={`${Math.round(accuracy)}%`}
                  />

                  <Insight
                    icon="↗"
                    title="Consistency"
                    subtitle="Above your average"
                    value="+14%"
                  />
                </div>

                <div className="my-7 h-px bg-[#252b38]" />

                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wide text-[#71809c]">
                    Next challenge
                  </p>

                  <p className="mt-2 text-[12px] font-medium text-[#dbe2ef]">
                    Try 80 WPM for 30 sec
                  </p>
                </div>

                <div className="mt-8 rounded-xl bg-[#121722] p-4">
                  <p className="text-[10px] uppercase tracking-wide text-[#71809c]">
                    Session progress
                  </p>

                  <div className="mt-3 flex items-end justify-between">
                    <span className="text-[22px] font-bold">
                      {completedSentences}
                    </span>

                    <span className="text-[10px] text-[#71809c]">
                      sentences
                    </span>
                  </div>
                </div>
              </aside>
            </div>
          </div>
        </main>
      </div>

      {/* MOBILE NAV */}
      <div className="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 items-center gap-1 rounded-full border border-[#202634] bg-[#10141d]/95 p-1 shadow-2xl backdrop-blur-xl md:hidden">
        {["Practice", "Stats", "History"].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`rounded-full px-4 py-2 text-[10px] font-semibold ${
              activeTab === tab
                ? "bg-[#638cff] text-white"
                : "text-[#71809c]"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>
    </div>
  );
}

function StatCard({ title, value, change, subtitle }) {
  return (
    <div className="stat-card rounded-2xl border border-[#181d28] bg-[#10131c] p-4">
      <p className="text-[10px] font-bold tracking-wide text-[#71809c]">
        {title}
      </p>

      <p className="mt-3 text-[22px] font-bold tracking-[-0.02em]">
        {value}
      </p>

      {change ? (
        <p className="mt-1 text-[10px] font-semibold text-[#3ee2a0]">
          {change}
        </p>
      ) : (
        <p className="mt-1 text-[10px] text-[#71809c]">
          {subtitle}
        </p>
      )}
    </div>
  );
}

function Insight({ icon, title, subtitle, value }) {
  return (
    <div className="insight-card flex items-center gap-4 rounded-xl border border-[#191f2a] bg-[#151a24] p-4">
      <div className="flex h-8 w-8 items-center justify-center text-[18px] text-[#638cff]">
        {icon}
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-[12px] font-semibold">{title}</p>

        <p className="mt-1 truncate text-[10px] text-[#71809c]">
          {subtitle}
        </p>
      </div>

      <span className="text-[11px] font-bold text-[#3ee2a0]">
        {value}
      </span>
    </div>
  );
}

export default App;
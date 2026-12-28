"use client";

import { ArrowDownRight, ArrowRight, ArrowUpRight, BadgeCheck, Compass, ExternalLink, Lightbulb, LockKeyhole, RotateCcw, Sparkles, WandSparkles, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { BATTLE_CHALLENGES, DISCOVERIES, discoveryCategories, type Discovery, type DiscoveryCategory } from "@/app/lib/discoveries";

const questKey = "digital-discovery-lab-quest-v1";
const suggestionsKey = "digital-discovery-lab-suggestions-v1";
const votesKey = "digital-discovery-lab-battle-votes-v1";
type QuestProgress = { completed: string[] };
type Suggestion = { id: string; text: string; createdAt: string };
type VoteMap = Record<string, "a" | "b">;
const emptyQuest: QuestProgress = { completed: [] };
const emptySuggestions: Suggestion[] = [];
const emptyVotes: VoteMap = {};
const snapshotCache = new Map<string, { raw: string | null; value: unknown }>();

function readLocal<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  const raw = window.localStorage.getItem(key);
  const cached = snapshotCache.get(key);
  if (cached?.raw === raw) return cached.value as T;
  let value = fallback;
  if (raw) {
    try { value = JSON.parse(raw) as T; } catch { value = fallback; }
  }
  snapshotCache.set(key, { raw, value });
  return value;
}

function useLocalValue<T>(key: string, fallback: T) {
  const value = useSyncExternalStore(
    (notify) => {
      const onStorage = (event: StorageEvent) => { if (!event.key || event.key === key) notify(); };
      const onLocalChange = (event: Event) => { if ((event as CustomEvent<string>).detail === key) notify(); };
      window.addEventListener("storage", onStorage);
      window.addEventListener("digital-discovery-storage", onLocalChange);
      return () => {
        window.removeEventListener("storage", onStorage);
        window.removeEventListener("digital-discovery-storage", onLocalChange);
      };
    },
    () => readLocal(key, fallback),
    () => fallback,
  );

  function setValue(next: T | ((current: T) => T)) {
    const current = readLocal(key, fallback);
    const updated = typeof next === "function" ? (next as (current: T) => T)(current) : next;
    const raw = JSON.stringify(updated);
    window.localStorage.setItem(key, raw);
    snapshotCache.set(key, { raw, value: updated });
    window.dispatchEvent(new CustomEvent("digital-discovery-storage", { detail: key }));
  }

  return [value, setValue] as const;
}

const missions = [
  { id: "try-quick-draw", title: "Try a playful AI experiment", description: "Take a turn with Quick, Draw! and see what its model guesses.", discoveryId: "quick-draw", points: 100 },
  { id: "find-code-school", title: "Build something with code", description: "Open Scratch and make a character respond to an input.", discoveryId: "scratch", points: 100 },
  { id: "explore-digital-art", title: "Explore a digital art tool", description: "Open Photopea and try a low-risk image editing experiment.", discoveryId: "photopea", points: 100 },
  { id: "learn-space", title: "Learn something new about space", description: "Visit NASA Eyes and follow a mission or planet that interests you.", discoveryId: "nasa-eyes", points: 100 },
];

const examplePrompts = [
  "Create a fantasy castle floating above a purple ocean.",
  "Explain photosynthesis to a curious 12-year-old.",
  "Help me make a tiny browser game for learning multiplication.",
];

function taskForIdea(idea: string) {
  const text = idea.toLowerCase();
  if (/draw|image|picture|illustrat|logo|poster|design|visual|photo|paint/.test(text)) return "image";
  if (/code|website|app|program|javascript|python|debug|game/.test(text)) return "coding";
  if (/study|learn|explain|school|homework|research|class/.test(text)) return "study";
  if (/story|poem|character|fiction|script|write/.test(text)) return "story";
  if (/plan|organize|notes|productivity|schedule|workflow/.test(text)) return "productivity";
  return "general";
}

function taskLabel(task: string) {
  const labels: Record<string, string> = {
    image: "image or visual creation",
    coding: "coding or interactive building",
    study: "learning or study support",
    story: "writing or storytelling",
    productivity: "planning and productivity",
    general: "idea exploration",
  };
  return labels[task] ?? labels.general;
}

export function DiscoveryPlayground() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<DiscoveryCategory | "All discoveries">("All discoveries");
  const [selectedDiscovery, setSelectedDiscovery] = useState<Discovery | null>(null);
  const [playIdea, setPlayIdea] = useState("");
  const [improvedPrompt, setImprovedPrompt] = useState("");
  const [suggestedTools, setSuggestedTools] = useState<Discovery[]>([]);
  const [playError, setPlayError] = useState("");
  const [quest, setQuest] = useLocalValue(questKey, emptyQuest);
  const [suggestions, setSuggestions] = useLocalValue(suggestionsKey, emptySuggestions);
  const [votes, setVotes] = useLocalValue(votesKey, emptyVotes);
  const [suggestionDraft, setSuggestionDraft] = useState("");
  const [suggestionMessage, setSuggestionMessage] = useState("");
  const [quizInterest, setQuizInterest] = useState("any");
  const [quizPrice, setQuizPrice] = useState("any");
  const [quizLevel, setQuizLevel] = useState("beginner");
  const [quizResults, setQuizResults] = useState<Discovery[] | null>(null);
  const [surpriseNumber, setSurpriseNumber] = useState(0);
  const closeButton = useRef<HTMLButtonElement>(null);
  const modalOpen = Boolean(selectedDiscovery);

  const filteredDiscoveries = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return DISCOVERIES.filter((item) => {
      const searchable = `${item.name} ${item.category} ${item.description} ${item.taskTypes.join(" ")}`.toLowerCase();
      return (!needle || searchable.includes(needle)) && (category === "All discoveries" || item.category === category);
    });
  }, [query, category]);

  useEffect(() => {
    if (!modalOpen) return;
    closeButton.current?.focus();
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setSelectedDiscovery(null);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modalOpen]);

  function surpriseMe() {
    const index = Math.floor(Math.random() * DISCOVERIES.length);
    setSurpriseNumber((current) => current + 1);
    setSelectedDiscovery(DISCOVERIES[index]);
  }

  function chooseExample(prompt: string) {
    setPlayIdea(prompt);
    setPlayError("");
    setImprovedPrompt("");
    setSuggestedTools([]);
  }

  function improveIdea() {
    const idea = playIdea.trim();
    if (idea.length < 4) {
      setPlayError("Describe an idea in a few words first.");
      setImprovedPrompt("");
      setSuggestedTools([]);
      return;
    }
    const task = taskForIdea(idea);
    const templates: Record<string, string> = {
      image: `Create a visual based on this idea: ${idea}. Give it a clear focal point, thoughtful composition, and a cohesive colour palette. Describe lighting, perspective, and atmosphere. Do not add text unless requested.`,
      coding: `Help me plan and build this beginner-friendly project: ${idea}. Start by clarifying the goal, outline the smallest working version, explain each step, and include a simple way to test it.`,
      study: `Explain this learning idea: ${idea}. Start with a plain-language overview, give one concrete example, then ask me a short question to check my understanding. Separate confirmed facts from uncertainty.`,
      story: `Develop this story idea: ${idea}. Offer three distinct directions, each with a memorable setting and character motivation. Keep the tone exploratory and ask before deciding the ending.`,
      productivity: `Help me explore this workflow idea: ${idea}. Suggest a low-effort first experiment, list the steps, and note what information I should avoid sharing with an unverified service.`,
      general: `Help me explore this idea: ${idea}. Ask one clarifying question, suggest three possible directions, and label assumptions instead of inventing facts.`,
    };
    setImprovedPrompt(templates[task]);
    setPlayError("");
    setSuggestedTools([]);
  }

  function findTools() {
    const idea = playIdea.trim();
    if (idea.length < 4) {
      setPlayError("Describe what you want to make or learn first.");
      setSuggestedTools([]);
      return;
    }
    const task = taskForIdea(idea);
    const types = task === "general" ? ["learning", "creative", "writing"] : [task, task === "image" ? "design" : task === "study" ? "learning" : task === "coding" ? "creative" : task];
    const matches = DISCOVERIES.filter((item) => item.taskTypes.some((type) => types.includes(type))).slice(0, 3);
    setSuggestedTools(matches);
    setPlayError("");
  }

  function toggleMission(missionId: string) {
    setQuest((current) => ({
      completed: current.completed.includes(missionId)
        ? current.completed.filter((id) => id !== missionId)
        : [...current.completed, missionId],
    }));
  }

  function resetQuest() {
    setQuest(emptyQuest);
  }

  function submitSuggestion(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = suggestionDraft.trim();
    if (text.length < 8) {
      setSuggestionMessage("Add a little more detail so the experiment idea is clear.");
      return;
    }
    const nextSuggestion: Suggestion = { id: crypto.randomUUID(), text, createdAt: new Date().toISOString() };
    setSuggestions((current) => [nextSuggestion, ...current].slice(0, 20));
    setSuggestionDraft("");
    setSuggestionMessage("Saved on this device. It has not been sent to the lab or shared with other visitors.");
  }

  function getRecommendations() {
    const results = DISCOVERIES.filter((item) => {
      const interestMatch = quizInterest === "any" || item.taskTypes.includes(quizInterest) || item.category.toLowerCase().includes(quizInterest);
      const levelMatch = item.skillLevels.includes(quizLevel);
      const priceMatch = quizPrice !== "free" || item.pricing === "Free";
      return interestMatch && levelMatch && priceMatch;
    });
    setQuizResults(results.slice(0, 3));
  }

  function vote(challengeId: string, side: "a" | "b") {
    setVotes((current) => ({ ...current, [challengeId]: side }));
  }

  const points = quest.completed.reduce((sum, id) => sum + (missions.find((mission) => mission.id === id)?.points ?? 0), 0);
  const currentSurprise = selectedDiscovery;

  return (
    <>
      <section className="page-width playground-explorer" id="explorer">
        <div className="playground-heading"><div><p className="eyebrow"><Compass size={14} aria-hidden="true" /> THE DISCOVERY DECK</p><h2>Pick a door. See what opens.</h2><p>Browse hand-picked destinations, search by idea, or let the lab surprise you.</p></div><button className="surprise-button" type="button" onClick={surpriseMe}><Sparkles size={16} aria-hidden="true" /> Show me something I&apos;ve never seen</button></div>
        <div className="discovery-toolbar"><label className="discovery-search"><SearchIcon /><span className="sr-only">Search discoveries</span><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search experiments, art, code…" /></label><div className="category-strip" role="group" aria-label="Filter discoveries by category"><button type="button" className={category === "All discoveries" ? "is-active" : ""} onClick={() => setCategory("All discoveries")}>All</button>{discoveryCategories.map((item) => <button type="button" key={item} className={category === item ? "is-active" : ""} onClick={() => setCategory(item)}>{item}</button>)}</div></div>
+        <div className="discovery-count" aria-live="polite">{filteredDiscoveries.length} places to wander <span>Links open their official destinations.</span></div>
+        {filteredDiscoveries.length ? <div className="discovery-grid">{filteredDiscoveries.map((item, index) => <DiscoveryCard discovery={item} index={index} onDiscover={() => setSelectedDiscovery(item)} key={item.id} />)}</div> : <div className="empty-state">No discoveries match. Try another word or choose a different category.</div>}
+      </section>
+
+      <section className="playground-band" id="ai-playground">
+        <div className="page-width ai-playground">
+          <div className="playground-section-title"><p className="eyebrow"><WandSparkles size={14} aria-hidden="true" /> THE AI PLAYGROUND</p><h2>Start with a wild idea.</h2><p>Shape a prompt and find tools to explore. This helper uses local templates; it does not call an AI service or generate images.</p></div>
+          <div className="ai-workbench">
+            <div className="prompt-input-area"><div className="workbench-caption"><span>01 / YOUR IDEA</span><span>LOCAL PROMPT HELPER</span></div><label htmlFor="idea-input">What would you like to make, learn, or figure out?</label><textarea id="idea-input" maxLength={500} value={playIdea} onChange={(event) => { setPlayIdea(event.target.value); setPlayError(""); }} placeholder="Create a fantasy castle floating above a purple ocean…" /><div className="prompt-examples"><span>Try an example</span>{examplePrompts.map((prompt) => <button key={prompt} type="button" onClick={() => chooseExample(prompt)}>{prompt}</button>)}</div><div className="workbench-actions"><button className="button button-primary" type="button" onClick={improveIdea}><WandSparkles size={15} /> Improve my prompt</button><button className="button button-quiet" type="button" onClick={findTools}><Compass size={15} /> Find tools for my idea</button></div>{playError && <p className="inline-error" role="alert">{playError}</p>}</div>
+            <div className="prompt-result-area"><div className="workbench-caption"><span>02 / NEXT STEPS</span><span>NO API CONNECTED</span></div>{improvedPrompt ? <div className="improved-prompt"><span className="result-label">PROMPT TEMPLATE</span><p>{improvedPrompt}</p><button type="button" className="text-action" onClick={() => void navigator.clipboard?.writeText(improvedPrompt)}>Copy prompt <ArrowRight size={13} /></button></div> : <div className="prompt-empty"><Lightbulb size={25} /><p>Your improved prompt will appear here.</p></div>}{suggestedTools.length > 0 && <div className="tool-suggestions"><span className="result-label">MATCHES FOR {taskLabel(taskForIdea(playIdea)).toUpperCase()}</span>{suggestedTools.map((tool) => <a href={tool.officialUrl} key={tool.id} target="_blank" rel="noopener noreferrer"><span>{tool.name}<small>{tool.category}</small></span><ExternalLink size={14} /></a>)}</div>}{suggestedTools.length === 0 && <p className="service-note">Suggestions are rule-based matches from this collection, not generated recommendations.</p>}</div>
+          </div>
+        </div>
+      </section>
+
+      <section className="page-width arena-section" id="battle-arena">
+        <div className="playground-section-title"><p className="eyebrow"><SwordsIcon /> THE AI BATTLE ARENA</p><h2>Big questions. Honest experiments.</h2><p>Choose a challenge to see the comparison plan. No winner or vote is shown until an actual test is documented.</p></div>
+        <BattleArena votes={votes} onVote={vote} />
+      </section>
+
+      <section className="quest-band" id="discovery-quest">
+        <div className="page-width quest-section"><div className="quest-heading"><div><p className="eyebrow"><BadgeCheck size={14} aria-hidden="true" /> THE DISCOVERY QUEST</p><h2>Turn curiosity into a tiny mission.</h2><p>Your checklist, points, and badges are stored only in this browser. No account needed.</p></div><div className="quest-score"><strong>{points}</strong><span>LAB POINTS</span><small>{quest.completed.length}/{missions.length} missions</small></div></div><div className="quest-progress" role="progressbar" aria-label="Quest progress" aria-valuenow={quest.completed.length} aria-valuemin={0} aria-valuemax={missions.length}><span style={{ width: `${(quest.completed.length / missions.length) * 100}%` }} /></div><div className="mission-grid">{missions.map((mission, index) => { const discovery = DISCOVERIES.find((item) => item.id === mission.discoveryId); const complete = quest.completed.includes(mission.id); return <article className={`mission-card${complete ? " is-complete" : ""}`} key={mission.id}><div className="mission-top"><span>MISSION 0{index + 1}</span><span>{complete ? "COMPLETE" : `+${mission.points} PTS`}</span></div><h3>{mission.title}</h3><p>{mission.description}</p><div className="mission-actions">{discovery && <a href={discovery.officialUrl} target="_blank" rel="noopener noreferrer">Open destination <ExternalLink size={13} /></a>}<button type="button" onClick={() => toggleMission(mission.id)}>{complete ? "Undo" : "Mark complete"}</button></div></article>; })}</div><div className="quest-bottom"><div className="badge-row"><span>BADGES</span>{quest.completed.length >= 1 && <b>First spark</b>}{quest.completed.length >= 3 && <b>Curiosity pathfinder</b>}{quest.completed.length === missions.length && <b>Lab explorer</b>}{quest.completed.length === 0 && <small>Complete a mission to earn your first badge.</small>}</div><button className="text-action reset-progress" type="button" onClick={resetQuest}><RotateCcw size={13} /> Reset progress</button></div></div>
+      </section>
+
+      <section className="page-width quiz-section" id="explore-quiz">
+        <div className="playground-section-title"><p className="eyebrow">A THREE-QUESTION DETOUR</p><h2>What should I explore?</h2><p>Tell us what you enjoy and we&apos;ll match it to entries in the discovery deck.</p></div>
+        <div className="quiz-layout"><form className="quiz-form" onSubmit={(event) => { event.preventDefault(); getRecommendations(); }}><fieldset><legend>What are you into?</legend><div className="quiz-options">{[["any", "A bit of everything"], ["art", "Art & design"], ["coding", "Coding"], ["study", "Learning"], ["productivity", "Getting things done"], ["entertainment", "Just for fun"]].map(([value, label]) => <label key={value}><input type="radio" name="interest" value={value} checked={quizInterest === value} onChange={() => setQuizInterest(value)} />{label}</label>)}</div></fieldset><div className="quiz-row"><label>Price preference<select value={quizPrice} onChange={(event) => setQuizPrice(event.target.value)}><option value="any">Any / not sure</option><option value="free">Only entries marked free</option></select></label><label>Experience level<select value={quizLevel} onChange={(event) => setQuizLevel(event.target.value)}><option value="beginner">Beginner</option><option value="intermediate">Some experience</option><option value="advanced">Experienced</option></select></label></div><button className="button button-primary" type="submit">Find my next discovery <ArrowRight size={15} /></button></form><div className="quiz-results" aria-live="polite">{quizResults === null ? <div className="quiz-empty"><Compass size={28} /><p>Your tailored shortlist will show up here.</p></div> : quizResults.length ? quizResults.map((item) => <DiscoveryRow discovery={item} onDiscover={() => setSelectedDiscovery(item)} key={item.id} />) : <div className="quiz-empty"><p>No matches for those exact choices. Try another interest or include unverified pricing.</p></div>}</div></div>
+      </section>
+
+      <section className="community-band" id="community"><div className="page-width community-section"><div className="playground-section-title"><p className="eyebrow">YOU CHOOSE THE NEXT EXPERIMENT</p><h2>What should the lab try next?</h2><p>Suggestions are saved on this device only. They are not sent to the owner or shared with other visitors.</p></div><div className="community-layout"><form className="suggestion-form" onSubmit={submitSuggestion}><label htmlFor="suggestion-idea">Your experiment idea</label><textarea id="suggestion-idea" value={suggestionDraft} maxLength={300} onChange={(event) => setSuggestionDraft(event.target.value)} placeholder="A website to explore, an AI prompt to test, or a question to investigate…" /><div className="suggestion-submit"><small>{suggestionDraft.length}/300 characters</small><button className="button button-primary" type="submit">Save my idea <ArrowRight size={14} /></button></div>{suggestionMessage && <p className="form-message" role="status">{suggestionMessage}</p>}</form><div className="suggestion-list"><div className="workbench-caption"><span>YOUR LOCAL IDEA BOX</span><span>{suggestions.length} SAVED</span></div>{suggestions.length ? suggestions.slice(0, 4).map((suggestion) => <article key={suggestion.id}><p>{suggestion.text}</p><time dateTime={suggestion.createdAt}>{new Date(suggestion.createdAt).toLocaleDateString()}</time></article>) : <div className="quiz-empty"><p>No ideas saved on this device yet.</p></div>}</div></div></div></section>
+
+      {currentSurprise && <DiscoveryDialog discovery={currentSurprise} surpriseNumber={surpriseNumber} closeButton={closeButton} onClose={() => setSelectedDiscovery(null)} onSurprise={surpriseMe} />}
+    </>
+  );
+}
+
+function DiscoveryCard({ discovery, index, onDiscover }: { discovery: Discovery; index: number; onDiscover: () => void }) {
+  return <article className={`discovery-card discovery-${discovery.color}`} style={{ animationDelay: `${Math.min(index, 7) * 45}ms` }}><div className="discovery-card-top"><span className="discovery-glyph" aria-hidden="true">{discovery.icon}</span><span className="discovery-category">{discovery.category}</span></div><h3>{discovery.name}</h3><p>{discovery.description}</p><div className="discovery-meta"><span>{discovery.pricing === "Free" ? "Free · official site" : "Pricing not verified"}</span><a href={discovery.officialUrl} target="_blank" rel="noopener noreferrer">Official site <ExternalLink size={12} /></a></div><div className="discovery-actions"><button type="button" className="discover-link" onClick={onDiscover}>Discover <ArrowDownRight size={14} /></button><a href={discovery.officialUrl} target="_blank" rel="noopener noreferrer">{discovery.tryLabel} <ArrowUpRight size={14} /></a></div></article>;
+}
+
+function DiscoveryRow({ discovery, onDiscover }: { discovery: Discovery; onDiscover: () => void }) {
+  return <article className="recommendation-row"><span className={`discovery-glyph glyph-${discovery.color}`} aria-hidden="true">{discovery.icon}</span><div><strong>{discovery.name}</strong><small>{discovery.category} · {discovery.pricing === "Free" ? "Free" : "Pricing not verified"}</small></div><button type="button" aria-label={`Discover ${discovery.name}`} onClick={onDiscover}><ArrowUpRight size={16} /></button></article>;
+}
+
+function DiscoveryDialog({ discovery, surpriseNumber, closeButton, onClose, onSurprise }: { discovery: Discovery; surpriseNumber: number; closeButton: React.RefObject<HTMLButtonElement | null>; onClose: () => void; onSurprise: () => void }) {
+  return <div className="discovery-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><section className={`discovery-dialog discovery-${discovery.color}`} role="dialog" aria-modal="true" aria-labelledby="discovery-dialog-title" aria-describedby="discovery-dialog-description"><div className="dialog-topline"><span>{surpriseNumber ? `MYSTERY FIND / ${String(surpriseNumber).padStart(2, "0")}` : "DISCOVERY FILE"}</span><button type="button" ref={closeButton} onClick={onClose} aria-label="Close discovery"><X size={18} /></button></div><span className="dialog-glyph" aria-hidden="true">{discovery.icon}</span><p className="eyebrow">{discovery.category}</p><h2 id="discovery-dialog-title">{discovery.name}</h2><p id="discovery-dialog-description" className="dialog-description">{discovery.description}</p><div className="dialog-detail"><span>WHY IT&apos;S INTERESTING</span><p>{discovery.whyInteresting}</p></div><div className="dialog-detail"><span>MINI-CHALLENGE</span><p>{discovery.tryChallenge}</p></div><p className="pricing-note">{discovery.pricingNote}</p><div className="dialog-actions"><a className="button button-primary" href={discovery.officialUrl} target="_blank" rel="noopener noreferrer">Visit official site <ExternalLink size={14} /></a><button className="button button-quiet" type="button" onClick={onSurprise}>Another surprise <Sparkles size={14} /></button></div></section></div>;
+}
+
+function BattleArena({ votes, onVote }: { votes: VoteMap; onVote: (challengeId: string, side: "a" | "b") => void }) {
+  const [challengeId, setChallengeId] = useState<(typeof BATTLE_CHALLENGES)[number]["id"]>(BATTLE_CHALLENGES[0].id);
+  const challenge = BATTLE_CHALLENGES.find((item) => item.id === challengeId) ?? BATTLE_CHALLENGES[0];
+  return <div className="battle-arena"><div className="battle-controls"><label htmlFor="battle-challenge">Choose a challenge<select id="battle-challenge" value={challengeId} onChange={(event) => setChallengeId(event.target.value as typeof challengeId)}>{BATTLE_CHALLENGES.map((item) => <option value={item.id} key={item.id}>{item.title}</option>)}</select></label><span className="coming-soon-pill">CHALLENGE COMING SOON</span></div><div className="battle-duel"><BattleSide tool={challenge.a} side="A" /><div className="versus-mark">VS<span>TEST<br />FIRST</span></div><BattleSide tool={challenge.b} side="B" /></div><div className="battle-record"><span className="result-label">TEST RECORD</span><p>No head-to-head test has been documented for this challenge. Results, screenshots, advantages, disadvantages, and verdict will appear after a real test.</p><div className="battle-votes"><button type="button" disabled title="Voting opens after the test is published" onClick={() => onVote(challenge.id, "a")}>Vote {challenge.a}</button><button type="button" disabled title="Voting opens after the test is published" onClick={() => onVote(challenge.id, "b")}>Vote {challenge.b}</button></div>{votes[challenge.id] && <small>Your vote: {votes[challenge.id] === "a" ? challenge.a : challenge.b}</small>}</div></div>;
+}
+
+function BattleSide({ tool, side }: { tool: string; side: "A" | "B" }) {
+  return <article className={`battle-side battle-side-${side.toLowerCase()}`}><span>TOOL {side}</span><h3>{tool}</h3><div className="battle-placeholder"><span>NO TEST DATA</span><small>Document actual results here.</small></div><div className="battle-pros-cons"><p><b>Advantages</b><span>Pending a real comparison</span></p><p><b>Trade-offs</b><span>Pending a real comparison</span></p></div></article>;
+}
+
+function SearchIcon() { return <Compass size={16} aria-hidden="true" />; }
+function SwordsIcon() { return <span aria-hidden="true">⚔</span>; }

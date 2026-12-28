export type DiscoveryCategory =
  | "AI magic"
  | "Creative experiments"
  | "Hidden websites"
  | "Digital art"
  | "Coding playgrounds"
  | "Student discoveries"
  | "Productivity tools";

export type Discovery = {
  id: string;
  name: string;
  category: DiscoveryCategory;
  description: string;
  whyInteresting: string;
  tryChallenge: string;
  officialUrl: string;
  pricing: "Free" | "Not verified";
  pricingNote: string;
  taskTypes: string[];
  skillLevels: string[];
  tryLabel: string;
  color: string;
  icon: string;
};

export const discoveryCategories: DiscoveryCategory[] = [
  "AI magic",
  "Creative experiments",
  "Hidden websites",
  "Digital art",
  "Coding playgrounds",
  "Student discoveries",
  "Productivity tools",
];

export const DISCOVERIES: Discovery[] = [
  {
    id: "quick-draw",
    name: "Quick, Draw!",
    category: "AI magic",
    description: "A Google AI experiment invites you to doodle while a neural network tries to recognize your sketch.",
    whyInteresting: "Your drawing becomes a tiny, playful test of how pattern recognition sees everyday shapes.",
    tryChallenge: "Can the model guess your object before the timer runs out?",
    officialUrl: "https://quickdraw.withgoogle.com/",
    pricing: "Not verified",
    pricingNote: "No pricing claim is made here.",
    taskTypes: ["image", "drawing", "creative", "entertainment"],
    skillLevels: ["beginner", "intermediate", "advanced"],
    tryLabel: "Start drawing",
    color: "pink",
    icon: "✎",
  },
  {
    id: "scratch",
    name: "Scratch",
    category: "Coding playgrounds",
    description: "Create stories, games, and animations with a visual coding environment.",
    whyInteresting: "It turns programming ideas into visible, remixable projects made from blocks.",
    tryChallenge: "Make a character move across the screen and react to a key press.",
    officialUrl: "https://scratch.mit.edu/",
    pricing: "Free",
    pricingNote: "Scratch describes itself as free on its official site.",
    taskTypes: ["coding", "learning", "creative", "student"],
    skillLevels: ["beginner", "intermediate"],
    tryLabel: "Create a project",
    color: "blue",
    icon: "▧",
  },
  {
    id: "photopea",
    name: "Photopea",
    category: "Digital art",
    description: "An online image editor that runs in the browser and supports common graphic formats.",
    whyInteresting: "The official site says files stay on your device while the editor runs locally in the browser.",
    tryChallenge: "Open a sample image and create a two-layer poster composition.",
    officialUrl: "https://www.photopea.com/",
    pricing: "Free",
    pricingNote: "The official site presents a free online photo editor; confirm current terms before relying on it.",
    taskTypes: ["image", "design", "creative", "art"],
    skillLevels: ["beginner", "intermediate", "advanced"],
    tryLabel: "Open the editor",
    color: "violet",
    icon: "◈",
  },
  {
    id: "chatgpt",
    name: "ChatGPT",
    category: "AI magic",
    description: "An AI assistant for exploring ideas, asking questions, and working through drafts.",
    whyInteresting: "A conversational interface makes it easy to iterate on an idea, but responses still need checking.",
    tryChallenge: "Ask it to explain one tricky concept in three different ways, then compare the explanations.",
    officialUrl: "https://chatgpt.com/",
    pricing: "Not verified",
    pricingNote: "Plan availability and pricing can change; check the official site.",
    taskTypes: ["writing", "study", "story", "business", "coding", "learning"],
    skillLevels: ["beginner", "intermediate", "advanced"],
    tryLabel: "Visit ChatGPT",
    color: "mint",
    icon: "◌",
  },
  {
    id: "nasa-eyes",
    name: "NASA Eyes",
    category: "Student discoveries",
    description: "NASA’s Eyes experiences bring planetary and space-science data into interactive visualizations.",
    whyInteresting: "Explore science stories through a visual point of view instead of a static list of facts.",
    tryChallenge: "Pick a planet and find one mission that has studied it.",
    officialUrl: "https://eyes.nasa.gov/",
    pricing: "Not verified",
    pricingNote: "No pricing claim is made here.",
    taskTypes: ["study", "learning", "student", "entertainment"],
    skillLevels: ["beginner", "intermediate", "advanced"],
    tryLabel: "Explore NASA Eyes",
    color: "sky",
    icon: "✧",
  },
  {
    id: "earth-null-school",
    name: "earth.nullschool",
    category: "Hidden websites",
    description: "An interactive global map visualizes atmospheric and ocean conditions from scientific datasets.",
    whyInteresting: "A familiar world map becomes a moving picture of large-scale natural systems.",
    tryChallenge: "Switch the layer and compare two different ways of viewing the atmosphere.",
    officialUrl: "https://earth.nullschool.net/",
    pricing: "Not verified",
    pricingNote: "No pricing claim is made here.",
    taskTypes: ["learning", "student", "entertainment"],
    skillLevels: ["beginner", "intermediate", "advanced"],
    tryLabel: "Open the map",
    color: "teal",
    icon: "◎",
  },
  {
    id: "radio-garden",
    name: "Radio Garden",
    category: "Hidden websites",
    description: "Explore radio stations around the world through a globe interface.",
    whyInteresting: "It makes global radio feel like a place you can travel through by spinning a map.",
    tryChallenge: "Find a station from a city you have never visited and note what is playing.",
    officialUrl: "https://radio.garden/",
    pricing: "Not verified",
    pricingNote: "No pricing claim is made here.",
    taskTypes: ["entertainment", "creative", "learning"],
    skillLevels: ["beginner", "intermediate", "advanced"],
    tryLabel: "Tune in",
    color: "amber",
    icon: "◉",
  },
  {
    id: "obsidian",
    name: "Obsidian",
    category: "Productivity tools",
    description: "A note-taking app built around local Markdown files and linked notes.",
    whyInteresting: "Links between notes can help turn a pile of ideas into a visible network.",
    tryChallenge: "Write three notes and connect them with links to find an unexpected relationship.",
    officialUrl: "https://obsidian.md/",
    pricing: "Not verified",
    pricingNote: "Check current personal-use, commercial-use, and add-on pricing on the official site.",
    taskTypes: ["writing", "study", "productivity", "student"],
    skillLevels: ["beginner", "intermediate", "advanced"],
    tryLabel: "Visit Obsidian",
    color: "purple",
    icon: "⌘",
  },
];

export const BATTLE_CHALLENGES = [
  { id: "image", title: "Best image creation", status: "coming-soon", a: "Adobe Firefly", b: "ChatGPT" },
  { id: "study", title: "Most helpful study explanation", status: "coming-soon", a: "ChatGPT", b: "Khan Academy" },
  { id: "story", title: "Most creative story", status: "coming-soon", a: "ChatGPT", b: "Scratch" },
  { id: "logo", title: "Best logo design", status: "coming-soon", a: "Canva", b: "Photopea" },
  { id: "coding", title: "Most useful coding assistance", status: "coming-soon", a: "GitHub Copilot", b: "Scratch" },
] as const;

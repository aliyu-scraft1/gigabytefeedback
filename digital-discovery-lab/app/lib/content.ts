export type ReviewCategory =
  | "AI tools"
  | "Website builders"
  | "Creative applications"
  | "Productivity tools"
  | "Student resources"
  | "Coding tools"
  | "Design tools";

export type PricingModel = "free" | "freemium" | "paid" | "unknown";
export type PublicationStatus = "draft" | "published" | "unpublished";

export interface Review {
  id: string;
  productName: string;
  slug: string;
  category: ReviewCategory;
  summary: string;
  description: string;
  intendedAudience?: string;
  whoShouldTry?: string;
  whoMightNotBenefit?: string;
  finalVerdict?: string;
  features: string[];
  pros: string[];
  cons: string[];
  testingNotes: string;
  pricingModel: PricingModel;
  pricingDetails: string;
  officialUrl: string;
  thumbnailUrl: string;
  screenshots: string[];
  ratings: {
    easeOfUse?: number;
    features?: number;
    valueForMoney?: number;
    performance?: number;
    overall?: number;
  };
  tags: string[];
  publicationStatus: PublicationStatus;
  featured: boolean;
  isDemo: boolean;
  publishedAt?: string;
}

export interface Tutorial {
  slug: string;
  title: string;
  category: string;
  summary: string;
  body: string[];
}

export const reviewCategories: ReviewCategory[] = [
  "AI tools",
  "Website builders",
  "Creative applications",
  "Productivity tools",
  "Student resources",
  "Coding tools",
  "Design tools",
];

export const DEMO_REVIEWS: Review[] = [
  {
    id: "demo-firefly",
    productName: "Adobe Firefly",
    slug: "adobe-firefly",
    category: "AI tools",
    summary: "Adobe's generative AI tools for creating and editing visual content.",
    description: "Demonstration entry. Verify current features, usage terms, and plan limits before publication.",
    features: ["Generative AI for visual workflows"],
    pros: [],
    cons: [],
    testingNotes: "Not personally tested for this demonstration entry.",
    pricingModel: "unknown",
    pricingDetails: "Not verified. Check the official product site before publication.",
    officialUrl: "https://www.adobe.com/products/firefly.html",
    thumbnailUrl: "https://www.adobe.com/favicon.ico",
    screenshots: [],
    ratings: {},
    tags: ["AI tools", "creative tools"],
    publicationStatus: "published",
    featured: true,
    isDemo: true,
  },
  {
    id: "demo-procreate",
    productName: "Procreate",
    slug: "procreate",
    category: "Creative applications",
    summary: "A digital illustration and painting app for iPad.",
    description: "Demonstration entry. Verify device requirements, current capabilities, and pricing before publication.",
    features: ["Digital illustration and painting workflow"],
    pros: [],
    cons: [],
    testingNotes: "Not personally tested for this demonstration entry.",
    pricingModel: "unknown",
    pricingDetails: "Not verified. Check the official product site before publication.",
    officialUrl: "https://procreate.com/",
    thumbnailUrl: "https://procreate.com/favicon.ico",
    screenshots: [],
    ratings: {},
    tags: ["creative tools", "design tools"],
    publicationStatus: "published",
    featured: false,
    isDemo: true,
  },
  {
    id: "demo-chatgpt",
    productName: "ChatGPT",
    slug: "chatgpt",
    category: "AI tools",
    summary: "A conversational AI assistant for exploring ideas, drafting, and problem-solving.",
    description: "Demonstration entry. Replace this overview with your own verified notes and hands-on observations before publishing a real review.",
    features: ["Conversational interface", "Text and image workflows vary by plan and availability"],
    pros: [],
    cons: [],
    testingNotes: "Not personally tested for this demonstration entry.",
    pricingModel: "unknown",
    pricingDetails: "Not verified. Check the official product site before publication.",
    officialUrl: "https://chatgpt.com/",
    thumbnailUrl: "https://chatgpt.com/favicon.ico",
    screenshots: [],
    ratings: {},
    tags: ["beginner", "business", "creative", "student"],
    publicationStatus: "published",
    featured: true,
    isDemo: true,
  },
  {
    id: "demo-copilot",
    productName: "GitHub Copilot",
    slug: "github-copilot",
    category: "Coding tools",
    summary: "An AI coding assistant integrated into supported developer workflows.",
    description: "Demonstration entry. Product capabilities and plan details change; verify current information and add your testing before publication.",
    features: ["Code suggestions in supported editors", "Features and availability vary by plan"],
    pros: [],
    cons: [],
    testingNotes: "Not personally tested for this demonstration entry.",
    pricingModel: "unknown",
    pricingDetails: "Not verified. Check the official product site before publication.",
    officialUrl: "https://github.com/features/copilot",
    thumbnailUrl: "https://github.com/favicon.ico",
    screenshots: [],
    ratings: {},
    tags: ["coding", "business", "beginner"],
    publicationStatus: "published",
    featured: true,
    isDemo: true,
  },
  {
    id: "demo-canva",
    productName: "Canva",
    slug: "canva",
    category: "Design tools",
    summary: "A visual design platform for creating graphics and other digital content.",
    description: "Demonstration entry. Replace with current product details, test observations, and verified plan information before publishing.",
    features: ["Browser-based visual editor", "Templates and features depend on account and plan"],
    pros: [],
    cons: [],
    testingNotes: "Not personally tested for this demonstration entry.",
    pricingModel: "unknown",
    pricingDetails: "Not verified. Check the official product site before publication.",
    officialUrl: "https://www.canva.com/",
    thumbnailUrl: "https://www.canva.com/favicon.ico",
    screenshots: [],
    ratings: {},
    tags: ["design", "creative", "beginner", "business"],
    publicationStatus: "published",
    featured: true,
    isDemo: true,
  },
  {
    id: "demo-carrd",
    productName: "Carrd",
    slug: "carrd",
    category: "Website builders",
    summary: "A platform focused on building simple, responsive one-page sites.",
    description: "Demonstration entry. Confirm current capabilities, limitations, and pricing before replacing this sample with a published review.",
    features: ["One-page website workflow", "Publishing options depend on current plan"],
    pros: [],
    cons: [],
    testingNotes: "Not personally tested for this demonstration entry.",
    pricingModel: "unknown",
    pricingDetails: "Not verified. Check the official product site before publication.",
    officialUrl: "https://carrd.co/",
    thumbnailUrl: "https://carrd.co/favicon.ico",
    screenshots: [],
    ratings: {},
    tags: ["websites", "beginner", "business"],
    publicationStatus: "published",
    featured: false,
    isDemo: true,
  },
  {
    id: "demo-khan",
    productName: "Khan Academy",
    slug: "khan-academy",
    category: "Student resources",
    summary: "An online learning platform with lessons and practice across several subjects.",
    description: "Demonstration entry. Verify current course availability and add your own experience before using as an editorial review.",
    features: ["Self-paced learning content", "Course catalog varies by subject and language"],
    pros: [],
    cons: [],
    testingNotes: "Not personally tested for this demonstration entry.",
    pricingModel: "unknown",
    pricingDetails: "Not verified. Check the official product site before publication.",
    officialUrl: "https://www.khanacademy.org/",
    thumbnailUrl: "https://www.khanacademy.org/favicon.ico",
    screenshots: [],
    ratings: {},
    tags: ["student", "learning", "beginner"],
    publicationStatus: "published",
    featured: false,
    isDemo: true,
  },
  {
    id: "demo-obsidian",
    productName: "Obsidian",
    slug: "obsidian",
    category: "Productivity tools",
    summary: "A note-taking app built around local Markdown files and linked notes.",
    description: "Demonstration entry. Confirm the latest sync, publishing, and commercial-use terms before adding a verified review.",
    features: ["Markdown-based notes", "Links between notes"],
    pros: [],
    cons: [],
    testingNotes: "Not personally tested for this demonstration entry.",
    pricingModel: "unknown",
    pricingDetails: "Not verified. Check the official product site before publication.",
    officialUrl: "https://obsidian.md/",
    thumbnailUrl: "https://obsidian.md/favicon.ico",
    screenshots: [],
    ratings: {},
    tags: ["productivity", "student", "creative"],
    publicationStatus: "published",
    featured: false,
    isDemo: true,
  },
];

export const DEMO_TUTORIALS: Tutorial[] = [
  {
    slug: "write-a-better-ai-prompt",
    title: "Write a clearer prompt for an AI tool",
    category: "AI basics",
    summary: "A simple structure for explaining the task, context, and desired result.",
    body: [
      "Start with the outcome you need. Instead of asking for something broad, describe the result you want to use.",
      "Add the context that matters: who it is for, what you already know, and any constraints such as tone, length, or format.",
      "Ask for one useful first draft. Review it carefully, correct missing details, and never treat generated facts as automatically verified.",
    ],
  },
  {
    slug: "plan-a-small-website",
    title: "Plan a small website before you build",
    category: "Web basics",
    summary: "Turn an idea into a short page list and a clear first version.",
    body: [
      "Write down the one action a visitor should be able to take. Keep that action visible throughout the planning process.",
      "List only the pages that answer real visitor questions. A small first version is easier to test and improve.",
      "Sketch the mobile layout first. Check that navigation, headings, links, and forms remain easy to use on a narrow screen.",
    ],
  },
  {
    slug: "start-learning-to-code",
    title: "Start learning to code with a tiny project",
    category: "Coding basics",
    summary: "Choose one small idea and learn just enough to make it work.",
    body: [
      "Pick something you can describe in one sentence, such as a page with a button that changes a message.",
      "Learn one concept at a time: markup for structure, styles for appearance, and JavaScript for behavior.",
      "Test after every small change. Read browser errors, undo experiments that break the page, and keep a short note of what you learned.",
    ],
  },
  {
    slug: "compare-free-digital-tools",
    title: "Compare free digital tools carefully",
    category: "Digital resources",
    summary: "Look beyond the word free and check the limits that matter to you.",
    body: [
      "Check the official pricing page for current account limits, export options, usage caps, and whether a payment method is required.",
      "Try the tool with a realistic task before moving important work into it.",
      "Review privacy and data controls, especially before uploading personal, school, client, or business information.",
    ],
  },
];

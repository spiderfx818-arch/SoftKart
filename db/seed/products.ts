export const seedCategories = [
  { id: "software", name: "Software", slug: "software", description: "Tools that make work flow." },
  { id: "templates", name: "Templates", slug: "templates", description: "A thoughtful head start." },
  { id: "ebooks", name: "E-books", slug: "ebooks", description: "Ideas worth keeping." },
  { id: "design-assets", name: "Design Assets", slug: "design-assets", description: "The details that make it yours." },
  { id: "ai-tools", name: "AI Tools", slug: "ai-tools", description: "Make more room for good ideas." },
  { id: "courses", name: "Courses", slug: "courses", description: "Learn something you can use." }
];

export const seedProducts = [
  {
    id: "product-notion-studio", slug: "notion-studio-kit", name: "Notion Studio Kit",
    subtitle: "Your whole workday, thoughtfully organized.",
    description: "A calm, considered workspace for planning projects, building habits, and keeping your best ideas close. Set it up in minutes and make it your own.",
    features: ["Project and task dashboard", "Weekly planning ritual", "Habit and goal tracker", "Lifetime template updates"],
    category: "templates", price: 129900, compareAt: 189900, cover: "lavender", license: "Personal and commercial use", featured: true
  },
  {
    id: "product-focus-flow", slug: "focus-flow-pro", name: "Focus Flow Pro",
    subtitle: "A little more focus. A lot less friction.",
    description: "A lightweight desktop focus timer with ambient soundscapes, flexible sessions, and gentle progress insights. Made for deep work, not another dashboard.",
    features: ["Custom focus sessions", "Six ambient soundscapes", "Offline-first desktop app", "One year of updates"],
    category: "software", price: 89900, compareAt: 119900, cover: "mint", license: "One person, up to three devices", featured: true
  },
  {
    id: "product-brand-foundations", slug: "brand-foundations-workbook", name: "Brand Foundations",
    subtitle: "A workbook for finding your point of view.",
    description: "Turn a big, fuzzy branding project into clear, doable steps. This practical workbook walks you from first principles to a visual direction you can stand behind.",
    features: ["120-page fillable PDF", "Positioning prompts and exercises", "Brand voice worksheet", "Real-world examples"],
    category: "ebooks", price: 49900, compareAt: null, cover: "peach", license: "Personal use", featured: true
  },
  {
    id: "product-creator-stack", slug: "creator-stack-templates", name: "The Creator Stack",
    subtitle: "A launch-ready toolkit for independent makers.",
    description: "Everything you need to bring a thoughtful digital product to market, from your first brief to your launch checklist. Less blank-page energy, more momentum.",
    features: ["12 editable Figma and Canva layouts", "Product launch checklist", "Email sequence templates", "Commercial license included"],
    category: "templates", price: 159900, compareAt: 219900, cover: "sky", license: "Personal and commercial use", featured: true
  },
  {
    id: "product-icon-garden", slug: "icon-garden-collection", name: "Icon Garden",
    subtitle: "Small details. A surprising amount of personality.",
    description: "A bright, flexible set of hand-drawn icons for websites, presentations, and products. Built as SVGs so every line stays crisp at every size.",
    features: ["240 editable SVG icons", "Figma library included", "Light and dark variants", "Unlimited personal projects"],
    category: "design-assets", price: 69900, compareAt: null, cover: "butter", license: "Personal and commercial use", featured: false
  },
  {
    id: "product-prompt-deck", slug: "good-questions-ai-deck", name: "Good Questions",
    subtitle: "A practical prompt deck for clearer AI outputs.",
    description: "A useful, no-hype library of tested prompts for writing, research, planning, and creative work. Learn the patterns behind good prompts, not just copy and paste.",
    features: ["180 field-tested prompts", "Quick-start prompt framework", "Notion and PDF formats", "Updated quarterly"],
    category: "ai-tools", price: 59900, compareAt: 79000, cover: "rose", license: "Personal use", featured: true
  },
  {
    id: "product-design-systems", slug: "design-systems-in-practice", name: "Design Systems, In Practice",
    subtitle: "Build a system your team will actually use.",
    description: "A self-paced course for designers building their first durable design system. Follow along with practical lessons, real examples, and useful files.",
    features: ["4.5 hours of lessons", "Starter Figma file", "Component audit guide", "Lifetime course access"],
    category: "courses", price: 249900, compareAt: 329900, cover: "plum", license: "Individual learner license", featured: false
  },
  {
    id: "product-solo-finance", slug: "solo-finance-dashboard", name: "Solo Finance Dashboard",
    subtitle: "A clear view of your independent business.",
    description: "A spreadsheet dashboard designed for freelancers and small studios. Keep an eye on cash flow, upcoming tax, and the work that pays you.",
    features: ["Google Sheets and Excel", "Income and expense tracker", "Quarterly tax estimator", "Setup guide included"],
    category: "templates", price: 79900, compareAt: null, cover: "coral", license: "One business, unlimited team members", featured: false
  }
];

// Static reference data. "exposure" values are this project's own rough estimates (0 to 1), informed by
// ILO findings that clerical work is the most exposed to generative AI. They are not official statistics.
export const COUNTRIES = {
    IN: { name: "India", cur: "INR", locale: "en-IN", city: "Bengaluru", inflation: 5.2, ret: 10.5, growth: 3.0, life: 72, sample: { savings: 1500000, income: 150000, spend: 90000, goal: 50000000 } },
    US: { name: "United States", cur: "USD", locale: "en-US", city: "New York", inflation: 3.0, ret: 7.5, growth: 1.2, life: 79, sample: { savings: 60000, income: 7000, spend: 4800, goal: 1500000 } },
    GB: { name: "United Kingdom", cur: "GBP", locale: "en-GB", city: "London", inflation: 3.1, ret: 6.5, growth: 1.0, life: 81, sample: { savings: 30000, income: 3800, spend: 2800, goal: 700000 } },
    AE: { name: "United Arab Emirates", cur: "AED", locale: "en-AE", city: "Dubai", inflation: 2.2, ret: 6.5, growth: 1.5, life: 83, sample: { savings: 150000, income: 30000, spend: 20000, goal: 4000000 } },
    SG: { name: "Singapore", cur: "SGD", locale: "en-SG", city: "Singapore", inflation: 2.4, ret: 6.0, growth: 1.8, life: 83, sample: { savings: 80000, income: 8000, spend: 5000, goal: 2000000 } },
    DE: { name: "Germany", cur: "EUR", locale: "de-DE", city: "Berlin", inflation: 2.6, ret: 6.0, growth: 0.9, life: 81, sample: { savings: 40000, income: 4000, spend: 2900, goal: 800000 } },
    CA: { name: "Canada", cur: "CAD", locale: "en-CA", city: "Toronto", inflation: 2.6, ret: 6.5, growth: 1.0, life: 81, sample: { savings: 50000, income: 6000, spend: 4500, goal: 1200000 } },
    AU: { name: "Australia", cur: "AUD", locale: "en-AU", city: "Sydney", inflation: 2.9, ret: 7.0, growth: 1.2, life: 83, sample: { savings: 70000, income: 7500, spend: 5500, goal: 1500000 } },
  };
export const JOBS = {
    software: ["Software / IT", 0.6], clerical: ["Office / administration", 0.75], finance: ["Finance / accounting", 0.6],
    media: ["Marketing / media / design", 0.55], legal: ["Legal", 0.5], manager: ["Manager / executive", 0.35],
    owner: ["Business owner", 0.35], teacher: ["Teaching / academia", 0.3], engineer: ["Engineering (non-software)", 0.3],
    health: ["Healthcare", 0.2], driver: ["Driving / transport", 0.2], trades: ["Skilled trade", 0.12], student: ["Student", 0.45], other: ["Other", 0.4],
  };
export const CHOICES = [
    { id: "ai", year: 2029, title: "AI can do much of today's office work", ask: "Who gets the gains?",
      now: "ILO (2025): one in four workers worldwide is in a job with some exposure to generative AI. Exposure is not the same as job loss.",
      src: ["ILO Working Paper 140", "https://www.ilo.org/publications/generative-ai-and-jobs-refined-global-index-occupational-exposure"],
      options: { shared: ["Shared widely", "Retraining and income support soften job shocks."], owners: ["Mostly owners", "Investments grow a little faster; job shocks hit harder."] } },
    { id: "cars", year: 2032, title: "Self-driving cars are normal in big cities", ask: "Are human drivers still allowed?",
      now: "End of 2026: Waymo reports more than 7,000 robotaxis across 15 US cities.",
      src: ["The Next Web", "https://thenextweb.com/news/waymo-7000-robotaxis-15-us-cities-2026-review"],
      options: { mix: ["Mixed roads", "Some households give up a car. Spending falls slightly."], ban: ["Mostly driverless", "Cheaper travel, but driving jobs shrink sharply."] } },
    { id: "taxi", year: 2035, title: "Flying taxis operate in many cities", ask: "Who are they for?",
      now: "December 2026: Joby is test flying in Dubai. No paid air-taxi service has been confirmed yet.",
      src: ["AIN", "https://www.ainonline.com/aviation-news/futureflight/2026-12-14/joby-flies-first-evtol-route-between-dubai-vertiports"],
      options: { rich: ["Premium service", "A luxury layer above the city. Little effect on most budgets."], everyone: ["Mass transport", "Shorter commutes; you spend a little more on travel."] } },
    { id: "science", year: 2038, title: "AI does a large share of scientific research", ask: "How fast do we go?",
      now: "AI protein-structure prediction shared the 2024 Nobel Prize in Chemistry.",
      src: ["Nobel Prize", "https://www.nobelprize.org/prizes/chemistry/2024/summary/"],
      options: { careful: ["Carefully", "Slower gains, fewer surprises. About 3 extra years of life."], race: ["Race ahead", "About 5 extra years of life and faster growth, with much wider uncertainty."] } },
  ];
  // [year, status, text]. status: now | likely | speculative
export const EVENTS = [
    [2027, "likely", "First paid air-taxi flights may begin in the Gulf. Archer has said passenger flights would come in 2027."],
    [2028, "likely", "AI assistants become a normal part of most professional work."],
    [2029, "speculative", "choice:ai"], [2030, "speculative", "Home and office robots move beyond pilot projects."],
    [2032, "speculative", "choice:cars"], [2035, "speculative", "choice:taxi"], [2038, "speculative", "choice:science"],
    [2042, "speculative", "Lifelong personal AI advisers handle health, money and learning."],
    [2046, "speculative", "Careers of three or four distinct professions become common."],
    [2050, "speculative", "A very different world from 2027. No one can say how different."],
  ];

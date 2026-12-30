// Jobs to 2030 come from the World Economic Forum's Future of Jobs Report 2025 (employer survey).
export const WEF_SRC = "https://www.ey.com/content/dam/ey-unified-site/ey-com/en-ie/events/documents/ey-wef-future-of-jobs-report-2025.pdf";

// Net growth 2025-2030 in percent, read from the bars of Figure 2.2, so rounded to about one point.
export const GROWING = [["Big data specialists", 113], ["FinTech engineers", 93], ["AI and machine learning specialists", 82], ["Software and app developers", 57], ["Security management specialists", 53], ["Data warehousing specialists", 49], ["Autonomous and electric vehicle specialists", 48], ["UI and UX designers", 48], ["Light truck and delivery drivers", 46], ["Internet of Things specialists", 42], ["Data analysts and scientists", 41], ["Environmental engineers", 40], ["Information security analysts", 39], ["DevOps engineers", 38], ["Renewable energy engineers", 38]];
export const DECLINING = [["Postal service clerks", -34], ["Bank tellers", -31], ["Data entry clerks", -26], ["Cashiers and ticket clerks", -20], ["Administrative assistants and secretaries", -20], ["Printing trades workers", -20], ["Accounting and payroll clerks", -18], ["Stock-keeping clerks", -16], ["Transport attendants and conductors", -14], ["Door-to-door sales and street vendors", -14], ["Graphic designers", -12], ["Claims adjusters and investigators", -11], ["Legal officials", -10], ["Legal secretaries", -10], ["Telemarketers", -10]];

export const YEARS = [2027, 2030, 2035, 2040, 2045, 2050];

// Our own imagined demand index (2027 = 100). Not research; it shows one possible direction of travel.
export const FAMILIES = {
  "Care and health": [100, 114, 134, 155, 174, 190],
  "AI, data and security": [100, 135, 170, 180, 176, 170],
  "Green energy and climate": [100, 122, 150, 172, 185, 192],
  "Skilled trades and repair": [100, 108, 116, 122, 126, 128],
  "Teaching and coaching": [100, 104, 112, 124, 136, 146],
  "Creative and culture": [100, 96, 98, 108, 120, 132],
  "Routine software writing": [100, 104, 84, 62, 46, 36],
  "Driving and delivery": [100, 108, 98, 70, 46, 32],
  "Clerical and data entry": [100, 76, 50, 32, 22, 16],
};

export const ERAS = {
  2027: { rise: ["AI application builders", "Cybersecurity staff", "Nurses and elder carers", "Solar and grid technicians"], fade: ["Data entry", "Basic telemarketing"], fresh: ["AI output reviewers"] },
  2030: { rise: ["AI and data specialists", "Care workers", "Renewable energy engineers", "EV technicians"], fade: ["Bank tellers", "Postal clerks", "Routine bookkeeping"], fresh: ["AI agent supervisors", "Robot fleet operators"] },
  2035: { rise: ["Elder care and mental health", "Grid and battery engineers", "Robot maintenance"], fade: ["Entry-level coding", "Call-centre work", "Basic legal drafting"], fresh: ["Human-AI team leads", "AI safety auditors"] },
  2040: { rise: ["Health and longevity coaches", "Climate adaptation planners", "Skilled repair"], fade: ["Commercial driving in cities", "Routine analysis"], fresh: ["Personal AI trainers", "Synthetic biology technicians"] },
  2045: { rise: ["Care, teaching and community work", "Live arts and sport"], fade: ["Most routine office work"], fresh: ["Lunar operations crews", "Ethics mediators for AI decisions"] },
  2050: { rise: ["Work where people want a person", "Science direction and judgement", "Making and performing"], fade: ["Jobs built on repeating a process"], fresh: ["Roles no one has named yet"] },
};
export const familyRanking = (year) => Object.entries(FAMILIES).map(([name, v]) => ({ name, value: v[YEARS.indexOf(year)] })).sort((a, b) => b.value - a.value);

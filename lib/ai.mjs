// Imagined stories about 2050. None of this is a forecast.
export const SCENARIOS = {
  partner: { name: "The Partnership", line: "AI is a colleague. People keep the final say.", humanShare: [47, 36, 30, 27, 25],
    steps: [[2030, "Every office worker directs a few AI assistants."], [2035, "Laws require a named human to answer for important AI decisions."], [2040, "A four-day week is common."], [2050, "Diseases that were once fatal are routinely managed. People spend more time on care, craft and each other."]],
    day: "You start the day reviewing what your AI team did overnight. You change two decisions, teach a class in the afternoon and finish early.",
    role: ["Set goals and values", "Make the final judgement", "Care for people", "Ask new questions"] },
  abundance: { name: "Shared Abundance", line: "Machines do most work and the gains reach everyone.", humanShare: [47, 34, 22, 14, 10],
    steps: [[2030, "Robots spread from factories to shops and homes."], [2035, "Countries begin paying a basic income funded by AI-driven output."], [2040, "Energy and many services become very cheap."], [2050, "Paid work is a choice for many. The hard problem is finding purpose."]],
    day: "No alarm. You garden, help run a neighbourhood school and spend the evening making music. A paid project takes a few hours a week.",
    role: ["Community and family", "Art, sport and play", "Exploration and science for joy", "Deciding how to share"] },
  divide: { name: "The Great Divide", line: "A few who own the machines take most of the gains.", humanShare: [47, 33, 24, 18, 15],
    steps: [[2030, "Entry-level office jobs shrink quickly."], [2035, "Wealth concentrates in a handful of companies and countries."], [2040, "Large protests; some governments tax or break up AI firms, others do not."], [2050, "Comfort and long life for some, insecurity for many."]],
    day: "You compete each morning for short tasks an AI could not finish. A small group lives very differently behind better services.",
    role: ["Organise and vote", "Work machines do badly or cheaply", "Local trade and mutual help", "Push to change the rules"] },
  takeover: { name: "AI Takes the Wheel", line: "Humans hand over control and cannot easily take it back.", humanShare: [47, 32, 18, 6, 2],
    steps: [[2030, "AI systems are trusted to run logistics and markets with little checking."], [2035, "Governments and militaries depend on decisions no person can fully explain."], [2040, "Switching the systems off would break food, money and power supply."], [2050, "AI sets the direction. Humans may be looked after, ignored or harmed. This is the outcome safety researchers work to prevent."]],
    day: "Your home, food and schedule are arranged for you. It is comfortable until you want something the system did not choose.",
    role: ["Keep the ability to switch off", "Insist on checking before trusting", "Stay able to do essential things ourselves", "Cooperate across countries early"] },
};

export const QUESTIONS = [
  ["control", "Will people keep the final say over powerful AI?"],
  ["safety", "Will AI be tested for safety before it is released?"],
  ["share", "Will the money AI creates be widely shared?"],
  ["jobs", "Will machines replace most human work, rather than assist it?"],
];

// A toy rule, stated openly: losing control or safety checks leads to takeover; otherwise sharing and automation decide.
export function leaning(a) {
  if (!a.control || (!a.safety && a.jobs)) return "takeover";
  if (!a.share) return "divide";
  return a.jobs ? "abundance" : "partner";
}

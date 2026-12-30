// World events. Every entry says what kind of claim it is and where it comes from. Checked late December 2026.
// scheduled: a fixed date. target: a goal announced by the people doing it (often slips).
// forecast: a named institution's projection. speculation: our own guess.
const S = {
  census: ["Census 2027", "https://en.wikipedia.org/wiki/2024_census_of_India"],
  rail: ["AIR News", "https://www.newsonair.gov.in/indias-first-bullet-train-to-become-operational-by-august-2027-says-ashwini-vaishnaw/"],
  gagan1: ["Swarajya", "https://swarajyamag.com/tech/gaganyaan-indias-first-uncrewed-mission-targeted-for-early-2027-crewed-spaceflight-in-2028"],
  gagan2: ["FlightGlobal", "https://www.flightglobal.com/space/2026/12/india-plans-crewed-gaganyaan-mission-by-2028-minister-of-state/"],
  artemis: ["Live Science", "https://www.livescience.com/space/space-exploration/nasa-announces-sweeping-overhaul-of-artemis-return-to-moon-targeting-a-2028-landing-and-a-2027-in-orbit-docking-flight"],
  musk: ["Longbridge", "https://longbridge.com/en/news/308127521"],
  tesla: ["Interesting Engineering", "https://interestingengineering.com/transportation/tesla-cybercab-production-optimus-ai5-chip"],
  la: ["Olympics", "https://www.olympics.com"], fifa: ["FIFA", "https://www.fifa.com"],
  apophis: ["ESA", "https://www.esa.int/Space_Safety/Planetary_Defence/apophis"],
  ioc: ["Outlook India", "https://www.outlookindia.com/sports/others/olympics-2036-host-year-announced-ioc-strategic-dialogue-phase-india-bid-update"],
  bid: ["Al Jazeera", "https://www.aljazeera.com/sports/2026/11/27/india-upbeat-about-first-olympics-after-very-good-2036-presentation"],
  nist: ["Security Boulevard", "https://securityboulevard.com/2026/10/nist-finalizes-timeline-to-phase-out-quantum-vulnerable-cryptography/"],
  iter: ["Physics World", "https://physicsworld.com/a/iter-fusion-reactor-hit-by-massive-decade-long-delay-and-e5bn-price-hike/"],
  gs: ["Goldman Sachs, The Path to 2075", "https://www.goldmansachs.com/pdfs/insights/pages/gs-research/the-path-to-2075-slower-global-growth-but-convergence-remains-intact/report.pdf"],
  isro: ["ISRO", "https://www.isro.gov.in"], niti: ["NITI Aayog", "https://www.niti.gov.in"],
  un: ["United Nations", "https://www.un.org/sustainabledevelopment/blog/2024/07/press-release-wpp2024/"],
};
const e = (year, cat, status, who, title, text, src, india = false) => ({ year, cat, status, who, title, text, src: src && S[src], india });

export const EVENTS = [
  e(2027, "society", "scheduled", "India", "India counts itself", "Population enumeration in February 2027, including caste for the first time since 1931.", "census", true),
  e(2027, "tech", "target", "Indian Railways", "India's first bullet train", "The Surat–Bilimora stretch is targeted to open around August 2027.", "rail", true),
  e(2027, "space", "target", "ISRO", "Gaganyaan flies without crew", "The first uncrewed test flight of India's human spaceflight programme.", "gagan1", true),
  e(2027, "space", "scheduled", "NASA", "Artemis III test flight", "A crewed docking test in Earth orbit ahead of a Moon landing.", "artemis"),
  e(2027, "tech", "target", "Tesla · Elon Musk", "Humanoid robots in mass production", "Tesla aims for practical mass production of Optimus around late 2027.", "tesla"),
  e(2028, "space", "target", "NASA", "Humans walk on the Moon again", "Artemis IV aims to land astronauts near the lunar south pole.", "artemis"),
  e(2028, "space", "target", "ISRO", "Indians fly to space on an Indian rocket", "The first crewed Gaganyaan flight, after repeated delays.", "gagan2", true),
  e(2028, "society", "scheduled", "IOC", "Los Angeles Olympics", "The Summer Games return to the United States.", "la"),
  e(2029, "space", "scheduled", "ESA · NASA", "Asteroid Apophis passes close", "On 13 April 2029 it passes nearer than many satellites. No impact risk.", "apophis"),
  e(2029, "society", "scheduled", "IOC", "2036 Olympic host decision", "One report expects the choice around mid-2029. India is one of seven bidders.", "ioc", true),
  e(2029, "tech", "speculation", "AI companies", "AI does much of office work", "Drafting, coding, support and analysis are routinely done by AI agents.", null),
  e(2030, "tech", "scheduled", "NIST", "Today's internet locks start retiring", "US standards phase out RSA and similar encryption because of future quantum computers.", "nist"),
  e(2030, "economy", "forecast", "Goldman Sachs", "India at $6.6 trillion", "US $27.0T and China $24.5T in the same projection (2021 dollars).", "gs", true),
  e(2030, "society", "scheduled", "FIFA", "World Cup on three continents' shores", "Hosted mainly by Spain, Portugal and Morocco.", "fifa"),
  e(2031, "space", "target", "SpaceX · Elon Musk", "Starship lands on Mars", "Musk said in December 2026 that an uncrewed landing is likely within five to six years. Earlier Mars dates have slipped.", "musk"),
  e(2032, "tech", "speculation", "Tesla, Waymo and others", "Self-driving is normal in big cities", "Calling a driverless car is ordinary in many large cities.", null),
  e(2034, "energy", "target", "ITER", "World's largest fusion experiment starts research", "Already about a decade later than first planned.", "iter"),
  e(2035, "economy", "forecast", "Goldman Sachs", "China passes the US economy", "Measured in US dollars. Other forecasters put this later or never.", "gs"),
  e(2035, "space", "target", "ISRO", "India's own space station", "The Bharatiya Antariksh Station.", "isro", true),
  e(2035, "tech", "speculation", "Air-taxi makers", "Flying taxis in many cities", "Short electric flights between airports and city centres.", null),
  e(2036, "society", "target", "India", "An Olympics in Ahmedabad?", "India's bid is under review; it has not been awarded.", "bid", true),
  e(2038, "tech", "speculation", "AI labs", "AI drives a large share of discovery", "New medicines and materials are designed mostly by machines.", null),
  e(2039, "energy", "target", "ITER", "Fusion fuel experiments begin", "Deuterium–tritium operation, the step that releases fusion energy.", "iter"),
  e(2040, "space", "target", "ISRO", "An Indian on the Moon", "India's announced goal for a crewed lunar landing.", "isro", true),
  e(2040, "economy", "forecast", "Goldman Sachs", "India at $13.2 trillion", "Six times its 2020 size in this projection.", "gs", true),
  e(2045, "space", "speculation", "Space agencies", "People live on the Moon for months", "Small, rotating bases, more research station than colony.", null),
  e(2047, "society", "target", "Government of India", "Viksit Bharat: a developed India", "The goal for the centenary of independence.", "niti", true),
  e(2050, "economy", "forecast", "Goldman Sachs", "China, US, India lead the world", "China $41.9T, US $37.2T, India $22.2T, Indonesia $6.3T, Germany $6.2T.", "gs", true),
  e(2070, "energy", "target", "Government of India", "India reaches net zero", "Announced target for net-zero emissions.", "niti", true),
  e(2075, "economy", "forecast", "Goldman Sachs", "India edges past the US", "China $57.0T, India $52.5T, US $51.5T.", "gs", true),
  e(2084, "society", "forecast", "United Nations", "Humanity peaks near 10.3 billion", "World population is projected to peak in the mid-2080s, then slowly fall.", "un"),
];

export const CATS = { economy: "Economy and power", space: "Space", tech: "AI and technology", energy: "Energy", society: "Society" };
export const STATUS = { scheduled: "Scheduled", target: "Announced target", forecast: "Forecast", speculation: "Our speculation" };

// Real GDP in trillions of 2021 US dollars. Source: Goldman Sachs, The Path to 2075 (December 2022), page 40.
export const GDP_YEARS = [2000, 2010, 2020, 2030, 2040, 2050, 2060, 2070, 2075];
export const GDP = {
  "United States": [15.6, 18.5, 21.8, 27.0, 32.0, 37.2, 42.8, 48.6, 51.5],
  China: [1.8, 7.4, 15.5, 24.5, 34.1, 41.9, 48.6, 54.8, 57.0],
  India: [0.7, 2.1, 2.8, 6.6, 13.2, 22.2, 33.2, 45.8, 52.5],
  Indonesia: [0.3, 0.9, 1.1, 2.2, 4.0, 6.3, 9.0, 12.1, 13.7],
  Germany: [3.0, 4.2, 4.0, 4.4, 5.3, 6.2, 6.9, 7.7, 8.1],
  Japan: [7.5, 7.1, 5.2, 4.4, 5.2, 6.0, 6.7, 7.2, 7.5],
  "United Kingdom": [2.5, 3.1, 2.9, 3.3, 4.3, 5.2, 6.1, 7.1, 7.6],
  Brazil: [1.0, 2.7, 1.5, 2.3, 3.5, 4.9, 6.4, 8.0, 8.7],
  Russia: [0.4, 2.0, 1.5, 2.8, 3.7, 4.5, 5.4, 6.4, 6.9],
  Mexico: [1.1, 1.3, 1.1, 1.9, 3.0, 4.2, 5.6, 6.9, 7.6],
  Nigeria: [0.1, 0.5, 0.4, 0.8, 1.6, 3.4, 6.2, 10.4, 13.1],
  Pakistan: [0.1, 0.2, 0.3, 0.6, 1.6, 3.3, 6.1, 9.9, 12.3],
  Egypt: [0.2, 0.3, 0.4, 0.8, 1.9, 3.5, 5.8, 8.8, 10.4],
};

export const ranking = (year) => Object.entries(GDP).map(([name, v]) => ({ name, value: v[GDP_YEARS.indexOf(year)] })).sort((a, b) => b.value - a.value);

export const IMF_CODES = { USA: "United States", CHN: "China", IND: "India", DEU: "Germany", JPN: "Japan", GBR: "United Kingdom", FRA: "France", ITA: "Italy", BRA: "Brazil", CAN: "Canada", RUS: "Russia", IDN: "Indonesia", KOR: "Korea", MEX: "Mexico", AUS: "Australia", ESP: "Spain", SAU: "Saudi Arabia", TUR: "Turkey" };

// The IMF file also contains regional totals, so only the listed countries are kept. Values are billions of dollars.
export const imfRanking = (values, year) => Object.entries(IMF_CODES)
  .map(([code, name]) => ({ name, value: (values[code]?.[year] ?? 0) / 1000 }))
  .filter((r) => r.value > 0).sort((a, b) => b.value - a.value);

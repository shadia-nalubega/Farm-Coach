import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Lang = "en" | "lg";

const dict = {
  en: {
    tagline: "Your Farming Journey. Your Intelligent Partner.",
    nav_home: "Home", nav_ask: "Ask Farm Coach", nav_explore: "Explore Farming", nav_planner: "Farm Planner", nav_markets: "Market Intelligence", nav_news: "Agricultural News", nav_weather: "Weather & Climate",
    hero_title: "Your farming journey starts here.",
    hero_body: "Tell me what you're planning, what resources you have, or what you're struggling with. Let's find a practical way forward.",
    talk: "Talk to Farm Coach", chat: "Chat with Farm Coach",
    qa_opps: "Explore farming opportunities", qa_learn: "Learn about farming", qa_farm: "Create my first farm", qa_markets: "Explore agricultural markets",
    guest: "No sign-up needed. Start exploring as a guest.",
    five_title: "Five questions every new farmer asks",
    q1: "What can I realistically farm?", q2: "How do I start?", q3: "How much will it cost?", q4: "Where and how will I make money?", q5: "What should I do next?",
    find_my_fit: "Find what I can farm",
    chat_placeholder: "Ask about crops, animals, costs or markets…",
    send: "Send", new_chat: "New conversation",
    st_idle: "Tap to speak", st_listening: "Listening", st_understanding: "Understanding", st_researching: "Researching", st_preparing: "Preparing advice", st_speaking: "Speaking", st_paused: "Paused",
    switch_text: "Switch to text chat",
    district: "District",
  },
  lg: {
    tagline: "Olugendo lwo olw'okulima. Munno ow'amagezi.",
    nav_home: "Awaka", nav_ask: "Buuza Farm Coach", nav_explore: "Noonyereza ku Bulimi", nav_planner: "Entegeka y'Ennimiro", nav_markets: "Amawulire g'Akatale", nav_news: "Amawulire g'Obulimi", nav_weather: "Embeera y'Obudde",
    hero_title: "Olugendo lwo olw'okulima lutandikira wano.",
    hero_body: "Mbuulira ky'oteekateeka, ebikozesebwa by'olina, oba ekikuzibuwalira. Tunoonye ekkubo erituufu.",
    talk: "Yogera ne Farm Coach", chat: "Wandiikira Farm Coach",
    qa_opps: "Noonya emikisa gy'okulima", qa_learn: "Yiga ku bulimi", qa_farm: "Tondawo ennimiro yange esooka", qa_markets: "Laba obutale bw'ebirime",
    guest: "Tekyetaagisa kwewandiisa. Tandika ng'omugenyi.",
    five_title: "Ebibuuzo bitaano buli mulimi omupya by'abuuza",
    q1: "Kiki kye nsobola okulima?", q2: "Ntandika ntya?", q3: "Kinaasasula ssente mmeka?", q4: "Ssente nzijja kuzifunira wa era ntya?", q5: "Kiki kye nkola ekiddako?",
    find_my_fit: "Zuula kye nsobola okulima",
    chat_placeholder: "Buuza ku birime, ebisolo, ensaasaanya oba obutale…",
    send: "Weereza", new_chat: "Emboozi empya",
    st_idle: "Nyiga oyogere", st_listening: "Mpuliriza", st_understanding: "Ntegeera", st_researching: "Nnoonyereza", st_preparing: "Nteekateeka amagezi", st_speaking: "Njogera", st_paused: "Kiyimiriziddwa",
    switch_text: "Kyusa ku kuwandiika",
    district: "Disitulikiti",
  },
} as const;

export type DictKey = keyof (typeof dict)["en"];

const Ctx = createContext<{ lang: Lang; setLang: (l: Lang) => void; t: (k: DictKey) => string }>({
  lang: "en", setLang: () => {}, t: (k) => dict.en[k],
});

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");
  useEffect(() => {
    const saved = localStorage.getItem("fc.lang");
    if (saved === "lg" || saved === "en") setLangState(saved);
  }, []);
  useEffect(() => { document.documentElement.lang = lang === "lg" ? "lg" : "en"; }, [lang]);
  const setLang = (l: Lang) => { setLangState(l); localStorage.setItem("fc.lang", l); };
  return <Ctx.Provider value={{ lang, setLang, t: (k) => dict[lang][k] }}>{children}</Ctx.Provider>;
}
export const useLang = () => useContext(Ctx);

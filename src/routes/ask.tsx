import { useChat } from "@ai-sdk/react";
import { createFileRoute } from "@tanstack/react-router";
import { DefaultChatTransport, type UIMessage } from "ai";
import { ArrowUp, Loader2, Mic, RotateCcw, Square } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import coach from "@/assets/coach-portrait.jpg";
import { useLang } from "@/lib/i18n";
import { useLocalState } from "@/lib/storage";
import { DISTRICTS } from "@/lib/data";
import { VoiceDialog } from "@/components/fc/VoiceDialog";
import { messageText } from "@/components/fc/chat-utils";
import { RichText } from "@/components/fc/RichText";
import { apiUrl } from "@/lib/capacitor-runtime";

export const Route = createFileRoute("/ask")({
  staticData: { sitemap: false },
  validateSearch: (
    s: Record<string, unknown>,
  ): { mode?: "voice" | undefined; q?: string | undefined } => ({
    mode: s["mode"] === "voice" ? "voice" : undefined,
    q: typeof s["q"] === "string" ? s["q"] : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Ask Farm Coach — Chat or talk in English or Luganda" },
      {
        name: "description",
        content:
          "Ask Farm Coach about crops, livestock, costs and markets in Uganda by voice or text.",
      },
      { property: "og:title", content: "Ask Farm Coach" },
      {
        property: "og:description",
        content: "Chat or talk with your farming companion in English or Luganda.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AskPage,
});

const STARTERS = {
  en: [
    "I want to start farming but I don't know where to begin",
    "I have 2 acres in Mukono and UGX 5 million. What can I farm?",
    "How do I control fall armyworm in maize?",
    "Where can I sell matooke for a good price?",
  ],
  lg: [
    "Njagala okutandika okulima naye simanyi ntandikire wa",
    "Nnina yiika bbiri e Mukono ne obukadde butaano. Kiki kye nsobola okulima?",
    "Nziyiza ntya obuwuka bw'ebinyonyi (fall armyworm) mu kasooli?",
    "Amatooke nsobola kugatunda wa ku bbeeyi ennungi?",
  ],
};

function AskPage() {
  const [saved, setSaved, loaded] = useLocalState<UIMessage[]>("fc.chat", []);
  const [chatKey, setChatKey] = useState(0);
  if (!loaded)
    return (
      <div className="flex h-[70vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-royal" />
      </div>
    );
  return (
    <ChatPanel
      key={chatKey}
      initial={saved}
      persist={setSaved}
      reset={() => {
        setSaved([]);
        setChatKey((k) => k + 1);
      }}
    />
  );
}

function ChatPanel({
  initial,
  persist,
  reset,
}: {
  initial: UIMessage[];
  persist: (m: UIMessage[]) => void;
  reset: () => void;
}) {
  const { t, lang } = useLang();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [district, setDistrict] = useLocalState<string>("fc.district", "");
  const ctx = useRef({ lang, district });
  ctx.current = { lang, district };
  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: apiUrl("/api/chat"),
        body: () => ({ lang: ctx.current.lang, district: ctx.current.district }),
      }),
    [],
  );
  const { messages, sendMessage, status, stop, error } = useChat({
    id: "farm-coach",
    messages: initial,
    transport,
  });
  const [input, setInput] = useState("");
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const voiceOpen = search.mode === "voice";
  const busy = status === "submitted" || status === "streaming";

  useEffect(() => {
    if (status === "ready" || status === "error") persist(messages);
  }, [status, messages, persist]);
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, status]);
  useEffect(() => {
    if (!voiceOpen && !busy) inputRef.current?.focus();
  }, [voiceOpen, busy]);
  const sentQ = useRef(false);
  useEffect(() => {
    if (search.q && !sentQ.current) {
      sentQ.current = true;
      setInput(search.q);
    }
  }, [search.q, search.mode, sendMessage, navigate]);

  const send = (text: string) => {
    if (!text.trim() || busy) return;
    sendMessage({ text: text.trim() });
    setInput("");
    if (search.q) navigate({ search: { mode: search.mode, q: undefined }, replace: true });
  };

  return (
    <div className="mx-auto flex h-[calc(100vh-4rem)] max-w-3xl flex-col px-4 sm:px-6 max-md:h-[calc(100dvh-12rem)] max-md:min-h-[28rem]">
      <div className="flex items-center gap-3 py-4">
        <img src={coach} alt="" className="h-11 w-11 rounded-full object-cover object-top" />
        <div className="min-w-0 flex-1">
          <p className="font-bold text-primary">Farm Coach</p>
          <p className="text-xs font-semibold text-muted-foreground">
            {busy
              ? status === "submitted"
                ? t("st_understanding")
                : t("st_preparing")
              : t("tagline")}
          </p>
        </div>
        <select
          value={district}
          onChange={(e) => setDistrict(e.target.value)}
          aria-label={t("district")}
          className="h-9 max-w-32 rounded-full border border-input bg-card px-3 text-xs font-semibold text-primary"
        >
          <option value="">{t("district")}</option>
          {DISTRICTS.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </select>
        {messages.length > 0 && (
          <button
            onClick={reset}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-secondary text-primary"
            aria-label={t("new_chat")}
            title={t("new_chat")}
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto pb-4">
        {messages.length === 0 ? (
          <div className="flex h-full flex-col justify-center py-8">
            <h1 className="text-2xl font-extrabold tracking-tight text-primary sm:text-3xl">
              {t("hero_title")}
            </h1>
            <p className="mt-2 text-muted-foreground">{t("hero_body")}</p>
            <div className="mt-6 grid gap-2 sm:grid-cols-2">
              {STARTERS[lang].map((s) => (
                <button
                  key={s}
                  onClick={() => send(s)}
                  className="rounded-2xl border border-border bg-card p-4 text-left text-sm font-semibold text-foreground transition hover:border-royal"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-5 pt-2">
            {messages.map((m) =>
              m.role === "user" ? (
                <div key={m.id} className="flex justify-end">
                  <p className="max-w-[85%] rounded-2xl rounded-br-sm bg-primary px-4 py-2.5 text-primary-foreground">
                    {messageText(m)}
                  </p>
                </div>
              ) : (
                <div key={m.id} className="max-w-[95%] text-foreground">
                  <RichText text={messageText(m)} />
                </div>
              ),
            )}
            {status === "submitted" && (
              <div
                className="flex items-center gap-1.5 text-muted-foreground"
                aria-label="Farm Coach is thinking"
              >
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    className="h-2 w-2 animate-bounce rounded-full bg-royal"
                    style={{ animationDelay: `${i * 0.15}s` }}
                  />
                ))}
              </div>
            )}
            {error && (
              <p className="rounded-xl bg-secondary p-3 text-sm text-coral">
                Farm Coach couldn't answer just now: {error.message}. Please try again.
              </p>
            )}
            <div ref={endRef} />
          </div>
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
        className="mb-4 rounded-3xl border border-border bg-card p-2 shadow-soft"
      >
        <textarea
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          rows={2}
          placeholder={t("chat_placeholder")}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              send(input);
            }
          }}
          className="w-full resize-none bg-transparent px-3 py-2 text-base outline-none placeholder:text-muted-foreground"
        />
        <div className="flex items-center justify-between px-1">
          <button
            type="button"
            onClick={() => navigate({ search: { mode: "voice" } })}
            className="inline-flex h-10 items-center gap-2 rounded-full bg-secondary px-4 text-sm font-bold text-primary"
          >
            <Mic className="h-4 w-4" /> {t("talk")}
          </button>
          {busy ? (
            <button
              type="button"
              onClick={stop}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground"
              aria-label="Stop"
            >
              <Square className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={!input.trim()}
              className="flex h-10 w-10 items-center justify-center rounded-md bg-primary text-primary-foreground disabled:opacity-40"
              aria-label={t("send")}
            >
              <ArrowUp className="h-5 w-5" />
            </button>
          )}
        </div>
      </form>

      <VoiceDialog
        open={voiceOpen}
        onOpenChange={(o) => navigate({ search: { mode: o ? "voice" : undefined } })}
        messages={messages}
        status={status}
        send={(text) => sendMessage({ text })}
        stop={stop}
      />
    </div>
  );
}

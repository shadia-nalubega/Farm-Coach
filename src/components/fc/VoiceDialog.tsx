import type { UIMessage } from "ai";
import { Ear, Loader2, MessageSquareText, Mic, MicOff, Pause, Play, RotateCcw, Search, Sparkle, Square, Volume2, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import coach from "@/assets/coach-portrait.jpg";
import { useLang } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { LangToggle } from "./AppShell";
import { useLocalState } from "@/lib/storage";
import { messageText } from "./chat-utils";
import { RichText } from "./RichText";
import { chunkSpeech } from "@/lib/speech";
import { apiUrl } from "@/lib/capacitor-runtime";

type Phase = "idle" | "listening" | "understanding" | "researching" | "preparing" | "speaking" | "paused";
type SR = { lang: string; interimResults: boolean; continuous: boolean; start(): void; stop(): void; abort(): void;
  onresult: ((e: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null;
  onend: (() => void) | null; onerror: ((e: { error: string }) => void) | null };

function getRecognition(): SR | null {
  const w = window as unknown as { SpeechRecognition?: new () => SR; webkitSpeechRecognition?: new () => SR };
  const C = w.SpeechRecognition ?? w.webkitSpeechRecognition;
  return C ? new C() : null;
}

export function VoiceDialog({ open, onOpenChange, messages, status, send, stop }: {
  open: boolean; onOpenChange: (o: boolean) => void; messages: UIMessage[];
  status: "submitted" | "streaming" | "ready" | "error"; send: (text: string) => void; stop: () => void;
}) {
  const { t, lang } = useLang();
  const [phase, setPhase] = useState<Phase>("idle");
  const [interim, setInterim] = useState("");
  const [supported, setSupported] = useState(true);
  const [micError, setMicError] = useState<string | null>(null);
  const [lugandaVoice, setLugandaVoice] = useLocalState("fc.luganda-voice", "");
  const [englishVoice, setEnglishVoice] = useLocalState("fc.english-voice", "");
  const voice = lang === "lg" ? lugandaVoice : englishVoice;
  const chooseVoice = (value: string) => { if (lang === "lg") setLugandaVoice(value); else setEnglishVoice(value); };
  const [voices, setVoices] = useState<string[]>([]);
  const [draft, setDraft] = useState("");
  const recorder = useRef<MediaRecorder | null>(null);
  const media = useRef<MediaStream | null>(null);
  const audio = useRef<HTMLAudioElement | null>(null);
  const requestRef = useRef<AbortController | null>(null);
  const audioUrl = useRef("");
  const recRef = useRef<SR | null>(null);
  const spokenRef = useRef<string | null>(null);
  const runRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const speechRef = useRef<{ key: string; chunks: string[] } | null>(null);
  const audioBlobs = useRef<Blob[]>([]);
  const lastAssistant = [...messages].reverse().find((m) => m.role === "assistant");

  useEffect(() => { setSupported(lang === "lg" ? !!navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== "undefined" : !!getRecognition()); }, [lang]);
  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    fetch(`${apiUrl("/api/public/sunbird")}?language=${lang === "lg" ? "lug" : "eng"}`, { signal: controller.signal }).then(async (r) => {
      const j = await r.json();
      if (!r.ok || j.error) throw new Error(j.error ?? 'The voice catalogue is unavailable.');
      setVoices((j.voices ?? []).filter((v: { name: string; gender: string }) => lang === "en" || v.gender === "male").map((v: { name: string }) => v.name));
    }).catch((e) => { if (!controller.signal.aborted) setMicError(e.message); });
    return () => controller.abort();
  }, [open, lang]);
  useEffect(() => () => {
    runRef.current += 1;
    if (recorder.current) { recorder.current.onstop = null; if (recorder.current.state === "recording") recorder.current.stop(); }
    media.current?.getTracks().forEach((track) => track.stop());
    if (timerRef.current) clearTimeout(timerRef.current);
    audio.current?.pause();
    requestRef.current?.abort();
    window.speechSynthesis?.cancel();
    if (audioUrl.current) URL.revokeObjectURL(audioUrl.current);
  }, []);

  useEffect(() => {
    if (!open) return;
    if (status === "submitted") setPhase("understanding");
    else if (status === "streaming") {
      const last = messages[messages.length - 1];
      setPhase(last?.role === "assistant" && messageText(last).trim() ? "preparing" : "researching");
    } else if (status === "error") setPhase("idle");
  }, [status, messages, open]);

  useEffect(() => {
    if (!open || status !== "ready" || !lastAssistant || spokenRef.current === lastAssistant.id) return;
    if (spokenRef.current === null) { spokenRef.current = lastAssistant.id; return; }
    spokenRef.current = lastAssistant.id;
    void startSpeech(messageText(lastAssistant), lastAssistant.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, lastAssistant?.id, open]);

  useEffect(() => {
    if (open) { spokenRef.current = lastAssistant?.id ?? "__none__"; setPhase("idle"); }
    else interrupt();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  useEffect(() => { interrupt(); }, [lang]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { stopAudio(); audioBlobs.current = []; }, [voice]); // eslint-disable-line react-hooks/exhaustive-deps

  function stopAudio() {
    runRef.current += 1;
    requestRef.current?.abort();
    audio.current?.pause();
    window.speechSynthesis?.cancel();
  }

  async function fetchSpeechChunk(text: string, run: number) {
    if (!voice) throw new Error(`Choose ${lang === "lg" ? "a Luganda" : "an English"} voice, then try playback again.`);
    const controller = new AbortController();
    requestRef.current = controller;
    const response = await fetch(apiUrl("/api/public/sunbird"), {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "speech", text, voice, language: lang === "lg" ? "lug" : "eng" }), signal: controller.signal,
    });
    const type = response.headers.get("content-type") ?? "";
    if (type.includes("application/json")) {
      const result = await response.json().catch(() => null) as { error?: string } | null;
      throw new Error(result?.error ?? "Speech could not be generated. Please retry.");
    }
    if (!response.ok) throw new Error("Speech could not be generated. Please retry.");
    const blob = await response.blob();
    if (!blob.size || !type.startsWith("audio/")) throw new Error("The spoken answer was not valid audio. Please retry.");
    if (run !== runRef.current) throw new DOMException("Playback changed", "AbortError");
    return blob;
  }

  async function playAudioChunk(run: number, index: number) {
    const speech = speechRef.current;
    if (!speech || run !== runRef.current) return;
    try {
      setPhase("preparing");
      if (!audioBlobs.current[index]) audioBlobs.current[index] = await fetchSpeechChunk(speech.chunks[index] ?? "", run);
      if (run !== runRef.current) return;
      const blob = audioBlobs.current[index];
      if (!blob) throw new Error("No spoken audio was returned. Please retry.");
      audio.current?.pause();
      if (audioUrl.current) URL.revokeObjectURL(audioUrl.current);
      const url = URL.createObjectURL(blob);
      audioUrl.current = url;
      const player = new Audio(url);
      player.preload = "auto";
      audio.current = player;
      player.onended = () => {
        if (run !== runRef.current) return;
        if (speech.chunks[index + 1]) void playAudioChunk(run, index + 1);
        else setPhase("idle");
      };
      player.onerror = () => {
        if (run !== runRef.current) return;
        audioBlobs.current = [];
        setMicError("The audio could not be decoded or played. Your written answer is available; tap Retry.");
        setPhase("idle");
      };
      player.load();
      await player.play();
      if (run === runRef.current) { setMicError(null); setPhase("speaking"); }
    } catch (error) {
      if (run !== runRef.current || (error instanceof DOMException && error.name === "AbortError")) return;
      if (error instanceof DOMException && error.name === "NotAllowedError") {
        setMicError("Your browser blocked automatic playback. Tap Play to hear Farm Coach.");
        setPhase("paused");
      } else {
        setMicError(error instanceof Error ? error.message : "Audio could not be played. Please retry.");
        setPhase("idle");
      }
    }
  }

  async function startSpeech(text: string, key: string, replay = false) {
    const chunks = chunkSpeech(text);
    if (!chunks.length) return;
    stopAudio();
    setMicError(null);
    speechRef.current = { key, chunks };
    if (!replay) audioBlobs.current = [];
    const run = runRef.current;
    await playAudioChunk(run, 0);
  }

  async function listen() {
    if (lang === "lg") {
      interrupt(); setMicError(null); setDraft("");
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        media.current = stream;
        const recording = new MediaRecorder(stream);
        recorder.current = recording;
        const chunks: BlobPart[] = [];
        recording.ondataavailable = (event) => { if (event.data.size) chunks.push(event.data); };
        recording.onstop = async () => {
          stream.getTracks().forEach((track) => track.stop());
          if (timerRef.current) clearTimeout(timerRef.current);
          if (!chunks.length) { setMicError("No sound was recorded. Please try again."); setPhase("idle"); return; }
          setPhase("understanding");
          const controller = new AbortController(); requestRef.current = controller;
          try {
            const form = new FormData();
            form.set("audio", new Blob(chunks, { type: recording.mimeType }), "recording.webm");
            const response = await fetch(apiUrl("/api/public/sunbird"), { method: "POST", body: form, signal: controller.signal });
            const result = await response.json();
            if (!response.ok || result.error) throw new Error(result.error ?? 'Transcription failed. Please record again.');
            if (typeof result.audio_transcription !== "string" || !result.audio_transcription.trim()) throw new Error("No Luganda words were recognised. Record again.");
            setInterim(result.audio_transcription); setDraft(result.audio_transcription); setPhase("idle");
          } catch (error) {
            if (!controller.signal.aborted) { setMicError(error instanceof Error ? error.message : "Transcription failed."); setPhase("idle"); }
          }
        };
        recording.start(); setPhase("listening");
        timerRef.current = setTimeout(() => { if (recording.state === "recording") recording.stop(); }, 60000);
      } catch { setMicError("Microphone access was not available. Allow access or use text."); setPhase("idle"); }
      return;
    }

    stopAudio();
    if (status === "streaming" || status === "submitted") stop();
    const rec = getRecognition();
    if (!rec) { setSupported(false); return; }
    setMicError(null); rec.lang = "en-UG"; rec.interimResults = true; rec.continuous = false;
    let finalText = "";
    rec.onresult = (event) => {
      let text = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i]; if (!result) continue;
        if (result.isFinal) finalText += result[0].transcript; else text += result[0].transcript;
      }
      setInterim(finalText + text);
    };
    rec.onerror = (event) => { setMicError(event.error === "not-allowed" ? "Microphone access was blocked. Allow it in your browser settings." : "I couldn't hear that. Try again."); setPhase("idle"); };
    rec.onend = () => {
      setInterim(finalText.trim());
      if (finalText.trim()) { setDraft(finalText.trim()); setPhase("idle"); }
      else setPhase((current) => current === "listening" ? "idle" : current);
    };
    recRef.current = rec; rec.start(); setPhase("listening");
  }

  function pauseResume() {
    if (phase === "speaking") { audio.current?.pause(); setPhase("paused"); }
    else if (phase === "paused") audio.current?.play().then(() => { setMicError(null); setPhase("speaking"); }).catch(() => setMicError("Playback could not resume. Tap Retry to generate the audio again."));
  }

  function replay() {
    const speech = speechRef.current;
    if (speech) void startSpeech(speech.chunks.join(" "), speech.key, audioBlobs.current.length > 0);
    else if (lastAssistant) void startSpeech(messageText(lastAssistant), lastAssistant.id);
  }

  function interrupt() {
    if (recorder.current?.state === "recording") { recorder.current.onstop = null; recorder.current.stop(); }
    media.current?.getTracks().forEach((track) => track.stop());
    if (timerRef.current) clearTimeout(timerRef.current);
    recRef.current?.abort();
    stopAudio();
    if (status !== "ready") stop();
    setPhase("idle");
  }

  const label: Record<Phase, string> = { idle: t("st_idle"), listening: t("st_listening"), understanding: t("st_understanding"), researching: t("st_researching"), preparing: t("st_preparing"), speaking: t("st_speaking"), paused: t("st_paused") };
  const PhaseIcon = { idle: Mic, listening: Ear, understanding: Loader2, researching: Search, preparing: Sparkle, speaking: Volume2, paused: Pause }[phase];
  const active = phase === "listening" || phase === "speaking";
  const transcript = messages.slice(-6);
  const previewText = lang === "lg" ? "Wasuze otya. Nkugambire mpola mpola ku by'olimyo. Nsaba ombuuze ekikubuzaayo." : "Hello. Let us look at your farm together, one practical step at a time.";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[92vh] max-w-lg flex-col gap-0 overflow-hidden rounded-3xl border-0 bg-card p-0 [&>button]:hidden">
        <div className="relative bg-gradient-plum px-6 pb-7 pt-6 text-center text-primary-foreground">
          <Button onClick={() => onOpenChange(false)} className="absolute right-4 top-4 rounded-full bg-card/15 p-2" aria-label="Close"><X className="h-4 w-4" /></Button>
          <DialogTitle className="text-base font-bold">Farm Coach</DialogTitle>
          <div className="mt-3 flex justify-center"><LangToggle /></div>
          <DialogDescription className="sr-only">Voice conversation with Farm Coach</DialogDescription>
          <div className="relative mx-auto mt-4 h-24 w-24">
            {active && <span className="absolute inset-0 animate-ping rounded-full bg-coral/40 motion-safe:animate-ping" />}
            <img src={coach} alt="Farm Coach" className="relative h-24 w-24 rounded-full border-4 border-card/30 object-cover object-top" />
          </div>
          <div className="mt-4 flex h-8 items-center justify-center gap-1" aria-hidden>
            {Array.from({ length: 17 }).map((_, i) => <span key={i} className={`w-1 rounded-full bg-coral ${active ? "animate-bar" : ""}`} style={{ height: active ? `${12 + ((i * 37) % 22)}px` : "5px", animationDelay: `${(i % 7) * 0.09}s`, opacity: active ? 1 : 0.5 }} />)}
          </div>
          <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-card/15 px-4 py-1.5 text-sm font-bold" aria-live="polite"><PhaseIcon className={`h-4 w-4 ${phase === "understanding" ? "animate-spin" : ""}`} /> {label[phase]}</p>
        </div>

        <div className="min-h-40 flex-1 space-y-3 overflow-y-auto px-6 py-5 text-sm">
          {!supported && <p className="rounded-xl bg-secondary p-3 text-secondary-foreground">Voice input isn't available in this browser. Try Chrome or Edge, or switch to text chat.</p>}
          <label className="block text-xs text-muted-foreground">{lang === "lg" ? "Luganda voice · native-speaker review pending" : "English voice · accent and naturalness review pending"}<select aria-label={lang === "lg" ? "Luganda male voice" : "English voice"} className="input-fc mt-2" value={voice} onChange={(event) => chooseVoice(event.target.value)}><option value="">Choose {lang === "lg" ? "a male Luganda voice" : "an English voice"}</option>{voices.map((item) => <option key={item}>{item}</option>)}</select></label>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" size="sm" onClick={() => void startSpeech(previewText, `preview-${lang}`)}><Volume2 />Preview selected {lang === "lg" ? "Luganda" : "English"} voice</Button>
            {lastAssistant && <Button variant="ghost" size="sm" onClick={replay} disabled={phase === "preparing"}><RotateCcw />Replay answer</Button>}
          </div>
          {micError && <div className="rounded-xl bg-secondary p-3 text-coral" role="alert"><p>{micError}</p><Button variant="link" size="sm" className="h-auto px-0 text-primary" onClick={replay}>Retry audio</Button></div>}
          {transcript.length === 0 && !interim && supported && <p className="text-center text-muted-foreground">Tap the microphone and tell me what you're planning.</p>}
          {transcript.map((message) => <div key={message.id} className={message.role === "user" ? "text-right" : ""}><div className={`inline-block max-w-[90%] rounded-2xl px-3.5 py-2 text-left ${message.role === "user" ? "whitespace-pre-wrap bg-primary text-primary-foreground" : "bg-secondary text-foreground"}`}>{message.role === "assistant" ? <RichText text={messageText(message)} /> : messageText(message) || "…"}</div></div>) }
          {interim && <p className="text-xs text-muted-foreground">Original transcription: {interim}</p>}
          {draft && <div><label className="block text-xs font-bold text-primary">Check your message<textarea aria-label="Correct transcribed message" className="input-fc mt-2 min-h-20" value={draft} onChange={(event) => setDraft(event.target.value)} /></label><Button className="mt-2" onClick={() => { send(draft); setDraft(""); setInterim(""); }}>Send message</Button></div>}
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-border px-6 py-4">
          <Button variant="ghost" onClick={() => onOpenChange(false)} className="inline-flex items-center gap-2 text-sm font-bold text-royal"><MessageSquareText className="h-4 w-4" /> {t("switch_text")}</Button>
          <div className="flex items-center gap-2">
            {(phase === "speaking" || phase === "paused") && <Button onClick={pauseResume} className="flex h-11 w-11 items-center justify-center rounded-full bg-secondary text-primary" aria-label={phase === "paused" ? "Play" : "Pause"}>{phase === "paused" ? <Play className="h-5 w-5" /> : <Pause className="h-5 w-5" />}</Button>}
            {phase !== "idle" && phase !== "listening" && <Button onClick={interrupt} className="flex h-11 w-11 items-center justify-center rounded-full bg-secondary text-primary" aria-label="Stop speaking"><Square className="h-4 w-4" /></Button>}
            <Button onClick={phase === "listening" ? () => { if (lang === "lg") recorder.current?.stop(); else recRef.current?.stop(); } : listen} disabled={!supported} className="flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-soft disabled:opacity-40" aria-label={phase === "listening" ? "Stop listening" : "Start speaking"}>{phase === "listening" ? <MicOff className="h-6 w-6" /> : <Mic className="h-6 w-6" />}</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

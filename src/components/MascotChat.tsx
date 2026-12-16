import { useState, useRef, useEffect } from "react";
import { Maximize2, Minimize2, Sparkles, X, Send } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { useMascot, mascotDisplayName } from "@/lib/mascot";
import { playSound } from "@/lib/sound";
import { getUserProfile, recordMascotChatted, type UserProfile } from "@/lib/gamification";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

const QUICK_PROMPTS = [
  "Apa isu lingkungan terbaru di Papua?",
  "Gimana cara cek berita hoaks?",
  "Ajari aku kosakata bahasa daerahmu!",
  "Ceritakan soal wilayah asalmu!",
];

export function MascotChat() {
  const { mascot, nickname, ready } = useMascot();
  const [isOpen, setIsOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [mascotMood, setMascotMood] = useState<"idle" | "think" | "happy">("idle");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [profile, setProfile] = useState<UserProfile>(getUserProfile());
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleUpdate = () => setProfile(getUserProfile());
    window.addEventListener("profile-updated", handleUpdate);
    return () => window.removeEventListener("profile-updated", handleUpdate);
  }, []);

  useEffect(() => {
    if (mascot) {
      setMessages([
        {
          role: "assistant",
          content: `${mascot.slogan}\n\nHalo! Aku ${mascotDisplayName(mascot, nickname)}, ${mascot.animal} dari ${mascot.origin}. Aku bisa mengajakmu belajar ${mascot.language} sambil mengupas isu di 38 provinsi Indonesia! Ada yang mau kita bahas?`,
        },
      ]);
      setMascotMood("happy");
      const t = setTimeout(() => setMascotMood("idle"), 1200);
      return () => clearTimeout(t);
    }
  }, [mascot?.id, nickname]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOpen, isFullscreen]);

  if (!ready || !mascot) return null;

  const displayName = mascotDisplayName(mascot, nickname);

  const getMascotPoseImage = (): string => {
    if (!mascot) return "/mascots/opi-idle.png";

    let poseName = "idle";
    if (mascotMood === "think") {
      poseName = mascot.id === "jalu" ? "buku" : "mikir";
    } else if (mascotMood === "happy") {
      poseName = mascot.id === "jalu" ? "hore" : mascot.id === "titi" ? "senyum" : "jempol";
    }

    const isAdatEquipped = profile.equippedCostumes?.some((costumeId) => {
      if (mascot.id === "opi" && (costumeId === "c1" || costumeId.includes("opi"))) return true;
      if (mascot.id === "jalu" && (costumeId === "c2" || costumeId.includes("jalu"))) return true;
      if (mascot.id === "titi" && (costumeId === "c3" || costumeId.includes("titi"))) return true;
      if (mascot.id === "bimo" && (costumeId === "c4" || costumeId.includes("bimo"))) return true;
      return false;
    });

    if (isAdatEquipped) {
      return `/mascots/${mascot.id}-${poseName}-adat.png`;
    }

    if (mascotMood === "think") {
      if (mascot.id === "jalu") return "/mascots/jalu-buku.png";
      if (mascot.id === "titi") return "/mascots/titi-mikir.png";
      if (mascot.id === "bimo") return "/mascots/bimo-mikir.png";
      return "/mascots/opi-mikir.png";
    }
    if (mascotMood === "happy") {
      if (mascot.id === "jalu") return "/mascots/jalu-hore.png";
      if (mascot.id === "titi") return "/mascots/titi-senyum.png";
      if (mascot.id === "bimo") return "/mascots/bimo-jempol.png";
      return "/mascots/opi-jempol.png";
    }

    return mascot.img;
  };
  
  const sendMessage = async (text: string) => {
    if (!text.trim() || isLoading) return;
    playSound("pop");

    const userMsg: ChatMessage = { role: "user", content: text.trim() };
    const nextMessages = [...messages, userMsg];

    setMessages(nextMessages);
    setInput("");
    setIsLoading(true);
    setMascotMood("think");
    recordMascotChatted();

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextMessages,
          mascot: {
            name: mascot.name,
            nickname: nickname.trim(),
            animal: mascot.animal,
            origin: mascot.origin,
            language: mascot.language,
            slogan: mascot.slogan,
            personality: mascot.personality,
          },
        }),
      });

      const data = await res.json();
      playSound("correct");
      setMascotMood("happy");
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.reply || "Maaf, aku agak bingung tadi. Coba tanyakan lagi dengan cara lain ya!",
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Waduh, koneksiku sedang terganggu. Coba kirim ulang pertanyaannya sebentar lagi ya!",
        },
      ]);
    } finally {
      setIsLoading(false);
      setTimeout(() => setMascotMood("idle"), 1500);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const mascotAnimClass =
    mascotMood === "think"
      ? "animate-mascot-think"
      : mascotMood === "happy"
      ? "animate-mascot-happy"
      : "animate-mascot-idle";

  const currentPoseSrc = getMascotPoseImage();

  return (
    <>
      {isOpen && isFullscreen && (
        <div className="fixed inset-0 z-50 flex flex-col bg-ivory">
          <header className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-border bg-card px-6 py-3.5 shadow-soft">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-red/10 px-3 py-1 text-xs font-bold text-brand-red">
                <Sparkles className="h-3.5 w-3.5" /> Ruang Eksplorasi Maskot AI
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsFullscreen(false)}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-border bg-card px-3 text-xs font-semibold hover:bg-muted"
              >
                <Minimize2 className="h-3.5 w-3.5" /> Perkecil
              </button>
              <button
                type="button"
                onClick={() => { setIsFullscreen(false); setIsOpen(false); }}
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-brand-red/10 text-brand-red hover:bg-brand-red hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </header>

          <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-5 overflow-hidden p-4 md:flex-row md:p-6">
            <aside className="flex shrink-0 flex-col items-center justify-between rounded-3xl border border-border bg-card p-5 shadow-soft md:w-80">
              <div className="w-full text-center">
                <span className="inline-block rounded-full bg-sky/40 px-3 py-0.5 text-[11px] font-bold text-navy">
                  {mascot.animal} • {mascot.origin}
                </span>
                <h2 className="mt-1.5 font-display text-2xl font-bold text-brand-red">
                  {displayName}
                </h2>
              </div>

              <div className="flex flex-1 items-center justify-center w-full">
                <div className="relative flex h-52 w-52 items-center justify-center">
                  <div className="absolute -inset-4 rounded-full bg-sunny/50 blur-xl" />
                  <img
                    src={currentPoseSrc}
                    alt={mascot.name}
                    onError={(e) => { (e.target as HTMLImageElement).src = mascot.img; }}
                    className={`relative h-44 w-44 object-contain drop-shadow-md ${mascotAnimClass}`}
                  />

                  <div className="animate-bubble-pop absolute -right-4 -top-2 max-w-[140px] rounded-2xl rounded-bl-none border-2 border-brand-red/30 bg-ivory px-2.5 py-1.5 text-[11px] font-semibold text-navy shadow-soft z-20">
                    {isLoading ? "Hmm, mikir bentar..." : `Hai! mau nanya apa nih?`}
                  </div>
                </div>
              </div>

              <div className="h-4" />
            </aside>

            <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-lift">
              <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto p-5 text-sm leading-relaxed">
                {messages.map((msg, idx) => (
                  <div key={idx} className={`flex ${msg.role === "user" ? "justify-end" : "items-start gap-3"}`}>
                    {msg.role === "assistant" && (
                      <div className="h-10 w-10 shrink-0 rounded-full border border-brand-red/30 bg-ivory overflow-hidden flex items-center justify-center relative">
                        <img
                          src={currentPoseSrc}
                          alt={mascot.name}
                          onError={(e) => { (e.target as HTMLImageElement).src = mascot.img; }}
                          className={`h-full w-full object-contain ${mascotAnimClass}`}
                        />
                      </div>
                    )}
                    <div className={`rounded-3xl px-4 py-3 text-sm ${msg.role === "user" ? "bg-brand-red text-white" : "bg-ivory border border-border"}`}>
                      {msg.role === "assistant" ? (
                        <div className="prose prose-sm max-w-none [&_strong]:font-bold">
                          <ReactMarkdown>{msg.content}</ReactMarkdown>
                        </div>
                      ) : (
                        <p className="whitespace-pre-line">{msg.content}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex shrink-0 gap-2 overflow-x-auto border-t border-border bg-muted/50 px-4 py-2.5">
                {QUICK_PROMPTS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    disabled={isLoading}
                    onClick={() => sendMessage(q)}
                    className="shrink-0 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground transition hover:border-brand-red hover:text-brand-red disabled:opacity-50"
                  >
                    {q}
                  </button>
                ))}
              </div>

              <form onSubmit={handleSubmit} className="flex gap-2.5 border-t border-border bg-card p-4">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={`Tanya ${mascot.name}...`}
                  className="h-12 flex-1 rounded-2xl border border-input bg-background px-4 text-sm"
                />
                <button type="submit" disabled={isLoading || !input.trim()} className="inline-flex h-12 items-center gap-2 rounded-2xl bg-brand-red px-5 text-sm font-bold text-white">
                  <Send className="h-4 w-4" /> Kirim
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* MODE FLOATING MINI WIDGET */}
      {!isFullscreen && (
        <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end" data-tutorial="chat">
          {isOpen && (
            <div className="animate-bubble-pop mb-3 flex w-80 sm:w-96 flex-col overflow-hidden rounded-3xl border-2 border-brand-red/25 bg-ivory shadow-lift">
              <div className="flex items-center justify-between border-b border-border bg-card px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <div className="relative h-10 w-10 flex items-center justify-center">
                    <img
                      src={currentPoseSrc}
                      alt={mascot.name}
                      onError={(e) => { (e.target as HTMLImageElement).src = mascot.img; }}
                      className={`h-full w-full object-contain ${mascotAnimClass}`}
                    />
                  </div>
                  <h3 className="font-display text-sm font-bold text-brand-red">{displayName}</h3>
                </div>
                <div className="flex items-center gap-1">
                  <button type="button" onClick={() => setIsFullscreen(true)} className="p-1.5 text-muted-foreground hover:text-brand-red"><Maximize2 className="h-4 w-4" /></button>
                  <button type="button" onClick={() => setIsOpen(false)} className="p-1.5 text-muted-foreground hover:text-foreground"><X className="h-4 w-4" /></button>
                </div>
              </div>

              <div ref={scrollRef} className="h-64 space-y-3 overflow-y-auto p-4 text-sm">
                {messages.map((msg, idx) => (
                  <div key={idx} className={`flex ${msg.role === "user" ? "justify-end" : "items-start gap-2"}`}>
                    <div className={`rounded-2xl px-3.5 py-2.5 text-xs ${msg.role === "user" ? "bg-brand-red text-white" : "bg-card border border-border text-foreground"}`}>
                      {msg.role === "assistant" ? (
                        <div className="prose prose-sm max-w-none [&_strong]:font-bold">
                          <ReactMarkdown>{msg.content}</ReactMarkdown>
                        </div>
                      ) : (
                        <p className="whitespace-pre-line">{msg.content}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex gap-1.5 overflow-x-auto border-t border-border bg-muted/50 px-3 py-2">
                {QUICK_PROMPTS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    disabled={isLoading}
                    onClick={() => sendMessage(q)}
                    className="shrink-0 rounded-full border border-border bg-card px-2.5 py-1 text-[10px] font-medium text-foreground hover:border-brand-red hover:text-brand-red"
                  >
                    {q}
                  </button>
                ))}
              </div>

              <form onSubmit={handleSubmit} className="flex gap-2 border-t border-border bg-card p-3">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ketik pesan..."
                  className="h-10 flex-1 rounded-xl border border-input bg-background px-3 text-xs"
                />
                <button type="submit" className="h-10 rounded-xl bg-brand-red px-4 text-xs font-bold text-white">Kirim</button>
              </form>
            </div>
          )}

          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            className="card-lift flex items-center gap-2.5 rounded-full border-2 border-brand-red bg-card py-2 pl-2.5 pr-4 shadow-lift"
          >
            <div className="relative h-10 w-10 flex items-center justify-center">
              <img
                src={currentPoseSrc}
                alt={mascot.name}
                onError={(e) => { (e.target as HTMLImageElement).src = mascot.img; }}
                className={`h-10 w-10 object-contain ${mascotAnimClass}`}
              />
            </div>
            <span className="text-xs font-bold text-brand-red">Tanya {displayName}</span>
          </button>
        </div>
      )}
    </>
  );
}
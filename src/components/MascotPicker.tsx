import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { MASCOTS, useMascot, type MascotId } from "@/lib/mascot";

export function MascotPicker() {
  const { pickerOpen, setPickerOpen, mascot, nickname, choose, ready } = useMascot();
  const [sel, setSel] = useState<MascotId | null>(null);
  const [nick, setNick] = useState("");

  useEffect(() => {
    if (pickerOpen) {
      setSel(mascot?.id ?? null);
      setNick(nickname);
    }
  }, [pickerOpen, mascot, nickname]);

  if (!ready) return null;
  const chosen = MASCOTS.find((m) => m.id === sel);

  return (
    <Dialog open={pickerOpen} onOpenChange={(o) => { if (!o && mascot) setPickerOpen(false); }}>
      <DialogContent className="max-h-[92vh] max-w-3xl overflow-y-auto bg-ivory">
        <DialogTitle className="font-display text-2xl md:text-3xl">Haii, selamat datang di NUSASCOPE!</DialogTitle>
        <DialogDescription className="text-base text-foreground/80">
          Yuk, pilih teman eksplorasi kamu. Bareng dia, kita bakal menjelajahi berbagai isu di Indonesia dan mencari tahu cerita di baliknya!
        </DialogDescription>
        <div className="mt-2 grid grid-cols-2 gap-3 md:grid-cols-4" role="radiogroup" aria-label="Pilih maskot">
          {MASCOTS.map((m) => {
            const active = sel === m.id;
            return (
              <button
                key={m.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setSel(m.id)}
                className={`card-lift flex flex-col items-center rounded-2xl border-2 bg-card p-3 text-center ${active ? "border-brand-red shadow-lift" : "border-border"}`}
              >
                <img src={m.img} alt="" width={1024} height={1024} className="h-24 w-24 object-contain" />
                <span className="mt-1 font-display text-lg font-bold">{m.name}</span>
                <span className="text-xs font-semibold text-brand-red">{m.animal}</span>
                <span className="mt-1 text-xs text-muted-foreground">{m.personality}</span>
                <span className="mt-2 text-xs italic">“{m.intro}”</span>
              </button>
            );
          })}
        </div>
        {chosen && (
          <div className="mt-2 flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 sm:flex-row sm:items-end">
            <label className="flex-1 text-sm font-semibold">
              Mau kasih {chosen.name} nama panggilan? <span className="font-normal text-muted-foreground">(opsional)</span>
              <input
                value={nick}
                maxLength={20}
                onChange={(e) => setNick(e.target.value)}
                placeholder={`Misalnya: ${chosen.name}-ku`}
                className="mt-1.5 h-11 w-full rounded-xl border border-input bg-background px-3 text-sm focus:outline-2 focus:outline-ring"
              />
            </label>
            <button
              type="button"
              onClick={() => choose(chosen.id, nick)}
              className="h-11 rounded-xl bg-brand-red px-6 font-bold text-accent-foreground shadow-soft hover:opacity-90"
            >
              Mulai menjelajah
            </button>
          </div>
        )}
        <p className="text-xs text-muted-foreground">Pilihanmu disimpan di perangkat ini saja. Tidak perlu daftar akun.</p>
      </DialogContent>
    </Dialog>
  );
}
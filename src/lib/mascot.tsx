import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { getUserProfile } from "@/lib/gamification";
import opi from "@/assets/opi.png";
import jalu from "@/assets/jalu.png";
import titi from "@/assets/titi.png";
import bimo from "@/assets/bimo.png";

export type MascotId = "opi" | "jalu" | "titi" | "bimo";

export interface Mascot {
  id: MascotId;
  name: string;
  animal: string;
  origin: string;
  language: string;
  slogan: string;
  personality: string;
  intro: string;
  img: string;
  lines: {
    greet: string[];
    article: string[];
    source: string;
    correct: string[];
    wrong: string[];
    high: string;
    mid: string;
    low: string;
  };
}

export const MASCOTS: Mascot[] = [
  {
    id: "opi",
    name: "Opi",
    animal: "Orangutan",
    origin: "Kalimantan",
    language: "Bahasa Banjar",
    slogan: "Haram manyarah waja sampai kaputing! (Pantang menyerah sampai akhir!)",
    personality: "Penasaran, antusias, ceria, dan selalu punya pertanyaan.",
    intro: "Haram manyarah waja sampai kaputing! Kamu tahu nggak sih, ada cerita menarik di balik setiap isu?",
    img: opi,
    lines: {
      greet: ["Haram manyarah waja sampai kaputing! Yuk klik satu titik di peta!", "Aku penasaran banget, daerah mana yang mau kita jelajahi duluan?"],
      article: ["Kamu tahu nggak sih, ada cerita menarik di balik isu ini? Baca pelan-pelan, ya!", "Coba tebak dulu: kenapa peristiwa ini bisa terjadi? Lalu cek jawabannya di artikel."],
      source: "Eh, sebelum kita yakin, yuk intip dulu sumbernya di bawah!",
      correct: ["Yesss, bungas banar (keren banget)! Kamu berhasil memahami bagian penting berita ini!", "Wah, tepat! Rasa penasaranmu terbayar!"],
      wrong: ["Belum tepat nih, tapi jangan manyarah (menyerah)! Yuk, kita pahami lagi penjelasannya.", "Hmm, hampir! Penjelasan di bawah bakal bikin makin jelas."],
      high: "Keren banget! Kamu benar-benar menyimak ceritanya sampai tuntas!",
      mid: "Lumayan banget! Ada beberapa bagian yang bisa kita baca ulang bareng.",
      low: "Nggak apa-apa, belajar itu soal penasaran terus. Yuk baca lagi artikelnya!",
    },
  },
  {
    id: "jalu",
    name: "Jalu",
    animal: "Elang Jawa",
    origin: "Jawa Barat",
    language: "Bahasa Sunda",
    slogan: "Sampurasun! Silih asah, silih asih, silih asuh! (Saling mencerdaskan, menyayangi, dan membimbing!)",
    personality: "Teliti, kritis, dan hati-hati soal sumber informasi.",
    intro: "Sampurasun! Sebentar, yuk cek sumbernya dulu sebelum kita percaya!",
    img: jalu,
    lines: {
      greet: ["Sampurasun! Dari atas langit Tatar Sunda aku bisa lihat seluruh Indonesia. Pilih isu, lalu kita periksa sumbernya.", "Ingat, setiap isu di sini punya tanggal dan status. Perhatikan itu, ya!"],
      article: ["Perhatikan bedanya fakta, dugaan, dan pendapat di artikel ini.", "Cek tanggal peristiwanya. Ini berita lama atau baru?"],
      source: "Sebentar, yuk cek sumbernya dulu sebelum kita percaya!",
      correct: ["Tepat pisan (tepat sekali). Analisismu tajam!", "Benar. Kamu membaca dengan teliti."],
      wrong: ["Belum tepat. Coba periksa lagi bagian artikel yang relevan.", "Kurang tepat, tapi itulah gunanya mengecek ulang."],
      high: "Pengamatan yang sangat tajam. Kamu siap jadi pembaca berita yang kritis!",
      mid: "Cukup baik. Beberapa detail perlu dicek lagi, seperti yang selalu kulakukan.",
      low: "Jangan berkecil hati. Baca ulang artikelnya dan perhatikan sumbernya.",
    },
  },
  {
    id: "titi",
    name: "Titi",
    animal: "Tarsius",
    origin: "Sulawesi Utara",
    language: "Bahasa Manado",
    slogan: "Torang samua basudara! (Kita semua bersaudara!)",
    personality: "Energik, ekspresif, ramah, dan sedikit dramatis.",
    intro: "Torang samua basudara! Lohhh, kok bisa begitu? Yuk, kita telusuri!",
    img: titi,
    lines: {
      greet: ["Torang samua basudara! Peta Indonesia segede ini, ayo pencet titik merahnya!", "Mataku yang besar dari hutan Sulawesi siap menelusuri semua isu bareng kamu!"],
      article: ["Lohhh, kok bisa begitu? Yuk, kita telusuri sampai akhir!", "Siap-siap, ceritanya seru dan penting banget!"],
      source: "Waaah, jangan langsung percaya! Sumbernya ada di bawah, cek dulu!",
      correct: ["AAAA mantap jo (mantap banget)! Kamu hebat sekali!", "Yeay, tepat sasaran! Aku sampai lompat-lompat!"],
      wrong: ["Yaaah, belum tepat! Tapi santai jo (santai saja), kita cek penjelasannya.", "Ups! Nggak apa-apa, yang penting jadi tahu!"],
      high: "WOW! Skormu bikin mataku makin besar saking kagumnya!",
      mid: "Hampir sempurna! Sedikit lagi, kamu pasti bisa!",
      low: "Huhu, nggak apa-apa! Coba lagi yuk, aku temani!",
    },
  },
  {
    id: "bimo",
    name: "Bimo",
    animal: "Gajah Sumatra",
    origin: "Sumatra",
    language: "Bahasa Minang",
    slogan: "Alam takambang jadi guru! (Alam terkembang menjadi guru!)",
    personality: "Tenang, bijak, ramah, dan pandai menjelaskan hal sulit.",
    intro: "Alam takambang jadi guru! Pelan-pelan, kita pahami ceritanya dari awal, ya.",
    img: bimo,
    lines: {
      greet: ["Alam takambang jadi guru! Selamat datang, pilih satu daerah dan kita pahami ceritanya.", "Setiap titik di peta punya cerita. Mari kita baca satu per satu."],
      article: ["Pelan-pelan, kita pahami ceritanya dari awal, ya.", "Kalau ada istilah sulit, artikel ini menjelaskannya dengan sederhana."],
      source: "Sumber yang baik membantu kita memahami dengan benar. Lihat daftar di bawah, ya.",
      correct: ["Rancak bana (bagus sekali). Kamu memahaminya dengan baik.", "Tepat sekali. Pemahamanmu runtut."],
      wrong: ["Belum tepat, dan itu wajar. Mari kita baca penjelasannya.", "Tidak apa-apa. Kesalahan adalah bagian dari belajar."],
      high: "Pemahamanmu sangat baik. Kamu membaca dengan sabar dan teliti.",
      mid: "Hasil yang baik. Ada beberapa bagian yang bisa kita pahami lebih dalam.",
      low: "Tidak apa-apa. Mari baca kembali dengan tenang, lalu coba lagi.",
    },
  },
];

const KEY = "nusascope-mascot-v1";
const TUTORIAL_KEY = "nusascope-tutorial-v1";

interface Ctx {
  ready: boolean;
  mascot: Mascot | null;
  nickname: string;
  choose: (id: MascotId, nickname: string) => void;
  pickerOpen: boolean;
  setPickerOpen: (v: boolean) => void;
  getMascotPoseImage: (poseName: string) => string;
  tutorialOpen: boolean;
  setTutorialOpen: (v: boolean) => void;
  tutorialStep: number;
  setTutorialStep: (v: number) => void;
  startTutorial: () => void;
}

const MascotContext = createContext<Ctx | null>(null);

export function MascotProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [id, setId] = useState<MascotId | null>(null);
  const [nickname, setNickname] = useState("");
  const [pickerOpen, setPickerOpen] = useState(false);
  const [profileVersion, setProfileVersion] = useState(0);
  const [tutorialOpen, setTutorialOpen] = useState(false);
  const [tutorialStep, setTutorialStep] = useState(0);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const v = JSON.parse(raw);
        if (MASCOTS.some((m) => m.id === v.id)) {
          setId(v.id);
          setNickname(v.nickname ?? "");
        } else setPickerOpen(true);
      } else setPickerOpen(true);
    } catch {
      setPickerOpen(true);
    }
    setReady(true);

    const handleProfileUpdate = () => {
      setProfileVersion((v) => v + 1);
    };
    window.addEventListener("profile-updated", handleProfileUpdate);
    return () => window.removeEventListener("profile-updated", handleProfileUpdate);
  }, []);

  const startTutorial = useCallback(() => {
    setTutorialStep(0);
    setTutorialOpen(true);
  }, []);

  const choose = useCallback((mid: MascotId, nick: string) => {
    setId(mid);
    setNickname(nick);
    try {
      localStorage.setItem(KEY, JSON.stringify({ id: mid, nickname: nick }));
    } catch {
      // Abaikan jika storage tidak tersedia
    }
    setPickerOpen(false);
    try {
      const done = localStorage.getItem(TUTORIAL_KEY);
      if (done !== "done") {
        setTutorialStep(0);
        setTutorialOpen(true);
      }
    } catch {
      setTutorialStep(0);
      setTutorialOpen(true);
    }
  }, []);

  const mascot = MASCOTS.find((m) => m.id === id) ?? null;

  const getMascotPoseImage = useCallback((poseName: string) => {
    if (!mascot) return "";
    try {
      const profile = getUserProfile();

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
    } catch {
      // Abaikan jika profil belum siap
    }
    return mascot.img;
  }, [mascot, profileVersion]);

  return (
    <MascotContext.Provider
      value={{
        ready,
        mascot,
        nickname,
        choose,
        pickerOpen,
        setPickerOpen,
        getMascotPoseImage,
        tutorialOpen,
        setTutorialOpen,
        tutorialStep,
        setTutorialStep,
        startTutorial,
      }}
    >
      {children}
    </MascotContext.Provider>
  );
}

export function useMascot() {
  const c = useContext(MascotContext);
  if (!c) throw new Error("useMascot must be used inside MascotProvider");
  return c;
}

export function mascotDisplayName(m: Mascot, nickname: string) {
  return nickname.trim() ? `${nickname.trim()} (${m.name})` : m.name;
}

export function pick<T>(arr: T[], seed: number): T {
  return arr[Math.abs(seed) % arr.length]!;
}
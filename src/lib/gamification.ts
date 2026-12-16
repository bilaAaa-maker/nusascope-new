export interface DailyMission {
  id: string;
  title: string;
  target: number;
  progress: number;
  rewardExp: number;
  rewardCoin: number;
  rewardCoins?: number;
  claimed: boolean;
  completed?: boolean;
}

export interface ReadingHistoryItem {
  id: string;
  title: string;
  category: string;
  date: string;
  count?: number;
  minutes?: number;
}

export interface UserProfile {
  name?: string;
  school?: string;
  exp: number;
  coins: number;
  level: number;
  avatar?: string;
  avatarUrl?: string;
  progressPercent?: number;
  ownedCostumes: string[];
  equippedCostumes: string[];
  unlockedMascots: string[];
  claimedLevels: number[];
  dailyMissions?: DailyMission[];
  readingHistory?: ReadingHistoryItem[];
  readHistory?: ReadingHistoryItem[];
}

const STORAGE_KEY = "nusascope_user_profile_v4";

export const DEFAULT_PROFILE: UserProfile = {
  name: "Pelajar Cerdas",
  school: "SMA Negeri 1 Indonesia",
  exp: 0,
  coins: 300,
  level: 1,
  avatar: "/mascots/opi-idle.png",
  progressPercent: 0,
  equippedCostumes: [],
  ownedCostumes: [],
  unlockedMascots: ["opi", "jalu", "titi", "bimo"],
  claimedLevels: [],
  dailyMissions: [
    { id: "read_3", title: "Baca 3 artikel berita hari ini", target: 3, progress: 0, rewardExp: 100, rewardCoin: 100, rewardCoins: 100, claimed: false, completed: false },
    { id: "quiz_1", title: "Selesaikan 1 kuis literasi", target: 1, progress: 0, rewardExp: 150, rewardCoin: 150, rewardCoins: 150, claimed: false, completed: false },
    { id: "chat_1", title: "Tanya maskot soal isu daerah", target: 1, progress: 0, rewardExp: 80, rewardCoin: 80, rewardCoins: 80, claimed: false, completed: false },
  ],
  readingHistory: [],
  readHistory: [],
};

export function getUserProfile(): UserProfile {
  if (typeof window === "undefined") return DEFAULT_PROFILE;
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_PROFILE));
    return DEFAULT_PROFILE;
  }
  try {
    const parsed = JSON.parse(saved);
    const resolvedExp = Number(parsed.exp ?? DEFAULT_PROFILE.exp);

    return {
      ...DEFAULT_PROFILE,
      ...parsed,
      exp: resolvedExp,
      coins: Number(parsed.coins ?? DEFAULT_PROFILE.coins),
      level: getCurrentLevel(resolvedExp),
      equippedCostumes: parsed.equippedCostumes || [],
      ownedCostumes: parsed.ownedCostumes || [],
      unlockedMascots: parsed.unlockedMascots || ["opi", "jalu", "titi", "bimo"],
      claimedLevels: parsed.claimedLevels || [],
      dailyMissions: parsed.dailyMissions || DEFAULT_PROFILE.dailyMissions,
      readingHistory: parsed.readingHistory || parsed.readHistory || [],
      readHistory: parsed.readHistory || parsed.readingHistory || [],
    };
  } catch {
    return DEFAULT_PROFILE;
  }
}

export function saveUserProfile(profile: UserProfile): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  window.dispatchEvent(new Event("profile-updated"));
}

export function addRewards(expToAdd: number, coinsToAdd: number): UserProfile {
  const profile = getUserProfile();
  const nextExp = Number(profile.exp || 0) + Number(expToAdd || 0);
  const updated: UserProfile = {
    ...profile,
    exp: nextExp,
    coins: Number(profile.coins || 0) + Number(coinsToAdd || 0),
    level: getCurrentLevel(nextExp),
  };
  saveUserProfile(updated);
  return updated;
}

export function getCurrentLevel(exp: number): number {
  if (exp >= 1000) return 4;
  if (exp >= 700) return 3;
  if (exp >= 400) return 2;
  return 1;
}

export function updateMissionProgressByMatcher(
  matcher: (m: DailyMission) => boolean,
  incrementBy = 1
): UserProfile {
  const profile = getUserProfile();
  const nextMissions = (profile.dailyMissions || []).map((m) => {
    if (!matcher(m)) return m;
    const nextProgress = Math.min(m.target, Number(m.progress || 0) + incrementBy);
    return {
      ...m,
      progress: nextProgress,
      completed: nextProgress >= m.target,
    };
  });

  const updated: UserProfile = {
    ...profile,
    dailyMissions: nextMissions,
  };

  saveUserProfile(updated);
  return updated;
}

export function recordArticleRead(params: {
  id: string;
  title: string;
  category: string;
  minutes?: number;
}): UserProfile {
  const profile = getUserProfile();
  const idStr = String(params.id);
  const todayLabel = new Date().toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  const currentList = profile.readingHistory || profile.readHistory || [];
  const existing = currentList.find((item) => String(item.id) === idStr);
  const isNewArticle = !existing;

  const updatedItem: ReadingHistoryItem = {
    id: idStr,
    title: params.title,
    category: params.category,
    date: todayLabel,
    count: (existing?.count ?? 0) + 1,
    minutes: params.minutes ?? existing?.minutes ?? 4,
  };

  const nextHistory = [
    updatedItem,
    ...currentList.filter((item) => String(item.id) !== idStr),
  ];

  const nextMissions = (profile.dailyMissions || []).map((m) => {
    const isReadMission =
      m.id.toLowerCase().includes("read") ||
      m.id.toLowerCase().includes("baca") ||
      m.title.toLowerCase().includes("baca");

    if (!isReadMission || !isNewArticle) return m;

    const nextProgress = Math.min(m.target, Number(m.progress || 0) + 1);
    return {
      ...m,
      progress: nextProgress,
      completed: nextProgress >= m.target,
    };
  });

  const updated: UserProfile = {
    ...profile,
    readingHistory: nextHistory,
    readHistory: nextHistory,
    dailyMissions: nextMissions,
  };

  saveUserProfile(updated);
  return updated;
}

export function recordQuizCompleted(): UserProfile {
  return updateMissionProgressByMatcher(
    (m) =>
      m.id.toLowerCase().includes("quiz") ||
      m.id.toLowerCase().includes("kuis") ||
      m.title.toLowerCase().includes("kuis")
  );
}

export function recordMascotChatted(): UserProfile {
  return updateMissionProgressByMatcher(
    (m) =>
      m.id.toLowerCase().includes("chat") ||
      m.id.toLowerCase().includes("tanya") ||
      m.title.toLowerCase().includes("tanya")
  );
}

export function claimDailyMission(missionId: string): UserProfile | null {
  const profile = getUserProfile();
  const missions = profile.dailyMissions || [];
  const mission = missions.find((m) => m.id === missionId);

  if (!mission) return null;
  const isDone = Boolean(mission.completed) || Number(mission.progress ?? 0) >= mission.target;
  if (!isDone || mission.claimed) return null;

  const coinReward = Number(mission.rewardCoin ?? mission.rewardCoins ?? 0);
  const expReward = Number(mission.rewardExp ?? 0);
  const nextExp = Number(profile.exp ?? 0) + expReward;
  const nextCoins = Number(profile.coins ?? 0) + coinReward;

  const nextMissions = missions.map((m) =>
    m.id === missionId ? { ...m, progress: m.target, completed: true, claimed: true } : m
  );

  const updated: UserProfile = {
    ...profile,
    exp: nextExp,
    coins: nextCoins,
    level: getCurrentLevel(nextExp),
    dailyMissions: nextMissions,
  };

  saveUserProfile(updated);
  return updated;
}

export const COSTUMES = [
  { 
    id: "c1", 
    name: "Pakaian Adat Sunda Opi", 
    mascotId: "opi", 
    price: 150, 
    image: "/mascots/opi-idle-adat.png", 
    desc: "Busana adat khas lengkap dengan atribut budaya untuk Opi." 
  },
  { 
    id: "c2", 
    name: "Atribut Adat Jalu", 
    mascotId: "jalu", 
    price: 150, 
    image: "/mascots/jalu-idle-adat.png", 
    desc: "Busana penjelajah dan atribut adat gagah untuk Jalu." 
  },
  { 
    id: "c3", 
    name: "Pakaian Adat Titi", 
    mascotId: "titi", 
    price: 200, 
    image: "/mascots/titi-idle-adat.png", 
    desc: "Busana tradisional Khas Titi." 
  },
  { 
    id: "c4", 
    name: "Busana Adat Bimo", 
    mascotId: "bimo", 
    price: 200, 
    image: "/mascots/bimo-idle-adat.png", 
    desc: "Pakaian tradisional Sumatera yang megah dan berwibawa untuk Bimo." 
  },
];
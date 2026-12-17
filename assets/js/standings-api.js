// 積分榜是即時資料，來源 Jolpica-F1（Ergast 在 2024 底停止服務後的社群接手版）。
// 免 API key，回應帶 access-control-allow-origin: *，所以前端可以直接抓。
//
// 外部服務一定會有掛掉的時候，這裡的策略是：
//   抓成功 → 存進 sessionStorage 當快取
//   抓失敗 → 有快取就用快取並標記 stale，畫面照常顯示但會註明資料時間
//   抓失敗且無快取 → 丟出錯誤，由頁面顯示錯誤狀態
const BASE = "https://api.jolpi.ca/ergast/f1/2026";
const TTL_MS = 10 * 60 * 1000;

// Jolpica 的 constructorId 對到我們的車隊 slug，主題色靠這個掛上去。
const TEAM_SLUGS = {
  red_bull: "red-bull",
  ferrari: "ferrari",
  mclaren: "mclaren",
  mercedes: "mercedes",
  aston_martin: "aston-martin",
  alpine: "alpine",
  williams: "williams",
  rb: "racing-bulls",
  haas: "haas",
  audi: "audi",
  cadillac: "cadillac"
};

const store = {
  read: (key) => {
    try {
      return JSON.parse(sessionStorage.getItem(key));
    } catch {
      return null;
    }
  },
  write: (key, value) => {
    try {
      sessionStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* 無痕模式或容量滿了：不快取就算了 */
    }
  }
};

const fetchList = async (kind) => {
  const res = await fetch(`${BASE}/${kind}.json?limit=40`, { signal: AbortSignal.timeout(10000) });
  if (!res.ok) throw new Error(`${kind} → HTTP ${res.status}`);

  const list = (await res.json()).MRData.StandingsTable.StandingsLists[0];
  if (!list) throw new Error(`${kind} → 本季還沒有積分資料`);
  return list;
};

const toDriverRow = (entry, leaderPoints) => ({
  position: Number(entry.position),
  title: `${entry.Driver.givenName} ${entry.Driver.familyName}`,
  nationality: entry.Driver.nationality,
  meta: entry.Constructors.map((c) => c.name).join(" / "),
  slug: TEAM_SLUGS[entry.Constructors.at(-1)?.constructorId],
  points: Number(entry.points),
  wins: Number(entry.wins),
  fill: leaderPoints ? (Number(entry.points) / leaderPoints) * 100 : 0
});

const toTeamRow = (entry, leaderPoints) => ({
  position: Number(entry.position),
  title: entry.Constructor.name,
  // meta 由頁面用本地車隊資料補（API 給的是 "German" 這種英文形容詞，中文介面不搭）。
  meta: "",
  slug: TEAM_SLUGS[entry.Constructor.constructorId],
  points: Number(entry.points),
  wins: Number(entry.wins),
  fill: leaderPoints ? (Number(entry.points) / leaderPoints) * 100 : 0
});

const shape = (driverList, teamList) => {
  const driverLeader = Number(driverList.DriverStandings[0]?.points ?? 0);
  const teamLeader = Number(teamList.ConstructorStandings[0]?.points ?? 0);

  return {
    season: driverList.season,
    round: Number(driverList.round),
    fetchedAt: Date.now(),
    drivers: driverList.DriverStandings.map((e) => toDriverRow(e, driverLeader)),
    teams: teamList.ConstructorStandings.map((e) => toTeamRow(e, teamLeader))
  };
};

export const loadStandings = async () => {
  const cached = store.read("f1:standings:2026");

  if (cached && Date.now() - cached.fetchedAt < TTL_MS) {
    return { ...cached, source: "cache" };
  }

  try {
    const [driverList, teamList] = await Promise.all([
      fetchList("driverStandings"),
      fetchList("constructorStandings")
    ]);

    const data = shape(driverList, teamList);
    store.write("f1:standings:2026", data);
    return { ...data, source: "live" };
  } catch (error) {
    if (cached) return { ...cached, source: "stale", error: error.message };
    throw error;
  }
};

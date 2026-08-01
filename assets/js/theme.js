// 切主題只做一件事：改 <body> 的 data-team。
// 顏色全部在 assets/scss/_teams.scss，這裡不出現任何 hex。
const KEY = "f1:team";
const DEFAULT_TEAM = "red-bull";

const store = {
  read: () => {
    try {
      return sessionStorage.getItem(KEY);
    } catch {
      return null; // 無痕模式
    }
  },
  write: (slug) => {
    try {
      sessionStorage.setItem(KEY, slug);
    } catch {
      /* 無痕模式：不記住就算了 */
    }
  }
};

export const applyTeamTheme = (slug) => {
  document.body.dataset.team = slug;
  store.write(slug);
};

// 跨頁沿用同一隊：網址 ?team= 優先，其次上次選的，最後預設 Red Bull。
export const initialTeamSlug = () =>
  new URLSearchParams(location.search).get("team") || store.read() || DEFAULT_TEAM;

import { favicon } from "./brand.js";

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

// 分頁圖示跟著車隊換色。顏色不寫死，改完 data-team 後直接讀算好的 CSS 變數，
// 所以 _teams.scss 仍然是唯一的色票來源。
const paintFavicon = () => {
  const style = getComputedStyle(document.body);
  const color = style.getPropertyValue("--site-primary").trim();
  const background = style.getPropertyValue("--site-on").trim();
  if (!color || !background) return;

  const link = document.querySelector('link[rel="icon"]');
  if (link) link.href = `data:image/svg+xml,${encodeURIComponent(favicon(color, background))}`;
};

export const applyTeamTheme = (slug) => {
  document.body.dataset.team = slug;
  store.write(slug);
  paintFavicon();
};

// 跨頁沿用同一隊：網址 ?team= 優先，其次上次選的，最後預設 Red Bull。
export const initialTeamSlug = () =>
  new URLSearchParams(location.search).get("team") || store.read() || DEFAULT_TEAM;

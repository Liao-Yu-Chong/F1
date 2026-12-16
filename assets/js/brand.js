// YC 01：頁首、頁尾與分頁圖示共用同一條路徑。
const path = "M0 0H21L45 36C51 14 70 0 95.5 0H102L89.25 17C72.5 20.4 60.5 33.5 60.5 50.25C60.5 69.1 75 82.5 94.5 82.5H131L117.875 100H94.5C67 100 46.5 82.6 42.5 59.5ZM72 62.25C81 50 73.5 28.7 110 13C119.5 8.913 126 9.5 133 0H155C144 16.5 137.15 19.9 116 29C93 38.896 98 56 87 72C77 72 73 68.75 72 62.25Z";

export const wordmark =
  `<svg class="brand__logo" viewBox="0 0 155 100" fill="currentColor" aria-hidden="true">` +
  `<path d="${path}"/></svg>F1 Grid`;

export const favicon = (color, background) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">` +
  `<rect width="32" height="32" rx="7" fill="${background}"/>` +
  `<path transform="translate(3 8) scale(.17)" d="${path}" fill="${color}"/>` +
  `</svg>`;

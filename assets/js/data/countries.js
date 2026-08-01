// 中文國名 → ISO 3166-1 alpha-2。國旗檔名就是這個代碼：assets/img/flags/nl.svg
// 車手和賽道共用。新增國家時加一行，然後跑 npm run flags 把 SVG 複製過去。
export const countryCodes = {
  荷蘭: "nl",
  法國: "fr",
  摩納哥: "mc",
  英國: "gb",
  澳洲: "au",
  義大利: "it",
  西班牙: "es",
  加拿大: "ca",
  阿根廷: "ar",
  泰國: "th",
  紐西蘭: "nz",
  德國: "de",
  巴西: "br",
  墨西哥: "mx",
  芬蘭: "fi",
  比利時: "be",
  日本: "jp",
  美國: "us",
  瑞士: "ch",
  中國: "cn",
  奧地利: "at",
  匈牙利: "hu",
  亞塞拜然: "az",
  馬來西亞: "my",
  新加坡: "sg",
  卡達: "qa",
  阿聯: "ae"
};

// 積分榜的車手國籍是 API 給的英文形容詞，和上面的中文國名走不同來源，
// 所以另外對一張表。對不到就不顯示國旗，不會壞掉。
export const nationalityCodes = {
  Argentine: "ar",
  Australian: "au",
  Brazilian: "br",
  British: "gb",
  Canadian: "ca",
  Dutch: "nl",
  Finnish: "fi",
  French: "fr",
  German: "de",
  Italian: "it",
  Mexican: "mx",
  Monegasque: "mc",
  "New Zealander": "nz",
  Spanish: "es",
  Thai: "th"
};

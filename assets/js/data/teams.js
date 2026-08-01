// 2026 賽季。slug 必須和 assets/scss/_teams.scss 的 $teams key 一致。
// 陣列順序 = 版面順序，Red Bull 固定第一筆。
// 車手／技術資料照開季狀態，賽中有異動改這裡就好，其他檔案不用動。
export const teams = [
  {
    slug: "red-bull",
    name: "Red Bull Racing",
    fullName: "Oracle Red Bull Racing",
    base: "Milton Keynes, 英國",
    powerUnit: "Red Bull Ford Powertrains",
    firstEntry: 2005,
    titles: 6,
    blurb:
      "2005 年買下 Jaguar 車隊起家，Adrian Newey 時期奠定空力霸權，2022–2023 以 RB18／RB19 締造單季 21 勝的統治級成績。",
    drivers: [
      { name: "Max Verstappen", number: 3, country: "荷蘭", titles: 4 },
      { name: "Isack Hadjar", number: 6, country: "法國", titles: 0 }
    ]
  },
  {
    slug: "ferrari",
    name: "Ferrari",
    fullName: "Scuderia Ferrari HP",
    base: "Maranello, 義大利",
    powerUnit: "Ferrari",
    firstEntry: 1950,
    titles: 16,
    blurb: "唯一從 1950 年首季征戰至今的車隊，車隊冠軍與分站勝場數皆為史上最多。",
    drivers: [
      { name: "Charles Leclerc", number: 16, country: "摩納哥", titles: 0 },
      { name: "Lewis Hamilton", number: 44, country: "英國", titles: 7 }
    ]
  },
  {
    slug: "mclaren",
    name: "McLaren",
    fullName: "McLaren Formula 1 Team",
    base: "Woking, 英國",
    powerUnit: "Mercedes",
    firstEntry: 1966,
    titles: 10,
    blurb: "Bruce McLaren 創立，經歷 Senna–Prost 內戰時代，2024 起重返車隊冠軍。",
    drivers: [
      { name: "Lando Norris", number: 1, country: "英國", titles: 1 },
      { name: "Oscar Piastri", number: 81, country: "澳洲", titles: 0 }
    ]
  },
  {
    slug: "mercedes",
    name: "Mercedes",
    fullName: "Mercedes-AMG PETRONAS F1 Team",
    base: "Brackley, 英國",
    powerUnit: "Mercedes",
    firstEntry: 2010,
    titles: 8,
    blurb: "油電混合時代的統治者，2014–2021 連八年拿下車隊冠軍。",
    drivers: [
      { name: "George Russell", number: 63, country: "英國", titles: 0 },
      { name: "Kimi Antonelli", number: 12, country: "義大利", titles: 0 }
    ]
  },
  {
    slug: "aston-martin",
    name: "Aston Martin",
    fullName: "Aston Martin Aramco F1 Team",
    base: "Silverstone, 英國",
    powerUnit: "Honda",
    firstEntry: 2021,
    titles: 0,
    blurb: "前身為 Jordan／Force India／Racing Point，2026 起改用 Honda 廠隊動力並啟用全新園區。",
    drivers: [
      { name: "Fernando Alonso", number: 14, country: "西班牙", titles: 2 },
      { name: "Lance Stroll", number: 18, country: "加拿大", titles: 0 }
    ]
  },
  {
    slug: "alpine",
    name: "Alpine",
    fullName: "BWT Alpine F1 Team",
    base: "Enstone, 英國",
    powerUnit: "Mercedes",
    firstEntry: 1986,
    titles: 0,
    // 冠軍數算「Alpine」這個車隊名下的，是 0。Enstone 這批人以 Benetton 名義拿過
    // 1995、以 Renault 名義拿過 2005–2006，維基的車隊冠軍表三個名字分開計算。
    blurb:
      "Enstone 廠區的延續：Benetton 在 1995 年、Renault 在 2005–2006 年拿過車隊冠軍，但都不掛在 Alpine 名下。2026 起結束自製引擎、改為 Mercedes 客戶隊。",
    drivers: [
      { name: "Pierre Gasly", number: 10, country: "法國", titles: 0 },
      { name: "Franco Colapinto", number: 43, country: "阿根廷", titles: 0 }
    ]
  },
  {
    slug: "williams",
    name: "Williams",
    fullName: "Atlassian Williams Racing",
    base: "Grove, 英國",
    powerUnit: "Mercedes",
    firstEntry: 1977,
    titles: 9,
    blurb: "1980–90 年代的技術先驅，主動懸吊 FW14B 是史上最具宰制力的賽車之一。",
    drivers: [
      { name: "Alex Albon", number: 23, country: "泰國", titles: 0 },
      { name: "Carlos Sainz", number: 55, country: "西班牙", titles: 0 }
    ]
  },
  {
    slug: "racing-bulls",
    name: "Racing Bulls",
    fullName: "Visa Cash App Racing Bulls",
    base: "Faenza, 義大利",
    powerUnit: "Red Bull Ford Powertrains",
    firstEntry: 1985,
    titles: 0,
    blurb: "Minardi → Toro Rosso → AlphaTauri 一路演變，Red Bull 體系的年輕車手練兵場。",
    drivers: [
      { name: "Liam Lawson", number: 30, country: "紐西蘭", titles: 0 },
      { name: "Arvid Lindblad", number: 41, country: "英國", titles: 0 }
    ]
  },
  {
    slug: "haas",
    name: "Haas",
    fullName: "MoneyGram Haas F1 Team",
    base: "Kannapolis, 美國",
    powerUnit: "Ferrari",
    firstEntry: 2016,
    titles: 0,
    blurb: "唯一以美國為總部的車隊，用最大程度的外購零件模式營運小規模編制。",
    drivers: [
      { name: "Esteban Ocon", number: 31, country: "法國", titles: 0 },
      { name: "Oliver Bearman", number: 87, country: "英國", titles: 0 }
    ]
  },
  {
    slug: "audi",
    name: "Audi",
    fullName: "Audi F1 Team",
    base: "Hinwil, 瑞士",
    powerUnit: "Audi",
    firstEntry: 2026,
    titles: 0,
    blurb: "接手 Sauber 編制成為廠隊，以 Nardo 銀為主的極簡塗裝在 2026 首度亮相。",
    drivers: [
      { name: "Nico Hülkenberg", number: 27, country: "德國", titles: 0 },
      { name: "Gabriel Bortoleto", number: 5, country: "巴西", titles: 0 }
    ]
  },
  {
    slug: "cadillac",
    name: "Cadillac",
    fullName: "Cadillac Formula 1 Team",
    base: "Fishers, 美國",
    powerUnit: "Ferrari",
    firstEntry: 2026,
    titles: 0,
    blurb: "2026 加入的第 11 隊，以黑白分割塗裝亮相，計畫於 2029 換裝 GM 自製動力單元。",
    drivers: [
      { name: "Sergio Pérez", number: 11, country: "墨西哥", titles: 0 },
      { name: "Valtteri Bottas", number: 77, country: "芬蘭", titles: 0 }
    ]
  }
];

// 找不到就退回第一筆（Red Bull），所以壞掉的 ?team= 不會讓頁面空白。
export const findTeam = (slug) => teams.find((team) => team.slug === slug) ?? teams[0];

// 攤平成車手清單，順序繼承 teams，所以 Max 自動排第一。車手資料不另存一份。
export const drivers = teams.flatMap((team) =>
  team.drivers.map((driver) => ({ ...driver, team }))
);

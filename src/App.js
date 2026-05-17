import { useState, useRef } from "react";

// ── DESIGN TOKENS ──────────────────────────────────────────────────────────────
const T = {
  bg:"#f7f8fa", white:"#ffffff", border:"#e8eaee",
  text:"#111827", sec:"#6b7280", dim:"#9ca3af",
  day:"#2563eb", dayBg:"#eff6ff",
  night:"#7c3aed", nightBg:"#f5f3ff",
  frac:"#059669", fracBg:"#ecfdf5",
  up:"#059669", down:"#dc2626", gold:"#d97706", goldBg:"#fffbeb",
  mono:"'JetBrains Mono','Fira Mono',monospace",
  ai:"#0ea5e9", aiBg:"#f0f9ff", aiBorder:"#bae6fd",
};

const GRADE_META = {
  A:{ label:"A 級推薦", sub:"訊號強烈，積極操作", col:"#2563eb", bg:"#eff6ff", border:"#bfdbfe" },
  B:{ label:"B 級推薦", sub:"訊號中性，謹慎佈局", col:"#d97706", bg:"#fffbeb", border:"#fde68a" },
  C:{ label:"C 級觀察", sub:"訊號偏弱，小量觀察", col:"#6b7280", bg:"#f3f4f6", border:"#d1d5db" },
};

const riskCol = r=>({低:T.frac,中:T.gold,中高:"#ea580c",高:T.down})[r]||T.gold;
const riskBg  = r=>({低:T.fracBg,中:T.goldBg,中高:"#fff7ed",高:"#fef2f2"})[r]||T.goldBg;
const valCol  = v=>({合理偏低:T.frac,合理:T.gold,偏高:T.down})[v]||T.gold;
const valBg   = v=>({合理偏低:T.fracBg,合理:T.goldBg,偏高:"#fef2f2"})[v]||T.goldBg;

// ── STATIC DATA (2026/05/15) ───────────────────────────────────────────────────
const DAY_DATA = {
  A:[
    { code:"3008", name:"大立光",  score:94, dir:"做多", risk:"中",  sl:"3,290", tp:"3,600", vol:"6.5%",
      tags:["智慧眼鏡","漲停題材","台積電點名"],
      note:"台積電副共同營運長點名智慧眼鏡最具AI應用潛力，大立光今日鎖漲停3,445元，創5年新高。明日開盤若量縮高掛可短線追進，停損3,290。" },
    { code:"3406", name:"玉晶光",  score:90, dir:"做多", risk:"中高", sl:"565", tp:"625", vol:"7.2%",
      tags:["智慧眼鏡","連兩紅","600元保衛戰"],
      note:"受大立光題材帶動，今日最高衝至603元重返600元大關。明日若開盤在580–590可短線追進，停損565，目標625。" },
    { code:"3504", name:"揚明光",  score:87, dir:"做多", risk:"中高", sl:"72", tp:"86", vol:"8.1%",
      tags:["智慧眼鏡供應鏈","今日觸漲停"],
      note:"今日盤中一度觸及78.5元漲停，屬大立光題材延伸。明日若大立光持續強勢，開高機率高。建議在74–76區間追進，停損72。" },
    { code:"2317", name:"鴻海",    score:83, dir:"做多", risk:"中",  sl:"237", tp:"252", vol:"3.8%",
      tags:["AI伺服器組裝","量大活躍","今日收紅"],
      note:"今日成交71,139張量大，收244.5元漲2.59%。AI伺服器組裝訂單穩健，明日若指數回穩可在240–242支撐佈多，目標252。" },
    { code:"3017", name:"奇鋐",    score:80, dir:"做多", risk:"中",  sl:"595", tp:"650", vol:"5.4%",
      tags:["水冷散熱","AI伺服器","法人買超"],
      note:"AI伺服器水冷散熱龍頭，GB300放量直接受惠。今日雖跟隨大盤修正，但籌碼面偏多，明日跌深反彈機率高。" },
    { code:"6805", name:"富世達",  score:76, dir:"做多", risk:"中",  sl:"1,580", tp:"1,720", vol:"5.0%",
      tags:["散熱供應鏈","外資買超","題材延伸"],
      note:"水冷散熱供應鏈受惠AI伺服器規格升級，外資連續買超。今日回落至月線附近，是短線進場好時機。" },
  ],
  B:[
    { code:"2330", name:"台積電",  score:74, dir:"觀察", risk:"中",  sl:"2,240", tp:"2,325", vol:"1.5%",
      tags:["技術論壇利多","CoWoS擴產","今日偏弱"],
      note:"今日技術論壇釋出A13、CoWoS擴產利多，但股價隨大盤急殺收2,265跌5元。明日若外資轉買可伺機在2,270附近佈多，停損2,240。" },
    { code:"3443", name:"創意",    score:71, dir:"做多", risk:"中",  sl:"4,750", tp:"5,200", vol:"4.8%",
      tags:["AI ASIC設計","今日漲4.78%","量增"],
      note:"今日大漲4.78%收5,075元，AI ASIC設計需求旺盛。但今日已大漲，建議等明日回測4,900–4,950再進場，停損4,750。" },
    { code:"2454", name:"聯發科",  score:69, dir:"觀察", risk:"中高", sl:"3,200", tp:"3,600", vol:"5.9%",
      tags:["今日急殺","AI手機","超賣觀察"],
      note:"今日屬跌幅較重個股之一，急殺至3,405。AI手機晶片長線題材未變，短線需等穩定訊號再進場，今日不建議當沖。" },
    { code:"3653", name:"健策",    score:67, dir:"做多", risk:"中",  sl:"980", tp:"1,080", vol:"4.2%",
      tags:["水冷散熱","GB300受惠","整理中"],
      note:"AI伺服器水冷板供應商，GB300出貨放量直接受惠。近期整理型態，建議等突破1,020壓力再追進，停損980。" },
    { code:"2408", name:"南亞科",  score:64, dir:"觀察", risk:"中",  sl:"248", tp:"272", vol:"4.5%",
      tags:["記憶體漲價","今日跌幅較重","觀察反彈"],
      note:"記憶體漲價題材持續，但今日跌幅較重。短線需等止跌訊號，建議明日觀察量能是否萎縮、止跌後再評估進場。" },
    { code:"2382", name:"廣達",    score:61, dir:"觀察", risk:"中",  sl:"295", tp:"330", vol:"3.6%",
      tags:["AI伺服器","今日跌幅較重","月線觀察"],
      note:"今日屬跌幅較重個股，AI伺服器出貨量長線成長。建議等明日月線（約300元）是否守穩，確認後再佈局。" },
  ],
  C:[
    { code:"2345", name:"智邦",    score:58, dir:"觀察", risk:"高",  sl:"890", tp:"960", vol:"6.1%",
      tags:["今日跌幅較重","網通設備","AI資料中心"],
      note:"今日急殺跌幅較重，暫不建議當沖。長線AI資料中心網通需求題材仍在，等大盤止穩再評估。" },
    { code:"2383", name:"台光電",  score:56, dir:"觀察", risk:"高",  sl:"620", tp:"680", vol:"5.8%",
      tags:["今日急殺","PCB","AI伺服器"],
      note:"今日跌幅較重，短線動能偏弱。PCB長線AI受惠趨勢未變，但今日當沖勝率低，建議觀望。" },
    { code:"3037", name:"欣興",    score:54, dir:"觀察", risk:"高",  sl:"335", tp:"370", vol:"6.5%",
      tags:["今日急殺","ABF載板","觀察"],
      note:"今日為跌幅較重個股之一，ABF載板需求長線明確，短線需等止穩訊號，今日不宜當沖操作。" },
    { code:"2881", name:"富邦金",  score:52, dir:"觀察", risk:"中",  sl:"105", tp:"118", vol:"2.1%",
      tags:["金控","4月獲利創高","波動低"],
      note:"金控前4月累計獲利創歷史新高，但今日大盤急殺波及。股性穩、波動低，不適合當沖積極操作。" },
    { code:"6669", name:"緯穎",    score:49, dir:"觀察", risk:"高",  sl:"1,600", tp:"1,750", vol:"7.0%",
      tags:["今日跌幅較重","AI伺服器","需等止穩"],
      note:"今日為跌幅較重個股之一，短線超賣但趨勢需確認。建議等明日台指期方向確認後再評估是否佈局。" },
    { code:"2303", name:"聯電",    score:46, dir:"觀察", risk:"高",  sl:"92", tp:"105", vol:"5.8%",
      tags:["今日大跌","ADR曾大漲","短線觀望"],
      note:"昨日ADR大漲8.17%但今日現股急殺至98.4元，跌5.84%。短線跌深反彈機率存在但風險高，今日不建議當沖。" },
  ],
};

const NIGHT_DATA = {
  A:[
    { code:"3008", name:"大立光",  score:92, risk:"中",  gapProb:84, entry:"明日開盤觀察", sl:"3,290", tp:"3,600",
      tags:["連3漲停","智慧眼鏡主力","鎖漲停"],
      note:"本週已3度漲停，明日開盤若高開3,500元以上且量縮，可短線獲利了結。若跳空幅度>5%則防軋空後急殺，謹慎操作。" },
    { code:"3406", name:"玉晶光",  score:88, risk:"中高", gapProb:76, entry:"尾盤13:15–13:30", sl:"565", tp:"625",
      tags:["智慧眼鏡","連兩紅","600元關卡"],
      note:"今日最高603元重返600元大關，連兩日收紅。尾盤分批佈局，停損565，目標625。隔夜風險：大立光若轉弱需留意。" },
    { code:"3504", name:"揚明光",  score:84, risk:"中高", gapProb:71, entry:"尾盤13:20–13:30", sl:"72", tp:"86",
      tags:["智慧眼鏡供應鏈","今日觸漲停"],
      note:"今日觸及78.5元漲停，題材強勁。尾盤在74–76佈局，停損72，目標86。建議小量控制隔夜風險。" },
    { code:"3017", name:"奇鋐",    score:80, risk:"中",  gapProb:67, entry:"尾盤13:20–13:30", sl:"595", tp:"650",
      tags:["水冷散熱","GB300","外資買超"],
      note:"水冷散熱龍頭，外資持續買超，今日回測支撐。尾盤在600–610區間佈局，隔日若指數回升可優先獲利了結。" },
    { code:"2317", name:"鴻海",    score:76, risk:"中",  gapProb:63, entry:"尾盤13:15–13:30", sl:"237", tp:"252",
      tags:["AI伺服器組裝","量大","今日收紅"],
      note:"今日量大收紅，籌碼偏多。尾盤在240–242佈局，停損237，目標252。隔日若台指期維持高位可積極出場。" },
    { code:"6805", name:"富世達",  score:72, risk:"中",  gapProb:60, entry:"尾盤13:20–13:30", sl:"1,580", tp:"1,720",
      tags:["散熱供應鏈","外資買超","月線支撐"],
      note:"今日跌至月線附近支撐，外資買超訊號持續。尾盤試探性佈局，停損1,580，隔日反彈目標1,720。" },
  ],
  B:[
    { code:"3443", name:"創意",    score:70, risk:"中",  gapProb:62, entry:"尾盤13:15–13:30", sl:"4,750", tp:"5,200",
      tags:["AI ASIC","今日大漲","高檔震盪"],
      note:"今日大漲4.78%，隔日持股需評估獲利了結壓力。建議小量尾盤佈局，停損4,750，明日開高即分批出場。" },
    { code:"2330", name:"台積電",  score:67, risk:"中",  gapProb:60, entry:"尾盤13:20–13:30", sl:"2,240", tp:"2,325",
      tags:["技術論壇","CoWoS擴產","尾盤守穩"],
      note:"今日收2,265，雖跌5元但仍守穩關鍵支撐。外資若明日轉買超，開高機率可期。尾盤小量佈局，停損2,240。" },
    { code:"3653", name:"健策",    score:64, risk:"中",  gapProb:57, entry:"尾盤13:20–13:30", sl:"980", tp:"1,080",
      tags:["水冷散熱","GB300","整理後反彈"],
      note:"今日修正至月線支撐，散熱題材長線明確。尾盤試探性佈局，停損980，隔日反彈目標1,080。" },
    { code:"2381", name:"華碩",    score:61, risk:"中",  gapProb:55, entry:"尾盤13:20–13:30", sl:"620", tp:"680",
      tags:["AI PC","消費性電子","籌碼穩定"],
      note:"AI PC滲透率提升長線受惠，今日隨大盤回落但籌碼面穩定。尾盤觀察量縮止跌後小量佈局。" },
    { code:"2408", name:"南亞科",  score:58, risk:"中",  gapProb:52, entry:"尾盤13:25–13:30", sl:"248", tp:"272",
      tags:["記憶體漲價","跌深反彈","觀察"],
      note:"今日跌幅較重後有超賣跡象，記憶體漲價題材未變。尾盤極小量試探，嚴守停損248，隔日開高即出場。" },
    { code:"2454", name:"聯發科",  score:55, risk:"中高", gapProb:50, entry:"尾盤13:25–13:30", sl:"3,200", tp:"3,600",
      tags:["今日急殺","AI手機","超賣反彈"],
      note:"今日急殺至3,405，短線超賣。AI手機長線題材未變，極小量尾盤試探超賣反彈，嚴控停損3,200。" },
  ],
  C:[
    { code:"2382", name:"廣達",    score:48, risk:"高",  gapProb:45, entry:"觀望為主", sl:"295", tp:"330",
      tags:["今日跌幅重","AI伺服器","等止穩"],
      note:"今日為跌幅較重個股，隔日沖風險偏高。建議觀望，等明日盤中確認止跌後再評估佈局。" },
    { code:"2345", name:"智邦",    score:45, risk:"高",  gapProb:42, entry:"觀望為主", sl:"890", tp:"960",
      tags:["今日急殺","AI資料中心","觀察"],
      note:"今日急殺跌幅較重，短線趨勢偏弱。建議等2–3日盤整確認底部後再考慮隔日沖策略。" },
    { code:"2303", name:"聯電",    score:43, risk:"高",  gapProb:40, entry:"觀望為主", sl:"92", tp:"105",
      tags:["今日大跌","ADR強勁","現股弱"],
      note:"今日現股急殺5.84%，雖ADR昨夜強勁，但今日現股明顯轉弱。隔日沖風險高，建議觀望。" },
    { code:"6669", name:"緯穎",    score:41, risk:"高",  gapProb:38, entry:"觀望為主", sl:"1,600", tp:"1,750",
      tags:["今日重跌","AI伺服器","等趨勢確認"],
      note:"今日為跌幅最重個股之一，隔日沖持股隔夜風險極高。建議等明日盤中企穩再考慮操作。" },
    { code:"3037", name:"欣興",    score:38, risk:"高",  gapProb:35, entry:"觀望為主", sl:"335", tp:"370",
      tags:["今日急殺","ABF載板","暫觀望"],
      note:"今日急殺跌幅較重，ABF載板長線題材仍在但短線動能不足。建議暫時觀望，等止穩訊號再評估。" },
    { code:"2383", name:"台光電",  score:35, risk:"高",  gapProb:32, entry:"觀望為主", sl:"620", tp:"680",
      tags:["今日急殺","PCB","暫不推薦"],
      note:"今日跌幅較重，短線趨勢明顯偏弱。建議等2日以上盤整確認底部，目前不建議隔日沖操作。" },
  ],
};

const FRAC_DATA = {
  A:[
    { code:"2330",  name:"台積電",         score:95, monthly:20000, val:"合理偏低", yield_:"1.8%", plan:"每月1日、15日各10,000", tags:["AI長線","CoWoS擴產","A13進度"], note:"今日技術論壇釋出A13、CoWoS擴產與矽光子COUPE最新進展，長線基本面持續強化。收2,265元較今日高點2,325回落，是零股分批累積的好時機。" },
    { code:"0050",  name:"元大台灣50",      score:91, monthly:20000, val:"合理",    yield_:"3.1%", plan:"每月1日固定20,000",     tags:["分散風險","指數追蹤","低費用"], note:"今日台股大跌579點，0050跟隨修正至約96元附近，反而是低一檔累積的機會。定期定額無需擇時，直接扣款。" },
    { code:"00878", name:"國泰永續高股息",  score:88, monthly:15000, val:"合理",    yield_:"5.2%", plan:"每月15日固定15,000",     tags:["高股息","每月配息","抗跌"], note:"今日大盤急殺，高股息ETF相對抗跌。殖利率逾5%，每月配息設計，建議作為組合底倉，今日下跌正是加碼時機。" },
    { code:"3008",  name:"大立光",         score:85, monthly:12000, val:"偏高",    yield_:"1.2%", plan:"分批累積，回檔再加",      tags:["智慧眼鏡長線","光學龍頭","AI應用"], note:"今日漲停3,445元創5年高，短期估值偏高。長線智慧眼鏡AI應用趨勢明確，建議等回檔至3,200以下再分批累積零股，切勿追漲停。" },
    { code:"00919", name:"群益台灣精選高息",score:82, monthly:10000, val:"合理",    yield_:"6.1%", plan:"每月1日固定10,000",     tags:["高股息","季配息","精選成分"], note:"殖利率逾6%，季配息設計，成分股涵蓋多元產業。今日大盤修正提供較低進場成本，建議持續定期定額累積。" },
    { code:"006208",name:"富邦台灣50",     score:79, monthly:8000,  val:"合理",    yield_:"2.9%", plan:"每月1日固定8,000",      tags:["指數追蹤","低費率","台灣50"], note:"追蹤台灣50，費率低廉，適合與0050搭配分散ETF發行商風險。今日隨指數修正，定期定額持續扣款不停手。" },
  ],
  B:[
    { code:"2317",  name:"鴻海",           score:74, monthly:8000, val:"合理",     yield_:"4.2%", plan:"每月分兩次各4,000",     tags:["AI伺服器組裝","殖利率佳","長線成長"], note:"AI伺服器組裝訂單持續增長，今日收244.5元，股息殖利率約4.2%。以零股方式分批累積，搭配成長題材與殖利率雙重收益。" },
    { code:"3017",  name:"奇鋐",           score:71, monthly:8000, val:"合理偏低", yield_:"1.8%", plan:"每月1日固定8,000",      tags:["水冷散熱龍頭","AI長線","GB300受惠"], note:"水冷散熱領導廠商，AI伺服器水冷化趨勢長線受惠。今日隨大盤修正至支撐附近，是零股累積好時機。" },
    { code:"2308",  name:"台達電",         score:68, monthly:6000, val:"合理",     yield_:"2.0%", plan:"每月1日固定6,000",      tags:["AI電源供應","長線成長","殖利率穩定"], note:"AI伺服器電源供應器需求旺盛，今日雖收跌，長線基本面穩健。以零股分批累積，不必擔心短線波動。" },
    { code:"00713", name:"元大台灣高息低波",score:65, monthly:8000, val:"合理",    yield_:"4.8%", plan:"每月15日固定8,000",     tags:["高股息","低波動","穩健"], note:"高股息搭配低波動策略，適合降低整體投組波動。殖利率約4.8%，今日大盤急殺此ETF相對抗跌，持續定期定額。" },
    { code:"2881",  name:"富邦金",         score:62, monthly:5000, val:"合理",     yield_:"5.5%", plan:"每月1日固定5,000",      tags:["金控龍頭","4月獲利創高","殖利率高"], note:"前4月累計獲利創歷史新高，EPS 5.15元。金控股殖利率高、股性穩定，適合以零股方式長期配置。" },
    { code:"2379",  name:"瑞昱",           score:59, monthly:5000, val:"合理",     yield_:"2.2%", plan:"每月15日固定5,000",     tags:["網通晶片","AI應用","長線成長"], note:"網通晶片受惠AI資料中心建置，長線成長趨勢穩健。以零股每月固定累積，平滑進場成本。" },
  ],
  C:[
    { code:"2454",  name:"聯發科",         score:55, monthly:5000, val:"偏高",     yield_:"2.4%", plan:"回檔再加碼，暫緩",      tags:["AI手機","估值偏高","等回檔"], note:"AI手機晶片龍頭，長線成長題材強，但近期股價已從1,465元翻倍至3,405元，估值偏高。建議等回檔至3,000以下再開始定期累積。" },
    { code:"2382",  name:"廣達",           score:52, monthly:4000, val:"合理",     yield_:"3.5%", plan:"每月15日固定4,000",     tags:["AI伺服器","長線穩健","等底確認"], note:"AI伺服器組裝長線受惠，但近期股價波動較大。建議等本波修正確認底部後再開始定期定額，月投入金額暫設較小。" },
    { code:"2303",  name:"聯電",           score:49, monthly:4000, val:"合理偏低", yield_:"3.8%", plan:"等止穩後開始",           tags:["成熟製程","殖利率尚可","觀察中"], note:"成熟製程需求隨AI邊緣運算回溫，但短線今日急殺至98.4元。殖利率尚可，建議等股價止穩後再開始定期定額。" },
    { code:"2408",  name:"南亞科",         score:47, monthly:4000, val:"合理",     yield_:"2.1%", plan:"等記憶體趨勢確認",       tags:["記憶體","漲價題材","波動大"], note:"記憶體漲價長線題材有支撐，但短線波動較大。建議等記憶體報價確認上漲趨勢後再開始定期定額。" },
    { code:"3037",  name:"欣興",           score:44, monthly:3000, val:"合理",     yield_:"2.8%", plan:"小量試探，觀察中",       tags:["ABF載板","AI受惠","等趨勢"], note:"ABF載板長線受惠AI封裝需求，但近期股價受大盤拖累波動較大。小量試探性定期定額，等趨勢確認後再加大。" },
    { code:"2345",  name:"智邦",           score:41, monthly:3000, val:"合理偏低", yield_:"2.5%", plan:"小量觀察",               tags:["AI資料中心網通","今日急殺","長線觀察"], note:"AI資料中心網通設備長線有需求，但今日急殺波動大。以極小量試探性定期定額，觀察後續動向再決定是否加大。" },
  ],
};

// ── API HELPERS ────────────────────────────────────────────────────────────────

const ANTHROPIC_KEY = process.env.REACT_APP_ANTHROPIC_KEY || "";
const FUGLE_KEY     = process.env.REACT_APP_FUGLE_KEY || "";

async function fetchFugleQuote(code) {
  if (!FUGLE_KEY) return null;
  try {
    const res = await fetch(
      `https://api.fugle.tw/marketdata/v1.0/stock/intraday/quote/${code}`,
      { headers: { "X-API-KEY": FUGLE_KEY } }
    );
    if (!res.ok) return null;
    const d = await res.json();
    return {
      price:      d.closePrice || d.lastPrice || null,
      change:     d.change || null,
      changePct:  d.changePercent ? `${d.changePercent.toFixed(2)}%` : null,
      volume:     d.total?.tradeVolume || null,
      high:       d.highPrice || null,
      low:        d.lowPrice || null,
      open:       d.openPrice || null,
    };
  } catch { return null; }
}

async function callClaude(messages, systemPrompt) {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "anthropic-version": "2023-06-01",
      "anthropic-dangerous-direct-browser-access": "true",
      "x-api-key": ANTHROPIC_KEY,
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1200,
      system: systemPrompt,
      messages,
    }),
  });
  const raw = await res.text();
  let data;
  try { data = JSON.parse(raw); } catch { throw new Error(`非 JSON 回應: ${raw.slice(0,200)}`); }
  if (!res.ok || data.type === "error") throw new Error(data?.error?.message || `HTTP ${res.status}`);
  return data.content.map(b => b.text || "").join("");
}

function parseAnalysis(text) {
  try {
    const s = text.indexOf("{"), e = text.lastIndexOf("}");
    if (s !== -1 && e > s) return JSON.parse(text.slice(s, e + 1));
  } catch {}
  try { return JSON.parse(text.replace(/```(?:json)?/g,"").trim()); } catch {}
  return null;
}

// ── COMPONENTS ─────────────────────────────────────────────────────────────────

function Chip({ label, col, bg }) {
  return (
    <span style={{ fontSize:10, padding:"2px 8px", borderRadius:20, background:bg, color:col, fontWeight:600, whiteSpace:"nowrap" }}>
      {label}
    </span>
  );
}

function GradeHeader({ grade, count }) {
  const m = GRADE_META[grade];
  return (
    <div style={{ display:"flex", alignItems:"center", gap:10, margin:"20px 0 10px" }}>
      <div style={{ width:32, height:32, borderRadius:8, background:m.bg, border:`1.5px solid ${m.border}`, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
        <span style={{ fontSize:15, fontWeight:900, color:m.col }}>{grade}</span>
      </div>
      <div>
        <div style={{ fontSize:13, fontWeight:800, color:m.col }}>{m.label}</div>
        <div style={{ fontSize:11, color:T.dim }}>{m.sub}</div>
      </div>
      <div style={{ marginLeft:"auto", fontSize:11, color:T.dim, background:T.white, border:`1px solid ${T.border}`, borderRadius:20, padding:"2px 10px" }}>{count} 檔</div>
    </div>
  );
}

function DayCard({ p, grade, expanded, onToggle }) {
  const gc = GRADE_META[grade];
  return (
    <div onClick={onToggle} style={{ background:T.white, border:`1.5px solid ${expanded?T.day:T.border}`, borderRadius:14, padding:16, cursor:"pointer", transition:"all 0.2s" }}>
      <div style={{ display:"flex", alignItems:"center", gap:12 }}>
        <div style={{ width:40, height:40, borderRadius:10, background:gc.bg, border:`1.5px solid ${gc.border}`, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
          <span style={{ fontSize:14, fontWeight:900, color:gc.col }}>{grade}</span>
        </div>
        <div style={{ flex:1, minWidth:0 }}>
          <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:5 }}>
            <span style={{ fontSize:14, fontWeight:900, color:T.text }}>{p.name}</span>
            <span style={{ fontSize:10, color:T.dim, fontFamily:T.mono }}>{p.code}</span>
          </div>
          <div style={{ display:"flex", gap:5, flexWrap:"wrap" }}>
            <Chip label={p.dir} col={p.dir==="做多"?T.up:T.gold} bg={p.dir==="做多"?T.fracBg:T.goldBg} />
            <Chip label={`風險 ${p.risk}`} col={riskCol(p.risk)} bg={riskBg(p.risk)} />
          </div>
        </div>
        <div style={{ textAlign:"right", flexShrink:0 }}>
          <div style={{ fontSize:9, color:T.dim }}>波動率</div>
          <div style={{ fontSize:14, fontWeight:800, color:T.gold, fontFamily:T.mono }}>{p.vol}</div>
        </div>
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:6, marginTop:10 }}>
        <div style={{ background:"#fef2f2", borderRadius:8, padding:"6px 10px", display:"flex", justifyContent:"space-between" }}>
          <span style={{ fontSize:10, color:T.down, fontWeight:600 }}>停損</span>
          <span style={{ fontSize:11, fontWeight:800, color:T.down, fontFamily:T.mono }}>{p.sl}</span>
        </div>
        <div style={{ background:T.fracBg, borderRadius:8, padding:"6px 10px", display:"flex", justifyContent:"space-between" }}>
          <span style={{ fontSize:10, color:T.frac, fontWeight:600 }}>目標</span>
          <span style={{ fontSize:11, fontWeight:800, color:T.frac, fontFamily:T.mono }}>{p.tp}</span>
        </div>
      </div>
      {expanded && (
        <div style={{ marginTop:12, borderTop:`1px solid ${T.border}`, paddingTop:12 }}>
          <p style={{ fontSize:12, color:T.sec, lineHeight:1.8, margin:"0 0 10px" }}>{p.note}</p>
          <div style={{ display:"flex", gap:5, flexWrap:"wrap" }}>{p.tags.map(t=><Chip key={t} label={t} col={T.day} bg={T.dayBg}/>)}</div>
        </div>
      )}
    </div>
  );
}

function NightCard({ p, grade, expanded, onToggle }) {
  const gc = GRADE_META[grade];
  return (
    <div onClick={onToggle} style={{ background:T.white, border:`1.5px solid ${expanded?T.night:T.border}`, borderRadius:14, padding:16, cursor:"pointer", transition:"all 0.2s" }}>
      <div style={{ display:"flex", alignItems:"center", gap:12 }}>
        <div style={{ width:40, height:40, borderRadius:10, background:gc.bg, border:`1.5px solid ${gc.border}`, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
          <span style={{ fontSize:14, fontWeight:900, color:gc.col }}>{grade}</span>
        </div>
        <div style={{ flex:1, minWidth:0 }}>
          <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:5 }}>
            <span style={{ fontSize:14, fontWeight:900, color:T.text }}>{p.name}</span>
            <span style={{ fontSize:10, color:T.dim, fontFamily:T.mono }}>{p.code}</span>
          </div>
          <div style={{ display:"flex", gap:5, flexWrap:"wrap" }}>
            <Chip label={`風險 ${p.risk}`} col={riskCol(p.risk)} bg={riskBg(p.risk)} />
            <Chip label={p.entry} col={T.night} bg={T.nightBg} />
          </div>
        </div>
        <div style={{ textAlign:"center", flexShrink:0 }}>
          <div style={{ fontSize:9, color:T.dim, marginBottom:2 }}>開高率</div>
          <div style={{ fontSize:20, fontWeight:900, color:T.night, fontFamily:T.mono, lineHeight:1 }}>{p.gapProb}%</div>
        </div>
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:6, marginTop:10 }}>
        <div style={{ background:"#fef2f2", borderRadius:8, padding:"6px 10px", display:"flex", justifyContent:"space-between" }}>
          <span style={{ fontSize:10, color:T.down, fontWeight:600 }}>停損</span>
          <span style={{ fontSize:11, fontWeight:800, color:T.down, fontFamily:T.mono }}>{p.sl}</span>
        </div>
        <div style={{ background:T.fracBg, borderRadius:8, padding:"6px 10px", display:"flex", justifyContent:"space-between" }}>
          <span style={{ fontSize:10, color:T.frac, fontWeight:600 }}>目標</span>
          <span style={{ fontSize:11, fontWeight:800, color:T.frac, fontFamily:T.mono }}>{p.tp}</span>
        </div>
      </div>
      {expanded && (
        <div style={{ marginTop:12, borderTop:`1px solid ${T.border}`, paddingTop:12 }}>
          <p style={{ fontSize:12, color:T.sec, lineHeight:1.8, margin:"0 0 10px" }}>{p.note}</p>
          <div style={{ display:"flex", gap:5, flexWrap:"wrap" }}>{p.tags.map(t=><Chip key={t} label={t} col={T.night} bg={T.nightBg}/>)}</div>
        </div>
      )}
    </div>
  );
}

function FracCard({ p, grade, expanded, onToggle }) {
  const gc = GRADE_META[grade];
  return (
    <div onClick={onToggle} style={{ background:T.white, border:`1.5px solid ${expanded?T.frac:T.border}`, borderRadius:14, padding:16, cursor:"pointer", transition:"all 0.2s" }}>
      <div style={{ display:"flex", alignItems:"center", gap:12 }}>
        <div style={{ width:40, height:40, borderRadius:10, background:gc.bg, border:`1.5px solid ${gc.border}`, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
          <span style={{ fontSize:14, fontWeight:900, color:gc.col }}>{grade}</span>
        </div>
        <div style={{ flex:1, minWidth:0 }}>
          <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:5 }}>
            <span style={{ fontSize:14, fontWeight:900, color:T.text }}>{p.name}</span>
            <span style={{ fontSize:10, color:T.dim, fontFamily:T.mono }}>{p.code}</span>
          </div>
          <div style={{ display:"flex", gap:5, flexWrap:"wrap" }}>
            <Chip label={p.val} col={valCol(p.val)} bg={valBg(p.val)} />
            <span style={{ fontSize:11, color:T.dim }}>殖利率 {p.yield_}</span>
          </div>
        </div>
        <div style={{ textAlign:"right", flexShrink:0 }}>
          <div style={{ fontSize:9, color:T.dim, marginBottom:2 }}>月投入</div>
          <div style={{ fontSize:14, fontWeight:800, color:T.frac, fontFamily:T.mono }}>{p.monthly.toLocaleString()}</div>
        </div>
      </div>
      <div style={{ marginTop:10, background:T.fracBg, borderRadius:8, padding:"7px 12px", fontSize:11, color:T.frac, fontWeight:600 }}>📅 {p.plan}</div>
      {expanded && (
        <div style={{ marginTop:12, borderTop:`1px solid ${T.border}`, paddingTop:12 }}>
          <p style={{ fontSize:12, color:T.sec, lineHeight:1.8, margin:"0 0 10px" }}>{p.note}</p>
          <div style={{ display:"flex", gap:5, flexWrap:"wrap" }}>{p.tags.map(t=><Chip key={t} label={t} col={T.frac} bg={T.fracBg}/>)}</div>
        </div>
      )}
    </div>
  );
}

// ── AI STOCK ANALYZER ──────────────────────────────────────────────────────────

const SYSTEM_PROMPT = `你是一位專業的台股分析師，擁有豐富的當沖、波段與長線投資經驗。
使用者會提供台股股票代號與即時報價資訊，請根據這些數據提供結構化分析。

【極重要】你的回應必須且只能是一個合法的 JSON 物件。不能有任何前言、後記、markdown格式。
直接從 { 開始，到 } 結束。

請使用以下格式：
{
  "name": "公司名稱",
  "code": "股票代號",
  "sector": "產業別",
  "summary": "一句話總結（20字內）",
  "grade": "A",
  "direction": "做多",
  "risk": "中",
  "dayTrade": {
    "suitable": true,
    "reason": "當沖適合度說明（50字內）",
    "sl": "參考停損價位",
    "tp": "參考目標價位",
    "vol": "預估波動率"
  },
  "swing": {
    "outlook": "多",
    "reason": "波段操作說明（60字內）",
    "support": "支撐位",
    "resistance": "壓力位"
  },
  "longTerm": {
    "rating": "推薦",
    "reason": "長線投資觀點（60字內）",
    "valuation": "合理",
    "yield": "預估殖利率"
  },
  "catalysts": ["催化劑1", "催化劑2", "催化劑3"],
  "risks": ["風險因子1", "風險因子2"],
  "aiNote": "AI綜合評語（100字內）"
}`;

function QuoteBar({ quote }) {
  if (!quote) return null;
  const up = quote.change >= 0;
  return (
    <div style={{ background: up ? T.fracBg : "#fef2f2", border:`1px solid ${up?T.frac:T.down}25`, borderRadius:10, padding:"10px 14px", marginBottom:12, display:"flex", gap:16, flexWrap:"wrap", alignItems:"center" }}>
      <div>
        <div style={{ fontSize:9, color:T.dim, marginBottom:2 }}>即時股價</div>
        <div style={{ fontSize:22, fontWeight:900, color:up?T.frac:T.down, fontFamily:T.mono }}>{quote.price}</div>
      </div>
      {quote.changePct && <div>
        <div style={{ fontSize:9, color:T.dim, marginBottom:2 }}>漲跌幅</div>
        <div style={{ fontSize:16, fontWeight:800, color:up?T.frac:T.down, fontFamily:T.mono }}>{up?"+":""}{quote.changePct}</div>
      </div>}
      {quote.volume && <div>
        <div style={{ fontSize:9, color:T.dim, marginBottom:2 }}>成交量(張)</div>
        <div style={{ fontSize:13, fontWeight:700, color:T.text, fontFamily:T.mono }}>{Number(quote.volume).toLocaleString()}</div>
      </div>}
      {quote.high && <div>
        <div style={{ fontSize:9, color:T.dim, marginBottom:2 }}>今日高/低</div>
        <div style={{ fontSize:12, fontWeight:700, color:T.text, fontFamily:T.mono }}>{quote.high} / {quote.low}</div>
      </div>}
      <div style={{ marginLeft:"auto", fontSize:10, color:T.dim }}>Fugle 即時報價</div>
    </div>
  );
}

function AnalysisResult({ data }) {
  if (!data) return null;
  const gc = { A:T.day, B:T.gold, C:T.sec }[data.grade] || T.sec;
  const gb = { A:T.dayBg, B:T.goldBg, C:"#f3f4f6" }[data.grade] || "#f3f4f6";
  return (
    <div style={{ marginTop:16, display:"flex", flexDirection:"column", gap:10 }}>
      <div style={{ background:T.white, border:`1.5px solid ${gc}30`, borderRadius:14, padding:16 }}>
        <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:12 }}>
          <div style={{ width:48, height:48, borderRadius:12, background:gb, border:`2px solid ${gc}40`, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center" }}>
            <span style={{ fontSize:16, fontWeight:900, color:gc, lineHeight:1 }}>{data.grade}</span>
            <span style={{ fontSize:8, color:gc, opacity:.7 }}>GRADE</span>
          </div>
          <div style={{ flex:1 }}>
            <div style={{ display:"flex", alignItems:"baseline", gap:8 }}>
              <span style={{ fontSize:18, fontWeight:900, color:T.text }}>{data.name}</span>
              <span style={{ fontSize:11, color:T.dim, fontFamily:T.mono }}>{data.code}</span>
            </div>
            <div style={{ fontSize:12, color:T.sec, marginTop:2 }}>{data.sector}</div>
          </div>
          <Chip label={data.direction} col={data.direction==="做多"?T.up:data.direction==="做空"?T.down:T.gold} bg={data.direction==="做多"?T.fracBg:data.direction==="做空"?"#fef2f2":T.goldBg} />
        </div>
        <div style={{ background:T.aiBg, border:`1px solid ${T.aiBorder}`, borderRadius:8, padding:"8px 12px", fontSize:12, color:"#0369a1", fontWeight:600 }}>💡 {data.summary}</div>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:8 }}>
        <div style={{ background:T.white, border:`1px solid ${T.border}`, borderRadius:12, padding:12 }}>
          <div style={{ fontSize:10, fontWeight:700, color:T.day, marginBottom:6 }}>⚡ 當沖</div>
          <div style={{ fontSize:11, fontWeight:800, color:data.dayTrade.suitable?T.up:T.down, marginBottom:4 }}>{data.dayTrade.suitable?"✓ 適合":"✗ 不宜"}</div>
          <div style={{ fontSize:10, color:T.sec, lineHeight:1.6, marginBottom:6 }}>{data.dayTrade.reason}</div>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:4 }}>
            <div style={{ background:"#fef2f2", borderRadius:6, padding:"4px 6px", textAlign:"center" }}>
              <div style={{ fontSize:8, color:T.down }}>停損</div>
              <div style={{ fontSize:10, fontWeight:800, color:T.down, fontFamily:T.mono }}>{data.dayTrade.sl}</div>
            </div>
            <div style={{ background:T.fracBg, borderRadius:6, padding:"4px 6px", textAlign:"center" }}>
              <div style={{ fontSize:8, color:T.frac }}>目標</div>
              <div style={{ fontSize:10, fontWeight:800, color:T.frac, fontFamily:T.mono }}>{data.dayTrade.tp}</div>
            </div>
          </div>
        </div>
        <div style={{ background:T.white, border:`1px solid ${T.border}`, borderRadius:12, padding:12 }}>
          <div style={{ fontSize:10, fontWeight:700, color:T.night, marginBottom:6 }}>📈 波段</div>
          <div style={{ fontSize:11, fontWeight:800, color:data.swing.outlook==="多"?T.up:data.swing.outlook==="空"?T.down:T.gold, marginBottom:4 }}>
            {data.swing.outlook==="多"?"▲ 偏多":data.swing.outlook==="空"?"▼ 偏空":"◆ 中性"}
          </div>
          <div style={{ fontSize:10, color:T.sec, lineHeight:1.6, marginBottom:6 }}>{data.swing.reason}</div>
          <div style={{ fontSize:10, color:T.dim }}>支撐 <span style={{ fontWeight:700, color:T.up, fontFamily:T.mono }}>{data.swing.support}</span></div>
          <div style={{ fontSize:10, color:T.dim }}>壓力 <span style={{ fontWeight:700, color:T.down, fontFamily:T.mono }}>{data.swing.resistance}</span></div>
        </div>
        <div style={{ background:T.white, border:`1px solid ${T.border}`, borderRadius:12, padding:12 }}>
          <div style={{ fontSize:10, fontWeight:700, color:T.frac, marginBottom:6 }}>🌱 長線</div>
          <div style={{ fontSize:11, fontWeight:800, color:data.longTerm.rating==="推薦"?T.up:data.longTerm.rating==="不推薦"?T.down:T.gold, marginBottom:4 }}>{data.longTerm.rating}</div>
          <div style={{ fontSize:10, color:T.sec, lineHeight:1.6, marginBottom:6 }}>{data.longTerm.reason}</div>
          <div style={{ fontSize:10, color:T.dim }}>估值 <span style={{ fontWeight:700, color:valCol(data.longTerm.valuation) }}>{data.longTerm.valuation}</span></div>
          <div style={{ fontSize:10, color:T.dim }}>殖利率 <span style={{ fontWeight:700, color:T.frac, fontFamily:T.mono }}>{data.longTerm.yield}</span></div>
        </div>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8 }}>
        <div style={{ background:T.fracBg, border:"1px solid #a7f3d0", borderRadius:12, padding:12 }}>
          <div style={{ fontSize:10, fontWeight:700, color:T.frac, marginBottom:8 }}>🚀 催化劑</div>
          {data.catalysts.map((c,i)=>(
            <div key={i} style={{ display:"flex", gap:6, marginBottom:4 }}>
              <span style={{ fontSize:10, color:T.frac, fontWeight:700 }}>+</span>
              <span style={{ fontSize:11, color:"#065f46", lineHeight:1.5 }}>{c}</span>
            </div>
          ))}
        </div>
        <div style={{ background:"#fef2f2", border:"1px solid #fecaca", borderRadius:12, padding:12 }}>
          <div style={{ fontSize:10, fontWeight:700, color:T.down, marginBottom:8 }}>⚠️ 風險</div>
          {data.risks.map((r,i)=>(
            <div key={i} style={{ display:"flex", gap:6, marginBottom:4 }}>
              <span style={{ fontSize:10, color:T.down, fontWeight:700 }}>−</span>
              <span style={{ fontSize:11, color:"#7f1d1d", lineHeight:1.5 }}>{r}</span>
            </div>
          ))}
        </div>
      </div>

      <div style={{ background:"linear-gradient(135deg,#f0f9ff,#e0f2fe)", border:`1px solid ${T.aiBorder}`, borderRadius:12, padding:14 }}>
        <div style={{ display:"flex", gap:8 }}>
          <div style={{ width:28, height:28, borderRadius:8, background:T.ai, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
            <span style={{ fontSize:13 }}>🤖</span>
          </div>
          <div>
            <div style={{ fontSize:10, fontWeight:700, color:T.ai, marginBottom:4 }}>AI 綜合評語</div>
            <p style={{ fontSize:12, color:"#0c4a6e", lineHeight:1.8, margin:0 }}>{data.aiNote}</p>
          </div>
        </div>
      </div>
      <div style={{ fontSize:10, color:T.dim, lineHeight:1.6 }}>⚠️ 以上分析由 AI 生成，僅供參考，不構成投資建議。</div>
    </div>
  );
}

function StockAnalyzer() {
  const [input, setInput]   = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [quote, setQuote]   = useState(null);
  const [error, setError]   = useState("");
  const [history, setHistory] = useState([]);
  const inputRef = useRef(null);

  const analyze = async (code) => {
    const trimmed = (code || input).trim();
    if (!trimmed) return;
    if (!/^\d{4,6}$/.test(trimmed)) { setError("請輸入正確的股票代號（如 2330、0050、00878）"); return; }
    setError(""); setLoading(true); setResult(null); setQuote(null);

    try {
      // 1. 抓 Fugle 即時報價
      const liveQuote = await fetchFugleQuote(trimmed);
      setQuote(liveQuote);

      // 2. 組 prompt（含即時價格）
      const priceInfo = liveQuote
        ? `即時股價：${liveQuote.price} 元，漲跌幅：${liveQuote.changePct || "N/A"}，成交量：${liveQuote.volume || "N/A"} 張，今日高：${liveQuote.high || "N/A"}，今日低：${liveQuote.low || "N/A"}`
        : "（無法取得即時報價，請依訓練資料分析）";

      const text = await callClaude(
        [{ role:"user", content:`請分析台股代號 ${trimmed}。${priceInfo}` }],
        SYSTEM_PROMPT
      );
      const parsed = parseAnalysis(text);
      if (!parsed || !parsed.name || !parsed.dayTrade || !parsed.swing || !parsed.longTerm)
        throw new Error("回傳資料不完整，請再試一次");
      setResult(parsed);
      setHistory(prev => [{ code:trimmed, name:parsed.name, grade:parsed.grade }, ...prev.filter(h=>h.code!==trimmed)].slice(0,6));
    } catch (e) {
      setError(`分析失敗：${e.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ margin:"20px 16px 0" }}>
      <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:14 }}>
        <div style={{ width:32, height:32, borderRadius:8, background:T.aiBg, border:`1.5px solid ${T.aiBorder}`, display:"flex", alignItems:"center", justifyContent:"center" }}>
          <span style={{ fontSize:16 }}>🔍</span>
        </div>
        <div>
          <div style={{ fontSize:13, fontWeight:800, color:T.ai }}>AI 個股即時分析</div>
          <div style={{ fontSize:11, color:T.dim }}>輸入台股代號，抓取即時報價並生成 AI 三維度分析</div>
        </div>
      </div>

      <div style={{ display:"flex", gap:8, marginBottom:10 }}>
        <input
          ref={inputRef} value={input}
          onChange={e=>setInput(e.target.value)}
          onKeyDown={e=>e.key==="Enter"&&analyze()}
          placeholder="輸入股票代號，例如 2330"
          style={{ flex:1, padding:"12px 16px", borderRadius:12, border:`1.5px solid ${error?T.down:T.border}`, fontSize:14, fontFamily:T.mono, fontWeight:700, color:T.text, background:T.white, outline:"none", boxSizing:"border-box" }}
        />
        <button
          onClick={()=>analyze()} disabled={loading}
          style={{ padding:"12px 20px", borderRadius:12, border:"none", cursor:loading?"not-allowed":"pointer", background:loading?T.dim:T.ai, color:"#fff", fontSize:13, fontWeight:800, minWidth:72 }}
        >
          {loading ? <span style={{ animation:"spin 1s linear infinite", display:"inline-block" }}>⟳</span> : "分析"}
        </button>
      </div>

      {history.length > 0 && (
        <div style={{ display:"flex", gap:6, flexWrap:"wrap", marginBottom:4 }}>
          <span style={{ fontSize:10, color:T.dim, alignSelf:"center" }}>最近：</span>
          {history.map(h=>(
            <button key={h.code} onClick={()=>{setInput(h.code);analyze(h.code);}}
              style={{ fontSize:10, padding:"3px 10px", borderRadius:20, border:`1px solid ${T.border}`, background:T.white, cursor:"pointer", color:T.sec, fontWeight:600 }}>
              {h.code} {h.name}
            </button>
          ))}
        </div>
      )}

      {error && <div style={{ marginTop:8, padding:"8px 12px", background:"#fef2f2", border:"1px solid #fecaca", borderRadius:8, fontSize:12, color:T.down }}>{error}</div>}

      {loading && (
        <div style={{ marginTop:16, display:"flex", flexDirection:"column", gap:10 }}>
          {[80,120,60].map((h,i)=>(
            <div key={i} style={{ height:h, borderRadius:12, background:"linear-gradient(90deg,#f3f4f6 25%,#e5e7eb 50%,#f3f4f6 75%)", backgroundSize:"200% 100%", animation:"shimmer 1.5s infinite" }} />
          ))}
          <div style={{ textAlign:"center", fontSize:12, color:T.dim }}>🤖 AI 正在結合即時股價分析中…</div>
        </div>
      )}

      {!loading && quote && <QuoteBar quote={quote} />}
      {!loading && result && <AnalysisResult data={result} />}
    </div>
  );
}

// ── MAIN APP ───────────────────────────────────────────────────────────────────

export default function App() {
  const [tab, setTab] = useState("day");
  const [exp, setExp] = useState(null);
  const toggle = id => setExp(exp===id?null:id);

  const tabs = [
    { id:"day",    label:"當沖",    col:T.day,   icon:"⚡" },
    { id:"night",  label:"隔日沖",  col:T.night, icon:"🌙" },
    { id:"frac",   label:"零股",    col:T.frac,  icon:"🌱" },
    { id:"search", label:"個股查詢", col:T.ai,   icon:"🔍" },
  ];

  const DATA = tab==="day" ? DAY_DATA : tab==="night" ? NIGHT_DATA : FRAC_DATA;

  const renderCard = (p, grade) => {
    const key = `${tab}-${grade}-${p.code}`;
    const isExp = exp===key;
    const t_ = ()=>toggle(key);
    if (tab==="day")   return <DayCard   key={key} p={p} grade={grade} expanded={isExp} onToggle={t_}/>;
    if (tab==="night") return <NightCard key={key} p={p} grade={grade} expanded={isExp} onToggle={t_}/>;
    return                    <FracCard  key={key} p={p} grade={grade} expanded={isExp} onToggle={t_}/>;
  };

  return (
    <div style={{ background:T.bg, minHeight:"100vh", fontFamily:"'Noto Sans TC','PingFang TC',sans-serif", paddingBottom:48 }}>

      {/* HEADER */}
      <div style={{ background:T.white, borderBottom:`1px solid ${T.border}`, padding:"16px 18px 0", position:"sticky", top:0, zIndex:10 }}>
        <div style={{ marginBottom:12 }}>
          <div style={{ fontSize:10, color:T.dim, letterSpacing:"0.15em", fontWeight:700, marginBottom:3 }}>AI TRADING ANALYTICS · 2026/05/15</div>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
            <h1 style={{ margin:0, fontSize:19, fontWeight:900, color:T.text }}>台股每日操盤分析</h1>
            <div style={{ display:"flex", gap:6, alignItems:"center" }}>
              <div style={{ width:6, height:6, borderRadius:"50%", background:T.frac, animation:"blink 2s infinite" }} />
              <span style={{ fontSize:11, color:T.dim }}>Fugle 即時串接</span>
            </div>
          </div>
        </div>

        <div style={{ display:"flex", gap:6, marginBottom:12, overflowX:"auto", scrollbarWidth:"none" }}>
          {[
            { l:"台股", v:"41,172", d:"▼579", up:false },
            { l:"道瓊", v:"+0.81%", up:true },
            { l:"費半", v:"+0.40%", up:true },
            { l:"NVDA", v:"+4.28%", up:true },
            { l:"TSM ADR", v:"+4.21%", up:true },
          ].map(m=>(
            <div key={m.l} style={{ background:T.bg, borderRadius:8, padding:"4px 10px", display:"flex", gap:6, alignItems:"center", flexShrink:0 }}>
              <span style={{ fontSize:10, color:T.sec }}>{m.l}</span>
              <span style={{ fontSize:11, fontWeight:700, color:m.up?T.up:T.down, fontFamily:T.mono }}>{m.v}</span>
              {m.d && <span style={{ fontSize:10, color:T.down, fontFamily:T.mono }}>{m.d}</span>}
            </div>
          ))}
        </div>

        <div style={{ display:"flex", gap:4 }}>
          {tabs.map(t=>(
            <button key={t.id} onClick={()=>{setTab(t.id);setExp(null);}}
              style={{ flex:1, padding:"9px 0 8px", borderRadius:10, border:"none", fontSize:12, fontWeight:800, cursor:"pointer", transition:"all 0.2s",
                background:tab===t.id?t.col:T.bg, color:tab===t.id?"#fff":T.sec }}>
              <span style={{ display:"block", fontSize:13, marginBottom:1 }}>{t.icon}</span>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* ALERT BANNER */}
      {tab !== "search" && (
        <div style={{ margin:"14px 16px 0" }}>
          <div style={{ background:"#fffbeb", border:"1px solid #f59e0b40", borderRadius:12, padding:"10px 14px", fontSize:12, color:"#92400e", display:"flex", gap:8 }}>
            <span>⚡</span>
            <span><b>今日行情：</b>台股開高42,408點創歷史新高後急殺，終場跌579點收41,172點。大立光智慧眼鏡題材引爆，本週3度漲停。振幅2.48%，操作難度高，請嚴守停損。</span>
          </div>
        </div>
      )}

      {/* SEARCH TAB */}
      {tab === "search" && <StockAnalyzer />}

      {/* GRADE SECTIONS */}
      {tab !== "search" && (
        <div style={{ padding:"0 16px" }}>
          {["A","B","C"].map(grade=>(
            <div key={grade}>
              <GradeHeader grade={grade} count={DATA[grade].length} />
              <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(160px, 1fr))", gap:8 }}>
                {DATA[grade].map(p=>renderCard(p,grade))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* LEGEND */}
      {tab !== "search" && (
        <div style={{ margin:"20px 16px 0", background:T.white, border:`1px solid ${T.border}`, borderRadius:12, padding:"12px 16px" }}>
          <div style={{ fontSize:11, color:T.dim, marginBottom:8, fontWeight:700 }}>評級說明</div>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:8 }}>
            {["A","B","C"].map(g=>{
              const m=GRADE_META[g];
              return (
                <div key={g} style={{ background:m.bg, border:`1px solid ${m.border}`, borderRadius:8, padding:"8px 10px" }}>
                  <div style={{ fontSize:13, fontWeight:900, color:m.col, marginBottom:2 }}>{g} 級</div>
                  <div style={{ fontSize:10, color:m.col, opacity:0.8 }}>{m.sub}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div style={{ padding:"12px 16px 0", fontSize:11, color:T.dim, lineHeight:1.7 }}>
        ⚠ 以上分析由 AI 綜合市場資訊自動生成，僅供參考，不構成任何投資建議。股市投資有風險，請依個人財務狀況審慎評估。
      </div>

      <style>{`
        @keyframes blink   { 0%,100%{opacity:1} 50%{opacity:0.2} }
        @keyframes spin    { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        @keyframes shimmer { 0%{background-position:200% 0} 100%{background-position:-200% 0} }
        * { box-sizing:border-box }
        ::-webkit-scrollbar { display:none }
        button:hover { opacity:0.88 }
      `}</style>
    </div>
  );
}

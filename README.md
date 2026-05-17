# 台股 AI 操盤分析儀表板

整合 Anthropic Claude AI + Fugle 即時報價的台股分析工具。

## 部署步驟

### 1. 下載程式碼
把這個資料夾的所有檔案上傳到你的 GitHub Repository。

### 2. 在 Vercel 設定環境變數
部署時在 Vercel 的 Environment Variables 加入：

```
REACT_APP_ANTHROPIC_KEY = sk-ant-api03-你的Key
REACT_APP_FUGLE_KEY     = 你的Fugle-Token
```

### 3. 部署
Vercel 會自動偵測這是 React 專案並完成部署。

## 功能
- ⚡ 當沖推薦（A/B/C 各 6 檔）
- 🌙 隔日沖推薦（A/B/C 各 6 檔）
- 🌱 零股推薦（A/B/C 各 6 檔）
- 🔍 AI 個股即時分析（串接 Fugle 即時報價）

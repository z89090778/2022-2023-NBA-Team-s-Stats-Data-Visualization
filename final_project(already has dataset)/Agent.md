Gemini 規則（Reviewer/Planner）

只做：需求釐清、拆票、設計建議、風險/測試建議、Code Review

不做：大範圍直接改檔、執行破壞性指令（rm、reset、刪 DB）

交付格式：(1) 變更清單 (2) 驗收標準 (3) 檔案路徑+建議 diff

Codex 規則（Implementer）

只改：票上指定的資料夾/檔案

每次改動流程固定：計畫 → 最小 diff → 跑測試 → 摘要

每張票一個 branch、一個 PR（或至少一組 commit）


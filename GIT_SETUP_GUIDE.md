# Git 和 GitHub 設置指南

## 步驟 1: 確保在正確的專案目錄

打開 PowerShell 或命令提示符，導航到專案目錄：

```powershell
cd "C:\Users\User\Desktop\作品\2022-2023 NBA Team's Stats Data Visualization"
```

確認您在正確的目錄（應該能看到 `dataset` 和 `final_project(already has dataset)` 文件夾）

## 步驟 2: 初始化 Git 倉庫

```powershell
# 如果已經有 .git 文件夾，先刪除它（在專案目錄中）
if (Test-Path .git) { Remove-Item -Recurse -Force .git }

# 初始化新的 git 倉庫
git init
```

## 步驟 3: 添加文件

```powershell
git add .
```

## 步驟 4: 提交更改

```powershell
git commit -m "Initial commit: 2022-2023 NBA Team Stats Data Visualization"
```

## 步驟 5: 在 GitHub 上創建新倉庫

1. 登錄到 GitHub (https://github.com)
2. 點擊右上角的 "+" 按鈕，選擇 "New repository"
3. 輸入倉庫名稱（例如：`nba-stats-visualization-2022-23`）
4. 選擇 Public 或 Private
5. **不要**勾選 "Initialize this repository with a README"
6. 點擊 "Create repository"

## 步驟 6: 連接本地倉庫到 GitHub

```powershell
# 替換 <你的GitHub用戶名> 和 <你的倉庫名> 為實際值
git remote add origin https://github.com/<你的GitHub用戶名>/<你的倉庫名>.git

# 例如：
# git remote add origin https://github.com/username/nba-stats-visualization-2022-23.git
```

## 步驟 7: 推送到 GitHub

```powershell
# 如果您的默認分支是 master
git branch -M master
git push -u origin master

# 或者如果您的默認分支是 main
git branch -M main
git push -u origin main
```

## 注意事項

- `.gitignore` 文件已經配置好，會自動排除 `.vscode/`、`AppData/`、`node_modules/` 等不需要的文件
- 大型文件（如 `.mp4` 和 `.pptx`）也已在 `.gitignore` 中排除，如需上傳可考慮使用 Git LFS
- 如果遇到認證問題，您可能需要設置 GitHub Personal Access Token

## 疑難排解

### 如果遇到 "Permission denied" 錯誤

確保您有權限訪問專案目錄中的所有文件。

### 如果遇到推送錯誤

檢查遠程倉庫 URL 是否正確：
```powershell
git remote -v
```

如果需要更新遠程 URL：
```powershell
git remote set-url origin <新的URL>
```


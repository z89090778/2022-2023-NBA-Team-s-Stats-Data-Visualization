# 設置 Git 倉庫並準備推送到 GitHub

Write-Host "正在設置 Git 倉庫..." -ForegroundColor Green

# 檢查當前目錄是否為專案目錄
$hasDataset = Test-Path ".\dataset" -PathType Container
$hasFinalProject = Test-Path ".\final_project(already has dataset)" -PathType Container

if (-not $hasDataset -or -not $hasFinalProject) {
    Write-Host "錯誤：未在專案根目錄執行此腳本" -ForegroundColor Red
    Write-Host "請確保在包含 'dataset' 和 'final_project(already has dataset)' 的目錄中執行" -ForegroundColor Yellow
    exit 1
}

# 檢查是否已有 git 倉庫
if (Test-Path ".git" -PathType Container) {
    Write-Host "Git 倉庫已存在，重新初始化..." -ForegroundColor Yellow
    Remove-Item -Path ".git" -Recurse -Force
}

# 初始化 git 倉庫
git init
Write-Host "Git 倉庫初始化完成" -ForegroundColor Green

# 添加所有文件（.gitignore 會自動排除不需要的文件）
git add .
Write-Host "文件已添加到暫存區" -ForegroundColor Green

# 顯示狀態
Write-Host "`n當前 Git 狀態：" -ForegroundColor Cyan
git status --short

Write-Host "`n下一步：" -ForegroundColor Yellow
Write-Host "1. 提交更改：git commit -m 'Initial commit'" -ForegroundColor White
Write-Host "2. 在 GitHub 上創建新倉庫" -ForegroundColor White
Write-Host "3. 添加遠程倉庫：git remote add origin <你的 GitHub 倉庫 URL>" -ForegroundColor White
Write-Host "4. 推送到 GitHub：git push -u origin master" -ForegroundColor White

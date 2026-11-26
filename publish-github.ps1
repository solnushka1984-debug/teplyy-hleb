# =====================================================================
#  Автоматическая публикация сайта на GitHub Pages (бесплатно).
#  Что делает: создаёт репозиторий на компьютере (git init), собирает
#  снимок файлов (commit) и загружает их на GitHub (push).
#  Ничего не удаляет и не перезаписывает на GitHub без твоего ввода.
#
#  Запуск: двойной щелчок по publish-github.bat
#  Перед первым запуском нужен Git (см. строку "Установка Git" ниже)
#  и созданный на github.com пустой репозиторий (README.md, раздел 9).
# =====================================================================

param(
  [string]$RepoUrl = ""      # можно запустить с адресом: .\publish-github.ps1 -RepoUrl https://github.com/ivan/teplyy-hleb.git
)

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $root

Write-Host ""
Write-Host "  Публикация сайта: $root" -ForegroundColor Cyan
Write-Host ""

# ---------- шаг 1. есть ли Git ----------
$git = Get-Command git -ErrorAction SilentlyContinue
if (-not $git) {
  Write-Host "  [1/5] Git НЕ установлен." -ForegroundColor Red
  Write-Host ""
  Write-Host "  Установи его бесплатно - выполни в PowerShell (Пуск -> PowerShell):" -ForegroundColor Yellow
  Write-Host "      winget install --id Git.Git -e --source winget"
  Write-Host "  или скачай установщик с https://git-scm.com/download/win (везде жми Next)."
  Write-Host ""
  Write-Host "  После установки ЗАКРОЙ и снова открой PowerShell, потом запусти publish-github.bat" -ForegroundColor Yellow
  Write-Host ""
  exit 1
}
Write-Host "  [1/5] Git найден: " -NoNewline; Write-Host (& git --version) -ForegroundColor Green

# ---------- шаг 2. есть ли репозиторий ----------
if (-not (Test-Path (Join-Path $root ".git"))) {
  & git init -b main 2>$null | Out-Null
  if (-not (Test-Path (Join-Path $root ".git"))) { & git init | Out-Null; & git branch -M main | Out-Null }
  Write-Host "  [2/5] Создан пустой репозиторий (git init) на ветке main." -ForegroundColor Green
} else {
  Write-Host "  [2/5] Репозиторий уже был - ничего не создаю." -ForegroundColor DarkGreen
  & git branch -M main 2>$null | Out-Null
}

# ---------- шаг 3. кем подписывать (имя и e-mail) ----------
$haveName  = (& git config --get user.name  2>$null)
$haveEmail = (& git config --get user.email 2>$null)
if (-not $haveName -or -not $haveEmail) {
  Write-Host ""
  Write-Host "  [3/5] Git должен знать, кто автор изменений." -ForegroundColor Cyan
  $whoName  = Read-Host "  Твоё имя (например Evgeniya)"
  $whoEmail = Read-Host "  Твой e-mail (как на github.com)"
  & git config --global user.name  $whoName
  & git config --global user.email $whoEmail
  Write-Host "  Записано." -ForegroundColor Green
} else {
  Write-Host "  [3/5] Автор уже настроен: $haveName <$haveEmail>" -ForegroundColor Green
}

# ---------- шаг 4. снимок изменений ----------
& git add -A
$status = (& git status --porcelain 2>$null)
if ($status) {
  $count = ($status | Measure-Object).Count
  & git commit -m "Сайт-визитка пекарни: обновлением от $(Get-Date -Format 'dd.MM.yyyy HH:mm')" | Out-Null
  Write-Host "  [4/5] Записано изменений файлов: $count" -ForegroundColor Green
} else {
  Write-Host "  [4/5] Новых изменений нет - всё уже записано." -ForegroundColor DarkGreen
}

# ---------- шаг 5. адрес репозитория и загрузка ----------
if (-not $RepoUrl) {
  Write-Host ""
  Write-Host "  [5/5] Вставь адрес репозитория с github.com - он выглядит так:" -ForegroundColor Cyan
  Write-Host "        https://github.com/ТВОЙ_ЛОГИН/teplyy-hleb.git"
  $RepoUrl = Read-Host "  Адрес (или Enter - выйти)"
}
if ([string]::IsNullOrWhiteSpace($RepoUrl)) {
  Write-Host "  Выход без загрузки. Адрес должен быть, например https://github.com/login/repo.git" -ForegroundColor Yellow
  exit 1
}

$remote = & git remote get-url origin 2>$null
if ($remote) {
  & git remote set-url origin $RepoUrl
  Write-Host "  Адрес origin обновлён." -ForegroundColor DarkGreen
} else {
  & git remote add origin $RepoUrl
  Write-Host "  Адрес origin добавлен." -ForegroundColor Green
}

Write-Host ""
Write-Host "  Загружаю на GitHub (git push)..." -ForegroundColor Cyan
Write-Host "  Если GitHub попросит войти - откроется окно браузера, подтверди." -ForegroundColor DarkGray
Write-Host "  Если попросит Password - нужен токен, см. README.md раздел 9, пункт 'Просит пароль'." -ForegroundColor DarkGray
& git push -u origin main

if ($LASTEXITCODE -eq 0) {
  $pagesUrl = $RepoUrl -replace '\.git$', '' -replace 'github\.com/', 'github.io/'
  # https://github.com/LOGIN/REPO  ->  https://LOGIN.github.io/REPO/
  if ($pagesUrl -match '^(https://github\.com)/(?<u>[^/]+)/(?<r>[^/]+)$') {
    $pagesUrl = "https://" + $matches['u'] + ".github.io/" + $matches['r'] + "/"
  }
  Write-Host ""
  Write-Host "  ГОТОВО! Файлы на GitHub." -ForegroundColor Green
  Write-Host ""
  Write-Host "  Последний шаг (один раз, в браузере):" -ForegroundColor Yellow
  Write-Host "   1) открой страницу своего репозитория"
  Write-Host "   2) Settings -> слева 'Pages'"
  Write-Host "   3) Source: 'Deploy from a branch'; Branch: 'main' и '/ (root)'; Press Save"
  Write-Host "   4) подожди 1-3 минуты и открой:"
  Write-Host "      $pagesUrl" -ForegroundColor Cyan
  Write-Host ""
  Write-Host "  После правок текстов просто запускай publish-github.bat ещё раз." -ForegroundColor DarkGray
  Write-Host ""
} else {
  Write-Host ""
  Write-Host "  Загрузка не получилась (код $LASTEXITCODE). Частые причины:" -ForegroundColor Red
  Write-Host "   - неверный адрес репозитория или его ещё нет на github.com"
  Write-Host "   - не вставлен токен вместо пароля (README.md, раздел 9)"
  Write-Host "   - нет интернета / антивирус блокирует"
  Write-Host ""
  exit 1
}

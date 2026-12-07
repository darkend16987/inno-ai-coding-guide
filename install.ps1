# Install the team's Claude Code skills: careful-engineering (any project), project-scope (project
# kickoff survey + living SCOPE.md), inno-aec (INNO / CAD-BIM rules), contribute-lessons (turn your own project notes
# into anonymized lessons for this repo) + caveman (caveman, ultracave, megacave).
# ASCII only on purpose: Windows PowerShell 5.1 reads a BOM-less script as ANSI, and any
# non-ASCII character would break it.
#
# Usage (PowerShell):
#   irm https://darkend16987.github.io/inno-ai-coding-guide/install.ps1 | iex
#       -> installs every skill for this Windows user: %USERPROFILE%\.claude\skills\<name>
#   & ([scriptblock]::Create((irm https://darkend16987.github.io/inno-ai-coding-guide/install.ps1))) -Project
#       -> installs into the CURRENT folder's repo: .\.claude\skills\<name>
#   & ([scriptblock]::Create((irm https://darkend16987.github.io/inno-ai-coding-guide/install.ps1))) -Skill careful-engineering
#       -> installs only the named skill(s); comma-separate several: -Skill caveman,ultracave
#   & ([scriptblock]::Create((irm https://darkend16987.github.io/inno-ai-coding-guide/install.ps1))) -GlobalMemory
#       -> also copies starter\global\CLAUDE.md to %USERPROFILE%\.claude\CLAUDE.md when that file does not
#          exist yet; an existing one is never touched (the template goes next to it as CLAUDE.inno-guide.md)
#   .\install.ps1 -Dest D:\somewhere\skills      (custom target folder; the hook is skipped)
#
# The skill router hook (hooks\inno-skill-router.js) is installed by default so that EVERY session, in
# EVERY project, is reminded to use the right skill and told a few facts about the folder (no git yet,
# no AGENTS.md, SCOPE.md present, AutoCAD/Revit signs). It registers a SessionStart hook in
# settings.json (user: %USERPROFILE%\.claude\settings.json, -Project: .\.claude\settings.json). An
# existing settings.json is backed up first and never overwritten; invalid JSON is left alone.
#   -NoHook   -> skills only, no hook.      Needs Node 18+ on PATH to register the hook.
#   Undo:  node %USERPROFILE%\.claude\hooks\inno-skill-router.js --remove-hook %USERPROFILE%\.claude\settings.json
#   Pause: set the environment variable INNO_SKILL_ROUTER=off
#   -Source <folder> -> use a local checkout of this repo instead of downloading it (for testing).
param(
  [string]$Dest = "",
  [switch]$Project,
  [switch]$GlobalMemory,
  [switch]$NoHook,
  [string]$Source = "",
  [string[]]$Skill = @("careful-engineering", "project-scope", "inno-aec", "contribute-lessons", "caveman", "ultracave", "megacave"),
  [string]$Repo = "darkend16987/inno-ai-coding-guide",
  [string]$Branch = "main"
)
$ErrorActionPreference = "Stop"
$customDest = [bool]$Dest
if (-not $Dest) {
  if ($Project) { $Dest = Join-Path (Get-Location) ".claude\skills" }
  else { $Dest = Join-Path $HOME ".claude\skills" }
}
$tmp = Join-Path ([System.IO.Path]::GetTempPath()) ("ce-" + [guid]::NewGuid().ToString("N"))
New-Item -ItemType Directory -Force -Path $tmp | Out-Null
try {
  if ($Source) {
    if (-not (Test-Path (Join-Path $Source "skills"))) { throw "skills folder not found in -Source $Source" }
    $src = Get-Item -Path $Source
    Write-Host "Using local source $($src.FullName)"
  } else {
    $zip = Join-Path $tmp "src.zip"
    $url = "https://github.com/$Repo/archive/refs/heads/$Branch.zip"
    Write-Host "Downloading $url"
    [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
    Invoke-WebRequest -Uri $url -OutFile $zip -UseBasicParsing
    Expand-Archive -Path $zip -DestinationPath $tmp -Force
    $src = Get-ChildItem -Path $tmp -Directory | Where-Object { Test-Path (Join-Path $_.FullName "skills") } | Select-Object -First 1
    if (-not $src) { throw "skills folder not found in the downloaded archive" }
  }
  # Check every requested skill before touching the target, so a typo installs nothing.
  foreach ($name in $Skill) {
    if (-not (Test-Path (Join-Path $src.FullName "skills\$name\SKILL.md"))) { throw "skills\$name\SKILL.md not found in the downloaded archive" }
  }
  New-Item -ItemType Directory -Force -Path $Dest | Out-Null
  $stamp = Get-Date -Format "yyyyMMdd-HHmmss"
  # Backups go OUTSIDE $Dest, to a sibling folder "<Dest>-backup". Claude Code loads every folder under
  # skills\ that holds a SKILL.md, so a "<name>.bak-<stamp>" left there is loaded as a second copy of the
  # skill: extra description tokens every session and a chance the old copy is triggered instead.
  $backupRoot = $Dest.TrimEnd('\', '/') + "-backup"
  foreach ($name in $Skill) {
    # Earlier versions of this script left "<name>.bak-<stamp>" folders inside $Dest: move them out.
    $oldPattern = "^" + [regex]::Escape($name) + "\.bak-\d{8}-\d{6}$"
    foreach ($old in @(Get-ChildItem -Path $Dest -Directory | Where-Object { $_.Name -match $oldPattern })) {
      New-Item -ItemType Directory -Force -Path $backupRoot | Out-Null
      $oldTarget = Join-Path $backupRoot $old.Name
      if (Test-Path $oldTarget) {
        Write-Warning "Old backup $($old.FullName) not moved: $oldTarget already exists. Move or delete it by hand."
        continue
      }
      Move-Item -Path $old.FullName -Destination $oldTarget
      Write-Host "Moved old backup $($old.Name) out of $Dest to $oldTarget"
    }
    $target = Join-Path $Dest $name
    if (Test-Path $target) {
      New-Item -ItemType Directory -Force -Path $backupRoot | Out-Null
      $bak = Join-Path $backupRoot "$name.bak-$stamp"
      Move-Item -Path $target -Destination $bak
      Write-Host "Existing $name backed up to $bak"
    }
    Copy-Item -Path (Join-Path $src.FullName "skills\$name") -Destination $target -Recurse
    # Verify on disk rather than trusting the copy.
    if (-not (Test-Path (Join-Path $target "SKILL.md"))) { throw "install failed: SKILL.md missing in $target" }
    $files = Get-ChildItem -Path $target -Recurse -File
    Write-Host ("OK: installed $name to $target (" + $files.Count + " files)")
  }
  # Skill router hook: copy the script, then let it register itself in settings.json (safe JSON merge).
  if ($NoHook) {
    Write-Host "Skipped the skill router hook (-NoHook)."
  } elseif ($customDest) {
    Write-Host "Skipped the skill router hook: it is only installed for the default user or -Project location."
  } else {
    $hookSrc = Join-Path $src.FullName "hooks\inno-skill-router.js"
    if (-not (Test-Path $hookSrc)) { throw "hooks\inno-skill-router.js not found in the source" }
    if ($Project) { $claudeRoot = Join-Path (Get-Location) ".claude" } else { $claudeRoot = Join-Path $HOME ".claude" }
    $hookDir = Join-Path $claudeRoot "hooks"
    New-Item -ItemType Directory -Force -Path $hookDir | Out-Null
    $hookFile = Join-Path $hookDir "inno-skill-router.js"
    Copy-Item -Path $hookSrc -Destination $hookFile -Force
    if (-not (Test-Path $hookFile)) { throw "install failed: $hookFile missing" }
    $settingsFile = Join-Path $claudeRoot "settings.json"
    # No double quotes are passed to node on purpose: Windows PowerShell 5.1 drops them from native
    # arguments. node builds the quoted command itself (see PROJECT_COMMAND / userCommand in the hook).
    if ($Project) { $hookArgs = @("--project") } else { $hookArgs = @("--script", $hookFile) }
    if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
      Write-Warning "Node.js was not found on PATH, so the hook was copied to $hookFile but NOT registered. Install Node 18+ and run:"
      if ($Project) { $shown = "--project" } else { $shown = "--script `"$hookFile`"" }
      Write-Host "  node `"$hookFile`" --install-hook `"$settingsFile`" $shown"
    } else {
      $res = & node $hookFile --install-hook $settingsFile @hookArgs
      if ($LASTEXITCODE -ne 0) {
        Write-Warning "Could not register the hook in $settingsFile (see the message above); skills are installed, the hook is not."
      } else {
        Write-Host "OK: skill router hook -> $res"
        Write-Host "    Pause it with the environment variable INNO_SKILL_ROUTER=off; remove it with --remove-hook (see the top of install.ps1)."
      }
    }
  }
  if ($GlobalMemory) {
    $tpl = Join-Path $src.FullName "starter\global\CLAUDE.md"
    if (-not (Test-Path $tpl)) { throw "starter\global\CLAUDE.md not found in the downloaded archive" }
    $claudeDir = Join-Path $HOME ".claude"
    New-Item -ItemType Directory -Force -Path $claudeDir | Out-Null
    $mem = Join-Path $claudeDir "CLAUDE.md"
    if (Test-Path $mem) {
      # Never overwrite personal instructions: leave the template beside them to merge by hand.
      $mem = Join-Path $claudeDir "CLAUDE.inno-guide.md"
      Copy-Item -Path $tpl -Destination $mem -Force
      Write-Host "Existing $claudeDir\CLAUDE.md kept. Template saved to $mem - merge what you want by hand."
    } else {
      Copy-Item -Path $tpl -Destination $mem
      Write-Host "OK: global instructions written to $mem - edit it to fit you."
    }
    if (-not (Test-Path $mem)) { throw "install failed: $mem missing" }
  }
  Write-Host "Open a NEW Claude Code session, then type /careful-engineering, /project-scope, /inno-aec, /contribute-lessons or /caveman, or ask: 'Which skills are available?'"
}
finally {
  Remove-Item -Recurse -Force -Path $tmp -ErrorAction SilentlyContinue
}

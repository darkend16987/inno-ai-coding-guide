# Install the team's agent skills: careful-engineering (any project), project-scope (project
# kickoff survey + living SCOPE.md), inno-aec (INNO / CAD-BIM rules), contribute-lessons (turn your own project notes
# into anonymized lessons for this repo) + caveman (caveman, ultracave, megacave).
# Works for Claude Code (default) and Google Antigravity (App / CLI / IDE): see -Target.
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
# -Target claude (default) | antigravity | both
#   antigravity: skills go to %USERPROFILE%\.gemini\config\skills\<name> (user) or .\.agents\skills\<name> (-Project);
#   the hook script goes to %USERPROFILE%\.gemini\config\inno-hooks and is registered in
#   %USERPROFILE%\.gemini\config\hooks.json (Antigravity does not read Claude's settings.json). -GlobalMemory writes
#   %USERPROFILE%\.gemini\AGENTS.md (same never-overwrite rule; the template goes next to it as AGENTS.inno-guide.md).
#   -Project + antigravity: skills only. the Antigravity docs do not promise the hook process runs in the workspace folder, so a repo-level hook
#   would need an absolute path that breaks on a teammate's machine; the user-level hook already covers every repo.
#   Undo the Antigravity hook:
#     node %USERPROFILE%\.gemini\config\inno-hooks\inno-skill-router.js --remove-hook %USERPROFILE%\.gemini\config\hooks.json --agent antigravity
#
# The skill router hook (hooks\inno-skill-router.js) is installed by default so that EVERY session, in
# EVERY project, is reminded to use the right skill and told a few facts about the folder (no git yet,
# no AGENTS.md, SCOPE.md present, AutoCAD/Revit signs). For Claude Code it registers a SessionStart hook in
# settings.json (user: %USERPROFILE%\.claude\settings.json, -Project: .\.claude\settings.json). An
# existing settings.json / hooks.json is backed up first and never overwritten; invalid JSON is left alone.
#   -NoHook   -> skills only, no hook.      Needs Node 18+ on PATH to register the hook.
#   Undo:  node %USERPROFILE%\.claude\hooks\inno-skill-router.js --remove-hook %USERPROFILE%\.claude\settings.json
#   Pause: set the environment variable INNO_SKILL_ROUTER=off
#   -Source <folder> -> use a local checkout of this repo instead of downloading it (for testing).
param(
  [string]$Dest = "",
  [switch]$Project,
  [switch]$GlobalMemory,
  [switch]$NoHook,
  [ValidateSet("claude", "antigravity", "both")][string]$Target = "claude",
  [string]$Source = "",
  [string[]]$Skill = @("careful-engineering", "project-scope", "inno-aec", "contribute-lessons", "caveman", "ultracave", "megacave"),
  [string]$Repo = "darkend16987/inno-ai-coding-guide",
  [string]$Branch = "main"
)
$ErrorActionPreference = "Stop"
$customDest = [bool]$Dest
if ($customDest -and $Target -eq "both") { throw "-Dest names ONE folder, so it cannot be combined with -Target both. Run once per target." }
if ($Target -eq "both") { $targetNames = @("claude", "antigravity") } else { $targetNames = @($Target) }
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
  # Check every requested skill before touching any target, so a typo installs nothing.
  foreach ($name in $Skill) {
    if (-not (Test-Path (Join-Path $src.FullName "skills\$name\SKILL.md"))) { throw "skills\$name\SKILL.md not found in the downloaded archive" }
  }
  $stamp = Get-Date -Format "yyyyMMdd-HHmmss"
  foreach ($tn in $targetNames) {
    # Where this target keeps skills, its hook script, its hook config and the personal instructions file.
    if ($tn -eq "claude") {
      if ($Project) { $cfgRoot = Join-Path (Get-Location) ".claude" } else { $cfgRoot = Join-Path $HOME ".claude" }
      $skillsDest = Join-Path $cfgRoot "skills"
      $hookDir = Join-Path $cfgRoot "hooks"
      $hookCfg = Join-Path $cfgRoot "settings.json"
      $memFile = Join-Path $HOME ".claude\CLAUDE.md"
    } else {
      if ($Project) { $skillsDest = Join-Path (Get-Location) ".agents\skills" } else { $skillsDest = Join-Path $HOME ".gemini\config\skills" }
      $hookDir = Join-Path $HOME ".gemini\config\inno-hooks"
      $hookCfg = Join-Path $HOME ".gemini\config\hooks.json"
      $memFile = Join-Path $HOME ".gemini\AGENTS.md"
    }
    if ($customDest) { $skillsDest = $Dest }
    Write-Host "== Target: $tn =="
    New-Item -ItemType Directory -Force -Path $skillsDest | Out-Null
    # Backups go OUTSIDE $skillsDest, to a sibling folder "<skillsDest>-backup". Claude Code and Antigravity load every
    # folder under skills\ that holds a SKILL.md, so a "<name>.bak-<stamp>" left there is loaded as a second copy of the
    # skill: extra description tokens every session and a chance the old copy is triggered instead.
    $backupRoot = $skillsDest.TrimEnd('\', '/') + "-backup"
    foreach ($name in $Skill) {
      # Earlier versions of this script left "<name>.bak-<stamp>" folders inside $skillsDest: move them out.
      $oldPattern = "^" + [regex]::Escape($name) + "\.bak-\d{8}-\d{6}$"
      foreach ($old in @(Get-ChildItem -Path $skillsDest -Directory | Where-Object { $_.Name -match $oldPattern })) {
        New-Item -ItemType Directory -Force -Path $backupRoot | Out-Null
        $oldTarget = Join-Path $backupRoot $old.Name
        if (Test-Path $oldTarget) {
          Write-Warning "Old backup $($old.FullName) not moved: $oldTarget already exists. Move or delete it by hand."
          continue
        }
        Move-Item -Path $old.FullName -Destination $oldTarget
        Write-Host "Moved old backup $($old.Name) out of $skillsDest to $oldTarget"
      }
      $skillTarget = Join-Path $skillsDest $name
      if (Test-Path $skillTarget) {
        New-Item -ItemType Directory -Force -Path $backupRoot | Out-Null
        $bak = Join-Path $backupRoot "$name.bak-$stamp"
        Move-Item -Path $skillTarget -Destination $bak
        Write-Host "Existing $name backed up to $bak"
      }
      Copy-Item -Path (Join-Path $src.FullName "skills\$name") -Destination $skillTarget -Recurse
      # Verify on disk rather than trusting the copy.
      if (-not (Test-Path (Join-Path $skillTarget "SKILL.md"))) { throw "install failed: SKILL.md missing in $skillTarget" }
      $files = Get-ChildItem -Path $skillTarget -Recurse -File
      Write-Host ("OK: installed $name to $skillTarget (" + $files.Count + " files)")
    }
    # Skill router hook: copy the script, then let it register itself in the config (safe JSON merge).
    if ($NoHook) {
      Write-Host "Skipped the skill router hook (-NoHook)."
    } elseif ($customDest) {
      Write-Host "Skipped the skill router hook: it is only installed for the default user or -Project location."
    } elseif ($tn -eq "antigravity" -and $Project) {
      Write-Host "Skipped the Antigravity hook for -Project: its command needs an absolute path (Antigravity does not promise to run hooks in the workspace folder). Run once with -Target antigravity (no -Project) to install the user-level hook; it covers every repo."
    } else {
      $hookSrc = Join-Path $src.FullName "hooks\inno-skill-router.js"
      if (-not (Test-Path $hookSrc)) { throw "hooks\inno-skill-router.js not found in the source" }
      New-Item -ItemType Directory -Force -Path $hookDir | Out-Null
      $hookFile = Join-Path $hookDir "inno-skill-router.js"
      Copy-Item -Path $hookSrc -Destination $hookFile -Force
      if (-not (Test-Path $hookFile)) { throw "install failed: $hookFile missing" }
      # No double quotes are passed to node on purpose: Windows PowerShell 5.1 drops them from native
      # arguments. node builds the quoted command itself (see PROJECT_COMMAND / userCommand in the hook).
      if ($tn -eq "antigravity") { $hookArgs = @("--script", $hookFile, "--agent", "antigravity") }
      elseif ($Project) { $hookArgs = @("--project") }
      else { $hookArgs = @("--script", $hookFile) }
      if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
        Write-Warning "Node.js was not found on PATH, so the hook was copied to $hookFile but NOT registered. Install Node 18+ and run:"
        $shown = ($hookArgs | ForEach-Object { if ($_ -eq $hookFile) { "`"$hookFile`"" } else { $_ } }) -join " "
        Write-Host "  node `"$hookFile`" --install-hook `"$hookCfg`" $shown"
      } else {
        $res = & node $hookFile --install-hook $hookCfg @hookArgs
        if ($LASTEXITCODE -ne 0) {
          Write-Warning "Could not register the hook in $hookCfg (see the message above); skills are installed, the hook is not."
        } else {
          Write-Host "OK: skill router hook -> $res"
          Write-Host "    Pause it with the environment variable INNO_SKILL_ROUTER=off; remove it with --remove-hook (see the top of install.ps1)."
        }
      }
    }
    if ($GlobalMemory) {
      $tpl = Join-Path $src.FullName "starter\global\CLAUDE.md"
      if (-not (Test-Path $tpl)) { throw "starter\global\CLAUDE.md not found in the downloaded archive" }
      $memDir = Split-Path -Parent $memFile
      New-Item -ItemType Directory -Force -Path $memDir | Out-Null
      $mem = $memFile
      if (Test-Path $mem) {
        # Never overwrite personal instructions: leave the template beside them to merge by hand.
        $mem = Join-Path $memDir ([System.IO.Path]::GetFileNameWithoutExtension($memFile) + ".inno-guide.md")
        Copy-Item -Path $tpl -Destination $mem -Force
        Write-Host "Existing $memFile kept. Template saved to $mem - merge what you want by hand."
      } else {
        Copy-Item -Path $tpl -Destination $mem
        Write-Host "OK: global instructions written to $mem - edit it to fit you."
      }
      if (-not (Test-Path $mem)) { throw "install failed: $mem missing" }
    }
  }
  if ($targetNames -contains "claude") {
    Write-Host "Claude Code: open a NEW session, then type /careful-engineering, /project-scope, /inno-aec, /contribute-lessons or /caveman, or ask: 'Which skills are available?'"
  }
  if ($targetNames -contains "antigravity") {
    Write-Host "Antigravity: start a NEW conversation (CLI: /skills reload), then type /careful-engineering, /project-scope, /inno-aec, /contribute-lessons or /caveman; inspect the hook with /hooks (CLI) or Customizations > Hooks (IDE)."
  }
}
finally {
  Remove-Item -Recurse -Force -Path $tmp -ErrorAction SilentlyContinue
}

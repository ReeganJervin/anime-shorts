@echo off
rem Export every character to public\characters\<name>.svg (layered, for Inkscape), then open the
rem character gallery in Remotion Studio. Files you have edited are never overwritten.
rem   characters.bat                  export + open the gallery
rem   characters.bat --force luffy    re-export Luffy over your edits (the old file is backed up first)
setlocal
cd /d "%~dp0"
node scripts\export-characters.mjs %*
if errorlevel 1 (
  pause
  exit /b 1
)
node scripts\registry.mjs
echo.
echo Opening the gallery: pick "Characters" in the list on the left (or go to http://localhost:3000/characters).
echo Close this window to stop it.
echo.
npx remotion studio

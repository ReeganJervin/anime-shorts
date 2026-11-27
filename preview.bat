@echo off
rem Open the live preview of a story's video in the browser.
rem   preview.bat stories\hunter-x-hunter\gon-jajanken.txt
rem Or drag a story .txt onto this file.
setlocal
if "%~1"=="" goto usage
if exist "%~1" (set "STORY=%~f1") else (set "STORY=%~1")
cd /d "%~dp0"
node scripts\preview.mjs "%STORY%"
set "ERR=%ERRORLEVEL%"
echo %cmdcmdline% | findstr /i /c:"%~nx0" >nul && pause
exit /b %ERR%
:usage
echo Drag a story .txt onto preview.bat, or run:
echo   preview.bat stories\hunter-x-hunter\gon-jajanken.txt
pause
exit /b 1

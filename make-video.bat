@echo off
rem Make the video + all YouTube and Instagram files from a story.
rem   make-video.bat stories\hunter-x-hunter\gon-jajanken.txt
rem   make-video.bat stories\hunter-x-hunter\gon-jajanken.txt --no-video   (only covers + text, keeps the video)
rem Or drag a story .txt onto this file.
setlocal
if "%~1"=="" goto usage
if exist "%~1" (set "STORY=%~f1") else (set "STORY=%~1")
cd /d "%~dp0"
node scripts\story.mjs "%STORY%" %2 %3
set "ERR=%ERRORLEVEL%"
echo %cmdcmdline% | findstr /i /c:"%~nx0" >nul && pause
exit /b %ERR%
:usage
echo Drag a story .txt onto make-video.bat, or run:
echo   make-video.bat stories\hunter-x-hunter\gon-jajanken.txt
pause
exit /b 1

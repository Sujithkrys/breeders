@echo off
rem Remotion serves assets from public/. Each kathavitu film keeps its assets in kathavitu/<film>/public;
rem this links public/<film> to them (directory junctions, no copies). Run once after cloning.
cd /d "%~dp0.."
for %%F in (bridge fracture dowleswaram kaleshwaram polavaram steel humans power) do (
  if not exist "public\%%F" mklink /J "public\%%F" "kathavitu\%%F\public" >nul && echo linked public\%%F
)

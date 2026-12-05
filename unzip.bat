@echo off
echo ==============================================
echo   Extracting infinityfree-htdocs.zip ...
echo ==============================================

if not exist infinityfree-htdocs.zip (
    echo [ERROR] infinityfree-htdocs.zip not found!
    pause
    exit /b
)

powershell -Command "Expand-Archive -Path 'infinityfree-htdocs.zip' -DestinationPath 'extracted_site' -Force"

echo.
echo [SUCCESS] Files extracted into 'extracted_site' folder!
echo ==============================================
pause

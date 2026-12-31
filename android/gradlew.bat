@echo off
setlocal
cd /d "%~dp0"
set "JAVA=java.exe"
if defined JAVA_HOME set "JAVA=%JAVA_HOME%\bin\java.exe"
"%JAVA%" gradle\wrapper\Bootstrap.java
if errorlevel 1 exit /b 1
"%JAVA%" -classpath gradle\wrapper\gradle-wrapper.jar org.gradle.wrapper.GradleWrapperMain %*
exit /b %ERRORLEVEL%

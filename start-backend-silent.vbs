Set WshShell = CreateObject("WScript.Shell")
WshShell.CurrentDirectory = "c:\Users\Likethan KJ\Documents\project\OSINT"
WshShell.Run "python api\app.py", 0, False
Set WshShell = Nothing

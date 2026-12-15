' Local Tokea maintenance launcher. No secrets, no output capture, no persistence.
' The scheduler remains the supervisor. Wait for Bun and propagate the exit status.
Option Explicit
Dim args, fso, shell, bun, mode, api, command, result
Set args = WScript.Arguments
If args.Count <> 2 Then WScript.Quit 2
bun = args(0)
mode = args(1)
Set fso = CreateObject("Scripting.FileSystemObject")
If LCase(fso.GetExtensionName(bun)) <> "exe" Then WScript.Quit 2
If InStr(bun, Chr(34)) > 0 Or InStr(bun, "%") > 0 Then WScript.Quit 2
If Not fso.FileExists(bun) Then WScript.Quit 2
api = fso.GetParentFolderName(fso.GetParentFolderName(WScript.ScriptFullName))
If Not fso.FileExists(fso.BuildPath(api, ".env.local")) Then WScript.Quit 2
Select Case mode
    Case "cleanup"
        command = Chr(34) & bun & Chr(34) & " --env-file=.env.local scripts/run-monitored-cleanup.mjs"
    Case "monitor"
        command = Chr(34) & bun & Chr(34) & " --env-file=.env.local scripts/run-health-monitor.mjs --run"
    Case Else
        WScript.Quit 2
End Select
Set shell = CreateObject("WScript.Shell")
On Error Resume Next
shell.CurrentDirectory = api
If Err.Number <> 0 Then WScript.Quit 2
result = shell.Run(command, 0, True)
If Err.Number <> 0 Then WScript.Quit 2
WScript.Quit result

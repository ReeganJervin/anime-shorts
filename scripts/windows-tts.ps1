# Speaks a text file (one line per caption line) with the built-in Windows voice.
# Writes a WAV and the raw word positions reported by the synthesizer.
param(
  [Parameter(Mandatory = $true)][string]$InFile,
  [Parameter(Mandatory = $true)][string]$OutWav,
  [Parameter(Mandatory = $true)][string]$OutJson,
  [int]$Rate = 1,
  [string]$VoiceName = ''
)
Add-Type -AssemblyName System.Speech
$lines = Get-Content -Encoding UTF8 $InFile | Where-Object { $_.Trim() -ne '' }

$synth = New-Object System.Speech.Synthesis.SpeechSynthesizer
if ($VoiceName) { $synth.SelectVoice($VoiceName) }
$synth.Rate = $Rate
$fmt = New-Object System.Speech.AudioFormat.SpeechAudioFormatInfo(22050, [System.Speech.AudioFormat.AudioBitsPerSample]::Sixteen, [System.Speech.AudioFormat.AudioChannel]::Mono)
$synth.SetOutputToWaveFile($OutWav, $fmt)

$script:words = New-Object System.Collections.ArrayList
$synth.add_SpeakProgress({
  param($s, $e)
  [void]$script:words.Add([pscustomobject]@{ text = $e.Text; start = [math]::Round($e.AudioPosition.TotalSeconds, 3) })
})

$pb = New-Object System.Speech.Synthesis.PromptBuilder
foreach ($l in $lines) {
  $pb.AppendText($l)
  $pb.AppendBreak([TimeSpan]::FromMilliseconds(380))
}
$synth.Speak($pb)
$synth.SetOutputToNull()
$synth.Dispose()

ConvertTo-Json -InputObject @($script:words) -Depth 3 | Out-File -Encoding utf8 $OutJson

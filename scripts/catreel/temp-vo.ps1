# Temporary voice-over of the cat reel script (Windows Zira), only to build and test the lip sync and the beat timing.
# The user's own recording replaces it: public/catreel/audio/vo.wav.
Add-Type -AssemblyName System.Speech
$s = New-Object System.Speech.Synthesis.SpeechSynthesizer
$s.SelectVoice("Microsoft Zira Desktop")
$s.Rate = 1
$lines = @(
  "This is how I make videos that look this good. Watch.",
  "Want your title behind your head?",
  "Or your product floating around you?",
  "Rank anything in seconds.",
  "Show the proof, side by side.",
  "Numbers that pop the moment you say them.",
  "An intro like a movie.",
  "Captions that actually look premium.",
  "And demos that keep you on screen.",
  "Comment breeders, and I'll send you the whole pack."
)
$p = New-Object System.Speech.Synthesis.PromptBuilder
foreach ($l in $lines) { $p.AppendText($l); $p.AppendBreak([TimeSpan]::FromMilliseconds(420)) }
$s.SetOutputToWaveFile("D:\Breeders\public\catreel\audio\temp-vo.wav")
$s.Speak($p)
$s.Dispose()

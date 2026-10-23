# Temporary voice for the cat reel, one wav per script line (public/catreel/audio/lines/NN.wav), Windows Zira.
# The user's own recording replaces these files; scripts/catreel/timeline.py then re-times the reel.
Add-Type -AssemblyName System.Speech
$lines = @(
  "This is how I make videos that look this good. Watch.",
  "Want your title behind your head?",
  "Or your product floating around you?",
  "Put your app on the wall behind you.",
  "Labels that follow you around.",
  "Show your app like a keynote.",
  "Show the proof, side by side.",
  "Rank anything in seconds.",
  "Numbers that pop the moment you say them.",
  "An intro like a movie.",
  "Captions that actually look premium.",
  "And demos that keep you on screen.",
  "Comment breeders, and I'll send you the whole pack."
)
for ($i = 0; $i -lt $lines.Count; $i++) {
  $s = New-Object System.Speech.Synthesis.SpeechSynthesizer
  $s.SelectVoice("Microsoft Zira Desktop")
  $s.Rate = 2
  $s.SetOutputToWaveFile(("D:\Breeders\public\catreel\audio\lines\{0:D2}.wav" -f $i))
  $s.Speak($lines[$i])
  $s.Dispose()
}

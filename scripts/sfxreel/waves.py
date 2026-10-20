# Waveform peaks for the SFX reel: each chosen sound -> 64 peak bins + duration, into public/sfxreel/waves.json
import json, subprocess, sys, numpy as np
SFX = "E:/Breeders/audio/sfx/"
PICK = [
 ("Golden swoosh", "Swishes/Golden swoosh.wav"), ("Nova zing", "Swishes/Future zing.wav"), ("Titan hit", "05 Impact.wav"),
 ("Glass bells", "Bells/Bells 03.wav"), ("UI select", "Digital HUD Interface Sounds/Select - 01.wav"), ("Grand hit", "03 Grand Hit A.wav"),
 ("Soft pop", "Pop 1.mp3"), ("Glitch cut", "Glitch transition sounds/T3.wav"), ("Cine whoosh", "Cinematic Whoosh Swoosh Sounds - pack 2/Cinematic Whoosh 03.wav"),
 ("Digits", "Display Digits 1.wav"), ("Short whip", "Swishes/Short whip.wav"), ("Deep drop", "Subdrop Low+Hi/SD_Low+Hi_02.wav"),
 ("Sharp swoosh", "Swishes/Sharp swoosh.wav"), ("Notify", "Digital HUD Interface Sounds/Notification.wav"), ("Lens flare", "Lens flare transition sound effect.mp3"),
 ("Static charge", "mixkit-electricity-static-power-up-2600.wav"), ("Suction riser", "ES_Riser Suction 5 - SFX Producer.mp3"), ("Chime", "Bells/Bells 01.wav"),
 ("Send", "Iphone Send.wav"), ("Fly-by", "Swishes/Space ship fly by.wav"), ("Rattle whoosh", "Swishes/Woosh rattle.wav"),
 ("Glitch stab", "Glitch transition sounds/T6.wav"), ("Click", "Mouse Click.mp3"), ("Universe boom", "11 Universe Boom A.wav"),
]
out = []
for name, f in PICK:
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", SFX + f, "-ac", "1", "-ar", "22050", "-f", "f32le", "-"], capture_output=True).stdout
    x = np.abs(np.frombuffer(raw, np.float32))
    nz = np.where(x > 0.01)[0]
    x = x[nz[0]:nz[-1]] if len(nz) else x
    bins = np.array_split(x, 64)
    pk = np.array([b.max() if len(b) else 0 for b in bins]); pk = pk / (pk.max() + 1e-9)
    out.append({"name": name, "file": f, "dur": round(len(x) / 22050, 2), "peaks": [round(float(v), 3) for v in pk]})
json.dump(out, open("E:/Breeders/public/sfxreel/waves.json", "w"), indent=0)
print([(o["name"], o["dur"]) for o in out])

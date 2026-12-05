import sys, json
from faster_whisper import WhisperModel
m=WhisperModel("small",device="cpu",compute_type="int8",download_root="D:/models/hf")
for f in sys.argv[1:]:
    segs,_=m.transcribe(f,language="en",vad_filter=False,beam_size=5,condition_on_previous_text=False)
    out=[(round(s.start,2),round(s.end,2),s.text.strip()) for s in segs]
    json.dump(out,open(f+'.segs.json','w',encoding='utf-8'),ensure_ascii=False,indent=0)
    print("##",f); [print(f"{a:7.2f}-{b:7.2f} {t}") for a,b,t in out]

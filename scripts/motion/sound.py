"""Original deterministic pulse bed with sync accents. No source audio copied."""
import json,wave
from pathlib import Path
import numpy as np
root=Path(__file__).resolve().parents[2];out=root/'public/motion-intelligence';out.mkdir(exist_ok=True)
for meta in sorted((root/'motion-intelligence/analysis').glob('*/metadata.json')):
 m=json.loads(meta.read_text());duration=m['duration'];rate=24000;t=np.arange(round(duration*rate))/rate
 # Quiet original two-note bed; scene accents are added at the reconstruction's timing.
 y=.012*np.sin(2*np.pi*110*t)+.009*np.sin(2*np.pi*165*t)
 shots=json.loads((root/'motion-intelligence/blueprints'/f"{m['id']}.json").read_text())['scenes']
 for shot in shots:
  start=shot['start'];i=int(start*rate);n=min(int(.17*rate),len(y)-i)
  if n<=0:continue
  x=np.arange(n)/rate;y[i:i+n]+=.13*np.sin(2*np.pi*(630*x-1200*x*x))*np.exp(-x*32)
 for beat in np.arange(0,duration,.5):
  i=int(beat*rate);n=min(1800,len(y)-i);x=np.arange(n)/rate;y[i:i+n]+=.055*np.sin(2*np.pi*(65*x-140*x*x))*np.exp(-x*45)
 y*=np.minimum(1,t/.12)*np.minimum(1,(duration-t)/.2)
 with wave.open(str(out/f"{m['id']}.wav"),'wb') as w:w.setnchannels(1);w.setsampwidth(2);w.setframerate(rate);w.writeframes((np.clip(y,-1,1)*32767).astype('<i2').tobytes())
rate=24000;t=np.arange(15*rate)/rate;y=np.zeros_like(t)
for beat in range(30):
 i=int(beat*.5*rate);n=min(6000,len(y)-i);x=np.arange(n)/rate
 y[i:i+n]+=.13*np.sin(2*np.pi*(70*x-60*x*x))*np.exp(-x*28)
 freq=[220,277.18,329.63,440][(beat//4)%4];y[i:i+n]+=.045*np.sin(2*np.pi*freq*x)*np.exp(-x*12)
for sec in [0,3,6,10,12]:
 i=sec*rate;n=12000;x=np.arange(n)/rate;y[i:i+n]+=.06*np.sin(2*np.pi*(280*x+1800*x*x))*np.sin(np.pi*x/.5)**2
with wave.open(str(out/'Luma.wav'),'wb') as w:w.setnchannels(1);w.setsampwidth(2);w.setframerate(rate);w.writeframes((np.clip(y,-1,1)*32767).astype('<i2').tobytes())

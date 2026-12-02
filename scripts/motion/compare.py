#!/usr/bin/env python3
"""Timestamp aligned diagnostics; metrics do not stand in for a design review."""
import argparse,json,subprocess
from pathlib import Path
import cv2,numpy as np
from PIL import Image,ImageDraw
ROOT=Path(__file__).resolve().parents[2]
def frame(cap,t):
 cap.set(cv2.CAP_PROP_POS_MSEC,t*1000);ok,f=cap.read()
 return cv2.resize(f,(360,640)) if ok else None
def compare(id):
 source=ROOT/'samples'/f'IMG_{id}.MP4';generated=ROOT/'outputs/reconstructions'/f'Reference{id}.mp4'
 if not generated.exists():return
 a=cv2.VideoCapture(str(source));b=cv2.VideoCapture(str(generated));fps=b.get(cv2.CAP_PROP_FPS);n=b.get(cv2.CAP_PROP_FRAME_COUNT);duration=n/fps
 dest=ROOT/'outputs/comparisons'/f'IMG_{id}';dest.mkdir(parents=True,exist_ok=True)
 blueprint=json.loads((ROOT/'motion-intelligence/blueprints'/f'IMG_{id}.json').read_text())
 times=sorted(set([round(s['start']+min(.5,(s['end']-s['start'])/2),3) for s in blueprint['scenes']]+[round(x,2) for x in np.arange(.2,duration,.5)]));rows=[];images=[]
 for t in times:
  aa=frame(a,t);bb=frame(b,t)
  if aa is None or bb is None:continue
  ga=cv2.cvtColor(aa,cv2.COLOR_BGR2GRAY);gb=cv2.cvtColor(bb,cv2.COLOR_BGR2GRAY);ea=cv2.Canny(ga,80,160);eb=cv2.Canny(gb,80,160)
  ma=ga<180;mb=gb<180
  # Blur comparison captures gross layout; edges capture density, without pretending asset substitutions match pixels.
  blur=float(np.mean(np.abs(cv2.GaussianBlur(aa,(31,31),0).astype(float)-cv2.GaussianBlur(bb,(31,31),0).astype(float)))/255)
  rows.append({'t':t,'blurredMAE':round(blur,4),'referenceEdgeDensity':round(float(np.mean(ea>0)),4),'generatedEdgeDensity':round(float(np.mean(eb>0)),4),'referenceMeanLuminance':round(float(np.mean(ga)/255),4),'generatedMeanLuminance':round(float(np.mean(gb)/255),4),'foregroundIoU':round(float(np.logical_and(ma,mb).sum()/max(1,np.logical_or(ma,mb).sum())),4)})
  pair=np.hstack([aa,bb]);cv2.imwrite(str(dest/f'{t:07.3f}.jpg'),pair)
  images.append((t,Image.fromarray(cv2.cvtColor(pair,cv2.COLOR_BGR2RGB))))
 for page in range((len(images)+11)//12):
  sheet=Image.new('RGB',(1080,4*350),'#ddd');d=ImageDraw.Draw(sheet)
  for j,(t,im) in enumerate(images[page*12:(page+1)*12]):
   im.thumbnail((360,320));x=j%3*360;y=j//3*350;sheet.paste(im,(x,y+25));d.text((x+5,y+5),f'{t:.3f}s  REFERENCE | RECONSTRUCTION',fill='black')
  sheet.save(dest/f'sheet-{page+1:02d}.jpg')
 a.release();b.release()
 # Video comparison uses independent source and reconstructed streams, no original frames in reconstruction.
 cmd=['ffmpeg','-v','error','-y','-i',str(source),'-i',str(generated),'-filter_complex','[0:v]scale=360:640,setsar=1[a];[1:v]scale=360:640,setsar=1[b];[a][b]hstack=inputs=2[v]','-map','[v]','-map','1:a?','-c:v','libx264','-crf','22','-c:a','aac','-shortest',str(dest/'side-by-side.mp4')]
 subprocess.run(cmd,check=True)
 report={'id':f'IMG_{id}','alignment':'same absolute timestamps; no time warping','render':{'fps':fps,'frames':n,'duration':duration},'frames':rows,'meanBlurredMAE':round(float(np.mean([r['blurredMAE'] for r in rows])),4),'meanForegroundIoU':round(float(np.mean([r['foregroundIoU'] for r in rows])),4),'limitations':['Metrics measure gross pixel/layout divergence, not motion quality or semantic correctness.','Background colour can dominate IoU; it is diagnostic only.','Substituted fonts and assets lower similarity.','Manual motion inspection and human review remain necessary.']}
 (ROOT/'motion-intelligence/evaluations'/f'IMG_{id}-metrics.json').write_text(json.dumps(report,indent=2));print(id,'compared',len(rows),'timestamps',flush=True)
if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('ids',nargs='*');args=p.parse_args()
 for id in args.ids or ['6577','6578','6579','6580','6581','6582']:compare(id)

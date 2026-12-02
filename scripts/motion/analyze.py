#!/usr/bin/env python3
"""Resumable evidence extraction. No API credentials or network required."""
import argparse, hashlib, json, subprocess, wave, sys
from pathlib import Path
import cv2, numpy as np
from PIL import Image, ImageDraw
from scenedetect import detect, ContentDetector
ROOT=Path(__file__).resolve().parents[2]
BASE=ROOT/'motion-intelligence'
def run(args): return subprocess.check_output(args,stderr=subprocess.DEVNULL)
def save(path,data):
 path.parent.mkdir(parents=True,exist_ok=True); path.write_text(json.dumps(data,indent=2))
def analyze(path,force=False):
 ident=path.stem; dest=BASE/'analysis'/ident; dest.mkdir(parents=True,exist_ok=True)
 digest=hashlib.sha256(path.read_bytes()).hexdigest(); state=dest/'state.json'
 if state.exists() and not force and json.loads(state.read_text()).get('sha256')==digest and json.loads(state.read_text()).get('complete'): return print(ident,'cached',flush=True)
 save(state,{'sha256':digest,'complete':False,'stage':'metadata'})
 probe=json.loads(run(['ffprobe','-v','error','-show_format','-show_streams','-of','json',str(path)])); save(dest/'probe.json',probe)
 v=next(s for s in probe['streams'] if s['codec_type']=='video'); duration=float(probe['format']['duration']); a,b=map(int,v['avg_frame_rate'].split('/')); fps=a/b
 cap=cv2.VideoCapture(str(path)); records=[]; tracks=[]; prev=None; idx=0; lastboxes={}; nextid=0; palette={}
 frames=BASE/'extracted-frames'/ident; frames.mkdir(parents=True,exist_ok=True)
 print(ident,'flow and frames',flush=True)
 while True:
  ok,frame=cap.read()
  if not ok: break
  t=idx/fps; small=cv2.resize(frame,(180,320)); gray=cv2.cvtColor(small,cv2.COLOR_BGR2GRAY)
  flow=0.; dx=dy=0.; diff=0.
  if prev is not None:
   f=cv2.calcOpticalFlowFarneback(prev,gray,None,.5,3,15,3,5,1.2,0); mag=np.linalg.norm(f,axis=2); flow=float(np.mean(mag)); dx,dy=map(float,np.median(f.reshape(-1,2),axis=0)); diff=float(np.mean(cv2.absdiff(prev,gray))/255)
  records.append({'frame':idx,'t':round(t,4),'flow':round(flow,4),'dx':round(dx,4),'dy':round(dy,4),'difference':round(diff,4)})
  # 5 fps baseline, native-rate around rapid movement/change. Thresholds are explicit heuristics.
  if idx%max(1,round(fps/5))==0 or flow>2.2 or diff>.13:
   out=cv2.resize(frame,(540,round(frame.shape[0]*540/frame.shape[1]))); cv2.imwrite(str(frames/f'{idx:06d}.jpg'),out,[cv2.IMWRITE_JPEG_QUALITY,87])
  if idx%max(1,round(fps/5))==0:
   quant=(small.reshape(-1,3)//32)*32+16
   colors,counts=np.unique(quant,axis=0,return_counts=True)
   for c,n in zip(colors,counts):
    key='#'+''.join(f'{min(255,int(x)):02x}' for x in c[::-1]); palette[key]=palette.get(key,0)+int(n)
   edges=cv2.Canny(gray,60,160); contours,_=cv2.findContours(cv2.dilate(edges,None,iterations=2),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE)
   boxes=[cv2.boundingRect(c) for c in contours if cv2.contourArea(c)>45]; boxes=sorted(boxes,key=lambda b:b[2]*b[3],reverse=True)[:20]; current={}; used=set()
   for x,y,w,h in boxes:
    center=np.array([x+w/2,y+h/2]); candidates=[(np.linalg.norm(center-np.array(c)),k) for k,c in lastboxes.items() if k not in used]; distance,k=min(candidates,default=(1e9,-1))
    if distance>28: k=nextid; nextid+=1
    used.add(k); current[k]=center.tolist(); tracks.append({'t':round(t,3),'track':k,'box':[round(x/180,4),round(y/320,4),round(w/180,4),round(h/320,4)],'kind':'unlabelled edge region','confidence':.35})
   lastboxes=current
  prev=gray; idx+=1
 cap.release()
 save(dest/'motion.json',records); save(dest/'tracks.json',tracks)
 print(ident,'scene detection',flush=True)
 scenes=detect(str(path),ContentDetector(threshold=22,min_scene_len=8),show_progress=False)
 boundaries=[{'start':round(s.get_seconds(),4),'end':round(e.get_seconds(),4),'method':'PySceneDetect ContentDetector','status':'candidate; motion can resemble a cut'} for s,e in scenes]
 if not boundaries: boundaries=[{'start':0,'end':duration,'status':'no cuts detected'}]
 save(dest/'scenes.json',boundaries)
 audio={'present':any(s['codec_type']=='audio' for s in probe['streams']),'onsets':[],'limitations':'Energy onsets are candidate transients, not verified musical beats or word timings.'}
 if audio['present']:
  wav=dest/'audio.wav'; run(['ffmpeg','-v','error','-y','-i',str(path),'-vn','-ac','1','-ar','16000',str(wav)])
  with wave.open(str(wav)) as w: samples=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(float)/32768
  hop=320; energy=np.array([np.sqrt(np.mean(samples[i:i+hop]**2)) for i in range(0,len(samples),hop)]); flux=np.maximum(0,np.diff(energy,prepend=energy[0])); threshold=float(np.median(flux)+3*np.std(flux)); last=-1
  for i,val in enumerate(flux):
   if val>max(.012,threshold) and i*.02-last>.12: audio['onsets'].append({'t':round(i*.02,3),'strength':round(float(val),4),'confidence':.4}); last=i*.02
  audio['rms']=round(float(np.sqrt(np.mean(samples**2))),4)
  save(dest/'audio-energy.json',[{'t':round(i*.02,3),'rms':round(float(e),4)} for i,e in enumerate(energy)])
 save(dest/'audio.json',audio)
 # Timestamp-labelled sheets at two fps, multiple pages rather than silently truncating.
 files=sorted(frames.glob('*.jpg')); chosen=[]
 for n in range(int(duration*2)+1):
  target=n*.5*fps; chosen.append(min(files,key=lambda f:abs(int(f.stem)-target)))
 for page in range((len(chosen)+23)//24):
  sheet=Image.new('RGB',(1000,4*330),(225,225,225)); draw=ImageDraw.Draw(sheet)
  for j,f in enumerate(chosen[page*24:(page+1)*24]):
   im=Image.open(f); im.thumbnail((160,295)); x=(j%6)*166+3;y=(j//6)*330;sheet.paste(im,(x,y+24));draw.text((x,y+5),f'{int(f.stem)/fps:.3f}s',fill='black')
  sheet.save(dest/f'sheet-{page+1:02d}.jpg')
 metrics={'id':ident,'source':str(path.relative_to(ROOT)),'sha256':digest,'width':v['width'],'height':v['height'],'fps':fps,'duration':duration,'decodedFrames':idx,'extractedFrames':len(files),'sampling':'5 fps baseline; native frames when mean flow >2.2px or difference >0.13 at 180x320','palette':[{'hex':k,'pixels':n} for k,n in sorted(palette.items(),key=lambda p:-p[1])[:10]],'flowMean':round(float(np.mean([r['flow'] for r in records])),4),'candidateSceneCount':len(boundaries)}
 save(dest/'metadata.json',metrics); save(state,{'sha256':digest,'complete':True,'stage':'evidence-ready'}); print(ident,'done',flush=True)
if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('files',nargs='*');p.add_argument('--force',action='store_true');args=p.parse_args()
 paths=[Path(x).resolve() for x in args.files] or sorted((ROOT/'samples').glob('*.[mM][pP]4'))
 failures=0
 for path in paths:
  try: analyze(path,args.force)
  except Exception as e:
   failures+=1; print(path.name,type(e).__name__,str(e),flush=True)
 sys.exit(1 if failures else 0)

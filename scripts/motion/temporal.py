import json
from pathlib import Path
import cv2,numpy as np
root=Path(__file__).resolve().parents[2]
for id in ['6577','6578','6579','6580','6581','6582']:
 path=root/f'outputs/reconstructions/Reference{id}.mp4'
 if not path.exists():continue
 cap=cv2.VideoCapture(str(path));prev=None;values=[]
 while True:
  ok,frame=cap.read()
  if not ok:break
  g=cv2.cvtColor(cv2.resize(frame,(180,320)),cv2.COLOR_BGR2GRAY)
  if prev is None:values.append(0)
  else:
   flow=cv2.calcOpticalFlowFarneback(prev,g,None,.5,3,15,3,5,1.2,0);values.append(float(np.mean(np.linalg.norm(flow,axis=2))))
  prev=g
 cap.release();source=json.loads((root/f'motion-intelligence/analysis/IMG_{id}/motion.json').read_text());ref=np.array([r['flow'] for r in source]);gen=np.array(values);n=min(len(ref),len(gen));ref=ref[:n];gen=gen[:n]
 report={'id':id,'method':'Native 30fps Farneback mean magnitude, 180x320 analysis coordinates, identical parameters for both streams','meanAbsoluteFlowDifference':float(np.mean(abs(ref-gen))),'flowCorrelation':float(np.corrcoef(ref,gen)[0,1]) if np.std(ref)*np.std(gen)>0 else None,'referenceMeanFlow':float(np.mean(ref)),'generatedMeanFlow':float(np.mean(gen)),'framesCompared':n,'generatedCurve':[round(v,4) for v in values],'limitations':'Whole-frame motion signature measures cadence, not object correspondence or motion aesthetic. It cannot distinguish a scene cut from a whip.'}
 (root/f'motion-intelligence/evaluations/IMG_{id}-temporal.json').write_text(json.dumps(report,indent=2));print(id,'temporal measured',n,flush=True)

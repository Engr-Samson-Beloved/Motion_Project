import cv2
from pathlib import Path
from PIL import Image,ImageDraw
root=Path(__file__).resolve().parents[2]
for id,center in [('6577',2.8),('6578',3.25),('6579',1.15),('6580',1.9),('6581',3.1),('6582',1.3)]:
 a=cv2.VideoCapture(str(root/f'samples/IMG_{id}.MP4'));b=cv2.VideoCapture(str(root/f'outputs/reconstructions/Reference{id}.mp4'));sheet=Image.new('RGB',(1440,4*344),'#ddd');d=ImageDraw.Draw(sheet)
 for j in range(16):
  t=center-.4+j/15;pair=[]
  for cap in [a,b]:
   cap.set(cv2.CAP_PROP_POS_MSEC,t*1000);ok,frame=cap.read()
   pair.append(Image.fromarray(cv2.cvtColor(cv2.resize(frame,(180,320)),cv2.COLOR_BGR2RGB)) if ok else Image.new('RGB',(180,320),'red'))
  x=(j%4)*360;y=j//4*344;sheet.paste(pair[0],(x,y+24));sheet.paste(pair[1],(x+180,y+24));d.text((x+5,y+5),f'{t:.3f}s source | reconstruction',fill='black')
 dest=root/f'outputs/comparisons/IMG_{id}';dest.mkdir(exist_ok=True,parents=True);sheet.save(dest/'transition-burst.jpg');a.release();b.release()

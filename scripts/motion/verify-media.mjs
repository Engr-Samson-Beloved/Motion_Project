import {execFileSync} from 'node:child_process';
import {writeFile} from 'node:fs/promises';
const results=[];
for(const id of ['Reference6577','Reference6578','Reference6579','Reference6580','Reference6581','Reference6582','LumaCommercial']){
 const path=`outputs/${id==='LumaCommercial'?'generalization':'reconstructions'}/${id}.mp4`;
 execFileSync('ffmpeg',['-v','error','-i',path,'-f','null','-'],{stdio:'pipe'});
 const probe=JSON.parse(execFileSync('ffprobe',['-v','error','-show_streams','-show_format','-of','json',path]));const v=probe.streams.find(s=>s.codec_type==='video');
 results.push({id,path,fullDecode:'passed',width:v.width,height:v.height,frames:Number(v.nb_frames),fps:v.avg_frame_rate,videoDuration:Number(v.duration),containerDuration:Number(probe.format.duration),audio:probe.streams.some(s=>s.codec_type==='audio')});
}
await writeFile('motion-intelligence/evaluations/media-verification.json',JSON.stringify(results,null,2));console.log('All seven full video/audio streams decoded without FFmpeg errors.');

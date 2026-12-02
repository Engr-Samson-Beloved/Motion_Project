import type {IncomingMessage, ServerResponse} from "node:http";

const MAX_BODY = 2 * 1024 * 1024;
const attempts = new Map<string, {count:number; until:number}>();
type Request = IncomingMessage & {body?:unknown};
const send = (res:ServerResponse,status:number,value:unknown) => {res.statusCode=status;res.setHeader("Content-Type","application/json; charset=utf-8");res.setHeader("Cache-Control","no-store");res.end(JSON.stringify(value));};

export const handlePhoto = async (req:Request,res:ServerResponse,key=process.env.GEMINI_API_KEY) => {
  if(req.method!=="POST")return send(res,405,{error:"Use POST."});
  if(!key)return send(res,503,{error:"Photo refinement needs the included Gemini key."});
  const ip=String(req.headers["x-forwarded-for"]||req.socket.remoteAddress||"unknown").split(",")[0];
  const now=Date.now(),entry=attempts.get(ip);
  if(entry&&entry.until>now&&entry.count>=3)return send(res,429,{error:"Photo refinement limit reached. Try again in a minute."});
  attempts.set(ip,{count:entry&&entry.until>now?entry.count+1:1,until:entry&&entry.until>now?entry.until:now+60_000});
  try{
    if(Number(req.headers["content-length"]||0)>MAX_BODY)throw new Error("Photo is too large to refine.");
    let body:unknown=req.body;
    if(!body){const chunks:Buffer[]=[];let size=0;for await(const chunk of req){const bytes=Buffer.from(chunk);size+=bytes.length;if(size>MAX_BODY)throw new Error("Photo is too large to refine.");chunks.push(bytes);}body=JSON.parse(Buffer.concat(chunks).toString("utf8"));}
    const data=(body as {dataUrl?:unknown})?.dataUrl;
    if(typeof data!=="string"||!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(data))throw new Error("Choose a PNG, JPEG, or WebP photo.");
    const mime=data.slice(5,data.indexOf(";"));
    const model=process.env.GEMINI_IMAGE_MODEL||"gemini-3.1-flash-image";
    const upstream=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,{method:"POST",headers:{"Content-Type":"application/json","x-goog-api-key":key},body:JSON.stringify({contents:[{role:"user",parts:[{text:"Edit this product photograph conservatively. Improve exposure, white balance, and clarity; remove minor dust or visual noise. Preserve the exact product, packaging shape, printed text, logo, colors, and all identifying details. Do not invent labels, objects, or claims. Return an edited image only."},{inline_data:{mime_type:mime,data:data.split(",",2)[1]}}]}],generationConfig:{responseModalities:["IMAGE"]}})});
    const result=await upstream.json() as {error?:{message?:string};candidates?:{content?:{parts?:{inlineData?:{mimeType?:string;data?:string};inline_data?:{mime_type?:string;data?:string}}[]}}[];usageMetadata?:Record<string,number>};
    if(!upstream.ok)return send(res,upstream.status,{error:result.error?.message||"Gemini could not refine this photo."});
    const part=result.candidates?.[0]?.content?.parts?.find((p)=>p.inlineData?.data||p.inline_data?.data);
    const image=part?.inlineData?{mime:part.inlineData.mimeType,data:part.inlineData.data}:{mime:part?.inline_data?.mime_type,data:part?.inline_data?.data};
    if(!image.data||!/^image\/(png|jpeg|webp)$/.test(image.mime||""))return send(res,502,{error:"Gemini returned no usable photo. Keep the original and try again."});
    if(image.data.length>7_000_000)return send(res,502,{error:"Refined photo was too large. Keep the original."});
    if(result.usageMetadata)console.info("ai_usage",JSON.stringify({provider:"gemini",model,operation:"photo_refine",...result.usageMetadata}));
    return send(res,200,{dataUrl:`data:${image.mime};base64,${image.data}`});
  }catch(error){return send(res,400,{error:error instanceof Error?error.message:"Could not refine this photo."});}
};
export default handlePhoto;

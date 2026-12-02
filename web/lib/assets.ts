export type AssetRole = "product"|"screenshot"|"mockup"|"lifestyle"|"graphic";
export type UserAsset = {name: string; dataUrl: string; type: string; size: number; role?:AssetRole; subject?:string; useHint?:string; reviewed?:boolean};
export type AssetMap = Readonly<Record<string, string>>;
export const ASSET_ROLES:ReadonlyArray<{id:AssetRole;label:string}>=[{id:"product",label:"Product photo"},{id:"screenshot",label:"App screenshot"},{id:"mockup",label:"Mockup"},{id:"lifestyle",label:"Lifestyle photo"},{id:"graphic",label:"Graphic or illustration"}];

const MAX_BYTES = 5 * 1024 * 1024;
const ACCEPTED = new Set(["image/png", "image/jpeg", "image/webp"]);

export const readUserImage = (file: File): Promise<UserAsset> => {
  if (!ACCEPTED.has(file.type)) {
    return Promise.reject(new Error("Choose a PNG, JPEG, or WebP image."));
  }
  if (file.size > MAX_BYTES) {
    return Promise.reject(new Error("Each image must be 5 MB or smaller."));
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error(`Could not read ${file.name}.`));
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        reject(new Error(`Could not read ${file.name}.`));
        return;
      }
      const name = file.name
        .normalize("NFKD")
        .replace(/[^a-zA-Z0-9._-]+/g, "-")
        .replace(/^\.+/, "")
        .slice(0, 120) || "reference-image";
      resolve({name, dataUrl: reader.result, type: file.type, size: file.size});
    };
    reader.readAsDataURL(file);
  });
};

export const assetMap = (assets: readonly UserAsset[]): AssetMap =>
  Object.fromEntries(assets.map((asset) => [asset.name, asset.dataUrl]));

export const cropPhotoForMobile = async (asset:UserAsset, focalX=50, preserveWholeImage=false):Promise<UserAsset> => {
  const image=await new Promise<HTMLImageElement>((resolve,reject)=>{const element=new Image();element.onload=()=>resolve(element);element.onerror=()=>reject(new Error("Could not open this photo."));element.src=asset.dataUrl;});
  const canvas=document.createElement("canvas");canvas.width=1080;canvas.height=1920;
  const context=canvas.getContext("2d");if(!context)throw new Error("This browser cannot crop the photo.");
  if(preserveWholeImage){
    context.fillStyle="#11131A";context.fillRect(0,0,1080,1920);
    const scale=Math.min(940/image.naturalWidth,1740/image.naturalHeight);
    const outputWidth=image.naturalWidth*scale,outputHeight=image.naturalHeight*scale;
    context.drawImage(image,(1080-outputWidth)/2,(1920-outputHeight)/2,outputWidth,outputHeight);
    const dataUrl=canvas.toDataURL("image/jpeg",0.9);
    return {name:asset.name.replace(/\.[^.]+$/,"-mobile.jpg"),dataUrl,type:"image/jpeg",size:Math.ceil(dataUrl.length*0.75)};
  }
  const sourceRatio=image.naturalWidth/image.naturalHeight,targetRatio=9/16;
  let sx=0,sy=0,sw=image.naturalWidth,sh=image.naturalHeight;
  if(sourceRatio>targetRatio){sw=image.naturalHeight*targetRatio;sx=(image.naturalWidth-sw)*Math.max(0,Math.min(100,focalX))/100;}
  else{sh=image.naturalWidth/targetRatio;sy=(image.naturalHeight-sh)/2;}
  context.drawImage(image,sx,sy,sw,sh,0,0,1080,1920);
  const dataUrl=canvas.toDataURL("image/jpeg",0.88);
  return {name:asset.name.replace(/\.[^.]+$/,"-mobile.jpg"),dataUrl,type:"image/jpeg",size:Math.ceil(dataUrl.length*0.75)};
};

/** Remove a nearly uniform background connected to the logo's outer edge. */
export const removeSolidLogoBackground = async (asset: UserAsset): Promise<UserAsset> => {
  const image=await new Promise<HTMLImageElement>((resolve,reject)=>{const element=new Image();element.onload=()=>resolve(element);element.onerror=()=>reject(new Error("Could not open this logo."));element.src=asset.dataUrl;});
  const canvas=document.createElement("canvas");const scale=Math.min(1,2048/Math.max(image.naturalWidth,image.naturalHeight));canvas.width=Math.max(1,Math.round(image.naturalWidth*scale));canvas.height=Math.max(1,Math.round(image.naturalHeight*scale));
  const context=canvas.getContext("2d",{willReadFrequently:true});if(!context)throw new Error("This browser cannot process the logo.");
  context.drawImage(image,0,0);const data=context.getImageData(0,0,canvas.width,canvas.height);
  const width=canvas.width,height=canvas.height,bytes=data.data;
  const sample=(x:number,y:number)=>{const i=(y*width+x)*4;return [bytes[i],bytes[i+1],bytes[i+2],bytes[i+3]];};
  const corners=[sample(0,0),sample(width-1,0),sample(0,height-1),sample(width-1,height-1)];
  if(corners.some((corner)=>corner[3]<240))throw new Error("This logo already has a transparent background.");
  const background=corners[0];
  if(corners.some((corner)=>Math.max(...corner.slice(0,3).map((value,index)=>Math.abs(value-background[index])))>24))throw new Error("The logo background is not one solid color. Keep the original or use a dedicated cutout tool.");
  const seen=new Uint8Array(width*height),stack:number[]=[];
  for(let x=0;x<width;x++){stack.push(x,(height-1)*width+x);}for(let y=0;y<height;y++){stack.push(y*width,y*width+width-1);}
  let removed=0;
  while(stack.length){const pixel=stack.pop()!;if(seen[pixel])continue;seen[pixel]=1;const i=pixel*4;if(bytes[i+3]<96)continue;
    const difference=Math.max(Math.abs(bytes[i]-background[0]),Math.abs(bytes[i+1]-background[1]),Math.abs(bytes[i+2]-background[2]));
    if(difference>28)continue;bytes[i+3]=0;removed++;
    const x=pixel%width,y=Math.floor(pixel/width);if(x>0)stack.push(pixel-1);if(x+1<width)stack.push(pixel+1);if(y>0)stack.push(pixel-width);if(y+1<height)stack.push(pixel+width);
  }
  if(removed<width*height*0.02)throw new Error("No removable solid background was found.");
  context.putImageData(data,0,0);const dataUrl=canvas.toDataURL("image/png");
  const name=asset.name.replace(/\.[^.]+$/,"")+"-transparent.png";
  return {name,dataUrl,type:"image/png",size:Math.ceil(dataUrl.length*0.75)};
};

/** Keep multimodal requests bounded while preserving the full local render asset. */
export const prepareImageReference = async (asset: UserAsset) => {
  const image = await new Promise<HTMLImageElement>((resolve, reject) => {
    const element = new Image();
    element.onload = () => resolve(element);
    element.onerror = () => reject(new Error(`Could not prepare ${asset.name} for AI review.`));
    element.src = asset.dataUrl;
  });
  // Six images still need to fit through Vercel's request-body ceiling after
  // base64 expansion. The original, full-resolution asset remains local.
  const scale = Math.min(1, 1024 / Math.max(image.naturalWidth, image.naturalHeight));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
  const context = canvas.getContext("2d");
  if (!context) throw new Error(`Could not prepare ${asset.name} for visual reference.`);
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return {name: asset.name, type: "image/jpeg", dataUrl: canvas.toDataURL("image/jpeg", 0.74)};
};

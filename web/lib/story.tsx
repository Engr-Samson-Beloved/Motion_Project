import {DirectedFilm} from "./directed/DirectedFilm";
import React from "react";
import {AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig} from "remotion";
import type {AssetMap} from "./assets";
import type {BrandProfile} from "./brand";
import type {Direction} from "./direction";
import type {MotionPlan} from "./plan";

const clamp = {extrapolateLeft:"clamp" as const, extrapolateRight:"clamp" as const};

const ProductArt: React.FC<{motif:MotionPlan["motif"]; brand:BrandProfile; frame:number; enter:number; size:number}> = ({motif,brand,frame,enter,size}) => {
  const float = Math.sin(frame / 18) * 8;
  const ink = brand.ink;
  const accent = brand.accent;
  const common = {fill:"none",stroke:ink,strokeWidth:8,strokeLinecap:"round" as const,strokeLinejoin:"round" as const};
  let subject: React.ReactNode;
  switch (motif) {
    case "food": subject = <><ellipse cx="300" cy="340" rx="175" ry="78" fill={accent} opacity=".22"/><ellipse cx="300" cy="318" rx="172" ry="76" {...common}/><ellipse cx="300" cy="305" rx="122" ry="45" {...common} strokeWidth="4"/>{[0,1,2,3,4].map((i)=><g key={i} transform={`translate(${215+i*43} ${273+(i%2)*19}) rotate(${i*24})`}><ellipse rx="22" ry="13" fill={accent}/><path d="M-7 0 Q0 -19 16 -14" {...common} strokeWidth="3"/></g>)}<path d="M250 180 Q225 140 250 105 M305 170 Q280 130 304 92 M360 178 Q333 137 360 103" {...common} strokeWidth="5" opacity=".55"/></>;
      break;
    case "beauty": subject = <><rect x="206" y="186" width="188" height="260" rx="28" fill={accent} opacity=".28"/><rect x="206" y="186" width="188" height="260" rx="28" {...common}/><rect x="251" y="125" width="98" height="61" rx="8" {...common}/><path d="M265 125 V91 H335 V125 M230 333 H370" {...common} strokeWidth="5"/><circle cx="300" cy="271" r="27" fill={accent}/></>;
      break;
    case "software": subject = <><rect x="135" y="135" width="330" height="245" rx="18" {...common}/><rect x="155" y="155" width="290" height="205" rx="7" fill={accent} opacity=".2"/><path d="M105 405 H495 L462 445 H138 Z M180 213 H322 M180 254 H410 M180 294 H360" {...common} strokeWidth="6"/><circle cx="403" cy="215" r="15" fill={accent}/></>;
      break;
    case "commerce": subject = <><path d="M188 212 H412 L435 442 H165 Z" fill={accent} opacity=".25"/><path d="M188 212 H412 L435 442 H165 Z M243 212 V176 C243 100 357 100 357 176 V212" {...common}/><circle cx="260" cy="316" r="11" fill={accent}/><circle cx="340" cy="316" r="11" fill={accent}/><path d="M260 365 Q300 390 340 365" {...common} strokeWidth="5"/></>;
      break;
    case "wellness": subject = <><path d="M300 445 C155 375 135 210 300 145 C465 210 445 375 300 445 Z" fill={accent} opacity=".25"/><path d="M300 445 C155 375 135 210 300 145 C465 210 445 375 300 445 Z M300 420 V210 M300 315 L220 260 M300 350 L380 270" {...common}/></>;
      break;
    case "service": subject = <><rect x="143" y="195" width="314" height="210" rx="25" fill={accent} opacity=".2"/><rect x="143" y="195" width="314" height="210" rx="25" {...common}/><circle cx="234" cy="284" r="34" {...common}/><path d="M185 367 Q234 317 282 367 M315 260 H410 M315 310 H390 M315 360 H370" {...common} strokeWidth="5"/></>;
      break;
    default: subject = <><circle cx="300" cy="300" r="135" {...common}/><path d="M300 140 L330 270 L460 300 L330 330 L300 460 L270 330 L140 300 L270 270 Z" fill={accent}/></>;
  }
  return <svg width={size} height={size} viewBox="0 0 600 600" style={{overflow:"visible",transform:`translateY(${float}px) scale(${0.76+enter*0.24})`,filter:`drop-shadow(0 28px 25px ${accent}44)`}} aria-hidden="true"><circle cx="300" cy="300" r="245" fill={accent} opacity=".07"/>{subject}</svg>;
};

const EmblemArt: React.FC<{brand:BrandProfile;frame:number;enter:number;size:number}> = ({brand,frame,enter,size}) => <div style={{width:size*0.8,height:size*0.8,position:"relative",display:"grid",placeItems:"center",transform:`scale(${0.7+enter*0.3})`}}><div style={{position:"absolute",inset:"14%",border:`6px solid ${brand.accent}`,borderRadius:"30%",transform:`rotate(${45+frame*0.2}deg)`}}/><div style={{position:"absolute",inset:"24%",border:`3px solid ${brand.ink}`,borderRadius:"50%",transform:`rotate(${-frame*0.15}deg)`}}/><span style={{fontFamily:brand.headingFont,fontWeight:900,fontSize:size*0.22,color:brand.ink,zIndex:1}}>{(brand.name || "B").trim().charAt(0).toUpperCase()}</span></div>;

export const makeStoryModule = (inputBrand: BrandProfile, direction: Direction, assets: AssetMap) => {
  const LegacyStoryFilm: React.FC<{plan: MotionPlan}> = ({plan}) => {
    const motifAccent: Record<NonNullable<MotionPlan["motif"]>,string> = {food:"#F4A340",beauty:"#E58DA8",commerce:"#E7B655",software:"#7AAEFF",wellness:"#8FC7A1",service:"#91B7C9",general:"#FF4D17"};
    const brand = inputBrand.id === "neutral" ? {...inputBrand,name:plan.brandName || "Your brand",accent:motifAccent[plan.motif || "general"]} : inputBrand;
    const frame = useCurrentFrame();
    const {width, height, fps} = useVideoConfig();
    const totalBeats = plan.scenes.reduce((sum, scene) => sum + scene.beats, 0);
    const beatFrames = plan.durationInFrames ? plan.durationInFrames / totalBeats : direction.beat;
    const total = totalBeats * beatFrames;
    let start = 0;
    let active = plan.scenes[plan.scenes.length - 1];
    for (const scene of plan.scenes) {
      const end = start + scene.beats * beatFrames;
      if (frame < end) { active = scene; break; }
      start = end;
    }
    const local = frame - start;
    const length = active.beats * beatFrames;
    const enter = spring({frame: local, fps, config:{damping:direction.damping, mass:0.8}});
    const reveal = interpolate(local, [0, Math.min(12, length / 3)], [0.4, 1], clamp);
    const exit = interpolate(local, [Math.max(0, length - 8), length], [1, 0], clamp);
    const margin = width * 0.085;
    const headline = brand.voice === "caps" ? active.headline.toUpperCase() : active.headline;
    const textMotion = active.motion === "slam" ? `scale(${interpolate(local,[0,5,9],[1.65,0.94,1],clamp)})` : active.motion === "scale" ? `scale(${0.8 + 0.2 * enter})` : active.motion === "wipe" ? `translateX(${(1 - reveal) * -75}px)` : active.motion === "drift" ? `translateY(${(1 - reveal) * 35}px)` : active.motion === "stagger" ? "none" : `translateY(${(1 - enter) * 100}px)`;
    const headlineContent = active.motion === "stagger" ? headline.split(/\s+/).map((word,index)=>{
      const wordEnter=spring({frame:Math.max(0,local-index*3),fps,config:{damping:14,mass:0.6}});
      return <span key={`${word}-${index}`} style={{display:"inline-block",marginRight:"0.22em",opacity:interpolate(local,[index*3,index*3+4],[0,1],clamp),transform:`translateY(${(1-wordEnter)*65}px) rotate(${(1-wordEnter)*-6}deg)`}}>{word}</span>;
    }) : headline;
    const span = Math.min(width * 0.84, plan.format === "wide" ? 1100 : 850);
    // Budget for roughly two lines of display type when copy is edited later.
    const headlineSize = Math.max(36, Math.min(width * (plan.format === "wide" ? 0.105 : 0.132), 178, span / (Math.max(8, headline.length / 2) * 0.56)));
    const artSize = Math.min(width * 0.61, height * 0.42);
    const nodes = Array.from({length:9}, (_, i) => {
      const angle = (i / 9) * Math.PI * 2 + local * 0.004;
      const radius = artSize * (0.34 + (i % 3) * 0.055);
      return {x:Math.cos(angle)*radius, y:Math.sin(angle)*radius};
    });
    const sceneIndex = plan.scenes.indexOf(active);
    const art = active.kind === "logo" && active.asset && assets[active.asset] ? (
      <div style={{width:artSize*0.82,height:artSize*0.58,display:"grid",placeItems:"center",position:"relative",transform:`scale(${0.82+enter*0.18})`,border:`1px solid ${brand.line}`,background:brand.ground,boxShadow:`0 28px 100px ${brand.accent}33`}}>
        <div style={{position:"absolute",inset:-18,border:`1px solid ${brand.accent}`,opacity:0.35,transform:`scale(${0.92+reveal*0.08})`}}/>
        <Img src={assets[active.asset]} style={{width:"72%",height:"58%",objectFit:"contain"}}/>
      </div>
    ) : active.kind === "image" && active.asset && assets[active.asset] ? (
      active.imageTreatment==="phone" ? <div style={{height:"96%",aspectRatio:"9/18",maxWidth:"90%",border:`${Math.max(8,width*0.01)}px solid ${brand.ink}`,borderRadius:Math.max(28,width*0.035),background:brand.ground,boxShadow:`0 30px 90px ${brand.ink}44`,padding:Math.max(5,width*0.005),overflow:"hidden",transform:`translateY(${(1-enter)*70}px) rotate(${(1-enter)*-7}deg)`}}><Img src={assets[active.asset]} style={{width:"100%",height:"100%",objectFit:"contain",borderRadius:Math.max(16,width*0.02)}}/></div>
      : active.imageTreatment==="float" ? <div style={{width:"88%",height:"86%",padding:"4%",background:brand.ground,border:`2px solid ${brand.line}`,borderRadius:Math.max(18,width*0.02),boxShadow:`0 30px 90px ${brand.ink}33`,transform:`translateY(${(1-enter)*60}px) rotate(${(1-enter)*-5+Math.sin(local/35)*1.5}deg)`}}><Img src={assets[active.asset]} style={{width:"100%",height:"100%",objectFit:"contain"}}/></div>
      : <Img src={assets[active.asset]} style={{width:"100%",height:"100%",objectFit:active.imageTreatment==="contain"?"contain":"cover",borderRadius:24}}/>
    ) : active.kind === "product" ? (
      <ProductArt motif={plan.motif} brand={brand} frame={local} enter={enter} size={artSize}/>
    ) : active.kind === "emblem" ? (
      <EmblemArt brand={brand} frame={local} enter={enter} size={artSize}/>
    ) : active.kind === "orbit" ? (
      <div style={{width:artSize,height:artSize,position:"relative",border:`2px solid ${brand.line}`,borderRadius:"50%",transform:`rotate(${local * 0.12}deg) scale(${0.7 + 0.3 * enter})`}}>
        <div style={{position:"absolute",inset:"24%",borderRadius:"50%",background:brand.accent,boxShadow:`0 0 ${artSize * 0.22}px ${brand.accent}55`}}/>
        {nodes.slice(0,6).map((node,i)=><div key={i} style={{position:"absolute",left:`calc(50% + ${node.x}px)`,top:`calc(50% + ${node.y}px)`,width:i%2?18:30,height:i%2?18:30,borderRadius:"50%",background:i%2?brand.ink:brand.accent}}/>)}
      </div>
    ) : active.kind === "signal" ? (
      <svg width={artSize} height={artSize} viewBox="0 0 600 600" style={{overflow:"visible"}}>
        {nodes.slice(0,8).map((node,i)=>{const next=nodes[(i+3)%9];return <line key={`l${i}`} x1={300+node.x/artSize*600} y1={300+node.y/artSize*600} x2={300+next.x/artSize*600} y2={300+next.y/artSize*600} stroke={brand.accent} strokeWidth="3" opacity={0.2+0.55*reveal}/>;})}
        {nodes.map((node,i)=><circle key={i} cx={300+node.x/artSize*600} cy={300+node.y/artSize*600} r={i%3===0?14:7} fill={i%3===0?brand.ink:brand.accent}/>)}
      </svg>
    ) : active.kind === "stack" ? (
      <div style={{width:artSize*0.88,height:artSize*0.72,position:"relative",perspective:1200}}>
        {[0,1,2].map((item) => <div key={item} style={{position:"absolute",left:`${item*8}%`,top:`${item*11}%`,width:"78%",height:"58%",border:`2px solid ${item===2?brand.accent:brand.line}`,background:item===2?brand.accent:brand.ground,transform:`translateY(${(1-enter)*(90+item*35)}px) rotate(${(item-1)*-4}deg)`,boxShadow:`0 24px 70px ${brand.ground}`,display:"flex",flexDirection:"column",justifyContent:"space-between",padding:Math.max(18,artSize*0.045)}}>
          <div style={{width:item===2?"42%":"68%",height:8,background:item===2?brand.ground:brand.muted,opacity:0.8}}/>
          <div style={{display:"flex",gap:8}}>{[0,1,2].map((dot)=><div key={dot} style={{width:12,height:12,borderRadius:"50%",background:item===2?brand.ground:dot===0?brand.accent:brand.line}}/>)}</div>
        </div>)}
      </div>
    ) : active.kind === "split" ? (
      <div style={{width:artSize,height:artSize*0.62,display:"flex",gap:12,transform:`translateX(${(1-enter)*90}px)`}}>
        <div style={{flex:1,border:`2px solid ${brand.line}`,borderRadius:16,background:brand.line,transform:`translateY(${Math.sin(local/22)*12}px)`}}/>
        <div style={{flex:1,borderRadius:16,background:brand.accent,transform:`translateY(${Math.cos(local/22)*12}px)`}}/>
      </div>
    ) : (
      <div style={{width:artSize*0.78,height:artSize*0.78,border:`10px solid ${brand.accent}`,borderRadius:"50%",transform:`scale(${0.8+0.35*reveal}) rotate(${local*0.18}deg)`,opacity:0.8}}/>
    );
    const artRight = active.kind === "split" || active.kind === "image" || (sceneIndex % 2 === 1 && active.kind !== "logo");
    const artTop = plan.format === "wide" ? height * 0.17 : height * (active.kind === "type" ? 0.11 : 0.15);
    const textTop = plan.format === "wide" ? height * 0.42 : height * (active.kind === "type" ? 0.47 : 0.58);
    // Old saved plans have no grammar and retain their original appearance.
    // New plans use four genuinely different compositions rather than the
    // universal grid, label, art slot, and progress strip below.
    if (plan.grammar) {
      const grammar = plan.grammar;
      const layout = active.layout ?? (sceneIndex % 2 ? "side" : "hero");
      const portrait = height > width;
      const xPad = width * 0.075;
      const yPad = height * 0.075;
      const displaySize = layout === "detail" ? headlineSize*0.68 : grammar === "kinetic" ? headlineSize * 1.27 : grammar === "editorial" ? headlineSize * 0.92 : headlineSize;
      const copy = <div style={{fontFamily:brand.headingFont,fontWeight:grammar === "editorial" ? 600 : 900,fontSize:displaySize,lineHeight:grammar === "kinetic" ? 0.88 : 1.02,letterSpacing:grammar === "editorial" ? "-0.045em" : brand.headingTracking,overflowWrap:"anywhere",transform:textMotion,opacity:reveal}}>{headlineContent}</div>;
      const support = active.detail ? <div style={{fontFamily:brand.bodyFont,fontSize:Math.min(width*0.037,43),lineHeight:1.25,marginTop:Math.max(16,height*0.018),maxWidth:width*0.7,opacity:interpolate(local,[6,22],[0,1],clamp)}}>{active.detail}</div> : null;
      const visual = <div style={{width:"100%",height:"100%",display:"grid",placeItems:"center",overflow:"hidden",opacity:exit}}>{art}</div>;
      const label = active.kicker ? <div style={{fontFamily:brand.monoFont,fontSize:Math.max(16,width*0.02),letterSpacing:"0.12em",textTransform:"uppercase",marginBottom:Math.max(15,height*0.018)}}>{active.kicker}</div> : null;
      if (layout === "detail") return <AbsoluteFill style={{background:grammar==="kinetic"?brand.accent:brand.ground,color:brand.ink,overflow:"hidden"}}>
        <div style={{position:"absolute",left:width*0.06,top:height*0.04,width:width*0.88,height:height*0.59,transform:`scale(${0.9+enter*0.1})`}}>{visual}</div>
        <div style={{position:"absolute",left:0,right:0,bottom:0,minHeight:height*0.35,padding:`${height*0.025}px ${xPad}px`,background:brand.ground,borderTop:`${Math.max(5,height*0.005)}px solid ${brand.accent}`,opacity:exit}}>{label}{copy}{support}</div>
      </AbsoluteFill>;
      if (grammar === "editorial") return <AbsoluteFill style={{background:brand.ground,color:brand.ink,overflow:"hidden"}}>
        <div style={{position:"absolute",inset:0,background:`linear-gradient(${sceneIndex%2?112:24}deg, transparent 65%, ${brand.accent}24)`,opacity:exit}}/>
        <div style={{position:"absolute",left:xPad,top:yPad,width:width*0.22,height:Math.max(5,height*0.005),background:brand.accent}}/>
        <div style={{position:"absolute",left:layout==="side"?width*0.53:xPad,top:layout==="poster"?height*0.24:layout==="side"?height*0.31:height*0.52,width:layout==="side"?width*0.39:width*0.82,opacity:exit}}>{label}{copy}{support}</div>
        <div style={{position:"absolute",left:layout==="side"?xPad:layout==="poster"?width*0.53:width*0.22,top:layout==="poster"?height*0.57:height*0.14,width:layout==="side"?width*0.43:layout==="poster"?width*0.34:width*0.6,height:layout==="poster"?height*0.3:height*0.34}}>{visual}</div>
        <div style={{position:"absolute",right:xPad,bottom:yPad,fontFamily:brand.monoFont,fontSize:Math.max(15,width*0.018),color:brand.muted}}>{String(sceneIndex+1).padStart(2,"0")}</div>
      </AbsoluteFill>;
      if (grammar === "kinetic") return <AbsoluteFill style={{background:sceneIndex%2?brand.ground:brand.accent,color:brand.ink,overflow:"hidden"}}>
        <div style={{position:"absolute",left:-width*0.18,top:height*0.1,width:width*1.36,height:height*0.3,background:sceneIndex%2?brand.accent:brand.ground,transform:`rotate(${-13+enter*3}deg) translateX(${(1-enter)*width*0.35}px)`}}/>
        <div style={{position:"absolute",left:xPad,top:layout==="poster"?height*0.17:height*0.46,width:width*0.86,opacity:exit}}>{label}{copy}{support}</div>
        <div style={{position:"absolute",left:layout==="side"?width*0.52:width*0.22,top:layout==="poster"?height*0.58:height*0.11,width:layout==="side"?width*0.43:width*0.62,height:height*0.3,transform:`rotate(${Math.sin(local/18)*3}deg)`}}>{visual}</div>
        <div style={{position:"absolute",bottom:0,left:0,width:`${Math.max(0,Math.min(100,local/length*100))}%`,height:Math.max(8,height*0.008),background:brand.ink}}/>
      </AbsoluteFill>;
      if (grammar === "illustrated") return <AbsoluteFill style={{background:brand.ground,color:brand.ink,overflow:"hidden"}}>
        <div style={{position:"absolute",left:width*0.05,top:height*0.08,width:width*0.9,height:portrait?height*0.48:height*0.8,borderRadius:"48% 52% 42% 58%",background:brand.accent,opacity:0.17,transform:`rotate(${sceneIndex%2?12:-12}deg) scale(${0.9+enter*0.1})`}}/>
        <div style={{position:"absolute",left:layout==="side"?width*0.48:width*0.13,top:layout==="poster"?height*0.1:height*0.12,width:layout==="side"?width*0.48:width*0.74,height:layout==="side"?height*0.68:height*0.48}}>{visual}</div>
        <div style={{position:"absolute",left:xPad,top:layout==="side"?height*0.33:height*0.65,width:layout==="side"?width*0.42:width*0.84,opacity:exit}}>{label}{copy}{support}</div>
      </AbsoluteFill>;
      return <AbsoluteFill style={{background:brand.ground,color:brand.ink,overflow:"hidden"}}>
        <div style={{position:"absolute",inset:0,background:`radial-gradient(circle at ${sceneIndex%2?"30% 25%":"70% 35%"}, ${brand.accent}33, transparent 63%)`}}/>
        <div style={{position:"absolute",left:layout==="side"?xPad:width*0.08,top:layout==="poster"?height*0.35:height*0.09,width:layout==="side"?width*0.43:width*0.84,height:layout==="poster"?height*0.58:height*0.58,borderRadius:Math.max(12,width*0.024),background:brand.line,boxShadow:`0 ${height*0.025}px ${width*0.08}px ${brand.ink}22`,overflow:"hidden",transform:`scale(${0.94+enter*0.06})`}}>{visual}</div>
        <div style={{position:"absolute",left:layout==="side"?width*0.55:xPad,top:layout==="side"?height*0.29:layout==="poster"?height*0.1:height*0.73,width:layout==="side"?width*0.4:width*0.85,opacity:exit}}>{label}{copy}{support}</div>
      </AbsoluteFill>;
    }
    return <AbsoluteFill style={{background:brand.ground,overflow:"hidden",color:brand.ink}}>
      <div style={{position:"absolute",width:width*0.56,height:width*0.56,borderRadius:"50%",background:brand.accent,opacity:0.075,filter:`blur(${Math.round(width*0.08)}px)`,left:-width*0.18+Math.sin(frame/70)*width*0.04,top:height*0.08}}/>
      <div style={{position:"absolute",inset:0,opacity:0.35,backgroundImage:`linear-gradient(${brand.line} 1px, transparent 1px),linear-gradient(90deg, ${brand.line} 1px, transparent 1px)`,backgroundSize:`${Math.round(width/12)}px ${Math.round(width/12)}px`,maskImage:"linear-gradient(to bottom, transparent, black 30%, transparent)"}}/>
      <div style={{position:"absolute",top:height*0.045,right:margin,fontFamily:brand.monoFont,fontSize:Math.max(14,width*0.016),color:brand.muted,letterSpacing:"0.12em"}}>{String(sceneIndex+1).padStart(2,"0")} / {String(plan.scenes.length).padStart(2,"0")}</div>
      <div style={{position:"absolute",top:artTop,left:artRight?"auto":margin,right:artRight?margin:"auto",width:artSize,height:artSize,display:"grid",placeItems:"center",opacity:exit}}>{art}</div>
      <div style={{position:"absolute",left:margin,right:margin,top:textTop,maxWidth:span,opacity:exit}}>
        <div style={{fontFamily:brand.monoFont,fontSize:Math.max(20,width*0.022),color:brand.accent,letterSpacing:"0.17em",textTransform:"uppercase",opacity:reveal,marginBottom:26}}>{active.kicker || `${String(plan.scenes.indexOf(active)+1).padStart(2,"0")} / ${plan.scenes.length}`}</div>
        <div style={{fontFamily:brand.headingFont,fontWeight:900,fontSize:headlineSize,lineHeight:0.94,letterSpacing:brand.headingTracking,maxWidth:span,overflowWrap:"anywhere",transform:textMotion,opacity:active.motion==="slam"?interpolate(local,[0,2],[0,1],clamp):reveal}}>{headlineContent}</div>
        {active.detail && <div style={{fontFamily:brand.bodyFont,fontSize:Math.min(width*0.038,48),lineHeight:1.25,color:brand.muted,marginTop:34,maxWidth:span*0.82,opacity:interpolate(local,[8,26],[0,1],clamp)}}>{active.detail}</div>}
      </div>
      <div style={{position:"absolute",bottom:height*0.07,left:margin,right:margin,height:3,background:brand.line}}><div style={{width:`${((start+local)/total)*100}%`,height:"100%",background:brand.accent}}/></div>
      <div style={{position:"absolute",bottom:height*0.04,left:margin,fontFamily:brand.monoFont,fontSize:Math.max(15,width*0.017),color:brand.muted,maxWidth:"72%",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{active.kind === "logo" ? (brand.callToAction || brand.name) : plan.thesis}</div>
    </AbsoluteFill>;
  };
  const StoryFilm:React.FC<{plan:MotionPlan}>=({plan})=>plan.version===2?<DirectedFilm plan={plan} brand={inputBrand} direction={direction} assets={assets}/>:<LegacyStoryFilm plan={plan}/>;
  return {StoryFilm};
};

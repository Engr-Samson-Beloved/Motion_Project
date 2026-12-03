import type {CarouselDraft} from "./lib/carousel";
import {useEffect,useMemo,useState} from "react";
import type {FC} from "react";
import {listCompositions,listCarouselDrafts,type SavedComposition} from "./lib/storage";
import {loadCustomBrands} from "./lib/brand";

export const Projects:FC<{onStart:()=>void;onOpen:(id:string)=>void;onHome:()=>void;onCarousel:(id?:string)=>void}> = ({onStart,onOpen,onHome,onCarousel}) => {
  const [carousels,setCarousels]=useState<CarouselDraft[]>([]);
  const [drafts,setDrafts]=useState<SavedComposition[]>([]);
  const [brandFilter,setBrandFilter]=useState("all");
  useEffect(()=>{void listCompositions().then(setDrafts);void listCarouselDrafts().then(setCarousels);},[]);
  const brands=useMemo(()=>{
    const names=new Map<string,string>();
    for(const draft of drafts) names.set(draft.brand?.id||"neutral",draft.brand?.name||"No brand yet");
    for(const brand of loadCustomBrands()) names.set(brand.id,brand.name);
    return [...names.entries()];
  },[drafts]);
  const visible=brandFilter==="all"?drafts:drafts.filter((draft)=>(draft.brand?.id||"neutral")===brandFilter);
  const projects=useMemo(()=>{
    const groups=new Map<string,SavedComposition[]>();
    for(const draft of visible){
      const root=draft.parentId?drafts.find((item)=>item.id===draft.parentId):undefined;
      const key=root?.id||draft.id;
      const group=groups.get(key)||[];group.push(draft);groups.set(key,group);
    }
    return [...groups.values()].sort((a,b)=>Math.max(...b.map((item)=>item.updatedAt))-Math.max(...a.map((item)=>item.updatedAt)));
  },[drafts,visible]);
  return <div className="projects-page"><header className="projects-top"><button type="button" onClick={onHome}>← Video ideas</button><strong>Motion Project</strong><button type="button" className="primary" onClick={onStart}>+ New video</button></header><main><div className="projects-intro"><span className="sample-eyebrow">Your workspace</span><h1>Your projects, in one place.</h1><p>Reopen a video or carousel, or start something new. Work here is currently saved on this device.</p></div><section className="projects-brands" aria-label="Choose a brand"><button type="button" className={brandFilter==="all"?"selected":""} onClick={()=>setBrandFilter("all")}>All brands <span>{drafts.length} drafts</span></button>{brands.map(([id,label])=><button key={id} type="button" className={brandFilter===id?"selected":""} onClick={()=>setBrandFilter(id)}>{label}<span>{drafts.filter((draft)=>(draft.brand?.id||"neutral")===id).length} drafts</span></button>)}</section><section className="projects-list"><div className="projects-list-head"><h2>Projects</h2><span>{projects.length} on this device</span></div>{projects.length?projects.map((group)=>{const latest=group.reduce((a,b)=>a.updatedAt>b.updatedAt?a:b);return <button key={latest.id} type="button" className="project-card" onClick={()=>onOpen(latest.id)}><div className="project-card-mark">{(latest.brand?.name||latest.name).charAt(0).toUpperCase()}</div><div><strong>{latest.name}</strong><span>{latest.brand?.name||"No brand yet"} · {group.length} saved {group.length===1?"draft":"drafts"}</span><small>Updated {new Date(latest.updatedAt).toLocaleDateString()}</small></div><span className="project-open">Open →</span></button>;}):<div className="projects-empty"><h3>Your first project starts with an idea.</h3><p>Choose a sample or describe your business. Your draft will appear here after you make it.</p><button type="button" className="primary" onClick={onStart}>Make a video →</button></div>}</section><section className="projects-list" aria-label="Saved carousels"><div className="projects-list-head"><h2>Text carousels</h2><button type="button" onClick={()=>onCarousel()}>+ New carousel</button></div>{carousels.map(draft=><button key={draft.id} type="button" className="project-card" onClick={()=>onCarousel(draft.id)}><div className="project-card-mark">{draft.plan.brandName.charAt(0)||"C"}</div><div><strong>{draft.plan.title}</strong><span>{draft.plan.cards.length} cards · {draft.plan.mode==="story"?"Storytelling":"Text-led"}</span><small>Updated {new Date(draft.updatedAt).toLocaleDateString()}</small></div><span className="project-open">Open →</span></button>)}</section></main></div>;
};

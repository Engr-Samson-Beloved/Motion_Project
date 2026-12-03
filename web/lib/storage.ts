/**
 * Where authored compositions live.
 *
 * IndexedDB rather than localStorage, because a composition is a source file
 * and localStorage's few megabytes are shared with everything else on the
 * origin. Nothing here leaves the browser: no account, no server, no sync.
 * The way work escapes this machine is the export buttons — a .tsx file you
 * can drop into src/, or an .mp4.
 *
 * Every call resolves rather than rejects on a storage failure. A private
 * window with IndexedDB blocked should mean "saving is unavailable", not a
 * page that will not load.
 */

export type SavedComposition = {
  id: string;
  name: string;
  source: string;
  plan?: import("./plan").MotionPlan | null;
  /** The prompt that produced it, so a piece can be re-generated or explained. */
  prompt: string;
  /** Local image data used by the composition; remains in this browser. */
  assets?: import("./assets").UserAsset[];
  brand?: import("./brand").BrandProfile;
  direction?: import("./direction").Direction;
  parentId?: string | null;
  version?: number;
  changeSummary?: string;
  /** Only scene structure; contains no brand copy or customer assets. */
  visualFingerprint?: string;
  createdAt: number;
  updatedAt: number;
};

const DB_NAME = "motion-project";
const DB_VERSION = 2;
const STORE = "compositions";
const WORKING_STORE = "working-session";

export type WorkingSession = {
  id: "current";
  route: string;
  source: string;
  sourcePrompt: string;
  plan: import("./plan").MotionPlan | null;
  authoringMode: "planned"|"code";
  prompt: string;
  messages: {role:"assistant"|"user";text:string}[];
  assets: import("./assets").UserAsset[];
  brand: import("./brand").BrandProfile;
  direction: import("./direction").Direction;
  name: string;
  currentId: string | null;
  sampleChosen: boolean;
  conceptChoice?: {request:string;options:import("./concept").CreativeConcept[]}|null;
  updatedAt: number;
};

let cached: Promise<IDBDatabase | null> | null = null;

const openDatabase = () => {
  if (cached) {
    return cached;
  }
  cached = new Promise<IDBDatabase | null>((resolve) => {
    let request: IDBOpenDBRequest;
    try {
      request = window.indexedDB.open(DB_NAME, DB_VERSION);
    } catch {
      resolve(null);
      return;
    }
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE)) {
        const store = db.createObjectStore(STORE, { keyPath: "id" });
        store.createIndex("updatedAt", "updatedAt");
      }
      if (!db.objectStoreNames.contains(WORKING_STORE)) db.createObjectStore(WORKING_STORE,{keyPath:"id"});
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => resolve(null);
    request.onblocked = () => resolve(null);
  });
  return cached;
};

const withStore = async <T,>(
  mode: IDBTransactionMode,
  run: (store: IDBObjectStore) => IDBRequest,
  fallback: T,
  storeName = STORE,
): Promise<T> => {
  const db = await openDatabase();
  if (!db) {
    return fallback;
  }
  return new Promise<T>((resolve) => {
    let request: IDBRequest;
    try {
      request = run(db.transaction(storeName, mode).objectStore(storeName));
    } catch {
      resolve(fallback);
      return;
    }
    request.onsuccess = () => resolve(request.result as T);
    request.onerror = () => resolve(fallback);
  });
};

export const isStorageAvailable = async () => (await openDatabase()) !== null;

export const listCompositions = async (): Promise<SavedComposition[]> => {
  const all = await withStore<SavedComposition[]>(
    "readonly",
    (store) => store.getAll(),
    [],
  );
  return [...all].sort((a, b) => b.updatedAt - a.updatedAt);
};

export const saveComposition = async (composition: SavedComposition): Promise<boolean> => {
  const db = await openDatabase();
  if (!db) return false;
  return new Promise<boolean>((resolve) => {
    try {
      const transaction = db.transaction(STORE, "readwrite");
      transaction.oncomplete = () => resolve(true);
      transaction.onabort = () => resolve(false);
      transaction.onerror = () => resolve(false);
      transaction.objectStore(STORE).put(composition);
    } catch {
      resolve(false);
    }
  });
};

export const deleteComposition = async (id: string) => {
  await withStore("readwrite", (store) => store.delete(id), undefined);
};

export const loadWorkingSession = async ():Promise<WorkingSession|null> => withStore<WorkingSession|null>("readonly",(store)=>store.get("current"),null,WORKING_STORE);
export const saveWorkingSession = async (session:WorkingSession):Promise<boolean> => {
  const db=await openDatabase();
  if(!db)return false;
  return new Promise((resolve)=>{
    try { const transaction=db.transaction(WORKING_STORE,"readwrite");transaction.oncomplete=()=>resolve(true);transaction.onabort=()=>resolve(false);transaction.onerror=()=>resolve(false);transaction.objectStore(WORKING_STORE).put(session); }
    catch {resolve(false);}
  });
};
export const clearWorkingSession = async () => {await withStore("readwrite",(store)=>store.delete("current"),undefined,WORKING_STORE);};

export const newId = () =>
  `c_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;

/**
 * A filename from a title. Keeps it recognisable in a downloads folder and
 * safe on every filesystem — and never returns an empty string, which would
 * produce a file called ".tsx".
 */
export const slugify = (name: string) => {
  const slug = name
    .trim()
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return slug || "composition";
};

export const downloadBlob = (blob: Blob, filename: string) => {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  // Revoking immediately can cancel the download in some browsers.
  window.setTimeout(() => URL.revokeObjectURL(url), 10000);
};

// Completed stage responses live beside the working session, only on this device.
export const loadGenerationCheckpoint=async(id:string):Promise<string|null>=>{
 const row=await withStore<{output:string;updatedAt:number}|null>("readonly",store=>store.get(`generation:${id}`),null,WORKING_STORE);
 return row&&Date.now()-row.updatedAt<7*86400000?row.output:null;
};
export const saveGenerationCheckpoint=async(id:string,output:string)=>{
 const db=await openDatabase();if(!db)return false;
 return new Promise<boolean>(resolve=>{try{const tx=db.transaction(WORKING_STORE,"readwrite");tx.oncomplete=()=>resolve(true);tx.onerror=()=>resolve(false);tx.onabort=()=>resolve(false);const store=tx.objectStore(WORKING_STORE);store.put({id:`generation:${id}`,output,updatedAt:Date.now()});const scan=store.openCursor();scan.onsuccess=()=>{const c=scan.result;if(!c)return;if(String(c.key).startsWith("generation:")&&c.value.updatedAt<Date.now()-7*86400000)c.delete();c.continue();};}catch{resolve(false);}});
};

export const listCarouselDrafts=async():Promise<import('./carousel').CarouselDraft[]>=>{
 const all=await withStore<Record<string,unknown>[]>('readonly',store=>store.getAll(),[],WORKING_STORE);
 return all.filter(row=>String(row.id).startsWith('carousel:')&&row.plan).sort((a,b)=>Number(b.updatedAt)-Number(a.updatedAt)) as unknown as import('./carousel').CarouselDraft[];
};
export const saveCarouselDraft=async(draft:import('./carousel').CarouselDraft):Promise<boolean>=>{
 const db=await openDatabase();if(!db)return false;
 return new Promise(resolve=>{try{const tx=db.transaction(WORKING_STORE,'readwrite');tx.oncomplete=()=>resolve(true);tx.onerror=()=>resolve(false);tx.onabort=()=>resolve(false);tx.objectStore(WORKING_STORE).put(draft);}catch{resolve(false);}});
};

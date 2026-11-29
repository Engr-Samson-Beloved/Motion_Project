import {spawn} from "node:child_process";

const commands = [
  {name:"Creator",command:"vite",args:["--host","127.0.0.1","--port","5173","--strictPort"]},
  {name:"Timeline",command:"remotion",args:["studio","--port","3001","--no-open"]},
];

const children = commands.map(({name,command,args}) => {
  const child = spawn(command,args,{stdio:"inherit",shell:process.platform==="win32"});
  child.on("error",(error)=>{
    process.stderr.write(`${name} could not start: ${error.message}\n`);
    stop(1);
  });
  child.on("exit",(code)=>{
    if (!stopping) stop(code ?? 1);
  });
  return child;
});

let stopping=false;
const stop=(code=0)=>{
  if(stopping)return;
  stopping=true;
  for(const child of children) if(child.exitCode===null) child.kill("SIGTERM");
  process.exitCode=code;
};

process.on("SIGINT",()=>stop(0));
process.on("SIGTERM",()=>stop(0));
process.stdout.write("Creator: http://localhost:5173/\nProfessional timeline: http://localhost:3001/\n");

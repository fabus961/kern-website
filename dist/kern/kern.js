// Kern 1. Typed graphs, register bytecode and explicit host capabilities.
import {encodeImage,decodeImage} from './codec.js';
const LIMIT = Object.freeze({
  json: 1_000_000, depth: 160, nodes: 2048, functions: 64, inputs: 128,
  tests: 128, api: 16, steps: 100_000, list: 8192, string: 32768, cells: 2_000_000
});
const types = ['num', 'bool', 'str', 'num[]', 'bool[]', 'str[]'];
const own = (o,k) => Object.hasOwn(o,k);
const pairs = Object.entries;
const from = Object.fromEntries;
const keys = Object.keys;
function fail(code,path,message) {
  throw Object.assign(new Error(message), {name:'KernError',code,path});
}
function must(ok,code,path,message) {
  if (!ok) fail(code,path,message);
}
function limit(ok,path,what) {
  must(ok,'LIMIT',path,'Grenze überschritten · ' + what);
}
function dict(o,path) {
  must(o && typeof o === 'object' && !Array.isArray(o),'SHAPE',path,'Objekt erwartet');
  return o;
}
function fields(o,path,required,optional=[]) {
  dict(o,path);
  for (const k of required) must(own(o,k),'MISSING',path+'/'+k,'Feld fehlt');
  for (const k of keys(o)) must(required.includes(k)||optional.includes(k),'FIELD',path+'/'+k,'Unbekanntes Feld');
}
function id(k,path) {
  must(typeof k==='string' && /^[a-zA-Z][a-zA-Z0-9_]{0,63}$/.test(k) &&
    !['constructor','prototype'].includes(k),'ID',path,'Ungültiger Name');
}
function ref(v) {
  return typeof v==='string' && v.startsWith('$') && !v.startsWith('$$') ? v.slice(1) : null;
}
function literal(v) {
  return typeof v==='string' && v.startsWith('$$') ? v.slice(1) : v;
}
function fits(v,t) {
  if (t.endsWith('[]')) return Array.isArray(v) && v.length<=LIMIT.list && v.every(x=>fits(x,t.slice(0,-2)));
  return t==='num' ? Number.isFinite(v) : t==='str' ? typeof v==='string' && v.length<=LIMIT.string : t==='bool' && typeof v==='boolean';
}
function same(a,b) {
  if (a===b) return true;
  if (Array.isArray(a)) return Array.isArray(b) && a.length===b.length && a.every((v,i)=>same(v,b[i]));
  return a!==null && b!==null && typeof a==='object' && typeof b==='object' &&
    !Array.isArray(b) && keys(a).length===keys(b).length && keys(a).every(k=>own(b,k)&&same(a[k],b[k]));
}
function record(data,shape,path) {
  fields(data,path,keys(shape));
  for (const [k,t] of pairs(shape)) must(fits(data[k],t),'TYPE',path+'/'+k,t+' erwartet (Wert oder Größe ungültig)');
}
function depth(n,path) {
  limit(n<=LIMIT.depth,path,'Verschachtelung');
}

// Offsets include the optional BOM. Columns count UTF-16 code units, as in textareas.
function position(text,offset) {
  const before=text.slice(0,offset), lines=before.split(/\r\n?|\n/);
  return {offset,byteOffset:new TextEncoder().encode(before).length,
    line:lines.length,column:lines.at(-1).length+1};
}
const pointer=k=>String(k).replaceAll('~','~0').replaceAll('/','~1');

// Only rescan on failure. Walk JSON tokens, never search the text for a node name.
export function diagnose(text,error,at) {
  const {code,message}=error;
  let path=error.path??'',location=error.location;
  if(!location && code!=='JSON' && typeof text==='string' && text.length<=LIMIT.json){
    const stack=[];
    const tokens=/"(?:[^"\\]|\\.)*"|[{}\[\]]|true|false|null|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/g;
    for(const m of text.matchAll(tokens)){
      const s=m[0], parent=stack.at(-1);
      if(s==='}'||s===']'){stack.pop();continue;}
      const key=s[0]==='"' && parent?.object && parent.key===undefined;
      if(key)parent.key=JSON.parse(s);
      const current=parent?parent.path+'/'+pointer(parent.object?parent.key:parent.index):'';
      if(at!==undefined?m.index===at:current===path && key===['ID','FIELD','DUPLICATE'].includes(code)){
        path=current;location=position(text,m.index);break;
      }
      if(key)continue;
      if(parent){parent.index++;parent.key=undefined;}
      if(stack.length>LIMIT.depth)break;
      if(s==='{'||s==='[')stack.push({path:current,object:s==='{',index:0});
    }
  }
  const match=path.match(/\/let\/([^/]+)/);
  return {code,path,message,...(match?{node:match[1]}:{}),...(location?{location}:{})};
}

// JSON.parse alone silently keeps the last value when two nodes share an ID.
export function parse(text) {
  must(typeof text==='string','JSON','','JSON-Text erwartet');
  limit(text.length<=LIMIT.json,'','JSON-Länge');
  const source=text,bom=text.charCodeAt(0)===0xfeff?1:0;
  text=text.slice(bom);
  let obj;
  try { obj=JSON.parse(text); } catch (e) {
    let offset=e.message.match(/position (\d+)/)?.[1]??(/end of JSON/i.test(e.message)?text.length:undefined);
    const lineColumn=e.message.match(/line (\d+) column (\d+)/i);
    if(offset===undefined&&lineColumn){
      const lines=text.match(/[^\r\n]*(?:\r\n?|\n|$)/g);
      offset=lines.slice(0,Number(lineColumn[1])-1).join('').length+Number(lineColumn[2])-1;
    }
    throw Object.assign(new Error('Ungültiges JSON'),{name:'KernError',code:'JSON',path:'',
      ...(offset!==undefined?{location:position(source,bom+Number(offset))}:{})});
  }
  const stack=[];
  const tokens=/"(?:[^"\\]|\\.)*"|[{}\[\]]|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/g;
  for (const m of text.matchAll(tokens)) {
    const s=m[0];
    if (s==='{' || s==='[') { stack.push(new Set()); depth(stack.length,''); }
    else if (s==='}' || s===']') stack.pop();
    else if (s[0]==='"') {
      let i=m.index+s.length;
      while (/\s/.test(text[i]||'')) ++i;
      if (text[i]!==':') continue;
      const name=JSON.parse(s), seen=stack.at(-1);
      if(seen.has(name)){
        const error=Object.assign(new Error('Doppelter Schlüssel'),{name:'KernError',code:'DUPLICATE'});
        throw Object.assign(error,diagnose(source,error,bom+m.index));
      }
      seen.add(name);
    } else must(Number.isFinite(Number(s)),'NUMBER','','Zahl außerhalb des Wertebereichs');
  }
  return obj;
}

// Signatures are also the compact instruction reference returned by "ops".
const OPS=new Map();
function op(name,args,result,execute) {
  OPS.set(name,{args:args.split(' '),result,execute});
}
op('add','num num','num',(a,b)=>a+b);
op('sub','num num','num',(a,b)=>a-b);
op('mul','num num','num',(a,b)=>a*b);
op('div','num num','num',(a,b)=>a/b);
op('mod','num num','num',(a,b)=>a%b);
op('min','num num','num',Math.min);
op('max','num num','num',Math.max);
op('abs','num','num',Math.abs);
op('floor','num','num',Math.floor);
op('ceil','num','num',Math.ceil);
op('round','num','num',Math.round);
op('gt','num num','bool',(a,b)=>a>b);
op('ge','num num','bool',(a,b)=>a>=b);
op('lt','num num','bool',(a,b)=>a<b);
op('le','num num','bool',(a,b)=>a<=b);
op('eq','T T','bool',same);
op('ne','T T','bool',(a,b)=>!same(a,b));
op('and','bool bool','bool');
op('or','bool bool','bool');
op('not','bool','bool',a=>!a);
op('if','bool T T','T');
op('concat','str str','str',(a,b)=>a+b);
op('len','T[]','num',a=>a.length);
op('at','T[] num','T',(a,i)=>a[i]);
op('sum','num[]','num',a=>a.reduce((s,x)=>s+x,0));
op('range','num','num[]',n=>Array.from({length:n},(_,i)=>i));
op('call','fn ...','return');
op('map','fn T[]','U[]');
op('filter','fn T[]','T[]');
op('fold','fn T[] U','U');

export function catalog() {
  return {kern:1,types:[...types],limits:{...LIMIT},ops:from([...OPS].map(([k,s])=>[k,s.args.join(' ')+' -> '+s.result]))};
}
function signature(name,args,path,resolveFunction) {
  const spec=OPS.get(name);
  if (name==='call'||name==='map'||name==='filter'||name==='fold') {
    const f=resolveFunction(), p=Object.values(f.inputs), ret=f.returns;
    if (name==='call') {
      must(same(args,p),'TYPE',path,'Funktionsargumente erwartet · '+p.join(', '));
      return ret;
    }
    const a=args[0], acc=args[1];
    must(a?.endsWith('[]'),'TYPE',path,'Liste erwartet');
    const t=a.slice(0,-2);
    if (name==='fold') {
      must(same(p,[acc,t]) && ret===acc,'TYPE',path,'fold braucht (Akkumulator, Element) → Akkumulator');
      return acc;
    }
    must(same(p,[t]),'TYPE',path,'Funktion mit einem Parameter vom Typ '+t+' erwartet');
    if (name==='filter') {
      must(ret==='bool','TYPE',path,'filter erwartet eine boolesche Funktion');
      return a;
    }
    must(!ret.endsWith('[]'),'TYPE',path,'map kann keine verschachtelte Liste erzeugen');
    return ret+'[]';
  }
  let generic;
  for (const [i,t] of spec.args.entries()) {
    let v=args[i];
    if (t==='T[]') {
      must(v.endsWith('[]'),'TYPE',path+'/'+(i+1),'Liste erwartet');
      v=v.slice(0,-2);
    }
    if (t==='T'||t==='T[]') generic ??= v;
    const expected=t.startsWith('T')?generic:t;
    must(v===expected,'TYPE',path+'/'+(i+1),expected+' erwartet, '+v+' erhalten');
  }
  return spec.result==='T'?generic:spec.result;
}

function settings(p) {
  const state=own(p,'state')?dict(p.state,'/state'):{};
  const api=own(p,'api')?dict(p.api,'/api'):{};
  const ins={...dict(p.in,'/in')};
  limit(keys(api).length<=LIMIT.api,'/api','API-Bindungen');
  for(const [kind,defs] of [['state',state],['api',api]]) {
    for(const [k,d] of pairs(defs)) {
      const path='/'+kind+'/'+k;
      id(k,path);
      must(!own(ins,k),'DUPLICATE',path,'Name mehrfach vergeben');
      fields(d,path,kind==='state'?['type','init','next']:['type','path']);
      must(types.includes(d.type),'TYPE',path+'/type','Unbekannter Typ');
      ins[k]=d.type;
      if(kind==='state') {
        must(fits(d.init,d.type),'TYPE',path+'/init','Startwert muss Typ '+d.type+' haben');
      }else{
        must(Array.isArray(d.path)&&d.path.length<=16&&d.path.every(v=>
          (typeof v==='string'&&v.length<=128)||(Number.isInteger(v)&&v>=0&&v<LIMIT.list)),
          'PATH',path+'/path','JSON-Pfad mit maximal 16 Schlüsseln oder Indizes erwartet');
      }
    }
  }
  return {state,api,ins};
}
function stateTypes(defs) { return from(pairs(defs).map(([k,d])=>[k,d.type])); }
function stateValues(defs,provided) {
  if(provided===undefined) return from(pairs(defs).map(([k,d])=>[k,structuredClone(d.init)]));
  record(provided,stateTypes(defs),'/state');
  return provided;
}
function extract(api,mock,path='/mock') {
  if(mock===undefined && !keys(api).length) return {};
  must(mock!==undefined,'SERVICE',path,'API benötigt Mock-Daten oder eine explizite Dienstkonfiguration');
  fields(mock,path,keys(api));
  return from(pairs(api).map(([k,d])=>{
    let v=mock[k];
    for(const part of d.path){
      const valid=typeof part==='number'?Array.isArray(v):v!==null&&typeof v==='object'&&!Array.isArray(v);
      must(valid&&own(v,part),'PATH',path+'/'+k,'Antwort enthält den vereinbarten JSON-Pfad nicht');
      v=v[part];
    }
    must(fits(v,d.type),'TYPE',path+'/'+k,'API erwartet '+d.type);
    return [k,v];
  }));
}
function analyze(p) {
  fields(p,'',['kern','in','let','out'],['fn','tests','state','api']);
  const {state,api,ins}=settings(p);
  must(p.kern===1,'VERSION','/kern','Version 1 erwartet');
  const functions=own(p,'fn') ? dict(p.fn,'/fn') : {};
  const declared=new Map(), ready=new Map(), active=new Set();
  limit(keys(functions).length<=LIMIT.functions,'/fn','Funktionen');
  let count=0;
  for (const [name,f] of pairs(functions)) {
    const path='/fn/'+name;
    id(name,path);
    fields(f,path,['params','let','return']);
    must(Array.isArray(f.params),'SHAPE',path+'/params','Parameterliste erwartet');
    const names=new Set();
    for (const [i,param] of f.params.entries()) {
      const where=path+'/params/'+i;
      must(Array.isArray(param)&&param.length===2,'SHAPE',where,'[Name, Typ] erwartet');
      id(param[0],where);
      must(!names.has(param[0]),'DUPLICATE',where,'Parametername doppelt');
      names.add(param[0]);
    }
    declared.set(name,from(f.params));
  }
  function compileFn(name,n,path) {
    must(declared.has(name),'FUNCTION',path,'Unbekannte Funktion '+name);
    must(!active.has(name),'CYCLE',path,'Rekursiver Funktionsaufruf '+name);
    if (ready.has(name)) return ready.get(name);
    depth(n,path);
    active.add(name);
    const f=functions[name];
    const compiled=scope(declared.get(name),f.let,{result:f.return},'/fn/'+name,n);
    compiled.returns=compiled.outputs.result;
    ready.set(name,compiled);
    active.delete(name);
    return compiled;
  }
  function scope(ins,defs,outs,base,n) {
    dict(ins,base+'/in'); dict(defs,base+'/let'); dict(outs,base+'/out');
    limit(keys(ins).length<=LIMIT.inputs,base,'Eingaben');
    limit(keys(outs).length<=LIMIT.inputs,base,'Ausgaben');
    count+=keys(defs).length;
    limit(count<=LIMIT.nodes,base,'Knoten');
    for (const [k,t] of pairs(ins)) {
      id(k,base+'/in/'+k);
      must(types.includes(t),'TYPE',base+'/in/'+k,'Unbekannter Typ');
    }
    for (const k of keys(defs)) {
      id(k,base+'/let/'+k);
      must(!own(ins,k),'DUPLICATE',base+'/let/'+k,'Name bereits als Eingabe belegt');
    }
    const nodes=new Map(), pending=new Set();
    function operand(v,path,d) {
      const k=ref(v);
      if (k!==null) {
        if (own(ins,k)) return ins[k];
        must(own(defs,k),'REF',path,'Unbekannte Referenz $'+k);
        return node(k,d).type;
      }
      const t=types.slice(0,3).find(t=>fits(literal(v),t));
      must(t,'OPERAND',path,'Skalar oder $Referenz erwartet');
      return t;
    }
    function node(k,d) {
      const path=base+'/let/'+k;
      depth(d,path);
      if (nodes.has(k)) return nodes.get(k);
      must(!pending.has(k),'CYCLE',path,'Zyklus bei $'+k);
      pending.add(k);
      const expr=defs[k];
      must(Array.isArray(expr)&&typeof expr[0]==='string','SHAPE',path,'Operationsliste erwartet');
      const [op,...raw]=expr, spec=OPS.get(op);
      must(spec,'OP',path+'/0','Unbekannte Operation '+op);
      must(op==='call' ? raw.length>0 && raw.length<=LIMIT.inputs+1 : raw.length===spec.args.length,
        'ARITY',path,'Argumente erwartet · '+spec.args.join(' '));
      const hasFn=spec.args[0]==='fn';
      const fn=hasFn?raw[0]:null;
      if (hasFn) id(fn,path+'/1');
      const values=raw.slice(hasFn?1:0);
      const argtypes=values.map((v,i)=>operand(v,path+'/'+(i+(hasFn?2:1)),d+1));
      const type=signature(op,argtypes,path,()=>compileFn(fn,d+1,path+'/1'));
      const info={op,type,deps:[...new Set(values.map(ref).filter(x=>x!==null))],...(hasFn?{fn}:{})};
      nodes.set(k,info); pending.delete(k);
      return info;
    }
    for (const k of keys(defs)) node(k,n);
    must(keys(outs).length>0,'SHAPE',base+'/out','Mindestens eine Ausgabe erwartet');
    const outputs=from(pairs(outs).map(([k,v])=>{
      const path=base?base+'/return':'/out/'+k;
      id(k,path);
      return [k,operand(v,path,n)];
    }));
    if(!base) for(const [k,d] of pairs(state)){
      const path='/state/'+k+'/next';
      must(operand(d.next,path,n)===d.type,'TYPE',path,'Zustand erwartet '+d.type);
    }
    return {inputs:ins,nodes:from(nodes),outputs};
  }
  const main=scope(ins,p.let,p.out,'',0);
  for (const name of declared.keys()) compileFn(name,0,'/fn/'+name);
  if (own(p,'tests')) {
    must(Array.isArray(p.tests),'SHAPE','/tests','Testliste erwartet');
    limit(p.tests.length<=LIMIT.tests,'/tests','Tests');
    p.tests.forEach((t,i)=>{
      const path='/tests/'+i;
      fields(t,path,['in','out'],['state','next','mock']);
      record(t.in,p.in,path+'/in');
      if(own(t,'state'))record(t.state,stateTypes(state),path+'/state');
      if(own(t,'next'))record(t.next,stateTypes(state),path+'/next');
      extract(api,t.mock,path+'/mock');
      record(t.out,main.outputs,path+'/out');
    });
  }
  return {...main,inputs:p.in,state,api,functions:from(ready)};
}
export function check(p) {
  return {valid:true,...analyze(p),tests:p.tests?.length??0};
}

function size(value) {
  if (typeof value==='string') return value.length+1;
  if (Array.isArray(value)) return value.reduce((n,x)=>n+size(x),1);
  return 1;
}
// Binary ABI 1. Preserve order when adding new operations in future versions.
const NAMES=[...OPS.keys()];
const OP=from(NAMES.map((name,i)=>[name,i]));
const ISA=NAMES.map(name=>OPS.get(name));
const isCall=n=>ISA[n].args[0]==='fn';
function lower(p) {
  const constants=[], entries=new Map(), fnNames=keys(p.fn??{});
  const negativeZero=Symbol();
  function constant(v){
    const key=Object.is(v,-0)?negativeZero:v;
    if(!entries.has(key)){
      entries.set(key,constants.length);
      constants.push(v);
    }
    return -1-entries.get(key);
  }
  function block(params,defs){
    const regs=new Map([...params,...keys(defs)].map((k,i)=>[k,i]));
    const addr=v=>ref(v)===null?constant(literal(v)):regs.get(ref(v));
    const code=pairs(defs).map(([k,[name,...args]])=>{
      const op=OP[name];
      return isCall(op)?[k,op,fnNames.indexOf(args[0]),...args.slice(1).map(addr)]:[k,op,...args.map(addr)];
    });
    return {code,addr};
  }
  const typed=tuples=>tuples.map(([k,t])=>[k,types.indexOf(t)]);
  const functions=fnNames.map(name=>{
    const f=p.fn[name], b=block(f.params.map(([k])=>k),f.let);
    return [name,typed(f.params),b.code,b.addr(f.return)];
  });
  const state=p.state??{}, api=p.api??{};
  const main=block([...keys(p.in),...keys(state),...keys(api)],p.let);
  return [constants,typed(pairs(p.in)),
    pairs(state).map(([k,d])=>[k,types.indexOf(d.type),d.init,main.addr(d.next)]),
    pairs(api).map(([k,d])=>[k,types.indexOf(d.type),d.path]),
    functions,main.code,pairs(p.out).map(([k,v])=>[k,main.addr(v)])];
}

// Verify the binary by checking addresses and reconstructing a bounded graph for
// the same semantic checks as source. The VM runs the original instructions.
function verifyImage(image) {
  const valid=ok=>must(ok,'BYTECODE','','Ungültiges Bytecode-Programm');
  const tuple=(t,n)=>{valid(Array.isArray(t)&&t.length===n);return t};
  const rows=(v,max)=>{valid(Array.isArray(v)&&v.length<=max);return v};
  const index=(table,n)=>{valid(Number.isInteger(n)&&n>=0&&n<table.length);return table[n]};
  const [pool,ins,state,api,functions,main,outputs]=tuple(image,7);
  rows(pool,LIMIT.json);rows(state,LIMIT.inputs);rows(api,LIMIT.api);rows(functions,LIMIT.functions);
  for(const v of pool) valid(typeof v==='number'||typeof v==='string'||typeof v==='boolean');
  const name=t=>{valid(Array.isArray(t));id(t[0],'/bytecode');return t[0]};
  const params=raw=>rows(raw,LIMIT.inputs).map(t=>[name(tuple(t,2)),index(types,t[1])]);
  const fnNames=functions.map(f=>name(tuple(f,4)));
  let chars=0, nodeCount=0;
  function block(names,code){
    rows(code,LIMIT.nodes);
    nodeCount+=code.length;valid(nodeCount<=LIMIT.nodes);
    const regs=[...names,...code.map(name)];
    const value=a=>{
      valid(Number.isInteger(a));
      const v=a<0?index(pool,-1-a):'$'+index(regs,a);
      chars+=typeof v==='string'?v.length:1;
      valid(chars<=LIMIT.json);
      return a<0&&typeof v==='string'&&v.startsWith('$')?'$'+v:v;
    };
    const defs=from(code.map(line=>{
      valid(line.length>=2&&line.length<=LIMIT.inputs+3);
      const [k,n,...args]=line, op=index(NAMES,n);
      return [k,isCall(n)?[op,index(fnNames,args[0]),...args.slice(1).map(value)]:[op,...args.map(value)]];
    }));
    return {defs,value};
  }
  const fns=from(functions.map(([k,raw,code,result])=>{
    const ps=params(raw), b=block(ps.map(([key])=>key),code);
    return [k,{params:ps,let:b.defs,return:b.value(result)}];
  }));
  const inputs=from(params(ins)), b=block([...keys(inputs),...state.map(name),...api.map(name)],main);
  const p={kern:1,in:inputs,let:b.defs,out:from(rows(outputs,LIMIT.inputs).map(t=>[name(tuple(t,2)),b.value(t[1])]))};
  if(functions.length)p.fn=fns;
  if(state.length)p.state=from(state.map(t=>[name(tuple(t,4)),{type:index(types,t[1]),init:t[2],next:b.value(t[3])}]));
  if(api.length)p.api=from(api.map(t=>[name(tuple(t,3)),{type:index(types,t[1]),path:t[2]}]));
  const shape=analyze(p);
  valid(same(lower(p),image));
  return {shape,image,p};
}
export function compile(p) {
  analyze(p);
  const image=lower(p);
  // Only release artifacts that also meet the loader's structural limits.
  verifyImage(image);
  return encodeImage(image);
}
function decode(bytes){
  try{return verifyImage(decodeImage(bytes))}
  catch(e){if(e.code==='BYTECODE')throw e;fail('BYTECODE',e.path??'','Ungültiger Bytecode · '+e.message)}
}
export function decompile(bytes){return decode(bytes).p}
export function disassemble(bytes){
  const {image}=decode(bytes);
  const [constants,inputs,state,api,functions,code,outputs]=image;
  const lines=(ops,offset)=>ops.map(([id,n,...args],i)=>({
    register:i+offset,id,opcode:n,op:NAMES[n],...(isCall(n)?{function:functions[args.shift()][0]}:{}),args
  }));
  return {version:1,constants,inputs,state,api,types:[...types],
    functions:functions.map(([name,params,ops,result])=>({name,params,code:lines(ops,params.length),result})),
    code:lines(code,inputs.length+state.length+api.length),outputs};
}
function machine(vm,input,options,budget={steps:0,cells:0}){
  const {shape,image}=vm;
  record(input,shape.inputs,'/in');
  const prev=stateValues(shape.state,options.state),remote=extract(shape.api,options.mock);
  const [pool,params,state,api,functions,main,outputs]=image;
  let steps=0;
  const trace=[];
  function tick(path){++steps;limit(++budget.steps<=LIMIT.steps,path,'Schritte')}
  function charge(v,path){budget.cells+=size(v);limit(budget.cells<=LIMIT.cells,path,'Datenvolumen')}
  function frame(code,info,argumentsList,base,n){
    const start=argumentsList.length,registers=argumentsList;
    function read(r,d=n){
      if(r<0)return pool[-1-r];
      if(registers[r]!==undefined)return registers[r];
      const instruction=code[r-start],k=instruction[0],op=instruction[1],path=base+'/let/'+k;
      depth(d,path);tick(path);
      const shift=isCall(op)?3:2;
      const get=i=>read(instruction[shift+i],d+1);
      const invoke=(...args)=>{
        const [name,,body,result]=functions[instruction[2]];
        tick(path);
        const v=frame(body,shape.functions[name],args,'/fn/'+name,d+1)(result);
        charge(v,path);
        return v;
      };
      let v;
      switch(op){
        case OP.if: v=get(0)?get(1):get(2);break;
        case OP.and: v=get(0)&&get(1);break;
        case OP.or: v=get(0)||get(1);break;
        case OP.call: v=invoke(...instruction.slice(3).map((_,i)=>get(i)));break;
        case OP.map: v=get(0).map(x=>invoke(x));break;
        case OP.filter: v=get(0).filter(x=>invoke(x));break;
        case OP.fold: v=get(0).reduce((a,x)=>invoke(a,x),get(1));break;
        default:{
          const args=instruction.slice(2).map((_,i)=>get(i));
          if((op===OP.mod||op===OP.div)&&args[1]===0)fail('ZERO',path,'Division durch null');
          if(op===OP.at)must(Number.isInteger(args[1])&&args[1]>=0&&args[1]<args[0].length,'INDEX',path,'Ungültiger Listenindex');
          if(op===OP.range)must(Number.isInteger(args[0])&&args[0]>=0&&args[0]<=LIMIT.list,'RANGE',path,'Ganzzahl von 0 bis '+LIMIT.list+' erwartet');
          if(op===OP.eq||op===OP.ne||op===OP.sum)charge(args[0],path);
          v=ISA[op].execute(...args);
        }
      }
      const type=info.nodes[k].type;
      must(fits(v,type),'VALUE',path,'Ergebnis außerhalb des Wertebereichs für '+type);
      charge(v,path);
      registers[r]=v;
      if(options.trace&&!base)trace.push({id:k,op:NAMES[op],value:v});
      return v;
    }
    return read;
  }
  const binding=[...params.map(([k])=>input[k]),...state.map(([k])=>prev[k]),...api.map(([k])=>remote[k])];
  const read=frame(main,shape,binding,'',0);
  const out=from(outputs.map(([k,r])=>{const x=read(r);charge(x,'/out/'+k);return [k,x]}));
  // Every next value observes the same previous state, including cross-field reads.
  const next=from(state.map(([k,,,r])=>{const x=read(r);charge(x,'/state/'+k);return [k,x]}));
  const result={out,steps};
  if(state.length)result.state=next;
  if(options.trace){
    result.trace=trace;
    if(state.length||api.length)result.sources={...prev,...remote};
  }
  return result;
}

function prepare(p){return {shape:analyze(p),image:lower(p)}}
export function run(p,input={},options={}){return machine(prepare(p),input,options)}
async function dispatch(vm,input,options) {
  const {shape}=vm,ids=keys(shape.api);
  must(!(options.mock!==undefined&&options.services!==undefined),'SERVICE','/api','Nur Mock oder Dienste angeben');
  if(options.signal?.aborted)fail('ABORT','/api','Ausführung abgebrochen');
  if(!ids.length||options.mock!==undefined)return machine(vm,input,options);
  record(input,shape.inputs,'/in');
  const prev=structuredClone(stateValues(shape.state,options.state));
  const payload=structuredClone(input), bindings=options.services??{};
  const jobs=ids.map(k=>{
    must(own(bindings,k)&&typeof bindings[k]==='function','SERVICE','/api/'+k,'Dienst nicht freigegeben');
    return [k,bindings[k]];
  });
  const timeout=options.timeoutMs??60000;
  must(Number.isInteger(timeout)&&timeout>0&&timeout<=60000,'TIMEOUT','/api','Zeitlimit muss zwischen 1 und 60000 ms liegen');
  const ctrl=new AbortController();
  const cancel=()=>ctrl.abort('ABORT');
  options.signal?.addEventListener('abort',cancel,{once:true});
  const timer=setTimeout(()=>ctrl.abort('TIMEOUT'),timeout);
  const aborted=new Promise((_,reject)=>ctrl.signal.addEventListener('abort',()=>{
    const code=ctrl.signal.reason;
    reject(Object.assign(new Error(code==='TIMEOUT'?'Zeitlimit überschritten':'Ausführung abgebrochen'),{code,path:'/api'}));
  },{once:true}));
  try{
    const responses=await Promise.race([aborted,Promise.all(jobs.map(async ([k,fn])=>{
      try{return [k,await fn(structuredClone(payload),{signal:ctrl.signal})]}
      catch(e){
        if(ctrl.signal.aborted)fail(ctrl.signal.reason,'/api/'+k,'Ausführung abgebrochen');
        if(e?.name==='KernHostError')throw e;
        fail('SERVICE','/api/'+k,'Dienstaufruf fehlgeschlagen');
      }
    }))]);
    return machine(vm,payload,{...options,state:prev,mock:from(responses)});
  }finally{
    clearTimeout(timer);
    options.signal?.removeEventListener('abort',cancel);
    ctrl.abort('ABORT');
  }
}
export async function runAsync(p,input={},options={}){
  return dispatch(prepare(structuredClone(p)),input,options);
}
export function load(bytes){
  const vm=decode(bytes);
  return Object.freeze({
    run:(input={},options={})=>machine(vm,input,options),
    runAsync:(input={},options={})=>dispatch(vm,input,options),
    check:()=>structuredClone({valid:true,...vm.shape,tests:0})
  });
}
export function test(p){
  const vm=prepare(p),budget={steps:0,cells:0};
  const results=(p.tests??[]).map((t,index)=>{
    try{
      const answer=machine(vm,t.in,{state:t.state,mock:t.mock},budget);
      const actual=answer.out;
      const stateOK=!own(t,'next')||same(answer.state??{},t.next);
      const ok=same(actual,t.out)&&stateOK;
      return ok?{index,ok}:{index,ok,expected:t.out,actual,...(stateOK?{}:{expectedState:t.next,actualState:answer.state??{}})};
    }catch(e){
      if(e.name!=='KernError')throw e;
      const {code,path,message}=e;
      return {index,ok:false,error:{code,path,message}};
    }
  });
  const passed=results.filter(t=>t.ok).length;
  return {passed,failed:results.length-passed,results};
}
// Project an output onto its transitive dependencies, independent of concrete inputs.
export function slice(p,output) {
  const shape=analyze(p);
  must(own(p.out,output),'OUTPUT','/out','Unbekannte Ausgabe '+output);
  const functions=new Map();
  const pick=(o,ids)=>from(pairs(o).filter(([k])=>ids.has(k)));
  function project(scope,info,root) {
    const ids=new Set(), stack=[ref(root)];
    while (stack.length) {
      const k=stack.pop();
      if (k===null || ids.has(k)) continue;
      ids.add(k);
      if (!own(info.nodes,k)) continue;
      const {deps,fn}=info.nodes[k];
      stack.push(...deps);
      if (fn && !functions.has(fn)) {
        const f=p.fn[fn], part=project(f,shape.functions[fn],f.return);
        functions.set(fn,{...f,let:part.defs});
      }
    }
    return {defs:pick(scope.let,ids),ids};
  }
  const {defs,ids}=project(p,shape,p.out[output]);
  const result={kern:1,in:pick(p.in,ids),...(functions.size?{fn:from(functions)}:{}),let:defs,out:{[output]:p.out[output]}};
  // A slice reads the state snapshot. It never advances the full program.
  if(p.state){
    const read=pick(p.state,ids);
    if(keys(read).length)result.state=from(pairs(read).map(([k,v])=>[k,{...v,next:'$'+k}]));
  }
  if(p.api){
    const api=pick(p.api,ids);
    if(keys(api).length)result.api=api;
  }
  if (p.tests) {
    const seen=new Set();
    result.tests=[];
    for (const t of p.tests) {
      const item={in:pick(t.in,ids),out:{[output]:t.out[output]}};
      if(t.state&&result.state)item.state=pick(t.state,ids);
      if(result.api)item.mock=pick(t.mock,ids);
      const key=JSON.stringify(item);
      if (!seen.has(key)) result.tests.push(item);
      seen.add(key);
    }
  }
  analyze(result);
  return structuredClone(result);
}

function candidate(p,changes) {
  analyze(p);
  must(Array.isArray(changes)&&changes.length>0&&changes.length<=LIMIT.nodes,'PATCH','','Nichtleere Liste von Änderungen erwartet');
  const copy=structuredClone(p), touched=new Set();
  for (const [i,c] of changes.entries()) {
    const path='/'+i;
    fields(c,path,['id','was','set'],['fn']);
    id(c.id,path+'/id');
    let scope=copy;
    if (own(c,'fn')) {
      id(c.fn,path+'/fn');
      must(own(copy.fn??{},c.fn),'FUNCTION',path+'/fn','Funktion fehlt');
      scope=copy.fn[c.fn];
    }
    const key=(c.fn??'')+'/'+c.id;
    must(!touched.has(key),'PATCH',path,'Knoten mehrfach geändert');
    touched.add(key);
    must(own(scope.let,c.id)&&same(scope.let[c.id],c.was),'STALE',path+'/was','Erwarteter Ausgangszustand fehlt');
    scope.let[c.id]=structuredClone(c.set);
  }
  return {copy,report:test(copy)};
}

// Analyze both graphs. Function and node tables are in dependency order.
export function previewPatch(p,changes) {
  const {copy,report}=candidate(p,changes);
  const outputs=new Set(),next=new Set(),functions=new Set();
  const touched=new Set(changes.map(c=>(c.fn??'')+'/'+c.id));
  for (const program of [p,copy]) {
    const shape=analyze(program),changedReturns=new Set();
    function scan(scope,info) {
      const changed=new Set();
      for(const [k,{deps,fn}] of pairs(info.nodes)){
        if(touched.has(scope+'/'+k)||changedReturns.has(fn)||deps.some(d=>changed.has(d))){
          changed.add(k);
          if(scope)functions.add(scope);
          if(fn)functions.add(fn);
        }
      }
      return value=>changed.has(ref(value));
    }
    for(const [name,info] of pairs(shape.functions)){
      if(scan(name,info)(program.fn[name].return))changedReturns.add(name);
    }
    const affected=scan('',shape);
    for(const [name,value] of pairs(program.out))if(affected(value))outputs.add(name);
    for(const [name,field] of pairs(shape.state))if(affected(field.next))next.add(name);
  }
  const {passed,failed}=report;
  return {outputs:[...outputs].sort(),functions:[...functions].sort(),next:[...next].sort(),
    tests:{passed,failed},warning:passed+failed===0?'NO_TESTS':null};
}

export function patch(p,changes) {
  const {copy,report}=candidate(p,changes);
  if (report.failed) {
    const first=report.results.find(t=>!t.ok);
    fail('TEST','/tests/'+first.index,report.failed+' Test(s) fehlgeschlagen');
  }
  return copy;
}

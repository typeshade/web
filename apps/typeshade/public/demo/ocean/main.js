class nl{#e=new Set;#t=new WeakMap;track=(e,n)=>{for(const s of this.#e)s.deref()===void 0&&this.#e.delete(s);const i=this.#t.get(e);if(!n)i!==void 0&&this.#e.delete(i),this.#t.delete(e);else if(i===void 0){const s=new WeakRef(e);this.#t.set(e,s),this.#e.add(s)}};live(){return[...this.#e].map(e=>e.deref()).filter(e=>e!==void 0)}}const il="modulepreload",sl=function(t){return"/"+t},ba={},to=function(e,n,i){let s=Promise.resolve();if(n&&n.length>0){let r=function(l){return Promise.all(l.map(f=>Promise.resolve(f).then(u=>({status:"fulfilled",value:u}),u=>({status:"rejected",reason:u}))))};document.getElementsByTagName("link");const o=document.querySelector("meta[property=csp-nonce]"),c=o?.nonce||o?.getAttribute("nonce");s=r(n.map(l=>{if(l=sl(l),l in ba)return;ba[l]=!0;const f=l.endsWith(".css"),u=f?'[rel="stylesheet"]':"";if(document.querySelector(`link[href="${l}"]${u}`))return;const p=document.createElement("link");if(p.rel=f?"stylesheet":il,f||(p.as="script"),p.crossOrigin="",p.href=l,c&&p.setAttribute("nonce",c),document.head.appendChild(p),f)return new Promise((_,d)=>{p.addEventListener("load",_),p.addEventListener("error",()=>d(Error(`Unable to preload CSS for ${l}`)))})}))}function a(r){const o=new Event("vite:preloadError",{cancelable:!0});if(o.payload=r,window.dispatchEvent(o),!o.defaultPrevented)throw r}return s.then(r=>{for(const o of r||[])o.status==="rejected"&&a(o.reason);return e().catch(a)})},al="load(): the CPU tier runs a module's CPU program, which this manifest does not carry; a manifest read from JSON or made by packModule() has none. Load the default export of the module's host import (change 0120, O2 (a)).";function rl(t,e,n){const i=n===void 0?t:t.map(s=>no(s,n));return e===void 0?[...i]:e.map(s=>typeof s=="string"?s:i[s])}function no(t,e){if(!Array.isArray(t))return t;const n=t;return Array.from({length:n.length/e},(i,s)=>n.slice(s*e,(s+1)*e))}const Ys=new Float32Array(1),Sa=new Uint32Array(Ys.buffer),ol=new Int32Array(Ys.buffer);function io(t,e){const n=t[0]??0,i=t[1]??0,s=t.subarray(2),a=Math.min(n,s.length),r=[];let o=0,c=0;const l=u=>(Sa[0]=u,Ys[0]),f=u=>{if(typeof u=="string"){const _=s[c++];switch(u){case"u32":return _;case"i32":return Sa[0]=_,ol[0];case"bool":return _!==0;case"f32":return l(_);case"f64":return l(_)+l(s[c++])}}if("vec"in u)return Array.from({length:u.vec},()=>f(u.of));if("mat"in u)return Array.from({length:u.mat[0]*u.mat[1]},()=>f(u.of));if("array"in u)return Array.from({length:u.n},()=>f(u.array));const p={};for(const[_,d]of u.struct)p[_]=f(d);return p};for(;o<a;){const u=e.sites[s[o]];if(u===void 0||o+u.words>s.length)break;const p=[s[o+1],s[o+2],s[o+3]];c=o+4;const _=u.args.map(d=>{if("label"in d)return d.label;const x=f(d.shape);return u.method==="table"&&typeof d.shape=="object"&&"mat"in d.shape?no(x,d.shape.mat[1]):x});r.push({e:{method:u.method,args:_,...u.span?{span:u.span}:{},invocation:p},seq:r.length}),o+=u.words}return r.sort((u,p)=>{const _=u.e.invocation,d=p.e.invocation;return _[2]-d[2]||_[1]-d[1]||_[0]-d[0]||u.seq-p.seq}),{events:r.map(u=>u.e),dropped:i}}const cl={GPU:"background:#6d28d9;color:#fff;border-radius:3px;padding:0 4px",CPU:"background:#0f766e;color:#fff;border-radius:3px;padding:0 4px"},ll="color:#888",so=t=>t.replace(/%/g,"%%");function ao(t,e){const n=e.length===0?" ":` ${so(e.join("  "))} `;return[`%c ${t} %c${n}`,cl[t],ll]}function fl(t){return t.span===void 0?void 0:`${t.span.file.split(/[\\/]/).pop()??t.span.file}:${t.span.line+1}`}function ul(t,e){const n=[],i=fl(t);i!==void 0&&n.push(i),t.invocation!==void 0&&n.push(`[${t.invocation.join(", ")}]`);const s=ao(e,n);return t.method==="table"?[{method:"log",args:s},{method:"table",args:t.args}]:[{method:t.method,args:[...s,...t.args]}]}function _l(t,e){const[n,...i]=ao("GPU",[]);return{method:"warn",args:[`${n}${so(t)}(): ${e} console calls did not fit the console buffer.`,...i]}}function qs(t,e){for(const n of ul(t,e))console[n.method](...n.args)}function ro(t,e){if(e===0)return;const n=_l(t,e);console[n.method](...n.args)}function pl(t,e,n){return async()=>{const i=[];for(const s of n){const a=new Uint32Array(await t.readBuffer(s.staging)),{events:r,dropped:o}=io(a,s.log);if(e!==void 0)for(const c of r)e(c);else{for(const c of r)qs(c,"GPU");ro(s.entry,o)}i.push({entry:s.entry,lines:r.length,dropped:o})}return i}}function dl(){try{return(typeof OffscreenCanvas<"u"?new OffscreenCanvas(1,1):typeof document<"u"?document.createElement("canvas"):void 0)?.getContext("webgl2")??null}catch{return null}}let es;function zi(){return es===void 0&&(es=dl()),es}const oo=1,hl=8;async function Un(t,e){try{return await t.mapAsync(oo),e(new DataView(t.getMappedRange()))}finally{t.unmap(),t.destroy()}}async function ml(t,e,n,i){const s=t.createBuffer({size:n,usage:oo|hl}),a=t.createCommandEncoder();return a.copyBufferToBuffer(e,0,s,0,n),t.queue.submit([a.finish()]),Un(s,i)}function Js(t){const e={};if(t!==void 0)for(const n in t){const i=t[n];typeof i=="number"&&(e[n]=i)}return Object.freeze(e)}const vl=new Set(["maxStorageBufferBindingSize","maxVertexBufferArrayStride","maxImmediateSize"]);function Gn(t){return t.startsWith("min")}function Al(t,e="createRuntime({ limits })"){for(const n of Object.keys(t)){const i=t[n];if(!Number.isInteger(i)||i<0)throw new TypeError(`${e}: ${n} takes a whole number of 0 or more; got ${String(i)}.`);if(Gn(n)&&n.endsWith("Alignment")){let s=1;for(;s<i;)s*=2;if(i===0||s!==i||i>=2**32)throw new TypeError(`${e}: ${n} takes a power of 2 below 2^32; got ${i}.`)}else if(vl.has(n)&&i%4!==0)throw new TypeError(`${e}: ${n} takes a multiple of 4; got ${i}.`)}}const Ht=256,co=Ht*2+2+1+8,ei=Ht*2,lo=ei+1,fo=ei+2,uo=ei+3,gl=t=>Math.imul(t,2654435761)>>>20;function yl(){let t=0;const e=new Array(8).fill(0);for(let n=0;n<Ht;n++){const i=gl(n);t=t+i>>>0,e[i&7]=e[i&7]+n>>>0}return{sum:t,bins:e}}const xl=`enable subgroups;

@group(0) @binding(0) var<storage, read_write> out: array<atomic<u32>>;

var<workgroup> tile: array<u32, ${Ht}>;

@compute @workgroup_size(${Ht}) @diagnostic(off, subgroup_uniformity)
fn probe(@builtin(local_invocation_index) lid: u32, @builtin(subgroup_invocation_id) sgi: u32, @builtin(subgroup_size) sgs: u32, @builtin(subgroup_id) sgid: u32, @builtin(num_subgroups) nsg: u32) {
  atomicStore(&out[lid], sgid);
  atomicStore(&out[${Ht}u + lid], sgi);
  if ((lid == 0u)) {
    atomicStore(&out[${ei}u], sgs);
    atomicStore(&out[${lo}u], nsg);
  }
  let v = ((lid * 2654435761u) >> 20u);
  let f = subgroupAdd(v);
  if ((sgi == 0u)) {
    tile[sgid] = f;
  }
  workgroupBarrier();
  if ((lid == 0u)) {
    var acc: u32 = 0u;
    for (var j: u32 = 0u; (j < nsg); j = (j + 1u)) {
      acc = (acc + tile[j]);
    }
    atomicStore(&out[${fo}u], acc);
  }
  var k: u32 = (v & 7u);
  var val: u32 = lid;
  var p: bool = true;
  for (var j: u32 = 0u; (j < 128u); j = (j + 1u)) {
    if (subgroupAny(p)) {
      let key = subgroupMin(select(4294967295u, k, p));
      let m = (p && (k == key));
      let s = subgroupAdd(select(0u, val, m));
      if (subgroupElect()) {
        atomicAdd(&out[${uo}u + key], s);
      }
      p = select(p, false, m);
    } else {
      break;
    }
  }
}
`;function wl(t,e={}){if(t.length<co)return null;const n=t[ei],i=t[lo];if(n<1||i<1||n*i<Ht)return null;const{sum:s,bins:a}=yl();if(t[fo]!==s)return null;for(let o=0;o<8;o++)if(t[uo+o]!==a[o])return null;let r=!0;for(let o=0;o<Ht;o++)(t[o]!==Math.floor(o/n)||t[Ht+o]!==o%n)&&(r=!1);return{minSize:typeof e.subgroupMinSize=="number"?e.subgroupMinSize:null,maxSize:typeof e.subgroupMaxSize=="number"?e.subgroupMaxSize:null,size:n,numSubgroups:i,consecutive:r}}const zs=new WeakMap;function kl(t){return zs.get(t)??null}function bl(t){return t.features?.has("subgroups")===!0}const Sl=1,zl=4,za=8,El=128,Tl=1;async function _o(t){const e=zs.get(t);if(e!==void 0)return e;let n=null;if(bl(t))try{n=await Cl(t)}catch{n=null}return zs.set(t,n),n}async function Cl(t){const e=co*4,n=t.createBuffer({size:e,usage:El|zl|za}),i=t.createBuffer({size:e,usage:Sl|za});try{t.pushErrorScope("validation");const a={layout:"auto",compute:{module:t.createShaderModule({code:xl}),entryPoint:"probe"}},r=t.createComputePipelineAsync!==void 0?await t.createComputePipelineAsync(a):t.createComputePipeline(a),o=t.createBindGroup({layout:r.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:n}}]});t.queue.writeBuffer(n,0,new ArrayBuffer(e));const c=t.createCommandEncoder(),l=c.beginComputePass();if(l.setPipeline(r),l.setBindGroup(0,o),l.dispatchWorkgroups(1,1,1),l.end(),c.copyBufferToBuffer(n,0,i,0,e),t.queue.submit([c.finish()]),await t.popErrorScope()!==null)return null;await i.mapAsync(Tl);const u=new Uint32Array(i.getMappedRange().slice(0));return i.unmap(),wl(u,Il(t))}finally{n.destroy(),i.destroy()}}function Il(t){const e=t.adapterInfo;return typeof e=="object"&&e!==null?e:{}}const po="0.1.0",Pl=Object.freeze({version:po,revision:null});function Ml(t){const e=t.adapterInfo?.vendor??"",n=t.adapterInfo?.architecture??"";if(/apple/i.test(e)||/^apple|metal/i.test(n))return!0;const i=t.rendererString??"";if(/apple|metal/i.test(i))return!0;const s=t.userAgent??"";return!!(/\b(iPhone|iPad|Macintosh)\b/.test(s)&&/AppleWebKit/.test(s))}function Bl(t){return Ml(t)?"integer":"float"}const Xs=new WeakMap,Ea=new WeakMap;function ho(t,e,n){if(t==="cpu")return"float";const i=e==null?void 0:Ea.get(e);if(i!==void 0)return i;const s=n??Zs(t,e),a=e==null?void 0:Xs.get(e),r=Bl({adapterInfo:{vendor:s.webgpu?.vendor??a?.vendor??void 0,architecture:s.webgpu?.architecture??a?.architecture??void 0},rendererString:`${s.webgl?.renderer??""} ${s.webgl?.unmaskedRenderer??""}`,userAgent:Ot(()=>globalThis.navigator?.userAgent)});return e!=null&&Ea.set(e,r),r}function Ot(t){try{return t()}catch{return}}function Dt(t,e){return Ot(()=>t?.[e])}function On(t){return typeof t=="string"&&t.trim()!==""?t:null}function Es(t,e,n){const i=typeof t=="object"&&t!==null?t:void 0,s=Dt(i,"isFallbackAdapter");return Object.freeze({provenance:i===void 0?"unavailable":e,vendor:On(Dt(i,"vendor")),architecture:On(Dt(i,"architecture")),device:On(Dt(i,"device")),description:On(Dt(i,"description")),fallback:typeof s=="boolean"?s:typeof n=="boolean"?n:null})}function Fl(t,e){Xs.set(t,Es(Dt(e,"info"),"adapter",Dt(e,"isFallbackAdapter")))}function Zs(t,e,n=null){let i=null,s=null;if(t==="webgpu"){const a=Dt(e??void 0,"adapterInfo"),r=e==null?void 0:Xs.get(e),o=a!==null&&typeof a=="object"?Es(a,"device",r?.fallback):r??Es(void 0,"unavailable"),c=Ot(()=>Array.from(Dt(e??void 0,"features")??[]).filter(f=>typeof f=="string").sort())??[],l=Ot(()=>Js(Dt(e??void 0,"limits")))??Object.freeze({});i=Object.freeze({...o,features:Object.freeze(c),limits:l})}else if(t==="webgl2"&&e!=null){const a=e,r=Ot(()=>a.getExtension("WEBGL_debug_renderer_info")),o=c=>c===void 0?null:On(Ot(()=>a.getParameter(c)));s=Object.freeze({vendor:o(Ot(()=>a.VENDOR)),renderer:o(Ot(()=>a.RENDERER)),unmaskedVendor:o(Ot(()=>r?.UNMASKED_VENDOR_WEBGL)),unmaskedRenderer:o(Ot(()=>r?.UNMASKED_RENDERER_WEBGL))})}return Object.freeze({build:Pl,tier:t,webgpu:i,webgl:s,subgroups:n===null?null:Object.freeze({...n})})}const mo=35,_n=t=>t.charCodeAt(0)===mo?t.slice(1):t,vo=t=>t.charCodeAt(0)===mo?`the field is missing. ${JSON.stringify(t)} is a private name, which an instance holds and a plain object does not. Build the value with new`:"the field is missing",Ao=new WeakMap,Ol=t=>Ao.get(t);function ld(t,e){if(t.e.k!=="o"||e.k!=="a"||e.e.k!=="o")return;const n=new Map(e.e.f.map(([s,a])=>[_n(s),a])),i=new Array(t.st/4).fill(-1);for(const[s,a]of t.e.f)i[a/4]=n.get(_n(s))??-1;Ao.set(e,{logical:t,offsets:i})}class Rl extends DataView{constructor(e,n,i,s){super(e),this.stride=n,this.physicalStride=i,this.offsets=s}stride;physicalStride;offsets;at(e){const n=this.offsets[e%this.stride/4];return n<0?-1:Math.floor(e/this.stride)*this.physicalStride+n}setFloat32(e,n,i){const s=this.at(e);s>=0&&super.setFloat32(s,n,i)}setInt32(e,n,i){const s=this.at(e);s>=0&&super.setInt32(s,n,i)}setUint32(e,n,i){const s=this.at(e);s>=0&&super.setUint32(s,n,i)}}function Dl(t){switch(t.k){case"s":return t.t==="f64"?8:4;case"v":return t.t==="f64"?(t.lo??0)+t.n*4:t.n*4;case"m":return t.c*t.cs;case"a":return(t.n??0)*t.st;case"o":return t.sz}}function Ni(t,e,n){return n==="f64"?t.getFloat32(e,!0)+t.getFloat32(e+4,!0):n==="f32"?t.getFloat32(e,!0):n==="i32"?t.getInt32(e,!0):t.getUint32(e,!0)}function Ei(t,e,n,i){return n.k==="m"?t.getFloat32(e+Math.floor(i/n.r)*n.cs+4*(i%n.r),!0):n.k==="v"&&n.t==="f64"?t.getFloat32(e+4*i,!0)+t.getFloat32(e+(n.lo??0)+4*i,!0):Ni(t,e+4*i,n.t)}let gt=class{constructor(e,n,i){this.problem=n,this.path=i===void 0?e:`${e}[${i}]`}problem;path};const Vl={i32:[-2147483648,2147483647],u32:[0,4294967295]};function oe(t){return t===null?"null":Array.isArray(t)?`an array of length ${t.length}`:ArrayBuffer.isView(t)?`a ${t.constructor.name}`:typeof t=="object"?"an object":typeof t=="string"?`the string ${JSON.stringify(t)}`:`${typeof t} ${String(t)}`}function Ta(t,e,n,i){if(typeof e!="number")throw new gt(n,`got ${oe(e)}`,i);if(t==="i32"||t==="u32"){const[s,a]=Vl[t];if(!Number.isInteger(e)||e<s||e>a)throw new gt(n,`got ${e}, which is not a whole number in the ${t} range`,i)}return e}function Ca(t,e,n){if(typeof t!="object"||t===null||typeof t.length!="number")throw new gt(n,`got ${oe(t)}`);const i=t;if(i.length!==e)throw new gt(n,Array.isArray(t)?`got ${oe(t)}`:`got ${oe(t)} of length ${i.length}`);return i}const ea={f32:Float32Array,i32:Int32Array,u32:Uint32Array,f64:Float64Array};function Kt(t){if(t.k==="s")return{n:1,t:t.t};if(t.k==="v")return{n:t.n,t:t.t}}function ti(t,e){return t.k==="m"&&e instanceof Float32Array?{n:t.c*t.r,t:"f32"}:void 0}const $l=new Uint8Array(new Uint16Array([1]).buffer)[0]===1;function go(t,e){if(!$l||t.k!=="a"||t.n!==null)return;const n=Kt(t.e);if(!(n===void 0||n.t==="f64"||t.st!==4*n.n)&&!(!(e instanceof ea[n.t])||e.length%n.n!==0))return e}function Ll(t,e,n){const i=Kt(t.e)??ti(t.e,e);if(i!==void 0){const s=ea[i.t];if(!(e instanceof s))throw new gt(n,`got ${oe(e)}, not a ${s.name}`);if(e.length%i.n!==0)throw new gt(n,`got ${e.length} numbers, which is not a whole number of ${i.n}-component elements`);return e.length/i.n}if(!Array.isArray(e))throw new gt(n,`got ${oe(e)}, not an array`);return e.length}function yn(t,e,n){if(t.k==="a"&&t.n===null){const i=Ll(t,e,n);if(i===0)throw new gt(n,"got an empty array, which WebGPU cannot bind");return i*t.st}return Dl(t)}function yo(t,e,n,i){if(n==="f64"){const s=Math.fround(i);t.setFloat32(e,s,!0),t.setFloat32(e+4,Math.fround(i-s),!0)}else n==="f32"?t.setFloat32(e,i,!0):n==="i32"?t.setInt32(e,i,!0):t.setUint32(e,i,!0)}function Ia(t,e,n,i,s){if(n.k==="m"){t.setFloat32(e+Math.floor(i/n.r)*n.cs+4*(i%n.r),s,!0);return}if(n.k==="v"&&n.t==="f64"){const a=Math.fround(s);t.setFloat32(e+4*i,a,!0),t.setFloat32(e+(n.lo??0)+4*i,Math.fround(s-a),!0)}else yo(t,e+4*i,n.t,s)}function Pa(t,e,[n,i,s],a,r){if(!(n in a))throw new gt(r,vo(n));nn(t,e+i,s,a[n],r)}function nn(t,e,n,i,s,a=!1){switch(n.k){case"s":{const r=a?Ul(n.t,i,s):Ta(n.t,i,s);yo(t,e,n.t,r);return}case"v":case"m":{const r=n.k==="v"?n.n:n.c*n.r,o=Ca(i,r,s);for(let c=0;c<r;c++)Ia(t,e,n,c,Ta(n.k==="v"?n.t:"f32",o[c],s,c));return}case"a":{const r=go(n,i);if(r!==void 0&&e+r.byteLength<=t.byteLength){new Uint8Array(t.buffer,t.byteOffset+e,r.byteLength).set(new Uint8Array(r.buffer,r.byteOffset,r.byteLength));return}const o=n.n===null?Kt(n.e)??ti(n.e,i):void 0;if(o!==void 0){const f=i,u=f.length/o.n;for(let p=0;p<u;p++)for(let _=0;_<o.n;_++)Ia(t,e+p*n.st,n.e,_,f[p*o.n+_]);return}const c=n.n===null?i:Ca(i,n.n,s);let l=0;try{for(;l<c.length;l++)nn(t,e+l*n.st,n.e,c[l],"")}catch(f){throw nn(t,e+l*n.st,n.e,c[l],`${s}[${l}]`),f}return}case"o":{if(typeof i!="object"||i===null||Array.isArray(i))throw new gt(s,`got ${oe(i)}`);const r=i;let o=n.f[0];try{for(o of n.f)Pa(t,e,o,r,"")}catch(c){throw Pa(t,e,o,r,`${s}.${o[0]}`),c}return}}}function Ul(t,e,n){const i=ea[t];if(!(e instanceof i)||e.length!==1)throw new gt(n,`got ${oe(e)}; a scalar the entry writes is passed as a ${i.name} of length 1, which the call writes back`);return e[0]}function Ti(t,e,n,i){switch(n.k){case"s":return Ni(t,e,n.t);case"v":case"m":{const s=n.k==="v"?n.n:n.c*n.r,a=xo(i,s)??new Array(s);for(let r=0;r<s;r++)a[r]=Ei(t,e,n,r);return a}case"a":{const s=go(n,i);if(s!==void 0&&e+s.byteLength<=t.byteLength)return new Uint8Array(s.buffer,s.byteOffset,s.byteLength).set(new Uint8Array(t.buffer,t.byteOffset+e,s.byteLength)),i;const a=n.n===null?Kt(n.e)??ti(n.e,i):void 0;if(a!==void 0){const o=i,c=o.length/a.n;for(let l=0;l<c;l++)for(let f=0;f<a.n;f++)o[l*a.n+f]=Ei(t,e+l*n.st,n.e,f);return o}const r=i;for(let o=0;o<r.length;o++)r[o]=Ti(t,e+o*n.st,n.e,r[o]);return r}case"o":{const s=i;for(const[a,r,o]of n.f)s[a]=Ti(t,e+r,o,s[a]);return s}}}function xo(t,e){return typeof t!="object"||t===null?void 0:t.length===e&&!Object.isFrozen(t)?t:void 0}const Gl=Symbol.for("typeshade.deviceView"),tn=new WeakMap;function Nl(t,e,n){for(const i of t){const s=tn.get(i);s!==void 0&&(tn.delete(i),s.clearPending=!1,e.push([i,s]),n(i,s.gpu?.size??0))}}function Wl(t){for(const[e,n]of t.splice(0))tn.set(e,n),n.clearPending=!0}const ta=t=>t.space==="uniform"||t.space==="storage",wo=t=>"guard"in t&&t.guard===!0,jl=t=>t.space==="storage"&&t.layout.k==="a"&&t.layout.n===null,Ma={clamp:"clamp-to-edge",repeat:"repeat",mirror:"mirror-repeat"};function Ba(t,e,n){switch(t.k){case"s":{const i=n?e[0]:e;return t.t==="f32"?Math.fround(i):i}case"v":case"m":{const i=Array.from(e);return t.k==="m"||t.t==="f32"?i.map(Math.fround):i}case"a":{const i=t.n===null?Kt(t.e)??ti(t.e,e):void 0;if(i!==void 0){const s=e,a=s.length/i.n,r=[];for(let o=0;o<a;o++)i.n===1?r.push(s[o]):r.push(Array.from({length:i.n},(c,l)=>s[o*i.n+l]));return r}return Array.from(e,s=>Ba(t.e,s,!1))}case"o":{const i=e,s={};for(const[a,,r]of t.f)s[_n(a)]=Ba(r,i[a],!1);return s}}}function Fa(t,e,n,i){switch(t.k){case"s":return e;case"v":case"m":{const s=e,a=xo(n,s.length);if(a===void 0)return[...s];for(let r=0;r<s.length;r++)a[r]=s[r];return a}case"a":{const s=t.n===null?Kt(t.e)??ti(t.e,n):void 0,a=e;if(s!==void 0){const o=n,c=o.length/s.n;for(let l=0;l<c;l++)if(s.n===1)o[l]=a[l];else for(let f=0;f<s.n;f++)o[l*s.n+f]=a[l][f];return o}const r=n;for(let o=0;o<r.length;o++)r[o]=Fa(t.e,a[o],r[o]);return r}case"o":{const s=n,a=e;for(const[r,,o]of t.f)s[r]=Fa(o,a[_n(r)],s[r]);return s}}}const Ai="timestamp-query",ts="subgroups",Hl=4096,Te={MAP_READ:1,COPY_SRC:4,COPY_DST:8,INDEX:16,VERTEX:32,UNIFORM:64,STORAGE:128,INDIRECT:256,QUERY_RESOLVE:512},ko=Te.STORAGE|Te.UNIFORM|Te.VERTEX|Te.INDEX|Te.INDIRECT|Te.COPY_DST|Te.COPY_SRC;function Oa(t,e){const n=t.createBuffer({size:e.byteLength,usage:ko});return t.queue.writeBuffer(n,0,e),n}function bo(t,e){return t.createBuffer({size:e,usage:ko})}function Kl(t,e,n){t.queue.writeBuffer(e,0,n)}let Xt,Ql={limits:Object.freeze({}),features:Object.freeze([])},Yl;function ql(){return Yl}function Jl(){if(Xt===void 0){const t=So(Ql).then(async e=>(e!==null&&await _o(e),e));Xt=t,t.then(e=>{Xt===t&&e!==null&&(na(e),e.lost.then(()=>{Xt===t&&(Xt=void 0)}))},()=>{Xt===t&&(Xt=void 0)})}return Xt}const Ra=new WeakMap;function na(t){let e=Ra.get(t);if(e===void 0){const n=Array.from(t.features??[]).sort();e={limits:Js(t.limits),features:Object.freeze(n)},Ra.set(t,e)}return e}async function So(t,e="configure"){const n=globalThis.navigator?.gpu;if(n===void 0)return null;const i=await n.requestAdapter();if(i===null)return null;const s=i.limits??{};for(const[l,f]of Object.entries(t.limits)){const u=s[l];if(typeof u!="number")throw new Error(`${e}({ limits }): "${l}" is not a limit this adapter reports.`);if(Gn(l)?f<u:f>u)throw new Error(`The adapter supports ${l} ${Gn(l)?"down to":"up to"} ${u}; ${e}({ limits }) asks for ${f}.`)}for(const l of t.features)if(i.features?.has(l)!==!0)throw new Error(`The adapter lacks the "${l}" feature that ${e}({ features }) asks for.`);const a=[...t.features];i.features?.has(Ai)===!0&&!a.includes(Ai)&&a.push(Ai),i.features?.has(ts)===!0&&!a.includes(ts)&&a.push(ts);const r={};a.length>0&&(r.requiredFeatures=a);const o={};for(const[l,f]of Object.entries(t.derived??{}))typeof s[l]=="number"&&(o[l]=Math.min(f,s[l]));for(const[l,f]of Object.entries(t.limits))o[l]=Gn(l)?f:Math.max(o[l]??0,f);Object.keys(o).length>0&&(r.requiredLimits=o);const c=await i.requestDevice(Object.keys(r).length>0?r:void 0);return Fl(c,i),c}const Xl={COMPUTE:4};function Zl(t,e,n,i,s=!1){const a=new Map,r=(c,l)=>{let f=a.get(c);f===void 0&&a.set(c,f=[]),f.push(l)};for(const c of e){const l={binding:c.binding,visibility:i};c.space==="texture"?r(c.group,{...l,texture:{sampleType:"float",viewDimension:"2d"}}):c.space==="storage-texture"?r(c.group,{...l,storageTexture:{...c.storage,viewDimension:"2d"}}):c.space==="sampler"?r(c.group,{...l,sampler:{type:"filtering"}}):c.space==="uniform"?r(c.group,{...l,buffer:{type:"uniform",hasDynamicOffset:s}}):r(c.group,{...l,buffer:{type:"rw"in c&&c.rw?"storage":"read-only-storage"}})}n!==void 0&&r(n.group,{binding:n.binding,visibility:i,buffer:{type:"storage"}});const o=Math.max(-1,...a.keys());return t.createPipelineLayout({bindGroupLayouts:Array.from({length:o+1},(c,l)=>t.createBindGroupLayout({entries:a.get(l)??[]}))})}const Da=new WeakMap,Va=new WeakMap;async function ef(t,e){const n=Da.get(t)??Da.set(t,new Map).get(t);let i=n.get(e);return i===void 0&&(i=(async()=>{let s=Va.get(t);s===void 0&&Va.set(t,s=new Map);let a=s.get(e.wgsl);a===void 0&&(a=(async()=>{const l=t.createShaderModule({code:e.wgsl}),{messages:f}=await l.getCompilationInfo(),u=f.filter(p=>p.type==="error").map(p=>`line ${p.lineNum}:${p.linePos} ${p.message}`);return{module:l,errors:u.join("; ")}})(),s.set(e.wgsl,a));const{module:r,errors:o}=await a;if(o!=="")throw new Error(`${e.name}: WebGPU refused the module's WGSL: ${o}`);const c={layout:Zl(t,e.bindings,e.log,Xl.COMPUTE,!0),compute:{module:r,entryPoint:e.entryPoint??e.fn,...e.constants===void 0?{}:{constants:e.constants}}};return t.createComputePipelineAsync!==void 0?await t.createComputePipelineAsync(c):t.createComputePipeline(c)})(),n.set(e,i),i.catch(()=>n.delete(e))),i}const Ts=new WeakMap,ia=new WeakSet,Cs=new WeakMap,tf=new WeakMap;let nf=0;const ns=(t,e)=>{let n=e.get(t);return n===void 0&&e.set(t,n=++nf),n},sf=512;function zo(t){let e=Ts.get(t);return e===void 0&&Ts.set(t,e={cap:0,groups:new Map,keysOf:new Map,stats:{hits:0,misses:0,clears:0}}),e}function Nn(t){return ia.add(t),t}function cn(t,e){ia.delete(e);const n=Ts.get(t),i=Cs.get(e);if(!(n===void 0||i===void 0)){for(const s of n.keysOf.get(i)??[]){for(const a of n.groups.get(s)?.ids??[])a!==i&&n.keysOf.get(a)?.delete(s);n.groups.delete(s)}n.keysOf.delete(i)}}function af(t,e,n){if(e.ring===void 0||e.cap<n){const i=Math.max(n,e.cap*2,4096),s=e.ring;e.ring=Nn(t.createBuffer({size:i,usage:Te.UNIFORM|Te.COPY_DST})),e.cap=i,s!==void 0&&(cn(t,s),s.destroy())}return e.ring}function rf(t,e){const n=t.limits?.minUniformBufferOffsetAlignment??256,i=e.map(({e:c,checked:l})=>{const f=new Map;for(const u of c.bindings)ta(u)&&u.space==="uniform"&&l.onDevice?.get(u.name)===void 0&&f.set(u,Eo(u,l.values[u.name]));return f});let s=0;for(const c of i)for(const l of c.values())s+=Math.ceil(l.byteLength/n)*n;const a=zo(t),r=s===0?void 0:af(t,a,s);let o=0;return i.map(c=>{const l=new Map;for(const[f,u]of c)t.queue.writeBuffer(r,o,u),l.set(f,{buffer:r,at:o,size:u.byteLength}),o+=Math.ceil(u.byteLength/n)*n;return l})}function of(t,e,n){return t.filter(i=>i.group===e&&i.space==="uniform").sort((i,s)=>i.binding-s.binding).map(i=>n.get(i))}function cf(t,e,n,i){let s=`${ns(e,tf)}/${n}`;for(const{binding:o,resource:c}of i){const l=c;if(l.buffer===void 0||!ia.has(l.buffer))return t.createBindGroup({layout:e.getBindGroupLayout(n),entries:i});s+=`;${o}:${ns(l.buffer,Cs)}:${l.offset??0}:${l.size??"all"}`}const a=zo(t);let r=a.groups.get(s)?.group;if(r!==void 0)a.stats.hits++;else{a.stats.misses++,a.groups.size>=sf&&(a.stats.clears++,a.groups.clear(),a.keysOf.clear()),r=t.createBindGroup({layout:e.getBindGroupLayout(n),entries:i});const o=i.map(({resource:c})=>ns(c.buffer,Cs));a.groups.set(s,{group:r,ids:o});for(const c of o){const l=a.keysOf.get(c);l===void 0?a.keysOf.set(c,new Set([s])):l.add(s)}}return r}const $a=t=>t.writes&&t.layout.k==="s";function Eo(t,e){const n=Ol(t.layout);if(n!==void 0&&t.layout.k==="a"){const a=yn(n.logical,e,""),r=new ArrayBuffer(a/n.logical.st*t.layout.st);return nn(new Rl(r,n.logical.st,t.layout.st,n.offsets),0,n.logical,e,"",$a(t)),r}const i=yn(t.layout,e,""),s=new ArrayBuffer(t.space==="uniform"?Math.max(16,Math.ceil(i/16)*16):i);return nn(new DataView(s),0,t.layout,e,"",$a(t)),s}const Cn={COPY_DST:2,TEXTURE_BINDING:4,RENDER_ATTACHMENT:16};function lf(t,e,n,i){if(wo(e)){const a=t.createTexture({size:[1,1],format:"rgba8unorm",usage:Cn.TEXTURE_BINDING|Cn.COPY_DST});return t.queue.writeTexture({texture:a},new Uint8Array([255,255,255,255]),{bytesPerRow:4},[1,1]),i.push(a),a.createView()}if(e.space==="storage-texture")return n.images.get(e.name).view;if(e.space==="texture"){const a=n.images.get(e.name);if(a.view!==void 0)return a.view;const r=t.createTexture({size:[a.width,a.height],format:"rgba8unorm",usage:Cn.TEXTURE_BINDING|Cn.COPY_DST|Cn.RENDER_ATTACHMENT});return a.data!==void 0?t.queue.writeTexture({texture:r},a.data,{bytesPerRow:4*a.width,rowsPerImage:a.height},[a.width,a.height]):t.queue.copyExternalImageToTexture({source:a.source},{texture:r},[a.width,a.height]),i.push(r),r.createView()}const s=n.samplers.get(e.name);return t.createSampler({magFilter:s.filter,minFilter:s.filter,addressModeU:Ma[s.address],addressModeV:Ma[s.address]})}const is=1<<20;function ff(t,e,n){if(n===void 0)return;const i=t.createBuffer({size:is,usage:Te.STORAGE|Te.COPY_SRC}),s=t.createBuffer({size:is,usage:Te.MAP_READ|Te.COPY_DST});return{group:n.group,entry:{binding:n.binding,resource:{buffer:i}},copy:a=>a.copyBufferToBuffer(i,0,s,0,is),async print(){i.destroy();const{events:a,dropped:r}=await Un(s,o=>io(new Uint32Array(o.buffer),n));for(const o of a)qs(o,"GPU");ro(e,r)},release(){i.destroy(),s.destroy()}}}function uf(t,e,n){const i=new Map,s=(a,r)=>{let o=i.get(a);o===void 0&&i.set(a,o=[]),o.push(r)};for(const a of t)s(a.group,{binding:a.binding,resource:e(a)});return n!==void 0&&s(n.group,n.entry),new Map([...i].sort(([a],[r])=>a-r))}function _f(t,e,n=1){t.dispatches+=n,e!==void 0&&t.groupDispatches!==void 0&&(t.groupDispatches[e]=(t.groupDispatches[e]??0)+n)}class ud{constructor(e,n,i){this.device=e,this.#n=n,this.#i=i}device;#e=[];#t=[];#n;#i;group;get size(){return this.#e.length}async add(e,n,i){const s=this.group,a=await ef(this.device,e);this.#e.push({e,pipeline:a,checked:n,wg:i,group:s})}read(e,n,i){const s=new Promise((a,r)=>{this.#t.push({buffer:e,offset:n,size:i,resolve:a,reject:r})});return s.catch(()=>{}),s}discard(){this.#e.length=0;for(const e of this.#t.splice(0))e.reject(new Error("The batch was discarded."))}async flush(){const e=this.#e.splice(0),n=this.#t.splice(0);if(e.length===0&&n.length===0)return;const i=this.device,s=this.#n,a=this.#i;i.pushErrorScope("validation");const r=[],o=[],c=[],l=[],f=[],u=new Set;let p;const _=e.filter(({group:w})=>w!==void 0),d=a!==void 0&&_.length>0&&i.features?.has(Ai)===!0,x=d&&2*e.length<=Hl;if(d&&!x)for(const{group:w}of _)a.set(w,null);let b,h;try{try{let k;if(x)try{b=i.createQuerySet({type:"timestamp",count:2*e.length})}catch{for(const{group:E}of _)a.set(E,null)}const M=rf(i,e);for(const[E,{e:D,pipeline:N,checked:Z,wg:q,group:de}]of e.entries()){const{values:Ae}=Z,xe=new Map,Be=new Map,Qe=new Map;for(const K of D.bindings){if(!ta(K)){Be.set(K,lf(i,K,Z,r));continue}const Ie=Z.onDevice?.get(K.name);if(Ie!==void 0){Be.set(K,{buffer:Ie}),K.space==="uniform"&&Qe.set(K,0);continue}if(K.space==="uniform"){const Ye=M[E].get(K);Be.set(K,{buffer:Ye.buffer,offset:0,size:Ye.size}),Qe.set(K,Ye.at);continue}const Ue=Eo(K,Ae[K.name]),Pe=i.createBuffer({size:Ue.byteLength,usage:Te.STORAGE|Te.COPY_DST|Te.COPY_SRC});i.queue.writeBuffer(Pe,0,Ue),xe.set(K,{buffer:Pe,size:Ue.byteLength}),Be.set(K,{buffer:Pe}),r.push(Pe)}const Re=ff(i,D.name,D.log);Re!==void 0&&f.push(Re),k??=i.createCommandEncoder(),Nl([...Z.onDevice?.values()??[],..."buffer"in q?[q.buffer]:[]],o,(K,Ie)=>k.clearBuffer!==void 0?k.clearBuffer(K):i.queue.writeBuffer(K,0,new ArrayBuffer(Ie)));const Ce=k.beginComputePass(b===void 0?void 0:{timestampWrites:{querySet:b,beginningOfPassWriteIndex:2*E,endOfPassWriteIndex:2*E+1}});Ce.setPipeline(N);for(const[K,Ie]of uf(D.bindings,Ue=>Be.get(Ue),Re))Ce.setBindGroup(K,cf(i,N,K,Ie),of(D.bindings,K,Qe));"buffer"in q?Ce.dispatchWorkgroupsIndirect(q.buffer,q.offset):Ce.dispatchWorkgroups(q[0],q[1],q[2]),s!==void 0&&_f(s,de),Ce.end(),Re?.copy(k);for(const[K,{buffer:Ie,size:Ue}]of xe){if(!K.writes)continue;const Pe=i.createBuffer({size:Ue,usage:Te.MAP_READ|Te.COPY_DST});u.add(Pe),k.copyBufferToBuffer(Ie,0,Pe,0,Ue),c.push({b:K,staging:Pe,values:Ae})}}if(b!==void 0)try{const E=16*e.length,D=i.createBuffer({size:E,usage:Te.QUERY_RESOLVE|Te.COPY_SRC});r.push(D),h=i.createBuffer({size:E,usage:Te.MAP_READ|Te.COPY_DST}),u.add(h),k.resolveQuerySet(b,0,2*e.length,D,0),k.copyBufferToBuffer(D,0,h,0,E)}catch{h=void 0;for(const{group:E}of _)a.set(E,null)}for(const E of n){k??=i.createCommandEncoder();const D=i.createBuffer({size:E.size,usage:Te.MAP_READ|Te.COPY_DST});u.add(D),k.copyBufferToBuffer(E.buffer,E.offset,D,0,E.size),l.push(D)}i.queue.submit([k.finish()]),o.length=0,s!==void 0&&s.submissions++,p=i.popErrorScope()}catch(k){p===void 0&&i.popErrorScope().catch(()=>{}),Wl(o);for(const M of n)M.reject(k);throw k}const w=await p;if(w!==null){const k=[...new Set(e.map(({e:E})=>`${E.name}()`))].join(", "),M=new Error(`${k}: WebGPU refused the ${e.length===1?"call":"calls"}: ${w.message}`);for(const E of n)E.reject(M);throw M}for(const{b:k,staging:M,values:E}of c)await Un(M,D=>{k.layout.k==="s"?E[k.name][0]=Ni(D,0,k.layout.t):Ti(D,0,k.layout,E[k.name])});for(const[k,M]of l.entries())n[k].resolve(await Un(M,E=>new DataView(E.buffer.slice(0))));if(h!==void 0){const k=h;try{await Un(k,M=>{for(const[E,{group:D}]of e.entries()){if(D===void 0||a.get(D)===null)continue;const N=Number(M.getBigUint64(16*E+8,!0)-M.getBigUint64(16*E,!0));a.set(D,(a.get(D)??0)+N)}})}catch{for(const{group:M}of _)a.set(M,null)}}for(const k of r)k.destroy();r.length=0;for(const k of f)await k.print()}finally{for(const w of r)w.destroy();for(const w of u)w.destroy();for(const w of f)w.release();b?.destroy()}}}const Zt={MAP_READ:1,COPY_SRC:4,COPY_DST:8,INDEX:16,VERTEX:32,UNIFORM:64,STORAGE:128,INDIRECT:256},In={COPY_SRC:1,COPY_DST:2,TEXTURE_BINDING:4,STORAGE_BINDING:8,RENDER_ATTACHMENT:16},La=1,ss={"map-read":Zt.MAP_READ,"copy-src":Zt.COPY_SRC,"copy-dst":Zt.COPY_DST,index:Zt.INDEX,vertex:Zt.VERTEX,uniform:Zt.UNIFORM,storage:Zt.STORAGE,indirect:Zt.INDIRECT},pf={"copy-src":In.COPY_SRC,"copy-dst":In.COPY_DST,sampled:In.TEXTURE_BINDING,storage:In.STORAGE_BINDING,render:In.RENDER_ATTACHMENT},Ua=(t,e)=>e.reduce((n,i)=>n|t[i],0),vt=t=>t,Le=t=>t;class Rn{constructor(e){this.native=e}native;beginRenderPass(e){const n=e.depthStencilAttachment;return vt(this.native.beginRenderPass({colorAttachments:e.colorAttachments.map(i=>({view:Le(i.view),loadOp:i.loadOp,storeOp:i.storeOp,clearValue:i.clearValue})),...n!==void 0?{depthStencilAttachment:{...n,view:Le(n.view)}}:{}}))}beginComputePass(){return vt(this.native.beginComputePass())}copyBufferToBuffer(e,n,i,s,a){this.native.copyBufferToBuffer(Le(e),n,Le(i),s,a)}}function df(t){const e=t.bias,n=t.stencil;return{format:t.format,depthCompare:t.compare,depthWriteEnabled:t.write,...e.constant!==0?{depthBias:e.constant}:{},...e.slopeScale!==0?{depthBiasSlopeScale:e.slopeScale}:{},...e.clamp!==0?{depthBiasClamp:e.clamp}:{},...n!==void 0?{stencilFront:{...n.front},stencilBack:{...n.back},stencilReadMask:n.readMask,stencilWriteMask:n.writeMask}:{}}}const hf=t=>t.count===1&&t.mask===4294967295?{}:{multisample:{...t.count!==1?{count:t.count}:{},...t.mask!==4294967295?{mask:t.mask}:{}}},as=(t,e)=>typeof t[e]=="function",mf={buffer:t=>"mapAsync"in t&&"getMappedRange"in t,texture:t=>"createView"in t,view:()=>!0,sampler:()=>!0,canvas:t=>"getCurrentTexture"in t,encoder:t=>t instanceof Rn||as(t,"finish"),"compute-pass":t=>"dispatchWorkgroups"in t,"render-pass":t=>as(t,"setPipeline")&&as(t,"draw")};class vf{constructor(e){this.native=e;const n=e;this.caps={compute:"native",shaderLanguage:"wgsl",immediate:!1,get limits(){return Js(n.limits)},hasFeature:i=>n.features.has(i)}}native;backend="webgpu";caps;createBuffer(e){return vt(this.native.createBuffer({size:e.size,usage:Ua(ss,e.usage)}))}writeBuffer(e,n,i){this.native.queue.writeBuffer(Le(e),n,i)}async readBuffer(e){const n=Le(e);await n.mapAsync(La);const i=n.getMappedRange().slice(0);return n.unmap(),i}destroyBuffer(e){Le(e).destroy()}createTexture(e){return vt(this.native.createTexture({size:e.size,format:e.format,...e.dimension!==void 0?{dimension:e.dimension}:{},...e.sampleCount!==void 0?{sampleCount:e.sampleCount}:{},usage:Ua(pf,e.usage)}))}writeTexture(e,n,i,s,a){this.native.queue.writeTexture({texture:Le(e)},n,{bytesPerRow:i},[s,a,1])}async readTexture(e,n){const{width:i,height:s,format:a}=e,r=i*n,o=Math.ceil(r/256)*256,c=this.native.createBuffer({size:o*s,usage:ss["map-read"]|ss["copy-dst"]}),l=this.native.createCommandEncoder();l.copyTextureToBuffer({texture:Le(e),...a==="depth32float"?{aspect:"depth-only"}:{}},{buffer:c,bytesPerRow:o},[i,s,1]),this.native.queue.submit([l.finish()]),await c.mapAsync(La);const f=new Uint8Array(c.getMappedRange()),u=new Uint8Array(r*s);for(let p=0;p<s;p++)u.set(f.subarray(p*o,p*o+r),p*r);return c.unmap(),c.destroy(),u}destroyTexture(e){Le(e).destroy()}createView(e){return vt(Le(e).createView())}currentTexture(e){return vt(Le(e).getCurrentTexture())}createSampler(e){return vt(this.native.createSampler({...e}))}createShaderModule(e){if(typeof e!="string")throw new TypeError("The WebGPU backend runs WGSL text; it got a module's CPU program.");return vt(this.native.createShaderModule({code:e}))}createBindGroupLayout(e){return vt(this.native.createBindGroupLayout({entries:e.map(({name:n,label:i,samplerBinding:s,...a})=>a)}))}createBindGroup(e,n){return vt(this.native.createBindGroup({layout:Le(e),entries:n.map(({binding:i,resource:s})=>({binding:i,resource:"buffer"in s?{buffer:Le(s.buffer),...s.size!==void 0?{size:s.size}:{}}:"view"in s?Le(s.view):"sampler"in s?Le(s.sampler):s.native}))}))}#e(e){return this.native.createPipelineLayout({bindGroupLayouts:e.map(n=>Le(n))})}async createComputePipeline(e){const n={layout:this.#e(e.layouts),compute:{module:Le(e.module),entryPoint:e.entryPoint,...e.constants!==void 0?{constants:e.constants}:{}}},i=this.native;return vt(typeof i.createComputePipelineAsync=="function"?await i.createComputePipelineAsync(n):i.createComputePipeline(n))}async createRenderPipeline(e){const n=Le(e.module),i=e.constants===void 0?{}:{constants:e.constants},{vertex:s,fragment:a,primitive:r,depthStencil:o}=e;return vt(await this.native.createRenderPipelineAsync({layout:this.#e(e.layouts),vertex:{module:n,entryPoint:s.entryPoint,buffers:s.buffers,...i},...a!==void 0?{fragment:{module:a.module===void 0?n:Le(a.module),entryPoint:a.entryPoint,targets:a.targets,...i}}:{},primitive:{topology:r.topology,cullMode:r.cullMode,frontFace:r.frontFace},...o!==void 0?{depthStencil:df(o)}:{},...hf(e.multisample)}))}createCommandEncoder(){return new Rn(this.native.createCommandEncoder())}submit(e){this.native.queue.submit(e.map(i=>i.native.finish()));const n=this.native.queue;return typeof n.onSubmittedWorkDone=="function"?n.onSubmittedWorkDone.call(this.native.queue):Promise.resolve()}pushValidationScope(){this.native.pushErrorScope("validation")}async popValidationScope(){const e=await this.native.popErrorScope();return e===null?null:e.message}fromNative(e,n){if(mf[e](n))return e==="encoder"&&!(n instanceof Rn)?new Rn(n):vt(n)}toNative(e){return e instanceof Rn?e.native:e}destroy(){this.native.destroy?.()}}function Af(t){return new vf(t)}const gf=Symbol.for("typeshade.cpuProgram");function To(t){return typeof t=="object"&&t!==null&&"code"in t&&"entries"in t&&"bindings"in t&&"workgroupZero"in t}function Co(t){const e=t[gf];return To(e)?e:void 0}const Wn=34028234663852886e22,Ke=t=>t?.line===void 0?"":` (${t.line.file.split(/[\\/]/).pop()}:${t.line.line})`;function yf(t,e){const n=t.type==="i32"||t.type==="u32",i=t.type==="u32"?0:n?-2147483648:-Wn,s=t.type==="u32"?4294967295:n?2147483647:Wn;if(t.type==="bool"){if(typeof e=="boolean")return e?1:0;if(typeof e=="number"&&Number.isFinite(e))return e===0?0:1}else if(typeof e=="number"&&e>=i&&e<=s&&(!n||Number.isInteger(e)))return n?e||0:e;const a=t.type==="bool"?"a boolean or a finite number, where 0 is false":n?`a whole number from ${i} to ${s}`:`a finite number no larger than ${Wn} in magnitude`;throw new TypeError(`The override "${t.name}" (${t.type}) takes ${a}; got ${e===void 0?"undefined":oe(e)}.`)}function Io(t,e){if(e===void 0)return;if(typeof e!="object"||e===null||Array.isArray(e))throw new TypeError(`The constants are ${oe(e)}, not an object of override names and values.`);const n=t.overrides,i=Object.keys(e).find(r=>!n.some(o=>o.name===r));if(i!==void 0)throw new TypeError(`The program has no override "${i}"; its overrides are ${n.map(r=>`"${r.name}" (${r.type})`).join(", ")||"none"}.`);const s={};let a="";for(const r of n){if(!Object.hasOwn(e,r.name))continue;const o=s[r.name]=yf(r,e[r.name]);a+=`${r.name}=${Object.is(o,-0)?"-0":o};`}return a===""?void 0:{values:s,key:a}}function Ga(t,e){const n={};for(const[i,s]of Object.entries(e)){const a=t.overrides.find(r=>r.name===i);n[a?.emitted??i]=s}return n}function xf(t,e={}){const n=t.workgroupSize??[64,1,1],i=t.workgroupSizeOverrides;return[0,1,2].map(s=>{const a=i?.[s];return a==null?n[s]:e[a]??n[s]})}function wf(t,e,n){const i=[t.maxComputeWorkgroupSizeX??256,t.maxComputeWorkgroupSizeY??256,t.maxComputeWorkgroupSizeZ??64];for(let r=0;r<3;r++){const o=n[r];if(!Number.isInteger(o)||o<=0||o>i[r])throw new TypeError(`"${e.name}"${Ke(e)}: workgroup shape [${n.join(", ")}] has an invalid ${"xyz"[r]} dimension; this device allows 1 to ${i[r]}.`)}const s=n[0]*n[1]*n[2],a=t.maxComputeInvocationsPerWorkgroup??256;if(s>a)throw new TypeError(`"${e.name}"${Ke(e)}: workgroup shape [${n.join(", ")}] has ${s} invocations; this device allows ${a}.`)}function kf(t,e,n){const i=t.maxComputeWorkgroupsPerDimension;if(i!==void 0){for(let s=0;s<3;s++)if(n[s]>i)throw new RangeError(`"${e.name}"${Ke(e)}: ${n[s]} workgroups in ${"xyz"[s]}; this device dispatches at most ${i} in one dimension (maxComputeWorkgroupsPerDimension).`)}}const ze=t=>typeof t=="number"?String(t):oe(t);function bf(t,e,n,i,s,a,r){const o=[["x",t],["y",e],["width",n],["height",i]];for(const[x,b]of o)if(!Number.isInteger(b))throw new TypeError(`pass.setViewport takes whole numbers; ${x} is ${ze(b)}.`);const[c,l,f,u]=[t,e,n,i];for(const[x,b]of[["width",f],["height",u]])if(b<0||b>r)throw new TypeError(`pass.setViewport takes a width and a height from 0 to ${r}, the viewport limit here; got ${x} ${b}.`);const p=[["x",c],["y",l],["x + width",c+f],["y + height",l+u]];for(const[x,b]of p)if(x==="x"||x==="y"?b<-2*r:b>2*r-1)throw new TypeError(`pass.setViewport takes x and y from ${-2*r}, and x + width and y + height up to ${2*r-1}, the viewport bounds here; got ${x} ${b}.`);const _=s===void 0?0:s,d=a===void 0?1:a;if(!(typeof _=="number"&&typeof d=="number"&&_>=0&&_<=d&&d<=1))throw new TypeError(`pass.setViewport takes depths with 0 <= minDepth <= maxDepth <= 1; got minDepth ${ze(_)} and maxDepth ${ze(d)}.`);return{rect:[c,l,f,u],minDepth:_,maxDepth:d}}function Sf(t,e,n,i,s){const a=[["x",t],["y",e],["width",n],["height",i]];for(const[p,_]of a)if(!Number.isInteger(_))throw new TypeError(`pass.setScissorRect takes whole numbers; ${p} is ${ze(_)}.`);for(const[p,_]of a)if(_<0)throw new TypeError(`pass.setScissorRect takes whole numbers from 0 up; got ${p} ${_}.`);const[r,o,c,l]=[t,e,n,i];if(s===void 0)return[r,o,c,l];const f=Math.min(r,s.width),u=Math.min(o,s.height);return[f,u,Math.max(0,Math.min(r+c,s.width)-f),Math.max(0,Math.min(o+l,s.height)-u)]}function zf(t){if(typeof t!="object"||t===null||!("length"in t))throw new TypeError(`pass.setBlendConstant takes four numbers; color is ${oe(t)}.`);const e=Array.from(t);if(e.length!==4)throw new TypeError(`pass.setBlendConstant takes four numbers; color has ${e.length} numbers.`);const n=e.findIndex(i=>!(typeof i=="number"&&i>=0&&i<=1));if(n>=0)throw new TypeError(`pass.setBlendConstant takes components from 0 to 1; got ${ze(e[n])} in component ${n}.`);return e}function Ef(t,e){const n=typeof e=="number"?[e]:e;if(!Array.isArray(n)||n.length<1||n.length>3||!n.every(i=>Number.isInteger(i)&&i>=0))throw new TypeError(`"${t.name}"${Ke(t)}: workgroups is ${oe(e)}; give n or [x, y?, z?], whole numbers.`);return[n[0],n[1]??1,n[2]??1]}function Tf(t,e){const n=(t.outputs??[]).filter(a=>a.location!==void 0),i=Math.max(0,...n.map(a=>a.location+1)),s=[];for(let a=0;a<i;a++){const r=e?.[a]??"rgba8unorm",o=typeof r=="string"?{format:r}:r,c=n.find(l=>l.location===a);if(c!==void 0){const l=/(^|<)(u32|i32)\b/.test(c.type),f=/(uint|sint)$/.test(o.format);if(l!==f)throw new TypeError(`"${t.name}"${Ke(t)} writes ${c.type} at @location(${a}), which a ${o.format} target cannot hold; use ${l?"an integer format such as rgba32uint":"a float or normalized format such as rgba8unorm"}.`)}s.push(o)}return s}const Cf=t=>(t??[]).filter(e=>e.builtin===void 0&&e.location!==void 0);function If(t,e,n){if(e!==void 0)for(const i of Cf(e.inputs)){const s=`@location(${i.location})`,a=t.outputs?.find(r=>r.builtin===void 0&&r.location===i.location);if(a?.name!==i.name)throw new TypeError(`${n}: ${a===void 0?`"${e.name}" reads ${s}, which "${t.name}" does not produce. Give it an output there`:`${s} leaves "${t.name}" as "${a.name}" and enters "${e.name}" as "${i.name}"; GLSL ES 3.00 links a varying by name, so the two sides of a slot carry one name. Rename one of them`}, or draw another pair.`)}}function ri(t,e,n){return t.set(e,n),n.catch(()=>{t.get(e)===n&&t.delete(e)}),n}const sa=[],At={active:void 0},Pf=(()=>{const t=globalThis;if(typeof t.setImmediate=="function"){const e=t.setImmediate;return n=>{e(n)}}if(typeof t.MessageChannel=="function"){const e=new t.MessageChannel,n=[];return e.port1.onmessage=()=>n.shift()?.(),e.port1.unref?.(),i=>{n.push(i),e.port2.postMessage(0)}}return e=>{setTimeout(e,0)}})();let jn;function Po(){const t=Error.stackTraceLimit;Error.stackTraceLimit=64;const e=new Error().stack;return Error.stackTraceLimit=t,(e??"").split(`
`).map(s=>s.trim()).filter(s=>s.startsWith("at ")||/@/.test(s)).find(s=>/\.test\.[cm]?[jt]s\b/.test(s)||!/[\\/](core|runtime|rhi)[\\/]|\.shade\./.test(s))?.replace(/^at /,"")}function Mf(t){jn===void 0&&(jn=t)}function Is(){if(jn===void 0)return;const t=jn;throw jn=void 0,t}const Ps=new Set;function _d(t){Ps.add(t)}function Bf(){for(const t of Ps)t.flush();Ps.clear()}const Xe={last:Promise.resolve(),pending:0,held:[],scheduled:!1,run(t){return At.active?.refuse("the kernel queue","a call that joins it"),this.submit(),this.enqueue(t)},enqueue(t){this.pending++;const e=this.last.then(t);return this.last=e.catch(()=>{}).finally(()=>{this.pending--}),e},record(t){return At.active?.refuse("the kernel queue","a call that joins it"),new Promise((e,n)=>{this.held.push(()=>{this.enqueue(t).then(e,n)}),this.scheduled||(this.scheduled=!0,Pf(()=>{this.scheduled=!1,this.submit()}))})},submit(){if(this.held.length!==0){for(const t of this.held.splice(0))t();this.enqueue(async()=>Bf())}},whenIdle(t){At.active?.refuse("the kernel queue","a call that waits on it"),this.submit(),this.pending===0?t():this.enqueue(async()=>t())},idle(){return At.active?.refuse("the kernel queue","a call that waits on it"),this.submit(),this.last}};function Mo(){return new Promise(t=>{const e=new MessageChannel;e.port1.onmessage=()=>{e.port1.close(),t()},e.port2.postMessage(void 0)})}async function pd(t){const e=t.fenceSync(t.SYNC_GPU_COMMANDS_COMPLETE,0);for(t.flush();;){const n=t.clientWaitSync(e,0,0);if(n===t.ALREADY_SIGNALED||n===t.CONDITION_SATISFIED)break;if(n===t.WAIT_FAILED)throw t.deleteSync(e),new Error("typeshade/webgl2: a read-back fence failed (was the context lost?)");await Mo()}t.deleteSync(e)}async function Ff(t){if(t.isContextLost?.()===!0)return;const e=t.fenceSync(t.SYNC_GPU_COMMANDS_COMPLETE,0);if(e!==null){t.flush();try{for(;;){const n=t.clientWaitSync(e,0,0);if(n===t.ALREADY_SIGNALED||n===t.CONDITION_SATISFIED||n===t.WAIT_FAILED)return;await Mo()}}finally{t.deleteSync(e)}}}const ln=["webgpu","webgl2","cpu"];function Of(){return`${ln.slice(0,-1).join(", ")} and ${ln[ln.length-1]}`}const aa=new WeakMap;function pt(t){return typeof t=="object"&&t!==null?aa.get(t):void 0}function Rf(t,e){aa.set(t,e)}let xn;const Ci=new Set;function dd(t){return t.open!==void 0||Ci.has(t)}function Jn(t){const e=xn,n=[];xn=n;try{const i=t();return xn=e,e===void 0?Ci.clear():e.push(...n),i}catch(i){xn=e;for(const s of n.reverse())s();throw i}}function Ii(t){if(t.k==="s"||t.k==="v")return t.t;if(t.k==="m")return"f32";if(t.k==="a")return Ii(t.e)}function Df(t,e){if(t==="indices")return"u32";const n=new Set((e??[]).map(i=>i.format.startsWith("float32")?"f32":i.format.startsWith("uint32")?"u32":i.format.startsWith("sint32")?"i32":""));return n.size===1?[...n][0]:void 0}function wn(t,e,n,i){if(t===void 0||e!=="f32"&&e!=="i32"&&e!=="u32"&&e!=="f64")return;const s=t.fixed;if(s!==void 0&&s.kind!==e)throw new TypeError(`${n} takes a Buffer of ${e}; this Buffer's element is ${s.kind}, which its first use fixed${s.site===void 0?"":` at ${s.site}`} (change 0138, Amendment A12, Q10). Make another Buffer, or pass a typed array to array() to state the element.`);const a=t.open;if(a===void 0)return;a.forEach((l,f)=>{if((e==="i32"||e==="u32")&&!ra(e,l))throw new TypeError(`${n} (${e}): element ${f} is ${l}, which is not a whole number in the ${e} range.`)});const r=new Vf[e](a),o=t.nextBox!==void 0&&t.next===t.nextBox.v?t.nextBox:void 0,c={host:t.host,next:t.next,boxed:o?.v};o!==void 0?(o.v=r,t.next=r):t.host=r,t.open=void 0,t.fixed={kind:e,site:typeof i=="function"?i():i},xn!==void 0&&Ci.add(t),xn?.push(()=>{Ci.delete(t),t.host=c.host,t.next=c.next,o!==void 0&&(o.v=c.boxed),t.open=a,t.fixed=void 0,t.fresh="host"})}const Bo={f32:Float32Array,i32:Int32Array,u32:Uint32Array},Vf={...Bo,f64:Float64Array};function ra(t,e){return Number.isInteger(e)?t==="i32"?e>=-2147483648&&e<=2147483647:e>=0&&e<=4294967295:!1}class Wi{host;components=1;ahead=!1;writes=0;next;nextBox;elem;open;fixed;markWritten(){this.ahead=!0,this.writes++}#e="host";#t=0;version=0;get fresh(){return this.#e}set fresh(e){e==="host"&&this.version++,this.#t++,this.#e=e}gpu;error;fence;async fenced(){const e=this.fence;e!==void 0&&(this.fence=void 0,await Ff(e))}destroyed=!1;#n=!1;#i=!1;get clearPending(){return this.#n}set clearPending(e){this.#n=e,this.#i=!1}ownedBy;constructor(e){this.host=e}async sync(e=!1){this.clearPending&&this.dropClear();let n=!1;if(this.fresh==="device"&&this.gpu!==void 0){const i=this.#t,{d:s,buffer:a,size:r,layout:o}=this.gpu;if(await ml(s,a,r,c=>Ti(c,0,o,this.host)),n=!0,e&&this.#t===i)return this.#e="both",n}else if(e)return n;return this.fresh="host",n}assign(e){this.clearPending&&this.dropClear(),this.host=e,this.fresh="host"}dropClear(){this.clearPending=!1,this.gpu!==void 0&&tn.delete(this.gpu.buffer),this.fresh="host"}async snapshot(){return await this.sync(!0),Uf(this.host,"read()")}view(){return this.host}bufferFor(e,n,i,s){if(this.destroyed)throw new TypeError("This Buffer was disposed; make a new one with array().");if(this.clearPending&&!this.#i&&this.gpu?.d===e){const a=n.k==="a"?Kt(n.e):void 0,r=n.k==="a"&&a!==void 0&&ArrayBuffer.isView(this.host)?this.host.byteLength/4/a.n*n.st:i().byteLength;if(r!==this.gpu.size){const o=Nn(bo(e,r));this.dropClear(),cn(e,this.gpu.buffer),this.gpu.buffer.destroy(),this.gpu={d:e,buffer:o,size:r,layout:n},this.fresh="both"}}if(this.gpu===void 0||this.gpu.d!==e){const a=i();this.gpu!==void 0&&cn(this.gpu.d,this.gpu.buffer),this.gpu={d:e,buffer:Nn(Oa(e,a)),size:a.byteLength,layout:n}}else if(this.fresh==="host"){const a=i();a.byteLength===this.gpu.size?Kl(e,this.gpu.buffer,a):(cn(e,this.gpu.buffer),this.gpu.buffer.destroy(),this.gpu={d:e,buffer:Nn(Oa(e,a)),size:a.byteLength,layout:n})}return s?this.fresh="device":this.fresh==="host"&&(this.fresh="both"),this.#i=this.clearPending,this.gpu.buffer}}const fn={f32:t=>new Float32Array(t),i32:t=>new Int32Array(t),u32:t=>new Uint32Array(t)};class pn extends Wi{length;element;constructor(e,n){super(void 0),this.length=e,this.element=n}view(){return this.host??fn[this.element](this.length)}measure(e,n){const i=`${e}(): parameter "${n.name}"`,{e:s,n:a}=n.layout,r=a===null?Kt(s):s.k==="s"?{n:1,t:s.t}:void 0;if(r===void 0||r.t!==this.element)throw new TypeError(`${i} (${n.s}): got a zeroed array of ${this.element} numbers, which only an array of ${this.element} scalars or vectors takes.`);if(this.length%r.n!==0)throw new TypeError(`${i} (${n.s}): got a zeroed array of ${this.length} numbers, which is not a whole number of ${r.n}-component elements.`);const o=this.length/r.n;if(a!==null&&a!==o)throw new TypeError(`${i} (${n.s}): got a zeroed array of ${this.length} numbers, which takes ${a}.`);return o}async sync(e=!1){return this.host??=fn[this.element](this.length),super.sync(e)}async snapshot(){return this.host===void 0&&this.fresh==="host"?fn[this.element](this.length):super.snapshot()}assign(e){this.measure=void 0,super.assign(e)}bufferFor(e,n,i,s){if(this.host!==void 0)return super.bufferFor(e,n,i,s);if(this.destroyed)throw new TypeError("This Buffer was disposed; make a new one with array().");if(this.gpu===void 0||this.gpu.d!==e){const a=n.k==="a"&&n.n===null?Kt(n.e):void 0,r=a===void 0?this.length*4:this.length/a.n*n.st;this.gpu!==void 0&&cn(this.gpu.d,this.gpu.buffer),this.gpu={d:e,buffer:Nn(bo(e,r)),size:r,layout:n}}return s&&(this.fresh="device"),this.gpu.buffer}}sa.push(t=>pt(t)!==void 0?"Buffer":void 0);function Na(t){if(t===void 0)return"the value";const e=[];for(let n=t;n!==void 0;n=n.up)e.push(n.key);return e.reverse().map((n,i)=>typeof n=="number"?`[${n}]`:/^[A-Za-z_$][\w$]*$/u.test(n)?`${i===0?"":"."}${n}`:`[${JSON.stringify(n)}]`).join("")}function $f(t){if(Array.isArray(t)||t instanceof Map||t instanceof Set)return;if(ArrayBuffer.isView(t))return t instanceof DataView?"a DataView":void 0;const e=Object.getPrototypeOf(t);if(e===Object.prototype||e===null)return;const n=Object.prototype.toString.call(t).slice(8,-1);return n==="Object"?void 0:`${/^[AEIOU]/u.test(n)?"an":"a"} ${n}`}const Fo=Symbol("lookAgain"),Lf=100;function Uf(t,e){if(typeof t!="object"||t===null)return t;try{return Wa(t,e,!1)}catch(n){if(n!==Fo)throw n}return Wa(t,e,!0)}function Wa(t,e,n){const i=new Map,s=(o,c)=>{throw n?new TypeError(`${e}: takes a host value, and ${Na(o)} ${c}, which no binding holds.`):Fo},a=(o,c,l,f)=>typeof o=="object"&&o!==null?r(o,n?{up:c,key:l}:void 0,f+1):o,r=(o,c,l)=>{if(n?i.has(o):l>Lf)return s(c,`refers back to ${Na(i.get(o))}, a cycle`);n&&i.set(o,c);let f;if(Array.isArray(o)){const p=[];for(let _=0;_<o.length;_++)p.push(a(o[_],c,_,l));f=p}else if(Object.getPrototypeOf(o)===Object.prototype)f=u(o,{});else{const p=$f(o);if(p!==void 0)return s(c,`is ${p}`);if(ArrayBuffer.isView(o))f=o.slice();else if(o instanceof Map){const _=new Map;let d=0;for(const[x,b]of o){const h=n?{up:c,key:d}:void 0;d++,_.set(a(x,h,0,l),a(b,h,1,l))}f=_}else if(o instanceof Set){const _=new Set;let d=0;for(const x of o)_.add(a(x,c,d++,l));f=_}else f=u(o,Object.create(Object.getPrototypeOf(o)))}return n&&i.delete(o),f;function u(p,_){const d=_;for(const x of Object.keys(p)){const b=a(p[x],c,x,l);x==="__proto__"?Object.defineProperty(d,x,{value:b,writable:!0,enumerable:!0,configurable:!0}):d[x]=b}return d}};return r(t,void 0,0)}const Oo=[Float32Array,Int32Array,Uint32Array,Float64Array];function oa(t){return Oo.some(e=>t instanceof e)}function Ro(t,e){return e.length<2?Pi(Gf(e[0],t)):Pi(Wf(e[0],e[1],t))}function Gf(t,e="array()"){if(oa(t))return new Wi(t.slice());const n=Do(t,e);if(n!==void 0)return Nf(n);throw Array.isArray(t)||ArrayBuffer.isView(t)?new TypeError(`${e}: takes an array of numbers, a Float32Array, an Int32Array, a Uint32Array or a Float64Array; got ${bt(t)}. Write array(Class, data) for an array of structs of an exported class, or pass the array to the call as it is (change 0138, Amendment A11, Q4).`):new TypeError(`${e}: takes an array; got ${bt(t)}. A value the host keeps on the device is uniform(Class, init); pass any other value to the call as it is (change 0138, Amendment A11, Q3).`)}function Nf(t){const e=new Wi(new Float32Array(t));return e.open=[...t],e}function Do(t,e="array()"){if(Array.isArray(t)&&!(t.length>0&&typeof t[0]!="number"))return t.forEach((n,i)=>{if(typeof n!="number")throw new TypeError(`${e}: element ${i} is ${bt(n)}, not a number.`)}),[...t]}function bt(t){return Array.isArray(t)?"an array":t===null?"null":t===void 0?"undefined":ArrayBuffer.isView(t)?`a ${t.constructor.name}`:typeof t=="object"?"an object":typeof t=="string"?`'${t}'`:`a ${typeof t}`}function Wf(t,e,n="array()"){if(typeof t!="number")throw new TypeError(`${n}: with an element, the first argument is the length, a whole number; got ${bt(t)}.`);if(!Number.isInteger(t)||t<1||t>ja)throw new TypeError(`${n}: a zeroed Buffer takes a length that is a whole number from 1 to ${ja}; got ${t}.`);if(e!=="f32"&&e!=="i32"&&e!=="u32")throw new TypeError(`${n}: a zeroed Buffer takes the element 'f32', 'i32' or 'u32'; got ${typeof e=="string"?`'${e}'`:String(e)}.`);return new pn(t,e)}const ja=4294967295;function Dn(t){const e=t.next??t.host;for(const n of Oo)if(e instanceof n)return n;return t instanceof pn?Bo[t.element]:Float32Array}const ca=new Map([[Float32Array,"f32"],[Int32Array,"i32"],[Uint32Array,"u32"],[Float64Array,"f64"]]);function hd(t){return ca.get(Dn(t))}function jf(t){const e=t.next??t.host;return ArrayBuffer.isView(e)?e.length:t instanceof pn?t.length:Array.isArray(e)?e.length:0}function oi(t){return Math.floor(jf(t)/t.components)}function Hf(t,e,n,i,s=!1){const a=e;if(!oa(e)&&!Array.isArray(e))throw new TypeError(`${i}: takes a typed array or an array of numbers; got ${bt(e)}.`);const r=ca.get(t);for(let o=0;o<a.length;o++){const c=a[o];if(typeof c!="number")throw new TypeError(`${i}: element ${o} is ${bt(c)}, not a number.`);if(!s&&(r==="i32"||r==="u32")&&!ra(r,c))throw new TypeError(`${i}: element ${o} is ${c}, which is not a whole number in the ${r} range.`)}if(a.length%n!==0)throw new TypeError(`${i}: takes a whole number of ${n}-component elements; got ${a.length} numbers.`);return new t(a)}function Ha(t,e){return t?.k==="bool"?Array.from(e,n=>n!==0):t?.k==="key"?Array.from(e,n=>t.m[n]):e}function Vo(t,e,n){if(t.k==="bool"){if(typeof e!="boolean")throw new TypeError(`${n}: takes a boolean; got ${bt(e)}.`);return e?1:0}const i=typeof e=="string"?t.m.indexOf(e):-1;if(i<0)throw new TypeError(`${n}: takes one of ${t.m.map(s=>`'${s}'`).join(", ")}; got ${bt(e)}.`);return i}function Kf(t,e,n,i){if(!Array.isArray(e))throw new TypeError(`${i}: takes an array; got ${bt(e)}.`);const s=e.map((a,r)=>Vo(t,a,`${i}: element ${r}`));if(s.length%n!==0)throw new TypeError(`${i}: takes a whole number of ${n}-component elements; got ${s.length} values.`);return new Uint32Array(s)}function ci(t){return t.next!==void 0?t.next:(t.host===void 0&&t instanceof pn&&(t.host=fn[t.element](t.length)),t.host)}function gi(t,e,n){const i={v:e};t.next=e,t.nextBox=i,Xe.whenIdle(()=>{t.next===i.v&&(t.next=void 0,t.nextBox=void 0),n?.(),t.assign(i.v)})}function Qf(t){return t.fresh==="device"&&t.next===void 0&&t.error===void 0&&!t.clearPending}function Pi(t,e={}){const n=()=>{if(t.destroyed)throw new TypeError("This Buffer was disposed; make a new one with array().")},i=o=>{if(n(),t.ahead||Qf(t))throw new TypeError(`${o}: a call wrote this Buffer, and its values are on the device until \`await read()\` brings them back; await it first.`)},s=o=>{if(t.next===void 0&&Xe.pending===0&&Xe.held.length===0){t.clearPending&&t.dropClear(),o(ci(t)),t.measure=void 0,t.fresh="host";return}const l=ci(t).slice();o(l),gi(t,l)},a={get length(){return oi(t)},read(){return At.active?.refuse("read()","a read of a Buffer"),(async()=>{n();const o=t.writes;if(await Xe.idle(),Is(),t.error!==void 0)throw t.error;await t.fenced();const c=await t.snapshot();return t.writes===o&&(t.ahead=!1),e.read?.(c),Ha(t.elem,c)})()},set(o){At.active?.refuse("set()","a set of a Buffer"),i("set()");const c=t.elem?.k==="bool"||t.elem?.k==="key"?Kf(t.elem,o,t.components,"set()"):Hf(Dn(t),o,t.components,"set()",t.open!==void 0);t.open!==void 0&&(t.open=Array.from(o)),e.set?.(c),t.error=void 0,gi(t,c)},resize(o){if(At.active?.refuse("resize()","a resize of a Buffer"),i("resize()"),typeof o!="number"||!Number.isInteger(o)||o<0||o>4294967295)throw new TypeError(`resize(): takes a length that is a whole number from 0 to 4294967295, got ${bt(o)}.`);const c=Dn(t),l=new c(o*t.components),f=ci(t);l.set(f.subarray(0,Math.min(f.length,l.length))),t.open!==void 0&&(t.open=Array.from({length:o},(u,p)=>t.open[p]??0)),t.error=void 0,gi(t,l)},at(o){n();const c=oi(t);if(typeof o!="number"||!Number.isInteger(o)||o<0||o>=c)throw new RangeError(`at(): takes a whole number from 0 to ${c-1}, got ${bt(o)}.`);const l=t.components,f=o*l,u=ca.get(Dn(t)),p=t.elem,_=(x,b)=>{if(p?.k==="bool"||p?.k==="key")return Vo(p,x,b);if(typeof x!="number")throw new TypeError(`${b}: takes a number; got ${bt(x)}.`);if((u==="i32"||u==="u32")&&!ra(u,x))throw new TypeError(`${b}: got ${x}, which is not a whole number in the ${u} range.`);return x},d=x=>{if(i(x),o>=oi(t))throw new TypeError(`${x}: element ${o} is gone; the Buffer holds ${oi(t)} elements since resize() or set().`)};return{get(){if(d(`at(${o}).get()`),t.next===void 0&&t.host===void 0&&t instanceof pn)return l===1?0:new(Dn(t))(l);const x=ci(t);if(p?.k==="bool"||p?.k==="key"){const b=Ha(p,x.subarray(f,f+l));return l===1?b[0]:b}return l===1?x[f]:x.slice(f,f+l)},set(...x){At.active?.refuse("set()","a set of a Buffer");const b=`at(${o}).set()`;d(b);const h=l>1&&x.length===1&&typeof x[0]=="object"&&x[0]!==null?Array.from(x[0]):x;if(h.length!==l)throw new TypeError(`${b}: takes ${l===1?"one number":`${l} numbers`}; got ${h.length}.`);const w=h.map(k=>_(k,b));t.open!==void 0&&w.forEach((k,M)=>t.open[f+M]=k),s(k=>{for(let M=0;M<l;M++)k[f+M]=w[M]})}}},get needsUpdate(){return n(),t.next!==void 0||t.fresh==="host"},set needsUpdate(o){i("needsUpdate"),o?s(()=>{}):Xe.whenIdle(()=>{t.gpu!==void 0&&t.fresh==="host"&&t.next===void 0&&(t.fresh="both")})},dispose(){At.active?.refuse("dispose()","the dispose of a Buffer"),!t.destroyed&&(e.dispose?.(),yi(t))}},r=Symbol.dispose;return typeof r=="symbol"&&Object.defineProperty(a,r,{value(){a.dispose()}}),aa.set(a,t),a}function yi(t){t.destroyed||(t.destroyed=!0,Xe.whenIdle(()=>{t.gpu!==void 0&&cn(t.gpu.d,t.gpu.buffer),t.gpu?.buffer.destroy(),t.gpu=void 0}))}function Yf(t,e){$o(t),Array.isArray(e)&&(t.open=[...e]);const n=oa(e)?e.slice():Array.isArray(e)?new Float32Array(e):e;if(!ArrayBuffer.isView(n)){Xe.whenIdle(()=>t.assign(n));return}gi(t,n,()=>{t.error=void 0})}function $o(t){t.error=void 0,t.ahead=!1,t.open=void 0,t.fixed=void 0}let qf=ln;function Jf(){return qf}const Xf=["float","integer"];function Zf(t){const e=t??ql()?.device;return e===void 0?"float":ho("webgpu",e)}function eu(t,e){if(e!=="auto"&&!Xf.includes(e))throw new TypeError(`${t}: "${String(e)}" is not a flavor setting of the emulated double; the choices are 'auto', 'float' and 'integer'.`);return e}const Ka=4;function md(t){if(t.emittedGlsl===void 0)throw new Error(`the binding "${t.name}" has no GLSL name`);return t.emittedGlsl}function Ms(t){switch(t.kind){case"scalar":return{k:"s",t:t.type};case"vector":return{k:"v",n:t.size,t:t.type,...t.lo!==void 0?{lo:t.lo}:{}};case"matrix":return{k:"m",c:t.columns,r:t.rows,cs:t.columnStride};case"array":return{k:"a",n:t.length,st:t.stride,e:Ms(t.element)};case"struct":return{k:"o",sz:t.size,f:t.fields.map(e=>[e.name,e.offset,Ms(e.layout)])}}}const Qa={vertex:1,fragment:2,compute:4};function Lo(t,e,n){const i=new Map;for(const a of t)for(const r of a.bindings??[])i.set(r.name,(i.get(r.name)??0)|Qa[a.stage]);let s;return n&&e.has("_console")&&(s=t.find(a=>a.stage==="compute"||a.stage==="fragment"),s!==void 0&&i.set("_console",Qa[s.stage])),s===void 0?{visibility:i}:{visibility:i,recorder:s}}function tu(t,e){return t.console!==void 0||t.variants?.console!==void 0||e&&t.ir!==void 0}function nu(t,e){const n=t.console??t.variants?.console;if(e&&n?.bindings!==void 0)return new Map(n.bindings.map(o=>[o.name,o]));const i=new Map(t.bindings.map(o=>[o.name,o]));if(!e||i.has("_console"))return i;let s=-1;for(const o of t.bindings)o.group===0&&o.name!=="_fp64"&&(s=Math.max(s,o.binding));const a=s+1;i.set("_console",{name:"_console",emitted:"_console",emittedGlsl:"_console",space:"storage",group:0,binding:a,type:"array<u32>",stages:[],resource:{resourceKind:"storage-buffer"},injected:!0});const r=i.get("_fp64");return r!==void 0&&r.group===0&&i.set("_fp64",{...r,binding:a+1}),i}function Uo(t,e,n){const{visibility:i}=Lo([e],t,n),s={};let a=-1,r=-1;for(const o of i.keys()){const c=t.get(o);if(c===void 0)continue;a=Math.max(a,c.group),r=Math.max(r,c.binding);const l={"storage-buffer":"maxStorageBuffersPerShaderStage","uniform-buffer":"maxUniformBuffersPerShaderStage",texture:"maxSampledTexturesPerShaderStage",sampler:"maxSamplersPerShaderStage","storage-texture":"maxStorageTexturesPerShaderStage"}[c.resource.resourceKind];s[l]=(s[l]??0)+1}if(a>=0&&(s.maxBindGroups=a+1,s.maxBindingsPerBindGroup=r+1),e.stage==="compute"&&e.workgroupSize!==void 0){const[o,c,l]=e.workgroupSize;s.maxComputeWorkgroupSizeX=o,s.maxComputeWorkgroupSizeY=c,s.maxComputeWorkgroupSizeZ=l,s.maxComputeInvocationsPerWorkgroup=o*c*l}return{need:s,console:i.has("_console")}}const iu=["maxStorageBuffersPerShaderStage","maxUniformBuffersPerShaderStage","maxSampledTexturesPerShaderStage","maxSamplersPerShaderStage","maxStorageTexturesPerShaderStage","maxBindGroups","maxBindingsPerBindGroup"];function su(t,e){const n={};for(const i of t){const s=tu(i,e),a=nu(i,s);for(const r of i.entries)for(const[o,c]of Object.entries(Uo(a,r,s).need))n[o]=Math.max(n[o]??0,c)}return n}const au={filter:!0,address:!0,compare:!0},ru={size:!0,format:!0,dimension:!0,sampleCount:!0,storage:!0};function Go(t,e,n,i){const s=Object.keys(i),a=Object.keys(n).find(r=>!s.includes(r));if(a!==void 0)throw new TypeError(kt(t,a,e,s))}const ou=t=>Go("rt.sampler()","SamplerOptions",t,au),cu=t=>Go("rt.texture()","TextureOptions",t,ru),lu={clamp:"clamp-to-edge",repeat:"repeat",mirror:"mirror-repeat"};function fu(t,e){const n=new Float32Array(t.length);for(let i=0;i<t.length;i++)n[i]=e(t[i]);return n}function xi(t,e){const n=t>>e,i=t&(1<<e)-1;return n===0?i*2**(-14-e):n===31?i===0?1/0:NaN:(1+i/2**e)*2**(n-15)}const rs=(t,e)=>({bytes:4,floats:n=>{const i=new Uint32Array(n.buffer),s=new Float32Array(i.length*t);for(let a=0;a<i.length;a++)s.set(e(i[a]),a*t);return s}}),uu={__proto__:null,rgb10a2uint:{bytes:4},rgb10a2unorm:rs(4,t=>[(t&1023)/1023,(t>>>10&1023)/1023,(t>>>20&1023)/1023,(t>>>30)/3]),rg11b10ufloat:rs(3,t=>[xi(t&2047,6),xi(t>>>11&2047,6),xi(t>>>22,5)]),rgb9e5ufloat:rs(3,t=>{const e=2**((t>>>27)-24);return[(t&511)*e,(t>>>9&511)*e,(t>>>18&511)*e]})},_u=/^(r|rg|rgba|bgra)(8|16|32)(unorm|snorm|uint|sint|float)(-srgb)?$/;function pu(t){const e=uu[t];if(e!==void 0)return e;const n=_u.exec(t==="depth32float"?"r32float":t);if(n===null)return;const i=Number(n[2]),s=n[3],a=n[1].length*i/8;if(s==="uint"||s==="sint")return{bytes:a};const r=s==="snorm",o=2**(i-(r?1:0))-1,c=s==="float"?f=>(f&32768?-1:1)*xi(f&32767,10):r?f=>Math.max(f/o,-1):f=>f/o,l=i===32?Float32Array:i===16?r?Int16Array:Uint16Array:r?Int8Array:Uint8Array;return{bytes:a,floats:f=>i===32?new Float32Array(f.buffer):fu(new l(f.buffer),c)}}class ni{constructor(e,n,i){this.device=e,this.track=i;const s=e.fromNative("texture",n);s!==void 0?(this.#e=s,this.#n=!1,this.#i=void 0):(cu(n),this.#i=n,this.#e=this.#a(this.#i.size[0],this.#i.size[1]),this.#n=!0,this.track?.(this,!0))}device;track;[Gl](){return this.view()}#e;#t;#n;#i;#s=!1;#a(e,n){const i=this.#i,s=i.sampleCount??1,a=["render","sampled"];return s===1&&a.push("copy-src","copy-dst"),i.storage===!0&&a.push("storage"),this.device.createTexture({size:[e,n,i.size[2]??1],format:i.format,dimension:i.dimension??"2d",sampleCount:s,usage:a})}get texture(){return this.device.toNative(this.#e)}get handle(){return this.#e}get destroyed(){return this.#s}get format(){return this.#e.format}get width(){return this.#e.width}get height(){return this.#e.height}view(){return this.#t??=this.device.createView(this.#e)}resize(e,n){if(!this.#n)throw new TypeError("This texture wraps one the host made; resize the host’s texture instead.");e===this.width&&n===this.height||(this.#s||this.device.destroyTexture(this.#e),this.#e=this.#a(e,n),this.#t=void 0,this.#s&&(this.#s=!1,this.track?.(this,!0)))}async read(){return this.device.readTexture(this.#e,this.#r("read").bytes)}async readFloats(){const e=this.#r("readFloats");if(e.floats===void 0)throw new TypeError(`readFloats() takes a float, unorm or snorm format and depth32float; a ${this.format} texture holds integers, which read() gives as bytes.`);return e.floats(await this.device.readTexture(this.#e,e.bytes))}#r(e){const n=pu(this.format);if(n===void 0)throw new TypeError(`${e}() cannot copy a ${this.format} texture back; it copies every uncompressed colour format and depth32float.`);return n}destroy(){!this.#n||this.#s||(this.#s=!0,this.track?.(this,!1),this.device.destroyTexture(this.#e))}}class No{constructor(e,n){if(this.device=e,n!==void 0&&!du(n)){this.handle=e.fromNative("sampler",n);return}const i=n??{};ou(i);const s=i.filter??"linear",a=lu[i.address??"clamp"];this.handle=e.createSampler({magFilter:s,minFilter:s,mipmapFilter:s,addressModeU:a,addressModeV:a,addressModeW:a,...i.compare!==void 0?{compare:i.compare}:{}})}device;handle;get sampler(){return this.device.toNative(this.handle)}}function du(t){const e=Object.getPrototypeOf(t);return e===Object.prototype||e===null}class vd{constructor(e){this.words=e}words}class hu{constructor(e,n){this.buffer=e,this.size=n}buffer;size}const Bs=["never","less","equal","less-equal","greater","not-equal","greater-equal","always"],os=["keep","zero","replace","invert","increment-clamp","decrement-clamp","increment-wrap","decrement-wrap"],at={state:["vertex","fragment","targets","blendConstant","depth","primitive","multisample","constants"],depth:["format","compare","write","bias","stencil"],bias:["constant","slopeScale","clamp"],stencil:["compare","failOp","depthFailOp","passOp","front","back","readMask","writeMask","reference"],face:["compare","failOp","depthFailOp","passOp"],primitive:["topology","cullMode","frontFace"],multisample:["count","mask"],target:["format","blend","writeMask"]},en={targets:["color","depth"],color:["target","clear","load","store"],depth:["target","clear","load","store","readOnly","stencil"],stencil:["clear","load","store","readOnly"]},Ya=new Set(["uniform-buffer","storage-buffer"]);function mu(t){if(typeof t!="object"||t===null||!("wgsl"in t))throw new TypeError("load() takes a manifest: packModule()’s result, or a module’s default export.");const e=t;if(e.schema!==Ka)throw new TypeError(`This manifest is schema ${String(e.schema)} (written by typeshade ${e.compiler??"unknown"}); this runtime (typeshade ${po}) reads schema ${Ka}.`)}function li(t,e,n){const i=t.entries.filter(a=>a.stage===n);if(e===void 0){if(i.length===1)return i[0];throw new TypeError(i.length===0?`The program has no @${n} entry.`:`The program has ${i.length} @${n} entries (${i.map(a=>a.name).join(", ")}); name the one to use.`)}const s=i.find(a=>a.name===e);if(s===void 0)throw new TypeError(`The program has no @${n} entry "${e}"; its @${n} entries are ${i.map(a=>`"${a.name}"`).join(", ")||"none"}.`);return s}const vu=t=>t.length<=1?t.join(""):`${t.slice(0,-1).join(", ")} and ${t[t.length-1]}`,Wo=t=>t.length<=1?t.join(""):`${t.slice(0,-1).join(", ")} or ${t[t.length-1]}`,Pt=t=>typeof t=="object"&&t!==null&&!Array.isArray(t),kt=(t,e,n,i)=>`${t} sets ${e}, which ${n} does not take; ${n} takes the ${i.length===1?"key":"keys"} ${vu(i)}.`,Au=t=>{if(typeof t!="object"||t===null||!("length"in t))return;const e=Array.from(t);if(e.length===4&&e.every(n=>typeof n=="number"&&n>=0&&n<=1))return e},Mt=(t,e)=>Object.keys(t).find(n=>!e.includes(n)),gu=new Map([["depthBias","depth.bias.constant"],["depthBiasSlopeScale","depth.bias.slopeScale"],["depthBiasClamp","depth.bias.clamp"],["stencilFront","depth.stencil.front"],["stencilBack","depth.stencil.back"],["stencilReadMask","depth.stencil.readMask"],["stencilWriteMask","depth.stencil.writeMask"]]),yu=new Set(["line-list","line-strip","point-list"]),jo=(t,e,n)=>typeof t=="number"&&Number.isInteger(t)&&t>=e&&t<=n,Mi=t=>/stencil/.test(t),fi=(t,e,n)=>t!==void 0?t:e!==void 0?e:n,Rt=(t,e,n,i)=>{if(n!==void 0&&!i.includes(n))throw new TypeError(`${t} sets ${e} to ${ze(n)}; it takes ${Wo(i)}.`)},Hn=(t,e,n,i,s)=>{if(n!==void 0&&!jo(n,i,s))throw new TypeError(`${t} sets ${e} to ${ze(n)}; it takes a whole number from ${i} to ${s}.`)},qa=(t,e,n)=>{Rt(t,`${e}.compare`,n.compare,Bs),Rt(t,`${e}.failOp`,n.failOp,os),Rt(t,`${e}.depthFailOp`,n.depthFailOp,os),Rt(t,`${e}.passOp`,n.passOp,os)};function Ja(t,e){if(!Pt(e))throw new TypeError(`${t} sets depth.bias to ${ze(e)}; it takes an object.`);const n=Mt(e,at.bias);if(n!==void 0)throw new TypeError(kt(t,`depth.bias.${n}`,"depth.bias",at.bias));if(e.constant!==void 0&&!jo(e.constant,-2147483648,2147483647))throw new TypeError(`${t} sets depth.bias.constant to ${ze(e.constant)}; it takes a whole number in the int32 range.`);for(const i of["slopeScale","clamp"]){const s=e[i];if(s!==void 0&&!(typeof s=="number"&&Number.isFinite(s)))throw new TypeError(`${t} sets depth.bias.${i} to ${ze(s)}; it takes a finite number.`)}return{constant:(e.constant??0)+0,slopeScale:(e.slopeScale??0)+0,clamp:(e.clamp??0)+0}}function xu(t,e,n){if(!Pt(n))throw new TypeError(`${t} sets depth.stencil to ${ze(n)}; it takes an object.`);const i=Mt(n,at.stencil);if(i!==void 0)throw new TypeError(kt(t,`depth.stencil.${i}`,"depth.stencil",at.stencil));if(!Mi(e))throw new TypeError(`${t} sets depth.stencil, which needs a format with a stencil aspect; got ${e}; use depth24plus-stencil8.`);qa(t,"depth.stencil",n);for(const a of["front","back"]){const r=n[a];if(r===void 0)continue;if(!Pt(r))throw new TypeError(`${t} sets depth.stencil.${a} to ${ze(r)}; it takes an object.`);const o=Mt(r,at.face);if(o!==void 0)throw new TypeError(kt(t,`depth.stencil.${a}.${o}`,`depth.stencil.${a}`,at.face));qa(t,`depth.stencil.${a}`,r)}Hn(t,"depth.stencil.readMask",n.readMask,0,4294967295),Hn(t,"depth.stencil.writeMask",n.writeMask,0,4294967295),Hn(t,"depth.stencil.reference",n.reference,0,255);const s=a=>{const r=a??{};return{compare:fi(r.compare,n.compare,"always"),failOp:fi(r.failOp,n.failOp,"keep"),depthFailOp:fi(r.depthFailOp,n.depthFailOp,"keep"),passOp:fi(r.passOp,n.passOp,"keep")}};return{front:s(n.front),back:s(n.back),readMask:((n.readMask??4294967295)&255)+0,writeMask:((n.writeMask??4294967295)&255)+0,...n.reference!==void 0?{reference:n.reference+0}:{}}}function wu(t,e,n,i){const s=`The render pipeline of "${(n??e).name}"${Ke(n??e)}`;If(e,n,s);const a=Object.keys(i).find(h=>!at.state.includes(h));if(a==="stencil"||a==="bias")throw new TypeError(`${s} sets ${a}, which RenderState does not take; the TypeShade name is depth.${a}.`);if(a!==void 0)throw new TypeError(`${s} sets ${a}, which RenderState does not take.`);const r=Io(t,i.constants);let o;if(i.depth!==void 0){const h=i.depth;if(!Pt(h))throw new TypeError(`${s} sets depth to ${ze(h)}; it takes an object.`);const w=Mt(h,at.depth);if(w!==void 0){const E=gu.get(w);throw E!==void 0?new TypeError(`${s} sets depth.${w}, a WebGPU name; the TypeShade name is ${E}.`):new TypeError(kt(s,`depth.${w}`,"depth",at.depth))}if(h.format==="stencil8")throw new TypeError(`${s} sets depth.format stencil8, which the runtime does not take on either tier; use depth24plus-stencil8.`);const k=h.compare??"less";if(!Bs.includes(k))throw new TypeError(`${s} sets depth.compare to ${JSON.stringify(k)}; it takes ${Wo(Bs)}.`);const M=h.bias===void 0?Ja(s,{}):Ja(s,h.bias);o={format:h.format,compare:k,write:h.write??!0,bias:M,...h.stencil!==void 0?{stencil:xu(s,h.format,h.stencil)}:{}}}let c;{const h=i.primitive??{};if(!Pt(h))throw new TypeError(`${s} sets primitive to ${ze(h)}; it takes an object.`);const w=Mt(h,at.primitive);if(w!==void 0)throw new TypeError(kt(s,`primitive.${w}`,"primitive",at.primitive));c={topology:h.topology??"triangle-list",cullMode:h.cullMode??"none",frontFace:h.frontFace??"ccw"}}if(o!==void 0&&yu.has(c.topology)){const h=o.bias,w=h.constant!==0?"constant":h.slopeScale!==0?"slopeScale":h.clamp!==0?"clamp":void 0;if(w!==void 0)throw new TypeError(`${s} sets depth.bias.${w} ${ze(h[w])} on a ${c.topology} topology; a bias applies to triangles only; give 0.`)}let l;{const h=i.multisample??{};if(!Pt(h))throw new TypeError(`${s} sets multisample to ${ze(h)}; it takes an object.`);const w=Mt(h,at.multisample);if(w!==void 0)throw new TypeError(kt(s,`multisample.${w}`,"multisample",at.multisample));const k=h.count??1;if(Hn(s,"multisample.mask",h.mask,0,4294967295),h.mask!==void 0&&h.mask!==4294967295&&k!==1)throw new TypeError(`${s} sets multisample.mask with count ${k}; the mask takes count 1 only; remove the mask or set count 1.`);l={count:k,mask:(h.mask??4294967295)+0}}let f;if(i.blendConstant!==void 0){const h=Au(i.blendConstant);if(h===void 0){const w=i.blendConstant,k=typeof w=="object"&&w!==null&&"length"in w?`[${Array.from(w).join(", ")}]`:oe(w);throw new TypeError(`${s} sets blendConstant to ${k}; it takes four numbers from 0 to 1.`)}f=h}(i.targets??[]).forEach((h,w)=>{if(typeof h=="string"||!Pt(h))return;const k=Mt(h,at.target);if(k!==void 0)throw new TypeError(kt(s,`targets[${w}].${k}`,"a target",at.target))});const p=n===void 0?[]:Tf(n,i.targets),_=o&&{format:o.format,compare:o.compare,write:o.write,bias:o.bias,stencil:o.stencil&&{front:o.stencil.front,back:o.stencil.back,readMask:o.stencil.readMask,writeMask:o.stencil.writeMask}},d={vertex:e.name,fragment:n?.name??null,targets:p.map(h=>({format:h.format,blend:h.blend??null,writeMask:h.writeMask??15})),depth:_,primitive:c,multisample:l,constants:r?.key},x=JSON.stringify(d),b=JSON.stringify({...d,blendConstant:f,stencilReference:o?.stencil?.reference});return{...o!==void 0?{depth:o}:{},primitive:c,multisample:l,...f!==void 0?{blendConstant:f}:{},...r!==void 0?{constants:r.values}:{},targets:p,key:b,gpuKey:x,writes:{depth:o!==void 0&&o.write,stencil:zu(o?.stencil,c.cullMode)}}}function ku(t){if(!Number.isInteger(t))throw new TypeError(`pass.setStencilReference takes a whole number; reference is ${ze(t)}.`);const e=t;if(e<0||e>255)throw new TypeError(`pass.setStencilReference takes a whole number from 0 to 255; reference is ${ze(e)}.`);return e+0}function bu(t,e,n,i){const s=`pass.draw: the pipeline of "${t}"`;if(e?.stencil!==void 0){if(i.depthFormat===void 0)throw new TypeError(`${s} sets depth.stencil, and the pass has no depth attachment; give the pass a depth attachment of depth24plus-stencil8.`);if(!Mi(i.depthFormat))throw new TypeError(`${s} sets depth.stencil, and the pass depth format ${i.depthFormat} has no stencil aspect; use ${e.format}.`);if(i.depthFormat!==e.format)throw new TypeError(`${s} has depth format ${e.format}; the pass depth format is ${i.depthFormat}, and the two must match; give the pipeline the pass depth format.`)}if(n.depth&&i.depthReadOnly)throw new TypeError(`${s} writes depth, and the pass depth attachment is read-only; set depth.write to false.`);if(n.stencil&&i.stencilReadOnly)throw new TypeError(`${s} writes stencil, and the pass stencil aspect is read-only; set stencil: { readOnly: false } on the depth attachment, or set the stencil write mask to 0.`)}const Xa={color:new Map([["storeOp","store"]]),depth:new Map([["depthStoreOp","store"],["depthReadOnly","readOnly"],["stencilLoadOp","stencil.load"],["stencilStoreOp","stencil.store"],["stencilClearValue","stencil.clear"],["stencilReadOnly","stencil.readOnly"]])},cs=["clear","load"],ls=["store","discard"],Za=(t,e,n)=>{for(const i of Object.keys(n)){const s=e.get(i);if(s!==void 0)throw new TypeError(`${t} sets ${i}, a WebGPU name; the TypeShade name is ${s}.`)}},er=(t,e,n)=>{if(n!==void 0&&typeof n!="boolean")throw new TypeError(`${t} sets ${e} to ${ze(n)}; it takes true or false.`)},tr=t=>{for(const e of["clear","load","store"])if(t[e]!==void 0)return[e,t[e]]};function Su(t,e){const n=t,i=Mt(n,en.targets);if(i!==void 0)throw new TypeError(kt("pass()",i,"PassTargets",en.targets));const s=(n.color??[]).map((h,w)=>{const k=`The colour target ${w}`;if(!Pt(h)||e.isTexture(h)||!("target"in h))return{target:h,clear:[0,0,0,0],load:"clear",store:"store"};Za(k,Xa.color,h);const M=Mt(h,en.color);if(M!==void 0)throw new TypeError(kt(k,M,"a colour target",en.color));Rt(k,"load",h.load,cs),Rt(k,"store",h.store,ls);const E=h.store??"store";if(E==="discard"&&e.isCanvas(h.target))throw new TypeError(`${k} is the canvas: store 'discard' is refused; give store 'store'.`);return{target:h.target,clear:h.clear??[0,0,0,0],load:h.load??"clear",store:E}}),a=n.depth;if(a===void 0)return{color:s};const r="The depth attachment";let o,c={};if(Pt(a)&&e.isTexture(a))o=a;else{if(!Pt(a))throw new TypeError(`pass() sets depth to ${ze(a)}; it takes a Texture or an object.`);Za(r,Xa.depth,a);const h=Mt(a,en.depth);if(h!==void 0)throw new TypeError(kt(r,h,"a depth attachment",en.depth));o=a.target,c=a}const l=e.formatOf(o)??"unknown";if(l==="stencil8")throw new TypeError(`${r} has stencil8, which the runtime does not take on either tier; use depth24plus-stencil8.`);if(c.stencil!==void 0&&!Mi(l))throw new TypeError(`${r} has ${l}, which has no stencil aspect; stencil takes a stencil format; use depth24plus-stencil8.`);er(r,"readOnly",c.readOnly);const f=c.readOnly===!0,u=f?tr(c):void 0;if(u!==void 0)throw new TypeError(`${r} is readOnly: it takes no clear, load or store; got ${u[0]} ${ze(u[1])}.`);if(Rt(r,"load",c.load,cs),Rt(r,"store",c.store,ls),c.clear!==void 0&&!(typeof c.clear=="number"&&c.clear>=0&&c.clear<=1))throw new TypeError(`${r} sets clear to ${ze(c.clear)}; a depth clear takes a number from 0 to 1.`);const p={readOnly:f,load:f?"load":c.load??"clear",store:f?"store":c.store??"store",clear:f?1:(c.clear??1)+0};if(!Mi(l))return{color:s,depth:{target:o,format:l,depth:p}};let _={};if(c.stencil!==void 0){if(!Pt(c.stencil))throw new TypeError(`${r} sets stencil to ${ze(c.stencil)}; it takes an object.`);const h=Mt(c.stencil,en.stencil);if(h!==void 0)throw new TypeError(kt(r,`stencil.${h}`,"stencil",en.stencil));_=c.stencil}er(r,"stencil.readOnly",_.readOnly);const d=_.readOnly??p.readOnly,x=d?tr(_):void 0;if(x!==void 0)throw new TypeError(_.readOnly===!0?`${r} sets stencil.readOnly to true; the stencil object takes no clear, load or store; got stencil.${x[0]} ${ze(x[1])}.`:`${r} is readOnly, so stencil.load is inherited as load because the depth aspect is read-only, and the stencil object takes no ${x[0]}; got stencil.${x[0]} ${ze(x[1])}.`);if(Rt(r,"stencil.load",_.load,cs),Rt(r,"stencil.store",_.store,ls),Hn(r,"stencil.clear",_.clear,0,255),!d&&_.clear!==void 0&&_.load===void 0&&p.load==="load")throw new TypeError("The stencil clear needs stencil.load 'clear'; stencil.load follows the depth load, which is 'load' here; give stencil.load 'clear'.");const b={readOnly:d,load:d?"load":_.load??p.load,store:d?"store":_.store??p.store,clear:d?0:(_.clear??0)+0};return{color:s,depth:{target:o,format:l,depth:p,stencil:b}}}const nr=t=>t.failOp!=="keep"||t.depthFailOp!=="keep"||t.passOp!=="keep",zu=(t,e)=>t!==void 0&&t.writeMask!==0&&(e!=="front"&&nr(t.front)||e!=="back"&&nr(t.back));function Eu(t,e){const n=e.depth,i=e.stencil;return{view:t,...n.readOnly?{depthReadOnly:!0}:{depthLoadOp:n.load,depthStoreOp:n.store,depthClearValue:n.clear},...i===void 0?{}:i.readOnly?{stencilReadOnly:!0}:{stencilLoadOp:i.load,stencilStoreOp:i.store,stencilClearValue:i.clear}}}function Tu(t,e){const n=t.resource,i={binding:t.binding,visibility:e};switch(n.resourceKind){case"uniform-buffer":return{...i,buffer:{type:"uniform"}};case"storage-buffer":return{...i,buffer:{type:t.access==="read_write"?"storage":"read-only-storage"}};case"sampler":return{...i,sampler:{type:n.samplerComparison===!0?"comparison":"filtering"}};case"storage-texture":return{...i,storageTexture:{access:n.storageAccess??"write-only",format:n.storageFormat,viewDimension:n.textureDim==="2d-ms"?"2d":n.textureDim??"2d"}};case"texture":{const s=n.sampleType??(n.textureDepth===!0?"depth":n.textureElem==="u32"?"uint":n.textureElem==="i32"?"sint":n.textureDim==="2d-ms"?"unfilterable-float":"float");return{...i,texture:{sampleType:s,viewDimension:n.textureDim==="2d-ms"?"2d":n.textureDim??"2d",multisampled:n.textureDim==="2d-ms"}}}}}const ir=new WeakMap;let Cu=1;const Iu=t=>{let e=ir.get(t);return e===void 0&&ir.set(t,e=Cu++),e};class sr{constructor(e,n,i,s){this.rt=e,this.manifest=n,this.recording=i;const a=i?n.console??n.variants?.console:void 0;this.#e=a?.wgsl??n.wgsl,this.#t=new Map((a?.bindings??n.bindings).map(r=>[r.name,r])),this.#n=a?.log,this.#i=s}rt;manifest;recording;#e;#t;#n;#i;#s=new Map;#a=new Map;#r=new Map;get device(){return this.rt.rhi}shaderModule(){return this.#i??=this.device.createShaderModule(this.device.backend==="cpu"?Co(this.manifest):this.#e)}#o(e){const n=this.#n!==void 0,i=e.map(s=>({entry:s,...Uo(this.#t,s,n)}));for(const s of iu){const a=this.rt.limits[s];if(a===void 0)continue;let r;for(const c of i){const l=c.need[s]??0;(r===void 0||l>r.value)&&(r={...c,value:l})}if(r===void 0||r.value<=a)continue;const o=r.console&&s==="maxStorageBuffersPerShaderStage"?", the console buffer among them":"";throw new TypeError(`The entry "${r.entry.name}"${Ke(r.entry)} needs ${s} ${r.value}${o}; this device has ${a}. ${this.rt.limitRemedy(s,a)}`)}}#c(e){const{visibility:n,recorder:i}=Lo(e,this.#t,this.#n!==void 0);let s;if(this.#n!==void 0&&i!==void 0){const f=this.#t.get("_console");f!==void 0&&(s={slot:f,log:this.#n,entry:i.name})}const a=new Map,r=this.device.backend==="cpu";r&&(s=void 0);for(const[f,u]of n){const p=this.#t.get(f);if(p===void 0||r&&(f==="_fp64"||f==="_console"))continue;let _=a.get(p.group);_===void 0&&a.set(p.group,_=[]),_.push({binding:p,...p.layout!==void 0?{layout:Ms(p.layout)}:{}})}const o=Math.max(-1,...a.keys()),c=[],l=[];for(let f=0;f<=o;f++){const u=(a.get(f)??[]).sort((x,b)=>x.binding.binding-b.binding.binding),p=u.map(x=>Tu(x.binding,n.get(x.binding.name))),_=JSON.stringify(p);let d=this.#r.get(_);d===void 0&&this.#r.set(_,d=this.device.createBindGroupLayout(p)),l.push(d),c.push({index:f,layout:d,slots:u})}return{groups:c,layouts:l,...s!==void 0?{console:s}:{}}}compute(e,n){try{return this.#l(e,n?.constants)}catch(i){return Promise.reject(i)}}#l(e,n){const i=li(this.manifest,e,"compute"),s=Io(this.manifest,n),a=xf(i,s?.values);wf(this.rt.limits,i,a);const r=`compute:${i.name}:${s?.key??""}`;let o=this.#s.get(r);if(o===void 0){this.#o([i]);const c=this.#c([i]);o=this.device.createComputePipeline({layouts:c.layouts,module:this.shaderModule(),entryPoint:i.emitted,...s!==void 0?{constants:Ga(this.manifest,s.values)}:{}}).then(l=>new rr(this,i,c,l,a),l=>{throw new Error(`The compute pipeline of "${i.name}"${Ke(i)} could not be created: ${ar(l)}`)}),o=ri(this.#s,r,o)}return o}callPipeline(e,n){const i=li(this.manifest,e,"compute"),s=`call:${i.name}:${n===void 0?"":JSON.stringify(n)}`;let a=this.#s.get(s);if(a===void 0){const r=this.#c([i]);a=this.device.createComputePipeline({layouts:r.layouts,module:this.shaderModule(),entryPoint:i.emitted,...n!==void 0?{constants:n}:{}}).then(o=>new rr(this,i,r,o,i.workgroupSize??[1,1,1])),a=ri(this.#s,s,a)}return a}render(e={}){try{return this.#u(e)}catch(n){return Promise.reject(n)}}#u(e){const n=li(this.manifest,e.vertex,"vertex"),i=e.fragment===null?void 0:li(this.manifest,e.fragment??void 0,"fragment"),s=wu(this.manifest,n,i,e);let a=this.#s.get(`render:${s.key}`);if(a===void 0){let r=this.#a.get(s.gpuKey);r===void 0&&(r=ri(this.#a,s.gpuKey,this.#_(n,i,s)));const o=s.blendConstant;a=r.then(({gpu:c,shape:l})=>new Mu(this,n,i,l,c,n.vertex!==void 0,o,s.depth,s.writes)),a=ri(this.#s,`render:${s.key}`,a)}return a}#_(e,n,i){this.#o(n===void 0?[e]:[e,n]);const s=this.#c(n===void 0?[e]:[e,n]),a=e.vertex;return this.device.createRenderPipeline({layouts:s.layouts,module:this.shaderModule(),vertex:{entryPoint:e.emitted,buffers:a===void 0?[]:[{arrayStride:a.arrayStride,attributes:a.attributes.map(r=>({shaderLocation:r.location,offset:r.offset,format:r.format}))}]},...n!==void 0?{fragment:{entryPoint:n.emitted,targets:i.targets}}:{},...i.constants!==void 0?{constants:Ga(this.manifest,i.constants)}:{},primitive:i.primitive,...i.depth!==void 0?{depthStencil:i.depth}:{},multisample:i.multisample}).then(r=>({gpu:r,shape:s}),r=>{throw new Error(`The render pipeline of "${e.name}"${n!==void 0?` and "${n.name}"`:""}${Ke(n??e)} could not be created: ${ar(r)}`)})}checkBindingSizes(e,n,i){if(typeof i!="object"||i===null)return;const s=this.rt.limits;for(const a of e.groups)for(const r of a.slots){const o=r.binding;if(o.name==="_console"||o.name==="_fp64"||!Ya.has(o.resource.resourceKind))continue;const c=i[o.name];if(c===void 0)continue;const l=this.#h(r,c);if(l===void 0)continue;const f=o.resource.resourceKind==="uniform-buffer",u=f?"maxUniformBufferBindingSize":"maxStorageBufferBindingSize",p=`"${n.name}"${Ke(n)}, binding "${o.name}" (${o.type})`,_=s[u];if(_!==void 0&&l.bound>_)throw new RangeError(`${p} is ${l.bound} bytes; this device binds at most ${_} bytes in one ${f?"uniform":"storage"} binding (${u}).`);const d=s.maxBufferSize;if(l.made!==void 0&&d!==void 0&&l.made>d)throw new RangeError(`${p} is ${l.made} bytes; this device makes at most ${d} bytes in one buffer (maxBufferSize).`)}}#h(e,n){const i=e.binding,s=i.resource.resourceKind==="uniform-buffer";try{const a=typeof n=="object"&&n!==null?this.device.fromNative("buffer",n):void 0;if(a!==void 0)return{bound:a.size};const r=pt(n);if(r!==void 0){if(e.layout===void 0)return;const l=yn(e.layout,r.host,i.name);return{bound:l,made:l}}if(e.layout===void 0)return;const o=yn(e.layout,n,i.name),c=Math.max(16,Math.ceil(o/16)*16);return{bound:s?c:o,made:c}}catch{return}}bindGroups(e,n,i){if(typeof i!="object"||i===null)throw new TypeError(`"${n.name}"${Ke(n)}: the bindings are ${oe(i)}, not an object.`);const s=new Set;for(const a of e.groups)for(const r of a.slots)s.add(r.binding.name);for(const a of Object.keys(i))if(!s.has(a))throw new TypeError(`"${n.name}"${Ke(n)} reaches no binding "${a}"; it binds ${[...s].filter(r=>!r.startsWith("_")).map(r=>`"${r}"`).join(", ")||"nothing"}.`);return Jn(()=>this.#d(e,n,i))}#d(e,n,i){const s=e.groups.map(o=>o.slots.map(c=>c.binding.name==="_console"?void 0:this.#f(c,n,i))),a=e.console,r=a!==void 0?this.rt.consoleBuffer(a.log,a.entry):void 0;return e.groups.map((o,c)=>{const l=[],f=[];for(const[u,p]of o.slots.entries()){const _=s[c][u]??{buffer:r};l.push({binding:p.binding.binding,resource:_});const d=Iu("buffer"in _?_.buffer:"view"in _?_.view:"sampler"in _?_.sampler:_.native);f.push("buffer"in _&&_.size!==void 0?`${d}/${_.size}`:d)}return this.rt.bindGroup(o.layout,f.join(","),l)})}#f(e,n,i){const s=e.binding;if(s.name==="_fp64")return{view:this.rt.guardView()};const a=i[s.name],r=`"${n.name}"${Ke(n)}, binding "${s.name}" (${s.type})`;if(a===void 0)throw new TypeError(`${r} is not given.`);if(Ya.has(s.resource.resourceKind)){if(a instanceof hu)return a.size===void 0?{buffer:a.buffer}:{buffer:a.buffer,size:a.size};const o=typeof a=="object"&&a!==null?this.device.fromNative("buffer",a):void 0;if(o!==void 0)return{buffer:o};const c=pt(a);if(c!==void 0&&this.device.backend==="cpu")throw new TypeError(`${r} is a Buffer, which the CPU tier of a program runtime does not support yet; pass its host value (Rule 11.7).`);if(c!==void 0){if(wn(c,e.layout===void 0?void 0:Ii(e.layout),r,Po),e.layout===void 0)throw new TypeError(`${r} has no host value${s.noLayout!==void 0?`: ${s.noLayout}`:""}.`);const l=e.layout,f=n.bindings?.find(u=>u.name===s.name)?.writes??!1;try{return{buffer:this.residentBuffer(c.bufferFor(this.device.native,l,()=>{const u=new ArrayBuffer(yn(l,c.host,s.name));return nn(new DataView(u),0,l,c.host,s.name),u},f))}}catch(u){throw u instanceof gt?new TypeError(`${r}: ${u.path} ${u.problem}.`):u}}if(e.layout===void 0)throw new TypeError(`${r} has no host value${s.noLayout!==void 0?`: ${s.noLayout}`:""}; pass a GPUBuffer.`);return this.#m(e.layout,a,s,r)}if(a instanceof ni)return{view:a.view()};if(a instanceof No)return{sampler:a.handle};if(typeof a=="object"&&a!==null){const o=this.device.fromNative("texture",a);return o!==void 0?{view:this.device.createView(o)}:{native:a}}throw new TypeError(`${r} takes a Texture, a Sampler or the host's GPU object; got ${oe(a)}.`)}#m(e,n,i,s){let a;try{const o=yn(e,n,i.name);a=new ArrayBuffer(o),nn(new DataView(a),0,e,n,i.name)}catch(o){throw o instanceof gt?new TypeError(`${s}: ${o.path} ${o.problem}.`):o}const r=this.rt.pool.take(a.byteLength,[i.resource.resourceKind==="uniform-buffer"?"uniform":"storage","copy-dst"]);return this.device.writeBuffer(r,0,a),i.resource.resourceKind==="uniform-buffer"?{buffer:r}:{buffer:r,size:a.byteLength}}residentBuffer(e){return this.device.fromNative("buffer",e)}}const ar=t=>t instanceof Error?t.message:String(t);function Pu(t,e){const n=t.fromNative("compute-pass",e);if(n!==void 0)return{pass:n,end:!1};const i="encoder"in e&&"pass"in e?t.fromNative("encoder",e.encoder):"beginComputePass"in e?t.fromNative("encoder",e):void 0;if(i!==void 0)return{pass:i.beginComputePass(),end:!0};throw new TypeError(`dispatch() records into a GPUCommandEncoder, a GPUComputePassEncoder or a Frame; got ${oe(e)}.`)}class rr{constructor(e,n,i,s,a){this.program=e,this.e=n,this.shape=i,this.gpu=s,this.workgroupShape=a}program;e;shape;gpu;workgroupShape;get entry(){return this.e.name}dispatch(e,n,i,s){const a=this.program.rt,r={verb:"dispatch",host:s};Jn(()=>a.recordingInto(e,()=>this.#e(e,n,i),r))}#e(e,n,i){const s=Ef(this.e,i),a=this.program.rt;this.program.checkBindingSizes(this.shape,this.e,n),kf(a.limits,this.e,s);const r=this.program.bindGroups(this.shape,this.e,n),{pass:o,end:c}=Pu(a.rhi,e);o.setPipeline(this.gpu),r.forEach((l,f)=>o.setBindGroup(f,l)),o.dispatchWorkgroups(...s),c&&o.end()}record(e,n,i){const s=this.program.bindGroups(this.shape,this.e,n);e.setPipeline(this.gpu),s.forEach((a,r)=>e.setBindGroup(r,a)),"buffer"in i?e.dispatchWorkgroupsIndirect(i.buffer,i.offset):e.dispatchWorkgroups(i[0],i[1],i[2])}}class Mu{constructor(e,n,i,s,a,r,o,c,l={depth:!1,stencil:!1}){this.program=e,this.vs=n,this.fs=i,this.shape=s,this.gpu=a,this.takesVertices=r,this.blendConstant=o,this.depth=c,this.writes=l}program;vs;fs;shape;gpu;takesVertices;blendConstant;depth;writes;get vertex(){return this.vs.name}get fragment(){return this.fs?.name??null}draw(e,n,i,s){const a=this.program.rt,r={verb:"draw",host:s};Jn(()=>a.recordingInto(e,()=>this.#e(e,n,i),r))}#e(e,n,i){const s=this.program.device,a=e.rhiPass??s.fromNative("render-pass","raw"in e?e.raw:e),r=e.passState;if(a===void 0)throw new TypeError(`draw() records into a GPURenderPassEncoder or a frame's pass; got ${oe(e)}.`);const o=this.fs??this.vs;if(typeof i!="object"||i===null||!Number.isInteger(i.count)||i.count<0)throw new TypeError(`"${o.name}"${Ke(o)}: the geometry needs a whole-number count; got ${oe(i)}.`);r!==void 0&&bu(o.name,this.depth,this.writes,r),this.program.checkBindingSizes(this.shape,o,n);const c=this.program.bindGroups(this.shape,o,n);a.setPipeline(this.gpu),c.forEach((_,d)=>a.setBindGroup(d,_)),this.blendConstant!==void 0?(a.setBlendConstant(this.blendConstant),r!==void 0&&(r.blendDeclared=!0)):r?.blendDeclared===!0&&(a.setBlendConstant(r.blend),r.blendDeclared=!1);const l=this.depth?.stencil;if(l!==void 0&&(l.reference!==void 0?a.setStencilReference(l.reference):r!==void 0&&a.setStencilReference(r.stencilReference)),this.takesVertices){const _=i.vertices;if(_===void 0)throw new TypeError(`"${this.vs.name}"${Ke(this.vs)} reads vertex attributes; the geometry gives no vertices.`);a.setVertexBuffer(0,this.#t(_,"vertices",this.vs)??this.#n(_,"vertex",this.vs))}const f=i.instances??1,u=i.indices;if(u===void 0){a.draw(i.count,f);return}const p=this.#t(u,"indices",o);if(p!==void 0)a.setIndexBuffer(p,"uint32");else if(ArrayBuffer.isView(u))a.setIndexBuffer(this.#n(u,"index",o),u instanceof Uint16Array?"uint16":"uint32");else{const _=u;a.setIndexBuffer(this.#n(_.buffer,"index",o),_.format)}a.drawIndexed(i.count,f)}#t(e,n,i){const s=pt(e);if(s===void 0)return;wn(s,Df(n,i.vertex?.attributes),`"${i.name}"${Ke(i)}: the geometry's ${n}`,Po);const a=s.view();if(!(n==="indices"?a instanceof Uint32Array:a instanceof Float32Array||a instanceof Int32Array||a instanceof Uint32Array))throw new TypeError(`"${i.name}"${Ke(i)}: the geometry's ${n} is a Buffer of ${oe(a)}; ${n==="indices"?"indices take a Buffer<u32>":"vertices take a Buffer<f32>, a Buffer<i32> or a Buffer<u32>"}.`);const c={k:"a",n:null,st:4,e:{k:"s",t:a instanceof Float32Array?"f32":a instanceof Int32Array?"i32":"u32"}},l=()=>{const f=s.host;return f.buffer.slice(f.byteOffset,f.byteOffset+f.byteLength)};return this.program.residentBuffer(s.bufferFor(this.program.device.native,c,l,!1))}#n(e,n,i){const s=this.program.rt;if(!ArrayBuffer.isView(e)){const c=s.rhi.fromNative("buffer",e);if(c===void 0)throw new TypeError(`"${i.name}"${Ke(i)}: the geometry's ${n==="vertex"?"vertices":"indices"} ${oe(e)} is no buffer of this device.`);return c}const a=Math.ceil(e.byteLength/4)*4,r=s.pool.take(a,[n,"copy-dst"]),o=new Uint8Array(a);return o.set(new Uint8Array(e.buffer,e.byteOffset,e.byteLength)),s.rhi.writeBuffer(r,0,o),r}}const Bi=new WeakMap;function Bu(t,e){const n=t.length;try{return e()}catch(i){throw t.splice(n),i}}const Ho=new WeakMap,la=new WeakSet,Fs=new WeakSet,Os={dispatch:"GPUComputePassEncoder",draw:"GPURenderPassEncoder"},Fu={dispatch:"dispatch(pass, bindings, workgroups, { encoder })",draw:"draw(pass, bindings, geometry, { encoder })"},wi=t=>new TypeError(t),Ou=t=>"beginComputePass"in t||Bi.has(t),Ru=t=>wi(`${t}() takes { encoder } only when it records into a ${Os[t]}.`);function Du(t,e,n){if("rhiPass"in e)return;const i="raw"in e?e.raw:e,s=n==="dispatch"?"compute-pass":"render-pass";return t.fromNative(s,i)===void 0?void 0:t.toNative(i)}function Vu(t,e,n){const{verb:i}=n,s=Object(n.host),a=Object(s.encoder),r=a.encoder??a,o=s.encoder===void 0?void 0:t.toNative(r);if(o===void 0||!Ou(o))throw wi(`${i}() into a ${Os[i]} needs the encoder that began the pass: write ${Fu[i]}.`);const c=Ho.get(e);if(c!==void 0&&c!==o)throw wi(`${i}() was given a different encoder for this ${Os[i]} than before: a pass belongs to one GPUCommandEncoder.`);if(la.has(o))throw wi(`${i}() was given a GPUCommandEncoder that was submitted already: record into a new encoder.`);return o}function $u(t,e,n,i){const s=Du(t,e,n.verb);if(s===void 0){if(n.host!==void 0)throw Ru(n.verb);return{via:t.toNative(Object(e).encoder??e),record:i}}if(n.host===void 0&&Fs.has(s))return{via:t.toNative(e),record:i};const a=Vu(t,s,n);return{via:a,record:()=>{const o=i();return Ho.set(s,a),o}}}const Lu=t=>({isTexture:e=>e instanceof ni,isCanvas:e=>t.fromNative("canvas",e)!==void 0,formatOf:e=>e.format});class Uu{constructor(e,n,i,s,a){this.rhiPass=e,this.raw=n,this.limit=i,this.size=s,this.passState={...a,blend:[0,0,0,0],blendDeclared:!1,stencilReference:0}}rhiPass;raw;limit;size;passState;draw(e,n,i){e.draw(this,n,i)}setViewport(e,n,i,s,a,r){const o=bf(e,n,i,s,a,r,this.limit);this.rhiPass.setViewport(...o.rect,o.minDepth,o.maxDepth)}setScissorRect(e,n,i,s){this.rhiPass.setScissorRect(...Sf(e,n,i,s,this.size))}setBlendConstant(e){const n=zf(e);this.rhiPass.setBlendConstant(n),this.passState.blend=n,this.passState.blendDeclared=!1}setStencilReference(e){const n=ku(e);this.rhiPass.setStencilReference(n),this.passState.stencilReference=n}}class Gu{constructor(e){this.rt=e,this.#e=e.rhi.createCommandEncoder(),this.#t=e.recordingOf(this.encoder),this.#t.scope=n=>this.scoped(n),Bi.set(this.encoder,{owner:e,scope:this.#t.scope})}rt;#e;#t;#n=[];#i=!1;#s=!1;get encoder(){return this.rt.rhi.toNative(this.#e)}dispatch(e,n,i){this.scoped(()=>e.dispatch(this.#e,n,i))}scoped(e,n=!0){if(this.#i&&n)return e();const i=this.rt.rhi,s=this.#i;i.pushValidationScope(),this.#i=!0;try{return e()}finally{this.#i=s;const a=i.popValidationScope();a.catch(()=>{}),this.#n.push(a)}}pass(e,n){this.scoped(()=>{const i=this.rt.rhi,s=Su(e,Lu(i));let a;const r=s.color.map(p=>{const _=or(i,p.target);return a??=_.size,{view:_.view,loadOp:p.load,storeOp:p.store,clearValue:p.clear}}),o=s.depth,c=o===void 0?void 0:or(i,o.target);a??=c?.size;const l=this.#e.beginRenderPass({colorAttachments:r,...o!==void 0&&c!==void 0?{depthStencilAttachment:Eu(c.view,o)}:{}}),f=this.rt.limits.maxTextureDimension2D??8192,u=new Uu(l,i.toNative(l),f,a,{depthFormat:o?.format,depthReadOnly:o?.depth.readOnly??!1,stencilReadOnly:o?.stencil?.readOnly??!1});Fs.add(u.raw);try{this.rt.recording(this.#t,()=>n(u))}finally{Fs.delete(u.raw),l.end()}})}async submit(){if(this.#s)throw new TypeError("This frame was submitted already; make a new one with rt.frame().");this.#s=!0;const e=this.rt.recording(this.#t,()=>this.rt.takeConsole(this.#e)),n=this.scoped(()=>this.rt.rhi.submit([this.#e]),!1);Bi.delete(this.encoder),la.add(this.encoder),this.#t.scope=void 0;let i;const s=new Promise(a=>i=a);this.rt.pool.release(e===void 0?n:Promise.allSettled([n,s]),this.#t.taken);try{const a=(await Promise.all(this.#n)).find(o=>o!==null);if(a!==void 0)throw this.rt.rhi.backend==="cpu"&&await n,new Error(`The frame did not validate: ${a}`);const r=e===void 0?[]:await e();return await n,{console:r}}finally{i()}}}function or(t,e){if(e instanceof ni)return{view:e.view(),size:{width:e.width,height:e.height}};const n=t.fromNative("canvas",e);if(n!==void 0){const s=t.currentTexture(n);return{view:t.createView(s),size:{width:s.width,height:s.height}}}const i=t.fromNative("texture",e);return i!==void 0?{view:t.createView(i)}:{view:t.fromNative("view",e)}}const Rs={rgba8unorm:{n:4,e:"unorm8"},bgra8unorm:{n:4,e:"unorm8"},rgba8snorm:{n:4,e:"snorm8"},rgba8uint:{n:4,e:"uint8"},rgba8sint:{n:4,e:"sint8"},rgba16uint:{n:4,e:"uint16"},rgba16sint:{n:4,e:"sint16"},r32float:{n:1,e:"f32"},rg32float:{n:2,e:"f32"},rgba32float:{n:4,e:"f32"},r32uint:{n:1,e:"u32"},rg32uint:{n:2,e:"u32"},rgba32uint:{n:4,e:"u32"},r32sint:{n:1,e:"i32"},rg32sint:{n:2,e:"i32"},rgba32sint:{n:4,e:"i32"}},Nu={unorm8:Uint8Array,snorm8:Int8Array,uint8:Uint8Array,sint8:Int8Array,uint16:Uint16Array,sint16:Int16Array,f32:Float32Array,u32:Uint32Array,i32:Int32Array},Wu={unorm8:1,snorm8:1,uint8:1,sint8:1,uint16:2,sint16:2,f32:4,u32:4,i32:4};function Ko(t){return Rs[t]!==void 0?void 0:`a ${t} texture is not supported yet on the CPU tier (Rule 11.7); the CPU tier holds ${Object.keys(Rs).join(", ")}`}let fa=class Qo{format;width;height;texels;#e;#t;constructor(e,n,i,s){const a=Rs[i];if(a===void 0)throw new TypeError(Ko(i));this.format=i,this.width=e,this.height=n,this.#e=a.n,this.#t=a.e,this.texels=new Nu[a.e](s??new ArrayBuffer(e*n*a.n*Wu[a.e]),0,e*n*a.n)}static fromImageData(e){const n=new Qo(e.width,e.height,"rgba8unorm");return n.texels.set(e.data),n}get texture(){return this}resize(){throw new TypeError("A CPU texture keeps its size; make a new one with device.texture().")}read(){const e=this.texels;return Promise.resolve(new Uint8Array(e.buffer.slice(e.byteOffset,e.byteOffset+e.byteLength)))}readFloats(){const e=this.#t;return e!=="f32"&&e!=="unorm8"&&e!=="snorm8"?Promise.reject(new TypeError(`readFloats() takes a float, unorm or snorm format; a ${this.format} texture holds integers, which read() gives as bytes.`)):Promise.resolve(Float32Array.from(this.texels,n=>cr(e,n)))}destroy(){}load(e){const n=Math.min(Math.max(Math.trunc(e[0]),0),this.width-1),i=Math.min(Math.max(Math.trunc(e[1]),0),this.height-1),s=[0,0,0,1],a=(i*this.width+n)*this.#e;for(let r=0;r<this.#e;r++)s[this.#n(r)]=cr(this.#t,this.texels[a+r]);return s}store(e,n){const i=Math.trunc(e[0]),s=Math.trunc(e[1]);if(!(i>=0&&s>=0&&i<this.width&&s<this.height))return;const a=(s*this.width+i)*this.#e;for(let r=0;r<this.#e;r++)this.texels[a+r]=Hu(this.#t,n[this.#n(r)]??0)}#n(e){return this.format==="bgra8unorm"&&e!==3?2-e:e}};const Yo=Symbol.for("typeshade.cpuMemory"),Ad=t=>typeof t=="object"&&t!==null&&typeof t[Yo]=="function",ju=t=>t instanceof fa;function cr(t,e){return t==="unorm8"?e/255:t==="snorm8"?Math.max(e/127,-1):e}function Hu(t,e){switch(t){case"unorm8":return Number.isNaN(e)?0:Math.round(Math.min(Math.max(e,0),1)*255);case"snorm8":return Number.isNaN(e)?0:Math.round(Math.min(Math.max(e,-1),1)*127);case"f32":return Math.fround(e);default:return Math.trunc(e)}}function Ku(t,e){const n=e[0];if(ju(n)){if(t==="textureDimensions")return[n.width,n.height];if(t==="textureLoad"||t==="textureLoadU")return n.load(e[1]);if(t==="textureStore")return n.store(e[1],e[2]),0}}class Qu extends ni{[Yo](){const{buffer:e}=this.handle.bytes,n=new fa(this.width,this.height,this.format,e);return Promise.resolve({texture:n,flush:()=>Promise.resolve()})}}function Yu(t,e,n){return t.backend==="cpu"?new Qu(t,e,n):new ni(t,e,n)}const qo=64*1024*1024;class Jo{constructor(e,n){this.budget=e,this.evict=n}budget;evict;#e=new Map;#t=new Map;#n=0;get bytes(){return this.#n}has(e){return this.#t.has(e)}put(e,n,i){if(i>this.budget){this.evict(n);return}const s=this.#e.get(e);s===void 0?this.#e.set(e,[n]):s.push(n),this.#t.set(n,{key:e,bytes:i}),this.#n+=i;for(const a of this.#t.keys()){if(this.#n<=this.budget)break;this.remove(a),this.evict(a)}}takeNewest(e){return this.#i(this.#e.get(e)?.at(-1))}takeOldest(e,n){return this.#i(this.#e.get(e)?.find(n))}remove(e){const n=this.#t.get(e);if(n===void 0)return;this.#t.delete(e),this.#n-=n.bytes;const i=this.#e.get(n.key);i.splice(i.lastIndexOf(e),1),i.length===0&&this.#e.delete(n.key)}drain(){const e=[...this.#t.keys()];return this.#e.clear(),this.#t.clear(),this.#n=0,e}#i(e){return e!==void 0&&this.remove(e),e}}class qu{constructor(e){this.device=e}device;#e=new Jo(qo,e=>this.device.destroyBuffer(e));#t=[];#n=new Set;#i=new Set;#s=new WeakMap;#a=!1;take(e,n){const i=Math.max(16,Math.ceil(e/16)*16),s=`${[...n].sort().join("|")}:${i}`,a=this.#e.takeNewest(s)??this.device.createBuffer({size:i,usage:n});if(this.#t.push([s,a,i]),!this.#s.has(this.#t)){const r=new WeakRef(this.#t);this.#s.set(this.#t,r),this.#i.add(r)}return a}within(e,n){const i=this.#t;this.#t=e;try{return n()}finally{this.#t=i}}release(e,n=this.#t){const i=this.#s.get(n);i!==void 0&&this.#i.delete(i),this.#s.delete(n);for(const r of this.#i)r.deref()===void 0&&this.#i.delete(r);const s=n.splice(0).reverse();this.#n.add(s);const a=()=>{if(this.#n.delete(s))for(const[r,o,c]of s)this.#a?this.device.destroyBuffer(o):this.#e.put(r,o,c)};e.then(a,a)}destroy(){for(const n of this.#e.drain())this.device.destroyBuffer(n);const e=[...this.#i].map(n=>n.deref()).filter(n=>n!==void 0);for(const n of[...e,...this.#n])for(const[,i]of n)this.device.destroyBuffer(i);for(const n of e)n.splice(0),this.#s.delete(n);this.#i.clear(),this.#n.clear(),this.#a=!0}}const Ju=1<<20;class Xo{constructor(e,n,i,s={}){this.rhi=e,this.pool=new qu(e),this.info=Zs(e.backend==="cpu"?"cpu":"webgpu",e.native),this.limits=e.caps.limits,this.#e=typeof n.console=="function"?n.console:void 0,this.#t=n.consoleBytes??Ju,this.#o=i,this.#c=n.emit,this.#l=s}rhi;info;limits;pool;#e;#t;#n=[];#i=new WeakMap;#s=new Map;#a;#r=new nl;#o;#c;#l;limitRemedy(e,n){return this.#o?this.#l[e]===n?"This adapter supports no more.":"Pass the program in createRuntime({ programs }), or raise the limit with createRuntime({ limits }).":"Request the limit in requestDevice({ requiredLimits }) for the device the runtime was given."}get tier(){return this.rhi.backend==="cpu"?"cpu":"webgpu"}get device(){return this.rhi.native??this.rhi}load(e,n={}){if(mu(e),this.rhi.backend==="cpu"){if(Co(e)===void 0)throw new TypeError(al);return new sr(this,e,!1)}for(const s of e.features)if(!this.rhi.caps.hasFeature(s))throw new TypeError(`The program needs the "${s}" feature, which this device lacks; request it, or pass the program in createRuntime({ programs }).`);const i=n.console??e.console!==void 0;if(i&&e.console===void 0&&e.variants?.console===void 0){if(this.#c===void 0||e.ir===void 0)throw new TypeError(this.#c===void 0?"load({ console: true }): this manifest carries no recorded variant; build it with packModule(m, { console: true }) or in vite dev, or pass the load-time emitter, createRuntime({ emit: repack }), with a manifest that carries its IR.":"load({ console: true }): this manifest carries no recorded variant and no IR to emit one from; build it with packModule(m, { ir: true }) or typeshade({ ir: true }).");e=this.#c(e,{console:!0})}return new sr(this,e,i)}texture(e){return Yu(this.rhi,e,this.#r.track)}sampler(e){return new No(this.rhi,e)}frame(){return new Gu(this)}bindGroup(e,n,i){let s=this.#s.get(e);s===void 0&&this.#s.set(e,s=new Map);let a=s.get(n);return a===void 0&&(s.size>4096&&s.clear(),s.set(n,a=this.rhi.createBindGroup(e,i))),a}guardView(){if(this.#a===void 0){const e=this.rhi.createTexture({size:[1,1,1],format:"rgba8unorm",usage:["sampled","copy-dst"]});this.rhi.writeTexture(e,new Uint8Array([255,255,255,255]),4,1,1),this.#a={texture:e,view:this.rhi.createView(e)}}return this.#a.view}consoleBuffer(e,n){const i=this.#t,s=this.pool.take(i,["storage","copy-src","copy-dst"]);return this.rhi.writeBuffer(s,0,new Uint32Array(2)),this.#n.push({buffer:s,log:e,entry:n,size:i}),s}recording(e,n){const i=this.#n;this.#n=e.pending;try{return this.pool.within(e.taken,n)}finally{e.pending=this.#n,this.#n=i}}recordingOf(e){let n=this.#i.get(e);return n===void 0&&this.#i.set(e,n={taken:[],pending:[]}),n}recordingInto(e,n,i){const{via:s,record:a}=$u(this.rhi,e,i,n),r=()=>Bu(this.#n,a),o=Bi.get(s);if(o!==void 0&&o.owner!==this)return o.scope(r);if(!("beginComputePass"in s))return r();const c=this.recordingOf(s);return this.recording(c,()=>c.scope===void 0?r():c.scope(r))}takeConsole(e){const n=this.#n;if(this.#n=[],n.length===0)return;const i=n.map(s=>{const a=this.pool.take(s.size,["map-read","copy-dst"]);return e.copyBufferToBuffer(s.buffer,0,a,0,s.size),{...s,staging:a}});return pl(this.rhi,this.#e,i)}async submit(...e){if(e.length===0)throw new TypeError("submit() takes the GPUCommandEncoders to submit.");const n=e.map(f=>{const u=typeof f=="object"&&f!==null?this.rhi.fromNative("encoder",f):void 0;if(u===void 0)throw new TypeError("submit() takes the GPUCommandEncoders to submit.");return u}),i=e.map(f=>this.recordingOf(f));for(const f of e)la.add(f);const s=i[i.length-1];s.pending.unshift(...[this.#n,...i.slice(0,-1).map(f=>f.pending)].flatMap(f=>f.splice(0)));const a=this.recording(s,()=>this.takeConsole(n[n.length-1])),r=this.rhi.submit(n),o=a?.(),c=o===void 0?r:Promise.allSettled([r,o]);for(const f of i)this.pool.release(c,f.taken);this.pool.release(c);const l=o===void 0?[]:await o;return await r,{console:l}}destroy(){this.pool.destroy();for(const e of this.#r.live())e.destroy();this.#a!==void 0&&this.rhi.destroyTexture(this.#a.texture),this.#a=void 0,this.#s.clear(),this.#o&&this.rhi.destroy()}}function lr(t){const e=t;return typeof e.getParameter=="function"&&typeof e.createTransformFeedback=="function"}const Xn=[];function Xu(t){const e={device:t,done:!1};return Xn.push(e),e}function Zu(t){if(t.done)return;t.done=!0;const e=Xn.lastIndexOf(t);e>=0&&Xn.splice(e,1)}function Zo(){return Xn[Xn.length-1]?.device}const fs=16,fr=64*1024,ur=256*1024*1024,us=(t,e)=>Math.ceil(t/e)*e;function _r(t,e,n){if(n)try{const i=ArrayBuffer,s=new i(t,{maxByteLength:Math.max(t,e)});if(s.resizable===!0)return s}catch{}return new ArrayBuffer(t)}class e0{#e;#t=0;#n=[];#i;constructor(e=fr,n=!0){this.#i=n,this.#e=_r(us(Math.max(e,fs),fs),ur,n)}get buffer(){return this.#e}get generation(){return this.#t}get used(){let e=0;for(const n of this.#n)e+=n.size;return e}get count(){return this.#n.length}allocate(e){const n=us(e,fs),i={offset:0,size:n,freed:!1};if(n===0)return i;let s=this.#s(n);if(s===void 0&&(this.#e.byteLength-this.used>=n&&this.#r(),s=this.#s(n)),s===void 0){const a=this.#a();this.#o(a+n),s={index:this.#n.length,offset:a}}return i.offset=s.offset,this.#n.splice(s.index,0,i),new Uint8Array(this.#e,i.offset,n).fill(0),i}free(e){if(e.freed||(e.freed=!0,e.size===0))return;const n=this.#n.indexOf(e);n>=0&&this.#n.splice(n,1)}#s(e){let n=0;for(let i=0;i<this.#n.length;i++){const s=this.#n[i];if(s.offset-n>=e)return{index:i,offset:n};n=s.offset+s.size}if(this.#e.byteLength-n>=e)return{index:this.#n.length,offset:n}}#a(){const e=this.#n[this.#n.length-1];return e===void 0?0:e.offset+e.size}#r(){const e=new Uint8Array(this.#e);let n=0;for(const i of this.#n)i.offset!==n&&(e.copyWithin(n,i.offset,i.offset+i.size),i.offset=n),n+=i.size;this.#t++}#o(e){const n=us(Math.max(e,this.#e.byteLength*2),fr),i=this.#e;if(i.resizable===!0&&i.resize!==void 0&&n<=(i.maxByteLength??0)){i.resize(n);return}const s=_r(n,Math.max(ur,n*2),this.#i);new Uint8Array(s).set(new Uint8Array(this.#e)),this.#e=s,this.#t++}}let t0;function ec(){return t0??=new e0}const ii=Object.freeze({label:"the default owner (array())",tiers:()=>Jf(),device:()=>Jl(),fp64Flavor:t=>Zf(t),subgroupFolds:t=>t!=null&&kl(t)!==null});function gd(t){const e=t.gl?.();return e===void 0?zi():e}const Ds=new WeakMap;function tc(t){return t.ownedBy??ii}function yd(t,e){const n=pt(t);if(n?.destroyed===!0)throw new TypeError("This Buffer was disposed; make a new one with array().");return n===void 0?Ds.get(t):tc(n)}const nc={of:()=>{}};function n0(){return nc.of()??ii}function xd(t,e,n,i=ii){let s=n,a="this call";for(const[o,c]of e)if(c!==void 0){if(s===void 0)s=c,a=o;else if(s!==c)throw new TypeError(`${t}: ${o} belongs to ${c.label}, while ${a} belongs to ${s.label}. A call takes resources from one owner.`)}const r=s??i;return n===void 0&&r.assertCall?.(),r}function _s(t,e,n){if(n===void 0)return;const i=tc(n);if(i!==e)return new TypeError(`${t} is a Buffer of ${i.label}, and a call of ${e.label} takes the arrays of ${e.label} only. ${e===ii?"Make the call inside that device’s fuse(), or make the array with array().":"Make the array with device.array(), or make the call outside device.fuse()."}`)}const Vs=16;class ic{region;slot;name;remedy;stride;#e;#t=0;bytes;ahead;states=new Map;owner=n0();constructor(e,n,i,s,a=0){this.region=e,this.slot={region:e,range:e.allocate(n)},this.name=i,this.remedy=s,this.bytes=n,this.stride=a,this.#e=new Float64Array(a>0?2*(Vs+1):2),this.markAll()}get range(){return this.slot.range}get dirty(){return this.#t>0}ranges(){const e=[];for(let n=0;n<this.#t;n++)e.push([this.#e[2*n],this.#e[2*n+1]]);return e}span(){return this.#t===0?void 0:{from:this.#e[0],to:this.#e[2*this.#t-1]}}markAll(){this.#e[0]=0,this.#e[1]=this.range.size,this.#t=1}clean(){this.#t=0}resize(e,n){const i=this.slot.range,s=this.region.allocate(e);n>0&&new Uint8Array(this.region.buffer).copyWithin(s.offset,i.offset,i.offset+n),this.region.free(i),this.slot.range=s,this.bytes=e,this.markAll()}current(e){if(this.ahead!==void 0)throw new TypeError(`${e}: a call wrote ${this.name}, and its values are on the device until \`await ${this.name}.read()\` brings them back; await it first.`)}error(){for(const e of this.states.values())if(e.error!==void 0)return e.error;return this.kept}kept;live(){if(this.range.freed)throw new TypeError(`${this.name} was disposed; its fields cannot be read or set. Make a new one with ${this.remedy}.`)}mark(e,n){const i=this.#e,s=this.stride;s>0&&(e=Math.floor(e/s)*s,n=Math.ceil(n/s)*s);let a=this.#t;if(a===0){i[0]=e,i[1]=n,this.#t=1;return}if(s===0){e<i[0]&&(i[0]=e),n>i[1]&&(i[1]=n);return}let r=0;for(;r<a&&i[2*r+1]<e;)r++;if(r===a||i[2*r]>n)i.copyWithin(2*r+2,2*r,2*a),i[2*r]=e,i[2*r+1]=n,a++;else{let o=r;for(;o+1<a&&i[2*(o+1)]<=n;)o++;e<i[2*r]&&(i[2*r]=e),i[2*r+1]=Math.max(i[2*o+1],n),o>r&&(i.copyWithin(2*r+2,2*o+2,2*a),a-=o-r)}a>Vs&&(i[1]=i[2*a-1],a=1),this.#t=a}}const kn=new WeakMap,sc=typeof FinalizationRegistry=="function"?new FinalizationRegistry(({region:t,range:e})=>t.free(e)):void 0;function ac(t,e){kn.set(t,e),sc?.register(t,e.slot,e)}function rc(t){t.range.freed||(t.region.free(t.range),sc?.unregister(t))}function un(t,e,n,i,s=!1){switch(n.k){case"s":{const a=Ni(t,e,n.t);return s?n.b===1?a!==0:n.m!==void 0?n.m[a]:a:a}case"v":{const a=[];for(let r=0;r<n.n;r++){const o=Ei(t,e,n,r);a.push(s&&n.b===1?o!==0:o)}return a}case"m":{const a=[];for(let r=0;r<n.c;r++)for(let o=0;o<n.r;o++)a.push(Ei(t,e,n,r*n.r+o));return a}case"a":{const a=[];for(let r=0;r<(n.n??0);r++)a.push(un(t,e+r*n.st,n.e,void 0,s));return a}case"o":{const a=i===void 0?{}:Object.create(i);for(const[r,o,c]of n.f)a[r]=un(t,e+o,c,void 0,s);return a}}}class i0 extends Wi{layout;proto;length=0;captured=-1;handle;checking;pending=[];#e;constructor(e,n,i){super(void 0),this.layout=e,this.proto=n,this.#e=i}measure(){return this.checking??this.length}view(){if(this.checking===void 0)return this.host;const e=un(new DataView(new ArrayBuffer(this.layout.st)),0,this.layout.e,this.proto);return new Array(this.checking).fill(e)}failed(){this.#e.ahead===this&&(this.#e.ahead=void 0)}apply(e){const n=this.layout.st,i=this.layout.e;if("full"in e){const c=new DataView(e.full),l=[];for(let f=0;f<e.length;f++)l.push(un(c,f*n,i,this.proto));this.host=l,this.length=e.length,this.fresh="host";return}const s=this.gpu,a=s!==void 0&&this.fresh!=="host";if(a)for(const[c,l]of e.ranges)s.d.queue.writeBuffer(s.buffer,c,l.slice().buffer);if(this.fresh==="device"&&s!==void 0)return;const r=this.host;for(const[c,l]of e.ranges){const f=new DataView(l.buffer,l.byteOffset,l.byteLength);for(let u=0;u+n<=l.byteLength;u+=n)r[(c+u)/n]=un(f,u,i,this.proto)}const o=this.fresh==="both"&&a;this.fresh="host",o&&(this.fresh="both")}}function pr(t){const e=[...t].sort((i,s)=>i[0]-s[0]),n=[];for(const[i,s]of e){const a=n[n.length-1];a!==void 0&&i<=a[1]?a[1]=Math.max(a[1],s):n.push([i,s])}return n.length>Vs?[[n[0][0],n[n.length-1][1]]]:n}function s0(t,e,n){t.live();const i=t.region,s=t.range.offset,a=n*e.layout.st,r=t.ranges(),o=()=>{if(r.length>0)for(const l of t.states.values())l!==e&&(l.pending=pr([...l.pending,...r]));e.pending=[],t.clean()};if(e.captured!==n){e.captured=n;const l=new Uint8Array(i.buffer,s,a).slice().buffer;return o(),{full:l,length:n}}if(r.length===0&&e.pending.length===0)return;const c=pr([...e.pending,...r]).map(([l,f])=>[l,new Uint8Array(i.buffer,s+l,Math.max(0,Math.min(f,a)-l)).slice()]).filter(([,l])=>l.byteLength>0);return o(),{ranges:c}}const a0=Symbol.for("typeshade.layout");function oc(t,e){const n=typeof t=="function"&&typeof t.name=="string"&&t.name!==""?t.name:void 0,i=typeof t=="function"?t[a0]:void 0;if(n===void 0||typeof i!="object"||i===null)throw new TypeError(`${e}: takes a class a shader module exports (an import of a .shade.ts), got ${typeof t=="function"?`the function ${n??"(anonymous)"}, which no shader module made`:oe(t)}.`);const s=i;if(s.a===1)throw new TypeError(`${e}: ${n} is abstract, so it has no layout of its own; pass a class that extends it.`);return{...s,name:n}}const cc={f32:Float32Array,f64:Float32Array,i32:Int32Array,u32:Uint32Array};function r0(t,e,n,i){if(typeof e=="number"){if(t==="f32")return Math.fround(e);if(t==="f64"||Number.isInteger(e)&&(t==="i32"?e>=-2147483648&&e<=2147483647:e>=0&&e<=4294967295))return e}const s=i<0?n:`${n}[${i}]`;throw new TypeError(typeof e=="number"?`${s}: got ${e}, which is not a whole number in the ${t} range.`:`${s}: takes a number (${t}), got ${oe(e)}.`)}class o0{#e;#t;#n;#i;#s;#a;#r;#o;#c;#l=-1;constructor(e,n,i,s){this.#e=e,this.#t=n,this.#n=i,this.#i=s,this.#s=i.k==="s"?1:i.k==="v"?i.n:i.c*i.r,this.#a=i.k==="m"?"f32":i.t}#u(){const e=this.#e;e.live();const n=e.region;if(this.#r===void 0||this.#l!==n.generation||this.#o!==n.buffer||this.#c!==e.range){const i=this.#n,s=i.k==="s"?i.t==="f64"?2:1:i.k==="v"?i.t==="f64"?(i.lo??0)/4+i.n:i.n:i.c*i.cs/4-(i.cs/4-i.r);if(this.#t+4*s>e.bytes)throw this.#r=void 0,new TypeError(`${this.#i}: ${e.name} was resized, and this element is no longer in it. Take the accessor again with at().`);this.#r=new cc[this.#a](n.buffer,e.range.offset+this.#t,s),this.#o=n.buffer,this.#c=e.range,this.#l=n.generation}return this.#r}#_(e){const n=this.#n;return n.k==="m"?Math.floor(e/n.r)*(n.cs/4)+e%n.r:e}#h(e,n){const i=this.#n,s=n<0?this.#i:`${this.#i}[${n}]`;if(i.k!=="m"&&i.b===1){if(typeof e!="boolean")throw new TypeError(`${s}: takes a boolean, got ${oe(e)}.`);return e?1:0}if(i.k==="s"&&i.m!==void 0){const a=typeof e=="string"?i.m.indexOf(e):-1;if(a<0)throw new TypeError(`${s}: takes one of ${i.m.map(r=>`'${r}'`).join(", ")}, got ${oe(e)}.`);return a}return r0(this.#a,e,this.#i,n)}#d(e,n,i){if(this.#a==="f64"){const a=Math.fround(i),r=Math.fround(i-a),o=this.#n.k==="v"?n:2*n,c=this.#n.k==="v"?(this.#n.lo??0)/4+n:o+1;return Object.is(e[o],a)&&Object.is(e[c],r)?!1:(e[o]=a,e[c]=r,!0)}const s=this.#_(n);return Object.is(e[s],i)?!1:(e[s]=i,!0)}#f(e){this.#e.mark(this.#t,this.#t+e.byteLength)}set(){const e=this.#u();this.#e.current(`${this.#i}.set()`);const n=this.#s,i=arguments.length;let s=!1;if(i===1&&typeof arguments[0]=="object"&&arguments[0]!==null&&n>1){const a=arguments[0];if(a.length!==n)throw new TypeError(`${this.#i}.set(): takes ${n} numbers, got ${oe(a)}${Array.isArray(a)?"":` of length ${String(a.length)}`}.`);for(let r=0;r<n;r++)this.#d(e,r,this.#h(a[r],r))&&(s=!0)}else if(i===n)for(let a=0;a<n;a++)this.#d(e,a,this.#h(arguments[a],n>1?a:-1))&&(s=!0);else throw new TypeError(n===1?`${this.#i}.set(): takes one number, got ${i} arguments.`:`${this.#i}.set(): takes ${n} numbers or one array of ${n}, got ${i} arguments.`);s&&this.#f(e)}get(){const e=this.#u();if(this.#e.current(`${this.#i}.get()`),this.#a==="f64"){if(this.#n.k==="s")return e[0]+e[1];const i=new Float64Array(this.#s),s=(this.#n.lo??0)/4;for(let a=0;a<i.length;a++)i[a]=e[a]+e[s+a];return i}const n=this.#n;return n.k!=="m"&&n.b===1?n.k==="s"?e[0]!==0:Array.from(e,i=>i!==0):n.k==="s"&&n.m!==void 0?n.m[e[0]]:n.k==="s"?e[0]:e}}class c0{#e;#t;#n;#i;#s=[];length;constructor(e,n,i,s){this.#e=e,this.#t=n,this.#n=i,this.#i=s,this.length=i.n??0}at(e){if(this.#e.live(),!Number.isInteger(e)||e<0||e>=this.length)throw new RangeError(`${this.#i}.at(): takes a whole number from 0 to ${this.length-1}, got ${String(e)}.`);return this.#s[e]??=lc(this.#e,this.#t+e*this.#n.st,this.#n.e,`${this.#i}[${e}]`)}set(e){this.#e.live(),this.#e.current(`${this.#i}.set()`);const n=e;if(typeof e!="object"||e===null||n.length!==this.length)throw new TypeError(`${this.#i}.set(): takes an array of ${this.length} values, got ${oe(e)}.`);for(let i=0;i<this.length;i++)this.at(i).set(n[i])}get(){const e=this.#e;e.live(),e.current(`${this.#i}.get()`);const n=this.#n.e;if(n.k!=="s"&&n.k!=="v"||n.t==="f64")throw new TypeError(`${this.#i}.get(): this array has no one view; read each element with at(i).get().`);return new cc[n.t](e.region.buffer,e.range.offset+this.#t,this.length*this.#n.st/4)}}const $s=Symbol("field"),ua=["set","constructor"],l0=[...ua,"needsUpdate","dispose"];class _a{#e;#t;#n;#i;#s=new Map;constructor(e,n,i,s){this.#e=e,this.#t=n,this.#n=i,this.#i=s}[$s](e){this.#e.live();let n=this.#s.get(e);if(n===void 0){const i=this.#n.f.find(([s])=>s===e);n=lc(this.#e,this.#t+i[1],i[2],`${this.#i}.${e}`),this.#s.set(e,n)}return n}set(e){if(this.#e.live(),this.#e.current(`${this.#i}.set()`),typeof e!="object"||e===null||Array.isArray(e)||ArrayBuffer.isView(e))throw new TypeError(`${this.#i}.set(): takes an object of its fields, got ${oe(e)}.`);const n=e;for(const i in n){if(!this.#n.f.some(([s])=>s===i))throw new TypeError(`${this.#i}.set(): ${JSON.stringify(i)} is not a field; the fields are ${this.#n.f.map(([s])=>s).join(", ")}.`);this[$s](i).set(n[i])}}}const dr=new Map;function pa(t,e,n,i){let s=dr.get(t);s===void 0&&dr.set(t,s=new WeakMap);let a=s.get(e);if(a===void 0){a=class extends t{};for(const[r]of e.f){if(n.includes(r))throw new TypeError(`${i}: the field ${JSON.stringify(r)} has the name of the accessor's own ${r==="constructor"?"property":"method"}, so a host cannot reach it; rename the field in the shader.`);Object.defineProperty(a.prototype,r,{get(){return this[$s](r)},enumerable:!0})}s.set(e,a)}return a}function lc(t,e,n,i){switch(n.k){case"a":if(n.n===null)throw new TypeError(`${i}: an array with no size has no field accessor.`);return new c0(t,e,n,i);case"o":return new(pa(_a,n,ua,i))(t,e,n,i);default:return new o0(t,e,n,i)}}class fc extends _a{get needsUpdate(){const e=kn.get(this);return e.live(),e.dirty}set needsUpdate(e){const n=kn.get(this);n.live(),e?n.markAll():n.clean()}dispose(){rc(kn.get(this))}}class ji{#e;#t;#n;#i;#s;#a;#r;constructor(e,n,i,s,a){this.#e=e,this.#t=n,this.#r=i,this.#i=s,this.#s=a.fixed,this.#a=a.unset,this.#n=pa(_a,n.e,ua,e.name),ac(this,e)}get length(){return this.#r}#o(e){if(this.#e.live(),this.#a!==void 0){const n=this.#e.name;throw new TypeError(`${n}.${e}: ${n} is a storage array with no size that ${this.#a} exports, and its length is not set. Call ${n}.resize(n) or ${n}.set(data) first.`)}}#c(e,n){const i=this.#s;if(i!==void 0&&n!==i.length){const s=this.#e.name;throw new TypeError(`${s}.${e}: ${s} is a storage array of ${i.length} elements in ${i.module}, which states its size, so it cannot hold ${n}. Declare it storage<array<T>>, with no size, for a length the host sets.`)}}at(e){if(this.#o("at()"),!Number.isInteger(e)||e<0||e>=this.#r)throw new RangeError(`${this.#e.name}.at(): takes a whole number from 0 to ${this.#r-1}, got ${String(e)}.`);return new this.#n(this.#e,e*this.#t.st,this.#t.e,`${this.#e.name}[${e}]`)}read(){const e=this.#e;this.#o("read()");try{Is()}catch(n){return Promise.reject(n)}return Xe.submit(),e.states.size===0?Promise.resolve(this.#u(e.region.buffer,e.range.offset)):(async()=>{await Xe.idle(),Is();const n=e.error();if(n!==void 0)throw n;const i=e.ahead;if(i===void 0)return this.#u(e.region.buffer,e.range.offset);const s=await this.#l(i);return this.#u(s,0,i.length)})()}async#l(e){const n=this.#e;await e.fenced(),await e.sync(!0),n.live();const i=this.#t.st,s=e.length*i,a=new ArrayBuffer(Math.max(4,s));if(nn(new DataView(a),0,{...this.#t,n:e.length},e.host,""),!n.dirty&&e.length===this.#r&&n.ahead===e){new Uint8Array(n.region.buffer,n.range.offset,s).set(new Uint8Array(a,0,s)),n.ahead=void 0;for(const r of n.states.values())r!==e&&(r.captured=-1)}return a}async forget(e){const n=this.#e,i=n.states.get(e);if(i!==void 0){if(n.ahead===i&&i.error===void 0&&!n.range.freed)try{await this.#l(i)}catch(s){n.kept=s,Mf(s)}n.ahead===i&&(n.ahead=void 0),i.error!==void 0&&(n.kept??=i.error),n.states.delete(e),i.handle?.dispose()}}#u(e,n,i=this.#r){const s=new DataView(e,n,i*this.#t.st),a=[];for(let r=0;r<i;r++)a.push(un(s,r*this.#t.st,this.#t.e,this.#i,!0));return a}prepare(e,n){const i=this.#e;this.#o("a call");let s=i.states.get(n);s===void 0&&(s=new i0(this.#t,this.#i,i),s.ownedBy=n,i.states.set(n,s)),s.handle??=Pi(s);const a=i.error();if(a!==void 0)throw a;if(i.ahead!==void 0&&i.ahead!==s){const o=i.name;throw new TypeError(`${o}: a call on ${i.ahead.ownedBy?.label??"another device"} wrote ${o}, and its values are on that device until \`await ${o}.read()\` brings them back; await it first. A call on ${n.label} takes it after that read.`)}const r=this.#r;return s.checking=r,{handle:s.handle,layout:this.#t,name:i.name,done:()=>{s.checking=void 0},commit:()=>{const o=s0(i,s,r);return e&&(i.ahead=s),o===void 0?void 0:()=>s.apply(o)}}}resize(e){const n=this.#e;n.live(),n.current(`${n.name}.resize()`);const i=n.name;if(typeof e!="number"||!Number.isInteger(e)||e<0||e>4294967295)throw new TypeError(`${i}.resize(): takes a length that is a whole number from 0 to 4294967295, got ${oe(e)}.`);this.#c("resize()",e),n.resize(e*this.#t.st,Math.min(e,this.#r)*this.#t.st),this.#r=e,this.#a=void 0,this.#_()}#_(){this.#e.kept=void 0;for(const e of this.#e.states.values())e.error=void 0,e.captured=-1}set(e){const n=this.#e;n.live(),n.current(`${n.name}.set()`);const i=n.name,s=e;if(typeof e!="object"||e===null||typeof s.length!="number"||!Number.isInteger(s.length)||s.length<0)throw new TypeError(`${i}.set(): takes an array of the elements' values, got ${oe(e)}.`);const a=s.length;this.#c("set()",a);const r=n.slot.range,o=n.bytes,c=n.region.allocate(a*this.#t.st);n.slot.range=c,n.bytes=a*this.#t.st;try{const l=this.#t.e;for(let f=0;f<a;f++)new this.#n(n,f*this.#t.st,l,`${i}[${f}]`).set(s[f])}catch(l){throw n.slot.range=r,n.bytes=o,n.region.free(c),l}n.region.free(r),n.markAll(),this.#r=a,this.#a=void 0,this.#_()}get needsUpdate(){return this.#e.live(),this.#e.dirty}set needsUpdate(e){this.#e.live(),this.#e.current(`${this.#e.name}.needsUpdate`),e?this.#e.markAll():this.#e.clean()}dispose(){rc(this.#e);for(const e of this.#e.states.values())e.handle?.dispose()}}const Fi=Symbol.dispose;if(typeof Fi=="symbol")for(const t of[fc,ji])Object.defineProperty(t.prototype,Fi,{value(){this.dispose()}});function f0(t,e,n,i="uniform()",s){const a=oc(e,i);if(a.u===void 0||a.u.k!=="o")throw new TypeError(`${i}: ${a.name} has no uniform layout a host can write: ${a.un??"it is no struct"}.`);const r=s??`Uniform<${a.name}>`,o=pa(fc,a.u,l0,r),c=new ic(t,a.u.sz,r,`uniform(${a.name})`),l=new o(c,0,a.u,r);return ac(l,c),_c.set(l,a.u),c.markAll(),l}function u0(t,e,n,i,s,a,r={}){const o=oc(e,s);if(o.s===void 0||o.s.e.k!=="o")throw new TypeError(`${s}: ${o.name} has no storage layout a host can write: ${o.sn??"it is no struct"}.`);if(typeof n!="number"||!Number.isInteger(n)||n<0||n>4294967295)throw new TypeError(`${s}: takes a length that is a whole number from 0 to 4294967295, got ${oe(n)}.`);const c=`Buffer<${o.name}>`,l=new ic(t,n*o.s.st,c,`zeros(${o.name}, ${n})`,o.s.st),f=new ji(l,o.s,n,e.prototype,r);if(i!==void 0){const u=i;for(let p=0;p<n;p++)f.at(p).set(u[p])}return l.markAll(),f}function Ls(...t){const[e,n]=t;if(typeof e=="function"&&t.length===2){if(typeof n!="object"||n===null||typeof n.length!="number")throw new TypeError(`array(): takes an array of the elements' values, got ${oe(n)}.`);return u0(ec(),e,n.length,n,"array()")}const i=Zo();return i!==void 0?i.arrayAs("array()",t):Ro("array()",t)}function uc(t,e,n,i,s=ec()){const a=`${t} of ${e}`,r=f0(s,n,void 0,a,t),o=()=>{throw new TypeError(`${t}.dispose(): ${t} is a binding that ${e} exports, which lives as long as its module; it is not disposed.`)};return kn.get(r).owner=void 0,r instanceof ji&&pc.add(r),Object.defineProperty(r,"dispose",{value:o}),typeof Fi=="symbol"&&Object.defineProperty(r,Fi,{value:o}),r}function _0(t){if(typeof t!="object"||t===null)return;const e=kn.get(t);if(e===void 0)return;if(t instanceof ji)return{kind:"buffer",name:e.name,owner:e.owner,prepare:(i,s)=>t.prepare(i,s)};const n=_c.get(t);if(n!==void 0)return{kind:"uniform",name:e.name,owner:void 0,value:()=>(e.live(),un(new DataView(e.region.buffer,e.range.offset,n.sz),0,n))}}sa.push(t=>{const e=_0(t);return e===void 0?void 0:e.kind==="uniform"?"Uniform":"Buffer"});const _c=new WeakMap,pc=new Set;async function p0(t){for(const e of pc)await e.forget(t)}function d0(t,e){return e===t.params.length?void 0:new TypeError(`${t.name}() takes ${t.params.length} argument${t.params.length===1?"":"s"}; got ${e}.`)}function dc(t){if(typeof t!="object"||t===null||Array.isArray(t)||ArrayBuffer.isView(t))return;const e=Object.keys(t);if(!e.includes("array")||!e.includes("length")||!e.every(i=>i==="array"||i==="length"||i==="offset"))return;const n=t;return{array:n.array,length:n.length,offset:n.offset}}let h0;const m0=()=>h0??=to(()=>import("./fuse-plan.js"),[]);function hc(t){if("e"in t){const e=[...t.states].map(([n,i])=>({s:i,writes:n.writes===!0}));return t.indirect!==void 0&&!e.some(n=>n.s===t.indirect)&&e.push({s:t.indirect,writes:!1}),e}return t.k.params.flatMap((e,n)=>{if(e.k!=="array")return[];const i=dc(t.args[n]),s=pt(i?.array??t.args[n]),a=i===void 0?void 0:pt(i.length);return[...s===void 0?[]:[{s,writes:e.writes}],...a===void 0?[]:[{s:a,writes:!0}]]})}function v0(t){const e=[],n=c=>{const l=e.indexOf(c);return l>=0?l:e.push(c)-1},i=t.map(c=>{const l=[],f=[];for(const{s:u,writes:p}of hc(c))(p?f:l).push(n(u));return"e"in c?{name:c.e.name,loops:[c.e.fn],reads:l,writes:f,...c.indirect!==void 0?{indirect:!0}:{}}:{name:c.k.name,loops:c.k.gpu?.loops.map(u=>u.entry)??[],reads:l,writes:f}}),s=new Map,a=[];i.forEach((c,l)=>{for(const[f,u]of[["read-after-write",c.reads],["write-after-write",c.writes]])for(const p of u){const _=s.get(p);_!==void 0&&a.push({from:_,to:l,resident:p,kind:f})}for(const f of c.writes)s.set(f,l)});const r=i.map((c,l)=>({calls:[l],fused:!1})),o=r.slice(1).map(c=>c.calls[0]);return{calls:i,residents:e,dependencies:a,groups:r,barriers:o}}const hr=4294967295;class mr extends pn{constructor(e,n,i){super(n==="vec4f"?4*e:e,n==="vec4f"?"f32":n),this.owner=i,this.spelled=n}owner;phase="open";spelled;webgpuScratch={allocations:0,allocatedBytes:0,reuses:0,reusedBytes:0};outside(e){return new TypeError(this.phase==="done"?`${e} is a scratch array of a fuse() scope whose plan has run. A scratch array lives only until its plan has run.`:`${e} is a scratch array. Only the kernel calls in the body of the fuse() scope that made it may take it.`)}#e(e){if(this.phase!=="running")throw this.outside(e)}measure(e,n){const i=`${e}(): parameter "${n.name}"`;if(this.#e(i),this.length===0)throw new TypeError(`${i} (${n.s}): got an empty array, which WebGPU cannot bind.`);const s=n.layout.e;if(this.spelled==="vec4f"){if(s.k!=="v"||s.n!==4||s.t!=="f32")throw new TypeError(`${i} (${n.s}): got a scratch array of vec4f, which only an array<vec4f> takes.`);return this.length/4}if(s.k!=="s"||s.t!==this.element)throw new TypeError(`${i} (${n.s}): got a scratch array of ${this.element} numbers, which only an array<${this.element}> takes.`);return this.length}async sync(){return this.#e("This array"),super.sync()}bufferFor(e,n,i,s){this.#e("This array");const a=this.gpu===void 0;a&&this.ownedBy?.scratchBuffer?.(this,e,n);const r=this.gpu;a&&r!==void 0&&(this.webgpuScratch.reuses++,this.webgpuScratch.reusedBytes+=r.size);const o=this.gpu?.buffer,c=super.bufferFor(e,n,i,s);return c!==o&&(this.webgpuScratch.allocations++,this.webgpuScratch.allocatedBytes+=this.gpu.size),c}release(){this.phase!=="done"&&(this.phase="done",this.ownedBy?.releaseScratch?.(this)!==!0&&(this.gpu!==void 0&&cn(this.gpu.d,this.gpu.buffer),this.gpu?.buffer.destroy()),this.gpu=void 0,this.host=void 0)}}const A0=t=>{const e=s=>{throw new TypeError(`${s}: this is a scratch array, which the host never reads or writes. Make it with array() to use it after the scope.`)},n={length:t,read:()=>Promise.reject(new TypeError("read(): this is a scratch array, which the host never reads. Make it with array() to read it after the scope.")),set:()=>e("set()"),resize:()=>e("resize()"),at:()=>e("at()"),get needsUpdate(){return e("needsUpdate")},set needsUpdate(s){e("needsUpdate")},dispose:()=>{}},i=Symbol.dispose;return typeof i=="symbol"&&Object.defineProperty(n,i,{value:()=>{}}),n};function wd(t){if(t.kind!=="kernel")throw new Error("fuse(): an entry call forms a group of its own (F8).");return t}const kd=t=>t.kind==="kernel"?t.k.name:t.e.name;function vr(t){return hc(t).filter(e=>e.writes).map(e=>e.s)}const g0=t=>typeof t=="object"&&t!==null&&typeof t.then=="function",mc="fuse(): the body is synchronous, and this one is not. A call made after an await runs outside the scope. Remove async, and await the promise that fuse() returns.";function vc(t){if(typeof t!="function")throw new TypeError(`fuse(): takes the body of the scope as a function; got ${oe(t)}.`);if(Object.prototype.toString.call(t)==="[object AsyncFunction]")throw new TypeError(mc)}class Ar{owner;#e=[];#t=[];#n;#i;#s;view;done;constructor(e){this.owner=e;const n=this.#e;this.view=Object.freeze({get recorded(){return n.length},scratch:(i,s="f32")=>this.#r(i,s)}),this.done=new Promise((i,s)=>{this.#s={resolve:i,reject:s}}),this.done.catch(()=>{})}kernel(e,n,i,s,a,r){const o=d0(n,i);if(o!==void 0)throw o;Jn(()=>this.#a(n,s,r));let c;const l=new Promise((f,u)=>{c={resolve:f,reject:u}});return l.catch(()=>{}),this.#e.push({kind:"kernel",cpu:e,k:n,argc:i,args:s,incoming:a,promise:l,settle:c}),l}#a(e,n,i){for(const[s,a]of e.params.entries()){const r=a.k==="array"?dc(n[s]):void 0,o=r?.array??n[s];if(a.k==="array"&&(wn(pt(o),Ii(a.layout),`${e.name}(): parameter "${a.name}"`,i),r!==void 0&&wn(pt(r.length),"u32",`${e.name}(): "${a.name}.length"`,i)),a.k==="array"&&a.writes&&pt(o)===void 0)throw new TypeError(`${e.name}(): parameter "${a.name}" is ${oe(o)}, and a call inside fuse() writes only a Buffer. fuse() reads nothing back. Pass array(...), or call ${e.name}() outside fuse().`);const c=pt(o);if(c instanceof mr&&c.owner!==this)throw c.outside(`${e.name}(): parameter "${a.name}"`);if(a.k==="array"){const l=_s(`${e.name}(): parameter "${a.name}"`,this.owner,c);if(l!==void 0)throw l}if(r!==void 0){const l=_s(`${e.name}(): "${a.name}.length"`,this.owner,pt(r.length));if(l!==void 0)throw l}}}entry(e,n,i,s,a,r,o,c){const l=r,f=l.residentsOf(n,i,s),u=l.indirectOf(n,a);for(const[d,x]of[...[...f].map(([b,h])=>[`binding "${b.name}"`,h]),['"workgroups.indirect"',u]]){const b=_s(`${n.name}(): ${d}`,this.owner,x);if(b!==void 0)throw b}if(typeof s=="object"&&s!==null&&!Array.isArray(s))for(const d of n.bindings){if(!ta(d)||wo(d)||!Object.hasOwn(s,d.name))continue;const x=s[d.name];if(!f.has(d)){if(jl(d))throw new TypeError(`${n.name}(): binding "${d.name}" is ${oe(x)}, and a call inside fuse() takes a storage array with no size only as a Buffer. Pass array(...), or call ${n.name}() outside fuse().`);if(d.writes)throw new TypeError(`${n.name}(): binding "${d.name}" is ${oe(x)}, and a call inside fuse() writes only a Buffer. fuse() reads nothing back. Pass array(...), or call ${n.name}() outside fuse().`)}}Jn(()=>{for(const[d,x]of f)wn(x,Ii(d.layout),`${n.name}(): binding "${d.name}"`,c);wn(u,"u32",`${n.name}(): "workgroups.indirect"`,c)});let p;const _=new Promise((d,x)=>{p={resolve:d,reject:x}});return _.catch(()=>{}),this.#e.push({kind:"entry",cpu:e,e:n,argc:i,bindings:s,workgroups:a,incoming:o,states:f,indirect:u,host:l,promise:_,settle:p}),_}refuse(e,n){throw new TypeError(`${e}: ${n} cannot run inside fuse(), which records kernel calls only. Call it outside fuse().`)}#r(e,n){if(At.active!==this)throw new TypeError("scratch(): the body of this fuse() scope has returned. Make a scratch array while the body runs, and use it there.");if(typeof e!="number"||!Number.isInteger(e)||e<0||e>hr)throw new TypeError(`scratch(): takes a length that is a whole number from 0 to ${hr}; got ${oe(e)}.`);if(typeof n!="string"||!(Object.hasOwn(fn,n)||n==="vec4f"))throw new TypeError(`scratch(): the element is 'f32', 'i32', 'u32' or 'vec4f'; got ${oe(n)}.`);const i=new mr(e,n,this);n==="vec4f"&&(i.components=4),i.ownedBy=this.owner,this.#t.push(i);const s=A0(e);return Rf(s,i),s}join(e){return vc(e),this.#o(e(this.view)),this.done}#o(e){if(g0(e)&&!(e===this.done||this.#e.some(n=>n.promise===e)))throw Promise.resolve(e).catch(()=>{}),new TypeError(mc)}run(e){At.active=this;try{this.#o(e(this.view)),this.#i=v0(this.#e);for(const i of this.#e)for(const s of vr(i))s.markWritten()}catch(i){this.#n={error:i}}finally{At.active=void 0}const n=this.#n;if(n!==void 0){for(const i of this.#e)i.settle.reject(n.error);for(const i of this.#t)i.release();this.#s.reject(n.error);return}Xe.run(async()=>{let i;try{i=await m0()}catch(s){for(const a of this.#e){for(const r of vr(a))r.error=s,r.ahead=!1;a.settle.reject(s)}for(const a of this.#t)a.release();throw s}return i.runPlan(this.#e,this.#i,this.#t,this.owner)}).then(this.#s.resolve,this.#s.reject)}}function gr(t,e=ii){const n=At.active;if(n instanceof Ar)return n.join(t);try{vc(t)}catch(s){return Promise.reject(s)}const i=new Ar(e);return i.run(t),i.done}function Ac(t,e,n){if(typeof n!="string"||n==="")throw new TypeError(`${t}: ${e} takes a non-empty string that names the kernel loop.`)}function y0(t,e){if(e===void 0)return;if(typeof e!="object"||e===null)throw new TypeError(`${t}: the second argument takes an object, { chunk: { key, units } }.`);const n=e.chunk;if(n===void 0)return;if(typeof n!="object"||n===null)throw new TypeError(`${t}: chunk takes an object, { key, units }.`);const{key:i,units:s}=n;if(Ac(t,"chunk.key",i),typeof s!="number"||!Number.isSafeInteger(s)||s<1)throw new TypeError(`${t}: chunk.units takes a whole number of 1 or more.`);return{key:i,units:s}}const yr=new WeakSet;class x0{constructor(e,n,i){this.label=e,this.make=n,this.refuse=i}label;make;refuse;#e;#t=!1;#n=new Set;get runtime(){return this.#e??=this.make()}#i(e){if(this.#t)throw new TypeError(`${this.label}.${e}: this Device was disposed. Make a new one with createDevice().`);return this.refuse?.(`${this.label}.${e}`),this.runtime}load(e,n){const i=this.#i("load()").load(e,n);return this.#r(i,["compute","render"],"a Program",s=>this.#r(s,["dispatch","draw"],"a pipeline")),i}texture(e){return this.#i("texture()").texture(e)}sampler(e){return this.#i("sampler()").sampler(e)}frame(){const e=this.#i("frame()").frame(),n=e.submit.bind(e);return this.#r(e,["dispatch","pass"],"a Frame"),e.submit=()=>this.#s(n,"a Frame"),e}submit(...e){try{const n=this.#i("submit()");return this.#s(()=>n.submit(...e),"submit()")}catch(n){return Promise.reject(n)}}#s(e,n){if(this.#t)return Promise.reject(this.#a(n));const i=e();this.#n.add(i);const s=()=>{this.#n.delete(i)};return i.then(s,s),i}#a(e){return new TypeError(`${this.label}: ${e} was made by a Device that was disposed. Make a new one with createDevice().`)}#r(e,n,i,s){if(yr.has(e))return;yr.add(e);const a=e;for(const r of n.filter(o=>typeof a[o]=="function")){const o=a[r].bind(e);a[r]=(...c)=>{if(this.#t)throw this.#a(i);const l=o(...c);return s!==void 0&&l instanceof Promise?l.then(f=>(s(f),f)):l}}}close(){this.#t=!0}async release(){await Promise.allSettled([...this.#n]),this.#e?.destroy()}}function xr(t){if(t instanceof Float32Array)return"f32";if(t instanceof Int32Array)return"i32";if(t instanceof Uint32Array)return"u32";if(t instanceof Float64Array)return"f64"}const wr={f32:4,i32:4,u32:4,f64:8};function w0(t,e,n,i){const s=e.state;$o(s);const a=fn[n](i);s.next=a,Xe.whenIdle(()=>{s.next===a&&(s.next=void 0),s.error=void 0;const r=fn[n](i),o=t;if(s.gpu!==void 0&&o!==null&&s.gpu.d===o){s.host=r,s.fresh="device",s.clearPending=!0,tn.set(s.gpu.buffer,s);return}s.assign(r)})}const da={rgba8unorm:{bytes:4,channels:[0,1,2,3],store:"unorm8"},bgra8unorm:{bytes:4,channels:[2,1,0,3],store:"unorm8"},rg8unorm:{bytes:2,channels:[0,1],store:"unorm8"},r8unorm:{bytes:1,channels:[0],store:"unorm8"},rgba8uint:{bytes:4,channels:[0,1,2,3],store:"u8"},r32float:{bytes:4,channels:[0],store:"f32"},rg32float:{bytes:8,channels:[0,1],store:"f32"},rgba32float:{bytes:16,channels:[0,1,2,3],store:"f32"},r32uint:{bytes:4,channels:[0],store:"u32"},rgba32uint:{bytes:16,channels:[0,1,2,3],store:"u32"},r32sint:{bytes:4,channels:[0],store:"i32"},rgba32sint:{bytes:16,channels:[0,1,2,3],store:"i32"},rgba16float:{bytes:8,channels:[],store:"opaque"},depth16unorm:{bytes:4,channels:[],store:"depth"},depth24plus:{bytes:4,channels:[],store:"depth"},depth32float:{bytes:4,channels:[],store:"depth"},"depth24plus-stencil8":{bytes:4,channels:[],store:"depth"},"depth32float-stencil8":{bytes:4,channels:[],store:"depth"}};class kr{constructor(e,n){this.size=e,this.usage=n,this.bytes=new Uint8Array(e)}size;usage;__rhi="buffer";bytes;destroyed=!1}class ps{constructor(e,n,i,s,a){this.width=e,this.height=n,this.layers=i,this.format=s,this.canvas=a;const r=da[s];if(r===void 0)throw new TypeError(`Texture format "${s}" is not supported yet on the CPU tier.`);this.kind=r,this.bytes=new Uint8Array(e*n*i*r.bytes)}width;height;layers;format;canvas;__rhi="texture";bytes;kind;destroyed=!1}const k0=t=>{const e=t;return typeof e.putImageData=="function"&&typeof e.createImageData=="function"&&typeof e.canvas=="object"};class ds{constructor(e){this.context=e}context;__rhi="canvas";texture}function b0(t){const e=t.texture;if(e===void 0)return;const n=t.context.createImageData(e.width,e.height);n.data.set(e.bytes),t.context.putImageData(n,0,0)}class br{constructor(e){this.texture=e}texture;__rhi="view"}class Sr{constructor(e){this.desc=e}desc;__rhi="sampler"}class S0{constructor(e){this.program=e}program;__rhi="module"}class z0{constructor(e){this.entries=e}entries;__rhi="bindlayout"}class E0{constructor(e,n){this.layout=e,this.entries=n}layout;entries;__rhi="bindgroup"}function Us(t,e){if(t.kind==="field")return e(t.field);const n={};for(const i of t.fields)n[i.name]=e(i);return n}function zr(t,e){if(t.kind==="field")return[[t.field,e]];const n=e;return t.fields.map(i=>[i,n[i.name]])}function hs(t,e,n,i){const s=t.program,a=s.entries[e];if(a===void 0||a.stage!==n)throw new TypeError(`The CPU program has no ${n} entry "${e}".`);if(a.noCpu!==void 0)throw new TypeError(`The CPU tier does not run "${e}" yet: ${a.noCpu}.`);if(s.code.F[a.fn]===void 0)throw new TypeError(`The CPU program has no code for "${e}".`);let r=s.code;if(i!==void 0&&Object.keys(i).length>0){if(r.specialize===void 0)throw new TypeError(`The CPU program of "${e}" declares no override, and the pipeline sets ${Object.keys(i).join(", ")}.`);r=r.specialize(i)}return{program:s,code:r,entry:a,name:e}}class T0{constructor(e,n){this.stage=e,this.layouts=n}stage;layouts;__rhi="computepipeline"}class C0{constructor(e,n,i){this.vertex=e,this.fragment=n,this.desc=i}vertex;fragment;desc;__rhi="pipeline"}const I0=[t=>t[2],t=>t[3]-t[2],t=>t[3]-1e-7];function P0(t,e,n,i){const s=t.p.map((o,c)=>o+n*(e.p[c]-o)),a=n*e.p[3]/s[3],r=t.v.slice();for(const o of i){const c=o.interpolation==="linear"?a:n;for(let l=o.offset;l<o.offset+o.width;l++)r[l]=t.v[l]+c*(e.v[l]-t.v[l])}return{p:s,v:r}}function M0(t,e){let n=t;for(const i of I0){if(n.length===0)break;const s=n;n=[];for(let a=0;a<s.length;a++){const r=s[a],o=s[(a+1)%s.length],c=i(r.p),l=i(o.p);c>=0&&n.push(r),c>=0!=l>=0&&n.push(P0(r,o,c/(c-l),e))}}return n}function B0(t,e){const[n,i,s,a]=t.p,r=e.viewport;return{x:r.x+(n/a+1)/2*r.width,y:r.y+(1-i/a)/2*r.height,z:r.minDepth+s/a*(r.maxDepth-r.minDepth),rw:1/a,v:t.v}}const gc=(t,e,n)=>(e.x-t.x)*(n.y-t.y)-(n.x-t.x)*(e.y-t.y),ms=(t,e,n,i)=>(e.x-t.x)*(i-t.y)-(e.y-t.y)*(n-t.x);function vs(t,e,n){if(t.y===e.y)return n.y>t.y;const[i,s]=t.y<e.y?[t,e]:[e,t];return(s.x-i.x)*(n.y-i.y)-(s.y-i.y)*(n.x-i.x)<0}function F0(t){const e=t.viewport,n=t.scissor,i=Math.max(0,n.x,Math.ceil(e.x-.5)),s=Math.max(0,n.y,Math.ceil(e.y-.5)),a=Math.min(t.width,n.x+n.width,Math.ceil(e.x+e.width-.5)),r=Math.min(t.height,n.y+n.height,Math.ceil(e.y+e.height-.5));return{x0:i,y0:s,x1:a,y1:r}}function O0(t,e,n,i,s,a,r,o){const c=gc(t,e,n);if(c===0||!Number.isFinite(c))return;const l=c>0?1:-1,f=[vs(e,n,t),vs(n,t,e),vs(t,e,n)],u=F0(r),p=Math.max(u.x0,Math.floor(Math.min(t.x,e.x,n.x)-.5)),_=Math.min(u.x1,Math.ceil(Math.max(t.x,e.x,n.x)+.5)),d=Math.max(u.y0,Math.floor(Math.min(t.y,e.y,n.y)-.5)),x=Math.min(u.y1,Math.ceil(Math.max(t.y,e.y,n.y)+.5)),b=t.v.length;for(let h=d;h<x;h++){const w=h+.5;for(let k=p;k<_;k++){const M=k+.5,E=l*ms(e,n,M,w),D=l*ms(n,t,M,w),N=l*ms(t,e,M,w);if(E<0||D<0||N<0||E===0&&!f[0]||D===0&&!f[1]||N===0&&!f[2])continue;const Z=l*E/c,q=l*D/c,de=1-Z-q,Ae=Z*t.rw+q*e.rw+de*n.rw,xe=Z*t.rw/Ae,Be=q*e.rw/Ae,Qe=1-xe-Be,Re=new Array(b);for(const Ce of a)for(let K=Ce.offset;K<Ce.offset+Ce.width;K++)Re[K]=Ce.interpolation==="flat"?i[K]:Ce.interpolation==="linear"?Z*t.v[K]+q*e.v[K]+de*n.v[K]:xe*t.v[K]+Be*e.v[K]+Qe*n.v[K];o({x:k,y:h,position:[M,w,Z*t.z+q*e.z+de*n.z,Ae],frontFacing:s,values:Re})}}}function R0(t,e,n,i,s,a){const r=M0([t,e,n].map(u=>({p:u.position,v:u.values})),i);if(r.length<3)return;const o=r.map(u=>B0(u,s));let c=0;for(let u=1;u+1<o.length&&c===0;u++)c=gc(o[0],o[u],o[u+1]);if(c===0||!Number.isFinite(c))return;const f=c<0===(s.frontFace==="ccw");if(!(s.cullMode==="back"&&!f)&&!(s.cullMode==="front"&&f))for(let u=1;u+1<o.length;u++)O0(o[0],o[u],o[u+1],t.values,f,i,s,a)}function Er(t,e,n,i=4){switch(n){case"f32":return t.getFloat32(e,!0);case"i32":return t.getInt32(e,!0);case"u32":return t.getUint32(e,!0);default:return t.getFloat32(e,!0)+t.getFloat32(e+i,!0)}}function Tr(t,e,n,i,s=4){switch(n){case"f32":t.setFloat32(e,i,!0);return;case"i32":t.setInt32(e,i|0,!0);return;case"u32":t.setUint32(e,i>>>0,!0);return;default:{const a=Math.fround(i);t.setFloat32(e,a,!0),t.setFloat32(e+s,Math.fround(i-a),!0)}}}function Gs(t,e,n,i){switch(n.kind){case"scalar":return Er(t,e,n.type);case"vector":{const s=[];for(let a=0;a<n.size;a++)s.push(Er(t,e+4*a,n.type,n.lo??4*n.size));return s}case"matrix":{const s=[];for(let a=0;a<n.columns;a++)for(let r=0;r<n.rows;r++)s.push(t.getFloat32(e+a*n.columnStride+4*r,!0));return s}case"array":{const s=n.length??Math.max(0,Math.floor((i-e)/n.stride)),a=[];for(let r=0;r<s;r++)a.push(Gs(t,e+r*n.stride,n.element,i));return a}case"struct":{const s={};for(const a of n.fields)s[a.name]=Gs(t,e+a.offset,a.layout,i);return s}}}function Ns(t,e,n,i,s){switch(n.kind){case"scalar":Tr(t,e,n.type,i);return;case"vector":{const a=i;for(let r=0;r<n.size;r++)Tr(t,e+4*r,n.type,a[r],n.lo??4*n.size);return}case"matrix":{const a=i;for(let r=0;r<n.columns;r++)for(let o=0;o<n.rows;o++)t.setFloat32(e+r*n.columnStride+4*o,a[r*n.rows+o],!0);return}case"array":{const a=i;for(let r=0;r<a.length;r++){const o=e+r*n.stride;if(n.length===null&&o+n.stride>s)break;Ns(t,o,n.element,a[r],s)}return}case"struct":{const a=i;for(const r of n.fields)Ns(t,e+r.offset,r.layout,a[r.name],s);return}}}function yc(t){const e=new Map;for(const[n,i]of t)for(const s of i.entries){const a=s.resource;if(!("buffer"in a))continue;const r=i.layout.entries.find(l=>l.binding===s.binding),o=r!==void 0&&"buffer"in r&&r.buffer.type==="storage",c=a.buffer;e.set(`${n}:${s.binding}`,{buffer:c,size:Math.min(a.size??c.size,c.size),writable:o})}return e}const xc=new WeakMap;function wc(t,e){const n=[],i=new Set;for(const s of t)if(!i.has(s.code)){i.add(s.code);for(const a of s.program.bindings){const r=e.get(`${a.group}:${a.binding}`);if(r===void 0||a.layout===void 0)continue;const o=xc.get(r.buffer);s.code.$.bindings[a.name]=o!==void 0?o.value:Gs(new DataView(r.buffer.bytes.buffer,0,r.size),0,a.layout,r.size),r.writable&&a.kind==="storage"&&n.push({binding:a,code:s.code,buffer:r.buffer,size:r.size})}}return n}function kc(t){for(const{binding:e,code:n,buffer:i,size:s}of t){const a=xc.get(i);if(a!==void 0){a.value=n.$.bindings[e.name];continue}Ns(new DataView(i.bytes.buffer,0,s),0,e.layout,n.$.bindings[e.name],s)}}function D0(t){const e=/^(float|uint|sint|unorm|snorm)(8|16|32)(?:x([234]))?$/.exec(t);if(e===null||e[1]==="float"&&e[2]==="8")throw new TypeError(`Vertex format "${t}" is not supported yet on the CPU tier.`);return{kind:e[1],bits:Number(e[2]),n:e[3]===void 0?1:Number(e[3])}}function V0(t){const e=t>>10&31,n=t&1023,i=t&32768?-1:1;return e===0?i*n*2**-24:e===31?n===0?i*(1/0):NaN:i*(1+n/1024)*2**(e-15)}function $0(t,e,n){switch(n.bits){case 32:return n.kind==="float"?t.getFloat32(e,!0):n.kind==="sint"?t.getInt32(e,!0):t.getUint32(e,!0);case 16:{if(n.kind==="float")return V0(t.getUint16(e,!0));const i=n.kind==="sint"||n.kind==="snorm"?t.getInt16(e,!0):t.getUint16(e,!0);return n.kind==="unorm"?i/65535:n.kind==="snorm"?Math.max(-1,i/32767):i}case 8:{const i=n.kind==="sint"||n.kind==="snorm"?t.getInt8(e):t.getUint8(e);return n.kind==="unorm"?i/255:n.kind==="snorm"?Math.max(-1,i/127):i}}}function L0(t,e,n,i){const s=e[t.slot];if(s===void 0)throw new TypeError(`The draw reads vertex buffer slot ${t.slot}, which no buffer is set to.`);const a=new DataView(s.bytes.buffer),r=n*t.stride+t.offset,o=t.format.bits/8*t.format.n;if(r+o>s.size)throw new TypeError(`The draw reads vertex ${n} of slot ${t.slot} at byte ${r}, past the buffer's ${s.size} bytes.`);const c=[];for(let l=0;l<i;l++){const f=l<t.format.n?$0(a,r+l*t.format.bits/8,t.format):l===3?1:0;c.push(t.format.kind==="float"||t.format.kind==="unorm"||t.format.kind==="snorm"?Math.fround(f):f)}return i===1?c[0]:c}const U0=t=>Number.isNaN(t)?0:Math.round(Math.min(1,Math.max(0,t))*255);function bc(t,e,n,i=15){const s=t.kind,a=e*s.bytes,r=new DataView(t.bytes.buffer);s.channels.forEach((o,c)=>{if((i&1<<o)===0)return;const l=n[o]??(o===3?1:0);switch(s.store){case"unorm8":t.bytes[a+c]=U0(l);return;case"u8":t.bytes[a+c]=l&255;return;case"f32":r.setFloat32(a+4*c,l,!0);return;case"u32":r.setUint32(a+4*c,l>>>0,!0);return;case"i32":r.setInt32(a+4*c,l|0,!0);return}})}function G0(t,e){if(t.kind.store==="opaque")throw new TypeError(`A "${t.format}" target clear is not supported yet on the CPU tier.`);const n=t.width*t.height;for(let i=0;i<n;i++)bc(t,i,e)}function N0(t,e){new Float32Array(t.bytes.buffer,0,t.width*t.height).fill(e)}function Ws(t,e,n){const i=t.code.F;return i.$initPrivates?.(),t.code.$.invocation=n,i[t.entry.fn](...e)}const W0=t=>t===void 0?t:JSON.parse(JSON.stringify(t));function Cr(t,e,n){const i=t.stage,s=wc([i],yc(e)),[a,r,o]=i.entry.workgroupSize??[1,1,1];try{for(let c=0;c<n[2];c++)for(let l=0;l<n[1];l++)for(let f=0;f<n[0];f++){for(const[u,p]of Object.entries(i.program.workgroupZero))i.code.$.vars[u]=W0(p);for(let u=0;u<o;u++)for(let p=0;p<r;p++)for(let _=0;_<a;_++){const d=[f*a+_,l*r+p,c*o+u],x=b=>{switch(b){case"global_invocation_id":return[...d];case"local_invocation_id":return[_,p,u];case"local_invocation_index":return u*r*a+p*a+_;case"workgroup_id":return[f,l,c];case"num_workgroups":return[...n];default:return 0}};Ws(i,i.entry.params.map(b=>Us(b,h=>x(h.builtin))),d)}}}finally{i.code.$.invocation=void 0}kc(s)}function j0(t){const e=t.vertex.entry.out;if(e===void 0)return[];const i=(e.kind==="field"?[e.field]:e.fields).filter(a=>a.location!==void 0).sort((a,r)=>a.location-r.location);let s=0;return i.map(a=>{const r=a.width??4,o=(a.interpolate??"perspective").split(/[\s,]+/)[0],c=a.integer===!0||o==="flat"?"flat":o==="linear"?"linear":"perspective",l={location:a.location,varying:{offset:s,width:r,interpolation:c},integer:a.integer===!0};return s+=r,l})}function Ir(t,e,n,i){const s=t.pipeline;if(s===void 0)throw new TypeError("The draw has no pipeline: call setPipeline first.");const a=s.vertex,r=s.fragment,c=wc(r===void 0?[a]:[a,r],yc(t.groups)),l=new Map;s.desc.vertex.buffers.forEach((h,w)=>{for(const k of h.attributes)l.set(k.shaderLocation,{slot:w,stride:h.arrayStride,offset:k.offset,format:D0(k.format)})});const f=j0(s),u=f.map(h=>h.varying),p={width:t.width,height:t.height,viewport:t.viewport,scissor:t.scissor,cullMode:s.desc.primitive.cullMode,frontFace:s.desc.primitive.frontFace},_=s.desc.fragment?.targets??[],d=new Map(f.map(h=>[h.location,h])),x=(h,w)=>{const k=a.entry.params.map(Z=>Us(Z,q=>{if(q.builtin==="vertex_index")return h;if(q.builtin==="instance_index")return w;if(q.location!==void 0){const de=l.get(q.location);if(de===void 0)throw new TypeError(`The vertex entry "${a.name}" reads location ${q.location}, which the pipeline's vertex buffers do not hold.`);return L0(de,t.vertexBuffers,h,q.width??4)}return 0})),M=Ws(a,k);let E;const D=[],N=a.entry.out;if(N!==void 0)for(const[Z,q]of zr(N,M)){if(Z.builtin==="position"&&(E=q),Z.location===void 0)continue;const de=d.get(Z.location).varying,Ae=typeof q=="number"?[q]:q;for(let xe=0;xe<de.width;xe++)D[de.offset+xe]=Ae[xe]??0}if(E===void 0)throw new TypeError(`The vertex entry "${a.name}" writes no position.`);return{position:E,values:D}},b=(h,w,k,M,E)=>{if(r===void 0)return;const D=r.entry.params.map(Z=>Us(Z,q=>{switch(q.builtin){case"position":return k.map(Math.fround);case"front_facing":return M;case"sample_index":return 0;case"sample_mask":return 1}if(q.location===void 0)return 0;const de=d.get(q.location);if(de===void 0)throw new TypeError(`The fragment entry "${r.name}" reads location ${q.location}, which the vertex entry "${a.name}" does not write.`);const Ae=E.slice(de.varying.offset,de.varying.offset+de.varying.width),xe=de.integer?Ae:Ae.map(Math.fround);return de.varying.width===1?xe[0]:xe})),N=Ws(r,D,[h,w,0]);if(!(N===void 0||r.entry.out===void 0))for(const[Z,q]of zr(r.entry.out,N)){if(Z.builtin!==void 0)continue;const de=Z.location??0,Ae=t.targets[de];Ae!==void 0&&bc(Ae,w*Ae.width+h,typeof q=="number"?[q]:q,_[de]?.writeMask)}};for(let h=0;h<i;h++){const w=new Map,k=M=>{const E=e(M);let D=w.get(E);return D===void 0&&w.set(E,D=x(E,h)),D};for(let M=0;M+2<n;M+=3)R0(k(M),k(M+1),k(M+2),u,p,E=>b(E.x,E.y,E.position,E.frontFacing,E.values))}a.code.$.invocation=void 0,r!==void 0&&(r.code.$.invocation=void 0),kc(c)}class Sc{constructor(e){this.commands=e}commands;#e;#t=new Map;setPipeline(e){this.commands.push(()=>this.#e=e)}setBindGroup(e,n){this.commands.push(()=>this.#t.set(e,n))}dispatchWorkgroups(e,n=1,i=1){this.commands.push(()=>{if(this.#e===void 0)throw new TypeError("The dispatch has no pipeline: call setPipeline first.");Cr(this.#e,new Map(this.#t),[e,n,i])})}dispatchWorkgroupsIndirect(e,n){this.commands.push(()=>{if(this.#e===void 0)throw new TypeError("The dispatch has no pipeline: call setPipeline first.");const i=e;if(n%4!==0||n+12>i.size)throw new TypeError(`dispatchWorkgroupsIndirect: three counts from byte ${n} do not fit a buffer of ${i.size}.`);const s=new DataView(i.bytes.buffer,i.bytes.byteOffset+n,12),a=[s.getUint32(0,!0),s.getUint32(4,!0),s.getUint32(8,!0)];a.some(r=>r===0)||Cr(this.#e,new Map(this.#t),a)})}end(){}}class zc{#e;#t;constructor(e,n){this.#e=e;let i;e.push(()=>{i=n()}),this.#t=()=>i}#n(e){this.#e.push(()=>e(this.#t()))}setPipeline(e){this.#n(n=>n.pipeline=e)}setBindGroup(e,n){this.#n(i=>i.groups.set(e,n))}setVertexBuffer(e,n){this.#n(i=>i.vertexBuffers[e]=n)}setIndexBuffer(e,n){this.#n(i=>i.index={buffer:e,format:n})}draw(e,n=1){this.#n(i=>Ir(i,s=>s,e,n))}drawIndexed(e,n=1){this.#n(i=>{if(i.index===void 0)throw new TypeError("The indexed draw has no index buffer: call setIndexBuffer first.");const{buffer:s,format:a}=i.index,r=a==="uint16"?2:4;if(e*r>s.size)throw new TypeError(`The indexed draw reads ${e} indices, past the index buffer's ${s.size/r}.`);const o=new DataView(s.bytes.buffer);Ir(i,c=>r===2?o.getUint16(2*c,!0):o.getUint32(4*c,!0),e,n)})}setViewport(e,n,i,s,a,r){this.#n(o=>o.viewport={x:e,y:n,width:i,height:s,minDepth:a,maxDepth:r})}setScissorRect(e,n,i,s){this.#n(a=>a.scissor={x:e,y:n,width:i,height:s})}setBlendConstant(){}setStencilReference(){}end(){}}function H0(t){for(const e of t.colorAttachments)if(e.clearValue.length!==4)throw new TypeError(`beginRenderPass: clearValue has ${e.clearValue.length} numbers; a colour has 4.`)}class Pr{constructor(e){this.drawn=e}drawn;commands=[];beginRenderPass(e){return H0(e),new zc(this.commands,()=>{const n=e.colorAttachments.map(r=>r.view.texture),i=e.depthStencilAttachment,s=i===void 0?void 0:i.view.texture,a=n[0]??s;if(a===void 0)throw new TypeError("The render pass has no attachment.");for(const[r,o]of e.colorAttachments.entries()){const c=n[r];o.loadOp==="clear"&&G0(c,o.clearValue),c.canvas!==void 0&&this.drawn.add(c.canvas)}return s!==void 0&&i.depthReadOnly!==!0&&i.depthLoadOp==="clear"&&N0(s,i.depthClearValue??1),{targets:n,width:a.width,height:a.height,pipeline:void 0,groups:new Map,vertexBuffers:[],index:void 0,viewport:{x:0,y:0,width:a.width,height:a.height,minDepth:0,maxDepth:1},scissor:{x:0,y:0,width:a.width,height:a.height}}})}beginComputePass(){return new Sc(this.commands)}copyBufferToBuffer(e,n,i,s,a){this.commands.push(()=>{const r=e,o=i;if(n+a>r.size||s+a>o.size)throw new TypeError(`copyBufferToBuffer: ${a} bytes from ${n} of ${r.size} to ${s} of ${o.size} do not fit.`);o.bytes.set(r.bytes.subarray(n,n+a),s)})}}const K0=Object.freeze({maxTextureDimension1D:8192,maxTextureDimension2D:8192,maxTextureDimension3D:2048,maxTextureArrayLayers:256,maxBindGroups:4,maxBindingsPerBindGroup:1e3,maxUniformBufferBindingSize:65536,maxStorageBufferBindingSize:134217728,maxBufferSize:268435456,maxVertexBuffers:8,maxVertexAttributes:16,maxVertexBufferArrayStride:2048,maxColorAttachments:8,maxComputeWorkgroupStorageSize:16384,maxComputeInvocationsPerWorkgroup:256,maxComputeWorkgroupSizeX:256,maxComputeWorkgroupSizeY:256,maxComputeWorkgroupSizeZ:64,maxComputeWorkgroupsPerDimension:65535});function Q0(t){if(t.primitive.topology!=="triangle-list")return`a "${t.primitive.topology}" topology`;if(t.depthStencil!==void 0)return"a depth or stencil test";if(t.multisample.count!==1)return"multisampling";for(const e of t.fragment?.targets??[]){if(e.blend!==void 0)return"blending";const n=da[e.format];if(n===void 0||n.channels.length===0)return`a "${e.format}" colour target`}}class Y0{backend="cpu";native=null;caps={compute:"native",shaderLanguage:"cpu",immediate:!1,limits:K0,hasFeature:()=>!1};#e=[];#t=new WeakMap;#n(e){throw this.#e.length>0&&this.#e[this.#e.length-1]===null&&(this.#e[this.#e.length-1]=e),new TypeError(e)}createBuffer(e){return(!Number.isInteger(e.size)||e.size<0)&&this.#n(`createBuffer: the size ${e.size} is not a whole number of bytes.`),new kr(e.size,e.usage)}writeBuffer(e,n,i){const s=e,a=ArrayBuffer.isView(i)?new Uint8Array(i.buffer,i.byteOffset,i.byteLength):new Uint8Array(i);n+a.length>s.size&&this.#n(`writeBuffer: ${a.length} bytes at ${n} do not fit a buffer of ${s.size}.`),s.bytes.set(a,n)}readBuffer(e){const n=e;return n.destroyed?Promise.reject(new TypeError("readBuffer: the buffer was destroyed.")):Promise.resolve(n.bytes.slice().buffer)}destroyBuffer(e){e.destroyed=!0}createTexture(e){return(e.sampleCount??1)!==1&&this.#n("A multisampled texture is not supported yet on the CPU tier (Rule 11.7)."),new ps(e.size[0],e.size[1],e.size[2],e.format)}writeTexture(e,n,i,s,a){const r=e,o=new Uint8Array(n.buffer,n.byteOffset,n.byteLength),c=s*r.kind.bytes;for(let l=0;l<a;l++)r.bytes.set(o.subarray(l*i,l*i+c),l*r.width*r.kind.bytes)}readTexture(e,n){const i=e;return n!==i.kind.bytes?Promise.reject(new TypeError(`readTexture: a "${i.format}" texel is ${i.kind.bytes} bytes, not ${n}.`)):Promise.resolve(i.bytes.slice(0,i.width*i.height*i.kind.bytes))}destroyTexture(e){e.destroyed=!0}createView(e){return new br(e)}currentTexture(e){const n=e,{width:i,height:s}=n.context.canvas;return(n.texture===void 0||n.texture.width!==i||n.texture.height!==s)&&(n.texture=new ps(i,s,1,"rgba8unorm",n)),n.texture}createSampler(e){return new Sr(e)}createShaderModule(e){return To(e)||this.#n("The CPU backend runs a module's CPU program (change 0120, O2), not shader text; it got a string."),new S0(e)}createBindGroupLayout(e){for(const n of e)"buffer"in n||this.#n(`The CPU backend binds buffers only; binding ${n.binding}${n.label!==void 0?` ("${n.label}")`:""} is a texture or a sampler, which the CPU tier does not support yet (Rule 8.24, Rule 11.7).`);return new z0(e)}createBindGroup(e,n){for(const i of n)"buffer"in i.resource||this.#n(`The CPU backend binds buffers only; binding ${i.binding} is not a buffer.`);return new E0(e,n)}createComputePipeline(e){try{return Promise.resolve(new T0(hs(e.module,e.entryPoint,"compute",e.constants),e.layouts))}catch(n){return Promise.reject(n)}}createRenderPipeline(e){try{const n=Q0(e);if(n!==void 0)throw new TypeError(`The CPU tier does not support ${n} yet in ${e.label??"the render pipeline"} (Rule 11.7).`);const i=hs(e.module,e.vertex.entryPoint,"vertex",e.constants),s=e.fragment===void 0?void 0:hs(e.fragment.module??e.module,e.fragment.entryPoint,"fragment",e.constants);return Promise.resolve(new C0(i,s,e))}catch(n){return Promise.reject(n)}}#i=new Set;createCommandEncoder(){return new Pr(this.#i)}submit(e){try{for(const n of e)for(const i of n.commands)i()}catch(n){return this.#i.clear(),this.#e.length>0&&this.#e[this.#e.length-1]===null&&(this.#e[this.#e.length-1]=n instanceof Error?n.message:String(n)),Promise.reject(n)}for(const n of this.#i)b0(n);return this.#i.clear(),Promise.resolve()}pushValidationScope(){this.#e.push(null)}popValidationScope(){return Promise.resolve(this.#e.pop()??null)}fromNative(e,n){if({buffer:s=>s instanceof kr,texture:s=>s instanceof ps,view:s=>s instanceof br,sampler:s=>s instanceof Sr,canvas:s=>s instanceof ds,encoder:s=>s instanceof Pr,"compute-pass":s=>s instanceof Sc,"render-pass":s=>s instanceof zc}[e](n))return n;if(e==="canvas"&&k0(n)){let s=this.#t.get(n);return s===void 0&&this.#t.set(n,s=new ds(n)),s}}toNative(e){return e instanceof ds?e.context:e}destroy(){}}function q0(){return new Y0}function J0(t){const{programs:e,console:n,consoleBytes:i,emit:s}=t;if(e!==void 0&&(!Array.isArray(e)||e.some(a=>typeof a!="object"||a===null)))throw new TypeError("createDevice({ programs }): programs takes a list of manifests.");if(n!==void 0&&n!=="print"&&typeof n!="function")throw new TypeError("createDevice({ console }): console takes 'print' or a sink function.");if(i!==void 0&&(!Number.isSafeInteger(i)||i<1))throw new TypeError("createDevice({ consoleBytes }): consoleBytes takes a whole number of bytes, 1 or more.");if(s!==void 0&&typeof s!="function")throw new TypeError("createDevice({ emit }): emit takes the load-time emitter, repack.");return{programs:e,console:n,consoleBytes:i,emit:s}}function X0(t){return su(t.programs??[],t.emit!==void 0)}const As=(t,e)=>()=>new Xo(Af(t),e,!1),Z0=t=>()=>new Xo(q0(),t,!0);async function Ec(t,e){for(const i of["console","consoleBytes","emit"])if(e[i]!==void 0)throw new TypeError(`createDevice({ ${i} }): recording console calls is not supported yet on the WebGL2 tier of a Device (Rule 11.9); omit ${i}, or prefer a tier that records.`);const{GlRuntimeImpl:n}=await to(async()=>{const{GlRuntimeImpl:i}=await import("./gl.js");return{GlRuntimeImpl:i}},[]);return()=>new n(t,!1)}function e_(t,e){const n=(e.programs??[]).flatMap(i=>i.features);return{...t,features:Object.freeze([...new Set([...t.features,...n])]),derived:Object.freeze(X0(e))}}function t_(t){if(t.limits!==void 0){if(typeof t.limits!="object"||t.limits===null||Array.isArray(t.limits))throw new TypeError("createDevice({ limits }): limits takes an object of limit values.");Al(t.limits,"createDevice({ limits })")}if(t.features!==void 0&&(!Array.isArray(t.features)||t.features.some(e=>typeof e!="string")))throw new TypeError("createDevice({ features }): features takes a list of feature names.");return{limits:Object.freeze({...t.limits}),features:Object.freeze([...new Set(t.features??[])])}}function Mr(t,e){const n=na(t).limits;for(const[i,s]of Object.entries(e.limits)){const a=n[i];if(a===void 0)throw new TypeError(`createDevice({ limits }): "${i}" is not a limit this device reports.`);if(Gn(i)?s<a:s>a)throw new TypeError(`The device has ${i} ${a}; createDevice({ limits }) asks for ${s}. Enable the limit when requesting this device, or omit device and runtime.`)}for(const i of e.features)if(t.features?.has(i)!==!0)throw new TypeError(`createDevice({ features }): the supplied device has not enabled "${i}". Enable it when requesting this device, or omit device and runtime.`)}const n_=250,Br=6e4;function i_(t){if(typeof t!="object"||t===null)throw new TypeError("createDevice(): takes an options object.");const e=["prefer","device","runtime"].filter(o=>t[o]!==void 0);if(e.length>1)throw new TypeError(`createDevice(): ${e.map(o=>`"${o}"`).join(" and ")} are exclusive; pass one of prefer, device and runtime.`);const n=J0(t),i=t_(t),s=t.poolBytes??qo;if(!Number.isSafeInteger(s)||s<0)throw new TypeError("createDevice(): poolBytes takes a whole number of bytes, 0 or more.");const a=t.timeBudgetMs??n_;if(typeof a!="number"||!Number.isFinite(a)||a<1||a>Br)throw new RangeError(`createDevice(): timeBudgetMs takes a finite number of milliseconds from 1 to ${Br}.`);const r=t.fp64Flavor===void 0?"auto":eu("createDevice({ fp64Flavor })",t.fp64Flavor);return{frames:n,request:i,poolBytes:s,timeBudgetMs:a,fp64Flavor:r}}const s_=["SCISSOR_TEST","DEPTH_TEST","STENCIL_TEST","CULL_FACE","BLEND","DITHER","SAMPLE_COVERAGE","SAMPLE_ALPHA_TO_COVERAGE","POLYGON_OFFSET_FILL"],a_=["UNPACK_ROW_LENGTH","UNPACK_SKIP_ROWS","UNPACK_SKIP_PIXELS","UNPACK_SKIP_IMAGES","UNPACK_IMAGE_HEIGHT","PACK_ROW_LENGTH","PACK_SKIP_ROWS","PACK_SKIP_PIXELS"],r_=16,o_=new WeakSet;function c_(t,e=4){t.disable(t.RASTERIZER_DISCARD),t.bindBuffer(t.PIXEL_UNPACK_BUFFER,null),t.bindBuffer(t.PIXEL_PACK_BUFFER,null);for(const n of a_)t.pixelStorei(t[n],0);t.pixelStorei(t.UNPACK_FLIP_Y_WEBGL,!1),t.pixelStorei(t.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),t.pixelStorei(t.UNPACK_COLORSPACE_CONVERSION_WEBGL,t.BROWSER_DEFAULT_WEBGL),t.pixelStorei(t.UNPACK_ALIGNMENT,e),t.pixelStorei(t.PACK_ALIGNMENT,4)}function bd(t,e,n=!0){if(n)for(let i=0;i<r_&&t.getError()!==t.NO_ERROR;i++);c_(t);for(const i of s_)t.disable(t[i]);t.colorMask(!0,!0,!0,!0);for(let i=0;i<e;i++)t.bindSampler(i,null)}function l_(t){o_.add(t);const e=t.canvas;let n=!1,i=()=>{};const s=()=>n||=t.isContextLost?.()===!0,a=new Promise(o=>{const c=()=>{n=!0,o(Object.freeze({reason:"unknown",message:"the WebGL2 context was lost"}))};e?.addEventListener?.("webglcontextlost",c),i=()=>e?.removeEventListener?.("webglcontextlost",c),s()&&c()});return{gl:t,lost:a,isLost:s,refuse:o=>{if(s())throw new TypeError(`${o}: the WebGL2 context of this Device was lost, and a lost Device stays lost. Make a new Device with createDevice({ device }) on the restored context.`)},stop:()=>i()}}function f_(t,e){return e!==null?e.lost:t===null?new Promise(()=>{}):t.lost.then(n=>{const i=n??{};return Object.freeze({reason:typeof i.reason=="string"?i.reason:"unknown",message:typeof i.message=="string"?i.message:"the WebGPU device was lost"})})}const u_=Object.freeze(["webgl2","cpu"]);async function __(t,e,n){if(Object.keys(e.limits).length>0)throw new TypeError("createDevice({ limits }): a WebGL2 context has no limits to request; omit limits, or pass a GPUDevice.");if(e.features.length>0)throw new TypeError("createDevice({ features }): a WebGL2 context has no features to request; omit features, or pass a GPUDevice.");if(t.isContextLost?.()===!0)throw new TypeError("createDevice({ device }): the WebGL2 context is lost; pass a context that is live.");return Ec(t,n)}const p_=/^(r|rg|rgba|bgra)(8|16|32)(unorm|snorm|uint|sint|float)(-srgb)?$/,Pn=(t,e,n)=>({internal:t,format:e,type:n,channels:1,kind:"depth"});function Tc(t){switch(t){case"depth16unorm":return Pn("DEPTH_COMPONENT16","DEPTH_COMPONENT","UNSIGNED_SHORT");case"depth24plus":return Pn("DEPTH_COMPONENT24","DEPTH_COMPONENT","UNSIGNED_INT");case"depth32float":return Pn("DEPTH_COMPONENT32F","DEPTH_COMPONENT","FLOAT");case"depth24plus-stencil8":return Pn("DEPTH24_STENCIL8","DEPTH_STENCIL","UNSIGNED_INT_24_8");case"depth32float-stencil8":return Pn("DEPTH32F_STENCIL8","DEPTH_STENCIL","FLOAT_32_UNSIGNED_INT_24_8_REV");case"rgb10a2unorm":return{internal:"RGB10_A2",format:"RGBA",type:"UNSIGNED_INT_2_10_10_10_REV",channels:4,kind:"float"};case"rgb10a2uint":return{internal:"RGB10_A2UI",format:"RGBA_INTEGER",type:"UNSIGNED_INT_2_10_10_10_REV",channels:4,kind:"uint"};case"rg11b10ufloat":return{internal:"R11F_G11F_B10F",format:"RGB",type:"UNSIGNED_INT_10F_11F_11F_REV",channels:3,kind:"float"}}const e=p_.exec(t);if(e===null)return;const[,n,i,s,a]=e,r=Number(i),o=n==="r"?1:n==="rg"?2:4,c=n==="bgra",l=n==="bgra"?"RGBA":n.toUpperCase(),f=o===1?"RED":o===2?"RG":"RGBA";if(s==="unorm"&&r===8)return a!==void 0?o===4?{internal:"SRGB8_ALPHA8",format:"RGBA",type:"UNSIGNED_BYTE",channels:o,kind:"float",bgra:c}:void 0:{internal:`${l}8`,format:f,type:"UNSIGNED_BYTE",channels:o,kind:"float",bgra:c};if(a===void 0){if(s==="snorm"&&r===8)return{internal:`${l}8_SNORM`,format:f,type:"BYTE",channels:o,kind:"float"};if(s==="float"&&r!==8)return{internal:`${l}${r}F`,format:f,type:r===16?"HALF_FLOAT":"FLOAT",channels:o,kind:"float"};if(s==="uint"||s==="sint"){const u=s==="uint",p=r===8?u?"UNSIGNED_BYTE":"BYTE":r===16?u?"UNSIGNED_SHORT":"SHORT":u?"UNSIGNED_INT":"INT";return{internal:`${l}${r}${u?"UI":"I"}`,format:`${f}_INTEGER`,type:p,channels:o,kind:s}}}}function d_(t){return Tc(t)?.kind}function Sd(t,e){const n=Tc(e);if(n===void 0)return;const i=t,s=i[n.internal];if(!(s===void 0&&(n.kind==="uint"||n.kind==="sint")))return{internal:s,format:i[n.format],type:i[n.type],channels:n.channels,kind:n.kind,...n.bgra===!0?{bgra:!0}:{}}}function h_(t,e){if(typeof e!="object"||e===null)throw new TypeError(`${t}: takes an options object, { size: [width, height], format }.`);const n=Object.getPrototypeOf(e);if(n!==Object.prototype&&n!==null)return!1;const{size:i,format:s,storage:a,dimension:r,sampleCount:o}=e;if(!Array.isArray(i)||i.length!==2&&i.length!==3||!i.every(c=>Number.isSafeInteger(c)&&c>=1))throw new TypeError(`${t}: size takes [width, height] or [width, height, layers], whole numbers of 1 or more.`);if(typeof s!="string"||s==="")throw new TypeError(`${t}: format takes a WebGPU texture format, such as "rgba8unorm".`);if(a!==void 0&&typeof a!="boolean")throw new TypeError(`${t}: storage takes true or false.`);if(r!==void 0&&r!=="2d"&&r!=="3d")throw new TypeError(`${t}: dimension takes "2d" or "3d".`);if(o!==void 0&&o!==1&&o!==4)throw new TypeError(`${t}: sampleCount takes 1 or 4.`);return!0}function m_(t,e){return t==="cpu"?da[e]!==void 0:t==="webgl2"?d_(e)!==void 0:!0}function v_(t,e,n){if(m_(e,n.format))return;const i=Ko(n.format);if(i!==void 0)throw new TypeError(`${t}: ${i}.`);if(n.size.length===3||n.dimension==="3d"||(n.sampleCount??1)!==1)throw new TypeError(`${t}: a layered, 3D or multisampled texture is not supported yet on the ${e} tier.`);return new fa(n.size[0],n.size[1],n.format)}const A_=.8,g_=4,y_=.001;function x_(t,e,n,i=1){if(t===void 0)return Math.max(1,Math.min(n,i));const s=Math.floor(e*A_/t.msPerUnit);return Math.min(n,Math.max(1,i,Math.min(s,t.lastUnits*g_)))}function w_(t,e,n){const i=Math.max(1,e),s=Math.max(y_,n)/i;return Object.freeze({msPerUnit:t===void 0?s:.5*t.msPerUnit+.5*s,chunks:(t?.chunks??0)+1,longestMs:Math.max(t?.longestMs??0,n),lastUnits:i})}let k_=0;class Vn{info;tier;fp64Flavor;timeBudgetMs;skipped;limits;lost;label;owner;#e;#t;#n;#i=new Map;#s;#a=new WeakMap;#r=0;#o=0;#c=0;#l=0;#u=0;#_=new Map;#h=new Map;#d;#f;constructor(e,n,i,s,a,r,o,c,l,f=null,u=null){this.tier=e,this.#t=u===null?null:l_(u);const p=s??u??(e==="webgl2"?zi():null);this.info=Zs(e,p,f),this.fp64Flavor=o==="auto"?ho(e,p,this.info):o,this.timeBudgetMs=c,this.skipped=Object.freeze(i.map(_=>Object.freeze({..._}))),this.#e=s,this.#n=a,this.#s=new Jo(r,_=>this.#g(_)),this.label=`Device #${++k_}`,this.#f=new x0(this.label,l,this.#t?.refuse),this.limits=s===null?Object.freeze({}):na(s).limits,this.lost=f_(s,this.#t),this.owner=Object.freeze({label:this.label,tiers:()=>n,gl:()=>this.#t===null?void 0:this.#t.isLost()?null:this.#t.gl,device:()=>Promise.resolve(s),fp64Flavor:()=>this.fp64Flavor,subgroupFolds:()=>this.info.subgroups!==null,dispatched:(_,d)=>{this.#h.set(_,d)},assertCall:()=>this.#p("call()"),scratchBuffer:(_,d,x)=>this.#k(_,d,x),releaseScratch:_=>this.#b(_),result:_=>this.#w(_)})}get statistics(){return Object.freeze({live:this.#i.size,liveBytes:this.#r,pooledBytes:this.#s.bytes,allocations:this.#o,variants:Object.freeze(Object.fromEntries(this.#h)),reuses:this.#c,uploadBytes:this.#l,readBytes:this.#u})}array(...e){return this.arrayAs(`${this.label}.array()`,e)}arrayAs(e,n){this.#p("array()");const i=n.length>=2,[s,a]=n,r=i?void 0:Do(s,e),o=i?s:r??s,c=Ro(e,i?[o,a]:[o]),l=pt(c),f=i?a:r!==void 0?"f32":xr(o),u=i?o:f!==void 0?o.length:0,p=f===void 0?void 0:`${f}:${u}`,_=f===void 0?0:u*wr[f];!i&&f!==void 0&&(this.#l+=_);const d=p===void 0?void 0:this.#s.takeOldest(p,()=>!0);if(d!==void 0)return yi(l),this.#c++,i?w0(this.#e,d,f,u):Yf(d.state,o),this.#A(d);const x={state:l,key:p,element:f,length:u,bytes:_};return l.ownedBy=this.owner,this.#i.set(l,x),this.#r+=_,this.#o++,this.#A(x)}texture(e){this.#p("texture()");const n=`${this.label}.texture()`,s=h_(n,e)?v_(n,this.tier,e):void 0;if(s!==void 0)return Ds.set(s,this.owner),s;const a=this.#f.texture(e);return Ds.set(a,this.owner),a}sampler(e){return this.#p("sampler()"),this.#f.sampler(e)}load(e,n){return this.#p("load()"),this.#f.load(e,n)}frame(){return this.#p("frame()"),this.#f.frame()}submit(...e){return this.#f.submit(...e)}get native(){return this.#e??this.#t?.gl??(this.tier==="webgl2"?zi():null)}release(e){this.#p("release()");const n=this.#S(e,"release()");this.#m(n)}#m(e){this.#s.has(e)||(e.key===void 0||e.bytes===0?this.#g(e):this.#s.put(e.key,e,e.bytes))}get chunkRates(){return Object.freeze(Object.fromEntries(this.#_))}chunkSize(e,n,i=1){this.#p("chunkSize()"),Ac(`${this.label}.chunkSize()`,"key",e);for(const[s,a]of[["max",n],["min",i]])if(!Number.isSafeInteger(a)||a<1)throw new RangeError(`${this.label}.chunkSize(): ${s} takes a whole number of 1 or more.`);return this.tier==="cpu"?n:x_(this.#_.get(e),this.timeBudgetMs,n,i)}fuse(e,n){let i;try{this.#p("fuse()"),i=y0(`${this.label}.fuse()`,n)}catch(s){return Promise.reject(s)}return i===void 0?gr(e,this.owner):this.#x(gr,e,i)}#x(e,n,i){let s;try{s=Xe.run(()=>this.#v())}catch(o){return Promise.reject(o)}const a=e(n,this.owner),r=Xe.run(()=>this.#v());return Promise.all([s,a,r]).then(([o,c,l])=>{const f=l-o;return this.#_.set(i.key,w_(this.#_.get(i.key),i.units,f)),{...c,chunk:Object.freeze({key:i.key,units:i.units,elapsedMs:f})}})}async#v(){const e=this.#e?.queue;return typeof e?.onSubmittedWorkDone=="function"&&await e.onSubmittedWorkDone(),performance.now()}async wait(){this.#p("wait()"),await Xe.idle(),await this.#v()}use(){this.#p("use()");const e=Xu(this),n=()=>Zu(e),i={dispose:n},s=Symbol.dispose;return typeof s=="symbol"&&Object.defineProperty(i,s,{value:n}),i}dispose(){return this.#d!==void 0?this.#d:(this.#d=(async()=>{this.#t?.stop(),this.#f.close(),await Xe.idle(),await this.#f.release(),await p0(this.owner);for(const e of this.#i.values())yi(e.state);if(this.#i.clear(),this.#s.drain(),this.#r=0,this.#n&&this.#e!==null){const e=this.#e;Xe.whenIdle(()=>e.destroy?.())}})(),this.#d)}#A(e){return Pi(e.state,{read:n=>{ArrayBuffer.isView(n)&&(this.#u+=n.byteLength)},set:n=>{this.#l+=n.byteLength},dispose:()=>{this.#i.has(e.state)&&this.#y(e)}})}#w(e){const n=e.elem===void 0?xr(e.host):void 0,i=n!==void 0?e.host.length:0,s={state:e,key:n===void 0?void 0:`${n}:${i}`,element:n,length:i,bytes:n===void 0?0:i*wr[n]};return e.ownedBy=this.owner,this.#i.set(e,s),this.#r+=s.bytes,this.#o++,this.#A(s)}#k(e,n,i){if(this.#a.has(e)||n!==this.#e)return;const s=`${e.element}:${e.length}`,a=e.length*4;let r=this.#s.takeOldest(s,c=>c.state.gpu===void 0||c.state.gpu.d===n&&c.state.gpu.size===a);if(r===void 0){const c=new pn(e.length,e.element);c.ownedBy=this.owner,r={state:c,key:s,element:e.element,length:e.length,bytes:a},this.#i.set(c,r),this.#r+=a}this.#a.set(e,r);const o=r.state;e.gpu=o.gpu,o.gpu=void 0,o.host=void 0,o.error=void 0,o.clearPending=!1,e.gpu!==void 0&&(e.gpu={...e.gpu,layout:i},tn.delete(e.gpu.buffer),e.host===void 0&&(e.fresh="device",e.clearPending=!0,tn.set(e.gpu.buffer,e)))}#b(e){const n=this.#a.get(e);return n===void 0?!1:(this.#a.delete(e),e.gpu!==void 0&&tn.delete(e.gpu.buffer),e.clearPending=!1,n.state.gpu=e.gpu,n.state.fresh=e.gpu===void 0?"host":"device",this.#m(n),!0)}#g(e){this.#y(e),yi(e.state)}#y(e){this.#s.remove(e),this.#i.delete(e.state),this.#r-=e.bytes}#S(e,n){const i=pt(e);if(i===void 0)throw new TypeError(`${this.label}.${n}: takes a Buffer this device made with array().`);const s=this.#i.get(i);if(s===void 0)throw new TypeError(i.ownedBy===this.owner?`${this.label}.${n}: this Buffer was disposed.`:`${this.label}.${n}: this Buffer belongs to ${i.ownedBy?.label??"the default owner (array())"}, not to ${this.label}.`);return s}#p(e){if(this.#d!==void 0)throw new TypeError(`${this.label}.${e}: this Device was disposed. Make a new one with createDevice().`)}}nc.of=()=>{const t=Zo();return t instanceof Vn?t.owner:void 0};async function b_(t={}){const{frames:e,request:n,poolBytes:i,timeBudgetMs:s,fp64Flavor:a}=i_(t);if(t.subgroups!==void 0&&t.subgroups!=="auto"&&t.subgroups!=="off")throw new TypeError(`createDevice({ subgroups }): ${JSON.stringify(t.subgroups)} is not a setting; the choices are 'auto' and 'off'.`);const r=(f,u,p,_=null)=>new Vn(f===null?"webgl2":"webgpu",f===null?u_:ln,[],f,!1,i,a,s,u,p,_),o=f=>t.subgroups==="off"?Promise.resolve(null):_o(f);if(t.device!==void 0){if(typeof t.device!="object"||t.device===null)throw new TypeError("createDevice({ device }): device takes a GPUDevice.");return lr(t.device)?r(null,await __(t.device,n,e),null,t.device):(Mr(t.device,n),r(t.device,As(t.device,e),await o(t.device)))}if(t.runtime!==void 0){const f=t.runtime;if(typeof f!="object"||f===null||typeof f.device!="object"||f.device===null)throw new TypeError("createDevice({ runtime }): runtime takes a runtime from createRuntime().");if(f.tier==="webgl2"||lr(f.device))throw new TypeError("createDevice({ runtime }): runtime takes a WebGPU runtime; on WebGL2 the calls use a context of their own.");return Mr(f.device,n),r(f.device,As(f.device,e),await o(f.device))}const c=t.prefer??ln;if(!Array.isArray(c)||c.length===0)throw new TypeError("createDevice(): prefer takes a non-empty list of tiers.");for(const f of c)if(!ln.includes(f))throw new TypeError(`createDevice(): "${String(f)}" is not a tier; the tiers are ${Of()}.`);if(new Set(c).size!==c.length)throw new TypeError("createDevice(): prefer names a tier twice.");const l=[];for(const[f,u]of c.entries()){const p=c.slice(f);if(u==="webgpu"){let _;try{_=await So(e_(n,e),"createDevice")}catch(d){l.push({tier:u,reason:d instanceof Error?d.message:String(d)});continue}if(_!==null)return new Vn(u,p,l,_,!0,i,a,s,As(_,e),await o(_));l.push({tier:u,reason:"there is no WebGPU device"})}else if(u==="webgl2"){const _=zi();if(_!==null)return new Vn(u,p,l,null,!1,i,a,s,await Ec(_,e));l.push({tier:u,reason:"there is no WebGL2 context"})}else return new Vn(u,p,l,null,!1,i,a,s,Z0(e))}throw new Error(`createDevice(): no tier of prefer opened (${l.map(f=>`${f.tier}: ${f.reason}`).join("; ")}).`)}function Y(t){return Array.isArray(t)}function bn(t){if(Array.isArray(t))return t.map(bn);if(typeof t=="object"&&t!==null){const e={};for(const[n,i]of Object.entries(t))e[n]=bn(i);return e}return t}const S_={values:[]},Tt=t=>Y(t)?t.map(()=>0):0;function z_(t){const e=t.B.__f64Hi,n=t.B.__f64FromWords,i=t.B.__f64ToI32,s=t.intDiv,a=t.intRem,r=t.L.floor.lane,o=t.B.__f64Lo,c=-.16666666666666632,l=.00833333333332249,f=-.0001984126982985795,u=27557313707070068e-22,p=-25050760253406863e-24,_=158969099521155e-24,d=.0416666666666666,x=-.001388888888887411,b=2480158728947673e-20,h=-27557314351390663e-23,w=2087572321298175e-24,k=-11359647557788195e-27,M=.3333333333333341,E=.13333333333320124,D=.05396825397622605,N=.021869488294859542,Z=.0088632398235993,q=.0035920791075913124,de=.0014562094543252903,Ae=.0005880412408202641,xe=.0002464631348184699,Be=7817944429395571e-20,Qe=7140724913826082e-20,Re=-18558637485527546e-21,Ce=2590730518636337e-20,K=.7853981633974483,Ie=3061616997868383e-32,Ue=.6366197723675814,Pe=6755399441055744,Ye=1.5707963267341256,Ze=6077100506303966e-26,rt=20222662487111665e-37,ot=84784276603689e-45,Ge=1.5707963267948966,yt=6123233995736766e-32,Fe=16777216,et=281474976710656,Ne=4722366482869645e6,ct=2384185791015625e-22,Me=5960464477539063e-23,dt=14210854715202004e-30,ht=3552713678800501e-30,A=8470329472543003e-37,L=2117582368135751e-37,ne=5048709793414476e-44,be=3009265538105056e-51,Ee=1793662034335766e-58,ce=134217729,se=[0,0,10680707,7228996,1387004,2578385,16069853,12639074,9804092,4427841,16666979,11263675,12935607,2387514,4345298,14681673,3074569,13734428,16653803,1880361,10960616,8533493,3062596,8710556,7349940,6258241,3772886,3769171,3798172,8675211,12450088,3874808,9961438,366607,15675153,9132554,7151469,3571407,2607881,12013382,4155038,6285869,7677882,13102053,15825725,473591,9065106,15363067,6271263,9264392,5636912,4652155];return{ksin:function(R,W,P){let S,B,J,ae;return S=R*R,B=S*S,J=l+S*(f+S*u)+S*B*(p+S*_),ae=S*R,P===0?R+ae*(c+S*J):R-(S*(.5*W-ae*J)-W-ae*c)},kcos:function(R,W){let P,S,B,J,ae;return P=R*R,S=P*P,B=P*(d+P*(x+P*b))+S*S*(h+P*(w+P*k)),J=.5*P,ae=1-J,ae+(1-ae-J+(P*B-R*W))},ktan:function(R,W,P){let S,B,J,ae,z,C,I,Q,j,G,we,le,he,fe,ge,Se,ke,m,y,g,v,T,F,O,V,U,$,ie,te,me,X,ue,H,_e,ve,pe,ye,We;return S=R,B=W,J=e(S)>>>0,ae=(J&2147483647)>>>0>=1071906816,z=0,ae&&(J>=2147483648&&(S=-S,B=-B),z=K-S,C=Ie-B,S=z+C,B=z-S+C),I=S*S,Q=I*I,j=E+Q*(N+Q*(q+Q*(Ae+Q*(Be+Q*Re)))),G=I*(D+Q*(Z+Q*(de+Q*(xe+Q*(Qe+Q*Ce))))),we=I*S,le=M*we,ae?(he=B+I*(we*(j+G)+B)+le,fe=S+he,ge=1,P&&(ge=-1),Se=ge-2*z-2*(S-z+he-fe*fe/(fe+ge)),J>=2147483648?-Se:Se):(ke=ce*S,m=ke-(ke-S),y=S-m,g=m*m-I+2*m*y+y*y,v=ce*I,T=v-(v-I),F=I-T,O=T*m-we+T*y+F*m+F*y+g*S,V=ce*we,U=V-(V-we),$=we-U,ie=ce*M,te=ie-(ie-M),me=M-te,X=te*U-le+te*$+me*U+me*$+M*O,ue=B+I*(we*(j+G)+B)+X+le,H=S+ue,P===!1?H:(_e=n(e(H)>>>0,0),ve=ue-(_e-S),pe=-1/H,ye=n(e(pe)>>>0,0),We=1+ye*_e,ye+pe*(We+ye*ve)))},quadrant:function(R,W,P,S){let B;return W===2?t.F.ktan(P,S,(R&1)===1):(B=(R+W|0)&3,B===0?t.F.ksin(P,S,1):B===1?t.F.kcos(P,S):B===2?-t.F.ksin(P,S,1):-t.F.kcos(P,S))},reduceMedium:function(R,W){let P,S,B,J,ae,z,C,I,Q,j,G;return P=R*Ue+Pe-Pe,S=R-P*Ye,B=P*Ze,J=S-B,ae=S-J-B,z=P*rt,C=J-z,I=J-C-z,Q=P*ot-(ae+I),j=C-Q,G=C-j-Q,t.F.quadrant(i(P)|0,W,j,G)},reduceLarge:function(R,W,P){let S,B,J,ae,z,C,I,Q,j,G,we,le,he,fe,ge,Se,ke,m,y,g,v,T,F,O,V,U,$,ie,te,me,X,ue,H,_e,ve,pe,ye,We,De,tt,mt,Oe,nt,St,lt,qe,zt,xt,ft,Ve,wt,Je,Ut,Bt,Qt,Yt,sn,dn,an,Gt,Nt;return S=(R>>>20&2047)>>>0,B=s(S-1005>>>0,24,"u32")-1>>>0,J=a(S-1005>>>0,24,"u32"),ae=n(((R&1048575)>>>0|1075+J>>>0<<20>>>0)>>>0,W),z=r(ae*L),C=ae-z*Ne,I=r(C*ht),Q=C-I*et,j=r(Q*Me),G=Q-j*Fe,we=se[B],le=se[B+1>>>0],he=se[B+2>>>0],fe=se[B+3>>>0],ge=se[B+4>>>0],Se=se[B+5>>>0],ke=se[B+6>>>0],m=se[B+7>>>0],y=se[B+8>>>0],g=se[B+9>>>0],v=G*ke+j*m+I*y+z*g,T=r(v*Me),F=G*Se+j*ke+I*m+z*y+T,O=r(F*Me),V=F-O*Fe,U=G*ge+j*Se+I*ke+z*m+O,$=r(U*Me),ie=U-$*Fe,te=G*fe+j*ge+I*Se+z*ke+$,me=r(te*Me),X=te-me*Fe,ue=G*he+j*fe+I*ge+z*Se+me,H=r(ue*Me),_e=ue-H*Fe,ve=G*le+j*he+I*fe+z*ge+H,pe=r(ve*Me),ye=ve-pe*Fe,We=G*we+j*le+I*he+z*fe+pe,De=We-r(We*Me)*Fe,tt=r(De*ct),mt=De-tt*4194304,Oe=i(tt)|0,nt=mt>=2097152,nt&&(Oe=Oe+1|0,mt=4194303-mt,ye=16777215-ye,_e=16777215-_e,X=16777215-X,ie=16777215-ie,V=16777216-V),St=mt*ct+ye*dt,lt=_e*A+X*ne,qe=ie*be+V*Ee,zt=St+lt,xt=St-zt+lt+qe,ft=zt+xt,Ve=zt-ft+xt,wt=ce*ft,Je=wt-(wt-ft),Ut=ft-Je,Bt=ce*Ge,Qt=Bt-(Bt-Ge),Yt=Ge-Qt,sn=ft*Ge,dn=Je*Qt-sn+Je*Yt+Ut*Qt+Ut*Yt,an=dn+(ft*yt+Ve*Ge),Gt=sn+an,Nt=sn-Gt+an,nt&&(Gt=-Gt,Nt=-Nt),t.F.quadrant(Oe,P,Gt,Nt)},sinF64:function(R){let W,P,S;return W=e(R)>>>0,P=(W&2147483647)>>>0,P<=1072243195?P<1045430272?R:t.F.ksin(R,0,0):P>=2146435072?R-R:P<1094263291?t.F.reduceMedium(R,0):(S=t.F.reduceLarge(W,o(R)>>>0,0),W>=2147483648?-S:S)},cosF64:function(R){let W,P;return W=e(R)>>>0,P=(W&2147483647)>>>0,P<=1072243195?P<1044816030?1:t.F.kcos(R,0):P>=2146435072?R-R:P<1094263291?t.F.reduceMedium(R,1):t.F.reduceLarge(W,o(R)>>>0,1)},tanF64:function(R){let W,P,S;return W=e(R)>>>0,P=(W&2147483647)>>>0,P<=1072243195?P<1044381696?R:t.F.ktan(R,0,!1):P>=2146435072?R-R:P<1094263291?t.F.reduceMedium(R,2):(S=t.F.reduceLarge(W,o(R)>>>0,2),W>=2147483648?-S:S)}}}function E_(t){const e=t.B.__f64FromWords,n=t.B.u32,i=t.B.__f64Hi,s=t.B.__f64ToI32,a=t.B.f32,r=Math.fround,o=t.B.f64,c=t.B.__f64Lo,l=t.B.i32,f=t.L.sqrt.lane,u=.6931471803691238,p=19082149292705877e-26,_=1.4426950408889634,d=.6931471805599453,x=23190468138462996e-33,b=1.4142135623730951,h=-9667293313452913e-32,w=1.4426950407214463,k=16751713164886512e-26,M=.16666666666666602,E=-.0027777777777015593,D=6613756321437934e-20,N=-16533902205465252e-22,Z=41381367970572385e-24,q=.6666666666666735,de=.3999999999940942,Ae=.2857142874366239,xe=.22222198432149784,Be=.1818357216161805,Qe=.15313837699209373,Re=.14798198605116586,Ce=0x40000000000000,K=6755399441055744,Ie=134217729,Ue=.16666666666666666,Pe=.041666666666666664,Ye=.008333333333333333,Ze=.001388888888888889,rt=.0001984126984126984,ot=248015873015873e-19,Ge=27557319223985893e-22,yt=2755731922398589e-22,Fe=2505210838544172e-23,et=208767569878681e-23,Ne=16059043836821613e-26,ct=11470745597729725e-27,Me=7647163731819816e-28,dt=4779477332387385e-29,ht=.6666666666666666,A=.4,L=.2857142857142857,ne=.2222222222222222,be=.18181818181818182,Ee=.15384615384615385,ce=.13333333333333333,se=.11764705882352941,R=.10526315789473684,W=.09523809523809523,P=.08695652173913043,S=.08,B=1.5,J=.5849624872207642,ae=1350039202129749e-23,z=.5999999999999946,C=.4285714285785502,I=.33333332981837743,Q=.272728123808534,j=.23066074577556175,G=.20697501780033842,we=.6931471824645996,le=-1904654299957768e-24,he=8008566259537294e-32,fe=.9617966939259756,ge=.9617967009544373,Se=-7028461650952758e-24,ke=9007199254740992;return{two1023:function(){return e(2145386496,0)},scale:function(m,y){let g,v,T;return g=m,v=y,v>1023?(g=g*t.F.two1023(),v=v-1023|0,v>1023&&(g=g*t.F.two1023(),v=v-1023|0,v>1023&&(v=1023))):v<-1022&&(T=e(56623104,0),g=g*T,v=v+969|0,v<-1022&&(g=g*T,v=v+969|0,v<-1022&&(v=-1022))),g*e(n(1023+v|0)>>>0<<20>>>0,0)},kexp:function(m,y){let g,v,T;return g=m-y,v=g*g,T=g-v*(M+v*(E+v*(D+v*(N+v*Z)))),1+(g*T/(2-T)-y+m)},expF64:function(m){let y,g,v,T,F;if(y=i(m)>>>0,g=(y&2147483647)>>>0,g>=1082532651){if(m!==m)return m;if(m>709.782712893384)return m*t.F.two1023();if(m<-745.1332191019411)return 0}return g>1071001154?(v=1,g>=1072734898?y>=2147483648?v=s(_*m-.5)|0:v=s(_*m+.5)|0:y>=2147483648&&(v=-1),T=o(r(a(v))),F=t.F.kexp(m-T*u,T*p),t.F.scale(F,v)):g>1043333120?t.F.kexp(m,0):1+m},exp2F64:function(m){let y,g,v,T,F,O,V,U,$,ie,te,me,X,ue,H,_e,ve;return m!==m?m:m>=1024?m*t.F.two1023():m<=-1075?0:(y=2*m+K-K,g=m-y*.5,v=s(y)|0,T=v>>1,F=(v&1)===1,g===0?F?t.F.scale(b,T):t.F.scale(1,T):(O=Ie*g,V=O-(O-g),U=g-V,$=Ie*d,ie=$-($-d),te=d-ie,me=g*d,X=-(V*ie-me+V*te+U*ie+U*te+g*x),ue=me-X,H=ue*ue,_e=ue-H*(M+H*(E+H*(D+H*(N+H*Z)))),ve=ue*_e/(2-_e)-X+me,F?t.F.scale(b+(b*ve+(h+h*ve)),T):t.F.scale(1+ve,T)))},ldexpF64:function(m,y){return t.F.scale(m,y)},logF64:function(m){let y,g,v,T,F,O,V,U,$,ie,te,me,X;if(y=m,g=i(y)>>>0,v=0,g<1048576||g>=2147483648){if(y===0)return-1/(y*y);if(g>=2147483648)return(y-y)/(y-y);v=-54,y=y*Ce,g=i(y)>>>0}else{if(g>=2146435072)return y;if(g===1072693248&&!(c(y)>>>0))return 0}return g=g+614242>>>0,v=(v+(l(g>>>20)|0)|0)-1023|0,g=((g&1048575)>>>0)+1072079006>>>0,T=e(g,c(y)>>>0),F=T-1,O=.5*F*F,V=F/(2+F),U=V*V,$=U*U,ie=$*(de+$*(xe+$*Qe)),te=U*(q+$*(Ae+$*(Be+$*Re))),me=te+ie,X=o(r(a(v))),V*(O+me)+X*p-O+F+X*u},log2F64:function(m){let y,g,v,T,F,O,V,U,$,ie,te,me,X,ue,H,_e,ve,pe;if(y=m,g=i(y)>>>0,v=0,g<1048576||g>=2147483648){if(y===0)return-1/(y*y);if(g>=2147483648)return(y-y)/(y-y);v=-54,y=y*Ce,g=i(y)>>>0}else{if(g>=2146435072)return y;if(g===1072693248&&!(c(y)>>>0))return 0}return g=g+614242>>>0,v=(v+(l(g>>>20)|0)|0)-1023|0,g=((g&1048575)>>>0)+1072079006>>>0,T=e(g,c(y)>>>0),F=T-1,O=.5*F*F,V=F/(2+F),U=V*V,$=U*U,ie=$*(de+$*(xe+$*Qe)),te=U*(q+$*(Ae+$*(Be+$*Re))),me=te+ie,X=e(i(F-O)>>>0,0),ue=F-X-O+V*(O+me),H=X*w,_e=(ue+X)*k+ue*w,ve=o(r(a(v))),pe=ve+H,_e=_e+(ve-pe+H),H=pe,_e+H},sumErr:function(m,y){let g,v;return g=m+y,v=g-m,m-(g-v)+(y-v)},prodErr:function(m,y){let g,v,T,F,O,V,U;return g=m*y,v=Ie*m,T=v-(v-m),F=m-T,O=Ie*y,V=O-(O-y),U=y-V,T*V-g+T*U+F*V+F*U},hyperbolic:function(m,y){let g,v,T,F,O,V,U,$,ie,te,me,X,ue,H,_e,ve,pe,ye,We,De,tt,mt,Oe,nt,St,lt,qe,zt,xt,ft,Ve,wt,Je,Ut,Bt;return g=0,v=m,T=0,m>.34657359027997264&&(g=s(_*m+.5)|0,F=o(r(a(g))),O=m-F*u,V=F*p,v=O-V,T=t.F.sumErr(O,-V)),U=v*v,$=t.F.prodErr(v,v),ie=Ue+v*(Pe+v*(Ye+v*(Ze+v*(rt+v*(ot+v*(Ge+v*(yt+v*(Fe+v*(et+v*(Ne+v*(ct+v*(Me+v*dt)))))))))))),te=.5*U,me=v+te,X=t.F.sumErr(v,te)+(T+(.5*$+(v*T+U*v*ie))),ue=me+X,H=t.F.sumErr(me,X),y!==2&&m>=22||y===2&&g>50?(_e=1+ue,ve=_e+(t.F.sumErr(1,ue)+H),y===2?1-2/(t.F.scale(ve,g)+1):t.F.scale(ve,g-1|0)):(pe=e(n(1023+g|0)>>>0<<20>>>0,0),y===1?(ye=(1+ue)*pe,We=(t.F.sumErr(1,ue)+H)*pe,De=1/ye,tt=(1-De*ye-t.F.prodErr(De,ye)-De*We)*De,mt=ye+De,.5*(mt+(t.F.sumErr(ye,De)+(We+tt)))):(Oe=ue,nt=H,g!==0&&(St=pe-1,lt=pe*ue,Oe=St+lt,nt=t.F.sumErr(St,lt)+pe*H),y===2?(qe=2+Oe,zt=t.F.sumErr(2,Oe)+nt,xt=Oe/qe,ft=(Oe-xt*qe-t.F.prodErr(xt,qe)+nt-xt*zt)/qe,xt+ft):(Ve=1+Oe,wt=t.F.sumErr(1,Oe)+nt,Je=Oe/Ve,Ut=(Oe-Je*Ve-t.F.prodErr(Je,Ve)+nt-Je*wt)/Ve,Bt=Oe+Je,.5*(Bt+(t.F.sumErr(Oe,Je)+(nt+Ut))))))},lnOnePlus:function(m,y,g){let v,T,F,O,V,U,$,ie,te,me,X,ue,H,_e,ve,pe,ye,We,De,tt;return v=m,T=y,F=0,m>=.41421356237309503&&(O=1+m,V=t.F.sumErr(1,m)+y,U=O+V,$=t.F.sumErr(O,V),F=(l((i(U)>>>0)+614242>>>0>>>20)|0)-1023|0,ie=t.F.scale(U,-F|0),v=ie-1,T=t.F.scale($,-F|0)),te=2+v,me=t.F.sumErr(2,v)+T,X=v/te,ue=(v-X*te-t.F.prodErr(X,te)+T-X*me)/te,H=X*X,_e=X*(H*(ht+H*(A+H*(L+H*(ne+H*(be+H*(Ee+H*(ce+H*(se+H*(R+H*(W+H*(P+H*S)))))))))))),ve=2*X,pe=2*ue+_e,ye=F+g|0,ye===0?ve+pe:(We=o(r(a(ye))),De=We*u,tt=De+ve,tt+(t.F.sumErr(De,ve)+(We*p+pe)))},sqrtRest:function(m,y,g){return(m-g*g-t.F.prodErr(g,g)+y)/(2*g)},sinhF64:function(m){let y,g,v,T;return y=i(m)>>>0,g=(y&2147483647)>>>0,g>=2146435072?m+m:g<1043333120?m:(v=m,y>=2147483648&&(v=-m),T=0,v>711?T=v*t.F.two1023():T=t.F.hyperbolic(v,0),y>=2147483648?-T:T)},coshF64:function(m){let y,g;return y=(i(m)>>>0&2147483647)>>>0,y>=2146435072?m*m:y<1043333120?1:(g=m,m<0&&(g=-m),g>711?g*t.F.two1023():t.F.hyperbolic(g,1))},tanhF64:function(m){let y,g,v,T,F;return y=i(m)>>>0,g=(y&2147483647)>>>0,v=y>=2147483648,g>=2146435072?m!==m?m:v?-1:1:g<1043333120?m:(T=m,v&&(T=-m),F=1,T<22&&(F=t.F.hyperbolic(2*T,2)),v?-F:F)},asinhF64:function(m){let y,g,v,T,F,O,V,U,$,ie,te,me,X,ue;return y=i(m)>>>0,g=(y&2147483647)>>>0,g>=2146435072?m+m:g<1043333120?m:(v=m,y>=2147483648&&(v=-m),T=0,g>=1102053376?T=t.F.lnOnePlus(v,-1,1):(F=v*v,O=t.F.prodErr(v,v),V=1+F,U=t.F.sumErr(1,F)+O,$=f(V),ie=t.F.sqrtRest(V,U,$),te=1+$,me=t.F.sumErr(1,$)+ie,X=F/te,ue=(F-X*te-t.F.prodErr(X,te)+O-X*me)/te,T=t.F.lnOnePlus(v+X,t.F.sumErr(v,X)+ue,0)),y>=2147483648?-T:T)},acoshF64:function(m){let y,g,v,T,F,O,V,U,$;return y=i(m)>>>0,y<1072693248||y>=2147483648?(m-m)/(m-m):y>=2146435072?m+m:y===1072693248&&!(c(m)>>>0)?0:y>=1102053376?t.F.lnOnePlus(m,-1,1):(g=m-1,v=g*g,T=t.F.prodErr(g,g),F=2*g,O=v+F,V=t.F.sumErr(v,F)+T,U=f(O),$=t.F.sqrtRest(O,V,U),t.F.lnOnePlus(g+U,t.F.sumErr(g,U)+$,0))},atanhF64:function(m){let y,g,v,T,F,O,V,U,$;return y=i(m)>>>0,g=(y&2147483647)>>>0,v=m,y>=2147483648&&(v=-m),v>1||m!==m?(m-m)/(m-m):v===1?m/(v-1):g<1043333120?m:(T=1-v,F=t.F.sumErr(1,-v),O=2*v,V=O/T,U=(O-V*T-t.F.prodErr(V,T)-V*F)/T,$=.5*t.F.lnOnePlus(V,U,0),y>=2147483648?-$:$)},head:function(m){return e(i(m)>>>0,0)},powF64:function(m,y){let g,v,T,F,O,V,U,$,ie,te,me,X,ue,H,_e,ve,pe,ye,We,De,tt,mt,Oe,nt,St,lt,qe,zt,xt,ft,Ve,wt,Je,Ut,Bt,Qt,Yt,sn,dn,an,Gt,Nt,ya,Hi,hn,qt,En,Wt,Ki,Qi,Tn,xa,si,Yi,wa,ai,qi,Ji,Jt,Xi,mn,Zi,ka;if(g=i(m)>>>0,v=c(m)>>>0,T=i(y)>>>0,F=c(y)>>>0,O=(g&2147483647)>>>0,V=(T&2147483647)>>>0,U=g>=2147483648,$=T>=2147483648,!((V|F)>>>0))return 1;if(O>2146435072||O===2146435072&&v!==0||V>2146435072||V===2146435072&&F!==0)return m+y;if(ie=0,U&&(V>=1128267776?ie=2:V>=1072693248&&(te=(V>>>20)-1023>>>0,te>20?(me=F>>>(52-te>>>0),me<<(52-te>>>0)>>>0===F&&(ie=2-(l((me&1)>>>0)|0)|0)):F===0&&(X=V>>>(20-te>>>0),X<<(20-te>>>0)>>>0===V&&(ie=2-(l((X&1)>>>0)|0)|0)))),F===0){if(V===2146435072)return(O-1072693248>>>0|v)>>>0?O>=1072693248?$?0:y:$?-y:0:y-y;if(V===1072693248)return $?1/m:m;if(T===1073741824)return m*m;if(T===1071644672&&U===!1)return f(m)}if(ue=m,U&&(ue=-m),v===0&&(O===2146435072||O===0||O===1072693248)){if(H=ue,$&&(H=1/H),U){if(O===1072693248&&ie===0)return(H-H)/(H-H);ie===1&&(H=-H)}return H}if(U&&ie===0)return(m-m)/(m-m);if(_e=1,U&&ie===1&&(_e=-1),V>1105199104){if(V>1139802112)return O<=1072693247?$?t.F.two1023()*2:0:$?0:t.F.two1023()*2;if(O<1072693247)return $?_e*t.F.two1023()*2:_e*0;if(O>1072693248)return $?_e*0:_e*t.F.two1023()*2}if(ve=0,pe=O,ye=ue,pe<1048576&&(ye=ye*ke,ve=-53,pe=i(ye)>>>0),ve=(ve+(l(pe>>>20)|0)|0)-1023|0,We=(pe&1048575)>>>0,pe=(We|1072693248)>>>0,De=0,We>235662&&(We<767610?De=1:(ve=ve+1|0,pe=pe-1048576>>>0)),ye=e(pe,c(ye)>>>0),tt=1,mt=0,Oe=0,De===1&&(tt=B,mt=J,Oe=ae),nt=ye-tt,St=1/(ye+tt),lt=nt*St,qe=t.F.head(lt),zt=e((((pe>>>1|536870912)>>>0)+524288>>>0)+(De<<18>>>0)>>>0,0),xt=ye-(zt-tt),ft=St*(nt-qe*zt-qe*xt),Ve=lt*lt,wt=Ve*Ve*(z+Ve*(C+Ve*(I+Ve*(Q+Ve*(j+Ve*G))))),wt=wt+ft*(qe+lt),Ve=qe*qe,Je=t.F.head(3+Ve+wt),Ut=wt-(Je-3-Ve),Bt=qe*Je,Qt=ft*Je+Ut*lt,Yt=t.F.head(Bt+Qt),sn=Qt-(Yt-Bt),dn=ge*Yt,an=Se*Yt+sn*fe+Oe,Gt=o(r(a(ve))),Nt=t.F.head(dn+an+mt+Gt),ya=an-(Nt-Gt-mt-dn),Hi=e(T,0),hn=(y-Hi)*Nt+y*ya,qt=Hi*Nt,En=hn+qt,Wt=i(En)>>>0,Ki=c(En)>>>0,Wt>=1083179008&&Wt<2147483648){if((Wt-1083179008>>>0|Ki)>>>0||hn+he>En-qt)return _e*t.F.two1023()*2}else if((Wt&2147483647)>>>0>=1083231232&&((Wt-3230714880>>>0|Ki)>>>0||hn<=En-qt))return _e*0;return Qi=(Wt&2147483647)>>>0,Tn=0,Qi>1071644672&&(xa=(l(Qi>>>20)|0)-1023|0,si=Wt+(1048576>>>(n(xa+1|0)>>>0))>>>0,Yi=(l((si&2147483647)>>>0>>>20)|0)-1023|0,wa=e((si&(1048575>>>(n(Yi)>>>0)^4294967295)>>>0)>>>0,0),Tn=l(((si&1048575)>>>0|1048576)>>>0>>>(n(20-Yi|0)>>>0))|0,Wt>=2147483648&&(Tn=-Tn|0),qt=qt-wa),ai=t.F.head(hn+qt),qi=ai*we,Ji=(hn-(ai-qt))*d+ai*le,Jt=qi+Ji,Xi=Ji-(Jt-qi),mn=Jt*Jt,Zi=Jt-mn*(M+mn*(E+mn*(D+mn*(N+mn*Z)))),ka=Jt*Zi/(Zi-2)-(Xi+Jt*Xi),_e*t.F.scale(1-(ka-Jt),Tn)}}}function T_(t){const e=t.B.__f64Hi,n=t.B.__f64Lo,i=t.L.sqrt.lane,s=t.B.__f64FromWords,a=t.B.i32,r=1.5707963267948966,o=6123233995736766e-32,c=.7853981633974483,l=3.141592653589793,f=12246467991473532e-32,u=2.356194490192345,p=.16666666666666666,_=-.3255658186224009,d=.20121253213486293,x=-.04005553450067941,b=.0007915349942898145,h=3479331075960212e-20,w=-2.403394911734414,k=2.0209457602335057,M=-.6882839716054533,E=.07703815055590194,D=.4636476090008061,N=.7853981633974483,Z=.982793723247329,q=1.5707963267948966,de=22698777452961687e-33,Ae=3061616997868383e-32,xe=13903311031230998e-33,Be=6123233995736766e-32,Qe=2.677945044588987,Re=2.356194490192345,Ce=2.1587989303424644,K=1.5707963267948968,Ie=17797583114599315e-32,Ue=12246467991473532e-32,Pe=-21060222747281164e-32,Ye=-9957992501029599e-32,Ze=.3333333333333293,rt=-.19999999999876483,ot=.14285714272503466,Ge=-.11111110405462356,yt=.09090887133436507,Fe=-.0769187620504483,et=.06661073137387531,Ne=-.058335701337905735,ct=.049768779946159324,Me=-.036531572744216916,dt=.016285820115365782,ht=134217729;return{asinRatio:function(A){let L,ne;return L=A*(p+A*(_+A*(d+A*(x+A*(b+A*h))))),ne=1+A*(w+A*(k+A*(M+A*E))),L/ne},asinF64:function(A){let L,ne,be,Ee,ce,se,R,W,P,S;return L=e(A)>>>0,ne=(L&2147483647)>>>0,ne>=1072693248?ne===1072693248&&!(n(A)>>>0)?A*r+A*o:(A-A)/(A-A):ne<1071644672?ne<1045430272?A:A+A*t.F.asinRatio(A*A):(be=A,L>=2147483648&&(be=-A),Ee=(1-be)*.5,ce=t.F.asinRatio(Ee),se=i(Ee),R=0,ne>=1072640819?R=r-(2*(se+se*ce)-o):(W=s(e(se)>>>0,0),P=(Ee-W*W)/(se+W),S=2*se*ce-(o-2*P),R=r-2*W-S),L>=2147483648?-R:R)},acosF64:function(A){let L,ne,be,Ee,ce,se,R,W,P,S,B,J,ae;return L=e(A)>>>0,ne=(L&2147483647)>>>0,ne>=1072693248?ne===1072693248&&!(n(A)>>>0)?L>=2147483648?l+2*o:0:(A-A)/(A-A):ne<1071644672?ne<=1012924416?r+o:(be=t.F.asinRatio(A*A),r-(A-(o-A*be))):L>=2147483648?(Ee=(1+A)*.5,ce=i(Ee),se=s(e(ce)>>>0,0),R=(Ee-se*se)/(ce+se),W=t.F.asinRatio(Ee)*ce+R,l-2*se-(2*W-f)):(P=(1-A)*.5,S=i(P),B=s(e(S)>>>0,0),J=(P-B*B)/(S+B),ae=t.F.asinRatio(P)*S+J,2*(B+ae))},katan:function(A,L,ne){let be,Ee,ce,se,R,W,P,S,B,J,ae,z,C,I,Q,j;return be=e(A)>>>0,be<1071382528?(Ee=A*A,ce=Ee*Ee,se=Ee*(Ze+ce*(ot+ce*(yt+ce*(et+ce*(ct+ce*dt))))),R=ce*(rt+ce*(Ge+ce*(Fe+ce*(Ne+ce*Me)))),W=A*(se+R)-L,ne?l-(A-W-f):A-W):(P=0,S=q,B=Be,J=K,ae=Ye,be<1072889856?be<1072037888?(P=(2*A-1)/(2+A),S=D,B=de,J=Qe,ae=Ie):(P=(A-1)/(A+1),S=N,B=Ae,J=Re,ae=Ue):be<1073971200?(P=(A-1.5)/(1+1.5*A),S=Z,B=xe,J=Ce,ae=Pe):P=-1/A,z=P*P,C=z*z,I=z*(Ze+C*(ot+C*(yt+C*(et+C*(ct+C*dt))))),Q=C*(rt+C*(Ge+C*(Fe+C*(Ne+C*Me)))),j=P*(I+Q)-(B+L)-P,ne?J+(j+ae):S-j)},atanF64:function(A){let L,ne;return L=e(A)>>>0,ne=(L&2147483647)>>>0,ne>=1141899264?A!==A?A+A:L>=2147483648?-r:r:ne<1044381696?A:L>=2147483648?-t.F.katan(-A,0,!1):t.F.katan(A,0,!1)},atan2F64:function(A,L){let ne,be,Ee,ce,se,R,W,P,S,B,J,ae,z,C,I,Q,j,G,we,le,he,fe,ge,Se;if(L!==L||A!==A)return L+A;if(ne=e(L)>>>0,be=e(A)>>>0,Ee=n(L)>>>0,ce=n(A)>>>0,se=(ne&2147483647)>>>0,R=(be&2147483647)>>>0,W=ne>=2147483648,P=be>=2147483648,S=0,(R|ce)>>>0)(se|Ee)>>>0?se===2146435072?R===2146435072?(S=c,W&&(S=u)):W&&(S=l):R===2146435072?S=r:(B=s(se,Ee),J=s(R,ce),ae=((a(R)|0)-(a(se)|0)|0)>>20,ae>60?S=r:ae<-60?W?S=l:S=J/B:(se>1596981248||R>1596981248?(z=s(443547648,0),B=B*z,J=J*z):se<653262848&&R<653262848&&(C=s(1701838848,0),B=B*C,J=J*C),I=J/B,Q=ht*I,j=Q-(Q-I),G=I-j,we=ht*B,le=we-(we-B),he=B-le,fe=I*B,ge=j*le-fe+j*he+G*le+G*he,Se=J-fe-ge,I<7450580596923828e-24?(S=I,W&&(S=l-(I-f))):S=t.F.katan(I,Se/B/(1+I*I),W))):S=r;else{if(W===!1)return A;S=l}return P?-S:S}}}function C_(t){const e=n=>{const i={...t,F:{}},s=n(i);return i.F=s,s};return{...e(z_),...e(E_),...e(T_)}}const Cc=new WeakMap;function Oi(t){return Cc.get(t)??0}function js(t,e){Cc.set(t,e>>>0)}const I_=new WeakMap;function Ic(t){return I_.get(t)}function Fr(t){return t+1>>>0}class Or extends RangeError{length;constructor(e){super(),this.length=e}}function Pc(t,e,n,i){if(e>=n-1)throw new Or(e+1);try{t[e]=i}catch(s){throw s instanceof RangeError?new Or(e+1):s}}function Mc(t){return Array.isArray(t)?t.map(Mc):t}function P_(t,e){const n=Mc(e),i=Oi(t),s=Ic(t);return s!==void 0?(Pc(t,i,s,n),js(t,i+1),i+1):(i<t.length&&(t[i]=n),js(t,Fr(i)),Fr(i))}function Rr(t,e,n,i){const s=Number(e),a=Oi(t);if(s<0||s>=a+i)throw Object.assign(new RangeError,{site:Number(n),index:s,length:a});return s}const M_={pushCount:t=>Oi(t),pushedReadAt:(t,e,n)=>Rr(t,e,n,0),pushedStoreAt:(t,e,n)=>{const i=Rr(t,e,n,1),s=t;if(i===Oi(s)){const a=Ic(s);a!==void 0&&Pc(t,i,a,void 0),js(s,i+1)}return i}},_t=(t,e)=>e==="i32"?t|0:e==="u32"?t>>>0:t,ha=(t,e,n)=>e===0?t:_t(Math.trunc(t/e),n),ma=(t,e,n)=>e===0?0:_t(t%e,n);function ui(t,e,n,i="f32"){const s=i!=="f32";switch(t){case"+":return s?_t(e+n,i):e+n;case"-":return s?_t(e-n,i):e-n;case"*":return s?_t(Math.imul(e,n),i):e*n;case"/":return s?ha(e,n,i):e/n;case"%":return s?ma(e,n,i):e%n;case"&":return i==="i32"?e&n:(e&n)>>>0;case"|":return i==="i32"?e|n:(e|n)>>>0;case"^":return i==="i32"?e^n:(e^n)>>>0;case"<<":return i==="i32"?e<<n:e<<n>>>0;case">>":return i==="i32"?e>>n:e>>>n}}const Kn=(t,e)=>t!==t?e:e!==e?t:Math.min(t,e),Qn=(t,e)=>t!==t?e:e!==e?t:Math.max(t,e),Bc=t=>{const e=Math.floor(t),n=t-e;return n<.5?e:n>.5?e+1:e%2===0?e:e+1},_i={abs:Math.abs,floor:Math.floor,ceil:Math.ceil,trunc:Math.trunc,round:Bc,sign:Math.sign,min:Kn,max:Qn,clamp:(t,e,n)=>Kn(Qn(t,e),n),saturate:t=>Kn(Qn(t,0),1),fract:t=>t-Math.floor(t),step:(t,e)=>e<t?0:1};function Dr(t,e,n,i,s){switch(t){case"atomicCompareExchangeWeak":{const a=e===n;return{next:a?_t(s??0,i):e,result:{old_value:e,exchanged:a}}}case"atomicLoad":return{next:e,result:e};case"atomicStore":case"atomicExchange":return{next:_t(n,i),result:e};case"atomicAdd":return{next:_t(e+n,i),result:e};case"atomicSub":return{next:_t(e-n,i),result:e};case"atomicMin":return{next:Math.min(e,n),result:e};case"atomicMax":return{next:Math.max(e,n),result:e};case"atomicAnd":return{next:_t(e&n,i),result:e};case"atomicOr":return{next:_t(e|n,i),result:e};case"atomicXor":return{next:_t(e^n,i),result:e};default:throw new Error(`typeshade/cpu: '${t}' is not an atomic builtin`)}}function Fc(t){const e=Math.round(Math.sqrt(t.length));if(e===1)return t[0];if(e===2)return t[0]*t[3]-t[2]*t[1];let n=0;for(let i=0;i<e;i++){const s=[];for(let a=0;a<e;a++)if(a!==i)for(let r=1;r<e;r++)s.push(t[a*e+r]);n+=(i%2===0?1:-1)*t[i*e]*Fc(s)}return n}function Oc(t,e,n,i){const s=new Array(i).fill(0);for(let a=0;a<n;a++)for(let r=0;r<i;r++)s[r]+=t[a*i+r]*e[a];return s}function B_(t,e,n,i){const s=new Array(n).fill(0);for(let a=0;a<n;a++){let r=0;for(let o=0;o<i;o++)r+=e[a*i+o]*t[o];s[a]=r}return s}function Rc(t,e,n,i,s){const a=new Array(s*i).fill(0);for(let r=0;r<s;r++)for(let o=0;o<i;o++){let c=0;for(let l=0;l<n;l++)c+=t[l*i+o]*e[r*n+l];a[r*i+o]=c}return a}function F_(t,e){const n=e.length;return Oc(t,e,n,n)}function O_(t,e){const n=Math.round(Math.sqrt(t.length));return Rc(t,e,n,n,n)}function R_(t,e,n){return t.slice(e*n,e*n+n)}function D_(t,e,n,i){for(let s=0;s<n;s++)t[e*n+s]=i[s]}function Dc(t,e,n){const i=new Array(e*n).fill(0);for(let s=0;s<e;s++)for(let a=0;a<n;a++)i[a*e+s]=t[s*n+a];return i}function V_(t){const e=Math.round(Math.sqrt(t.length));return Dc(t,e,e)}const Sn=new DataView(new ArrayBuffer(4)),rn=new DataView(new ArrayBuffer(8)),$n=t=>(Sn.setFloat32(0,Math.fround(t),!0),Sn.getUint32(0,!0)),pi=t=>(Sn.setUint32(0,t>>>0,!0),Sn.getFloat32(0,!0)),Ri=t=>{const e=$n(t),n=e>>>16&32768,i=e>>>23&255,s=e&8388607;if(i===255)return n|31744|(s!==0?512:0);const a=i-127+15;if(a>=31)return n|31744;if(a<=0){if(a<-10)return n;const c=s|8388608,l=14-a,f=c>>>l,u=c&(1<<l)-1,p=1<<l-1;return u>p||u===p&&(f&1)!==0?n|f+1:n|f}const r=n|a<<10|s>>>13,o=s&8191;return o>4096||o===4096&&(r&1)!==0?r+1:r},Di=t=>{const e=(t&32768)<<16,n=t>>>10&31,i=t&1023;let s;if(n===0)if(i===0)s=e;else{let a=0,r=i;for(;(r&1024)===0;)r<<=1,a++;s=e|112-a+1<<23|(r&1023)<<13}else n===31?s=e|2139095040|i<<13:s=e|n-15+127<<23|i<<13;return Sn.setUint32(0,s>>>0,!0),Sn.getFloat32(0,!0)},di=t=>Y(t)?t.map(e=>Di(Ri(e))):Di(Ri(t)),Mn=(t,e)=>e==="i32"?t|0:t>>>0,Vr=(t,e,n,i)=>{const s=n>>>0;switch(t){case"~":return Mn(~s,e);case"reverseBits":{let a=0;for(let r=0;r<32;r++)a=(a<<1|s>>>r&1)>>>0;return Mn(a,e)}case"firstLeadingBit":{if(e==="i32"){const a=n|0;return a===0||a===-1?-1:31-Math.clz32(a<0?~a:a)}return s===0?4294967295:31-Math.clz32(s)}case"firstTrailingBit":return s===0?e==="i32"?-1:4294967295:31-Math.clz32(s&-s);case"extractBits":{const a=Math.min(i[0]>>>0,32),r=Math.min(i[1]>>>0,32-a);if(r===0)return 0;const o=s>>>a,c=r===32?o:o&2**r-1>>>0;return e==="i32"&&r<32&&c>>>r-1&1?c-2**r|0:Mn(c,e)}case"insertBits":{const a=i[0]>>>0,r=Math.min(i[1]>>>0,32),o=Math.min(i[2]>>>0,32-r);if(o===0)return Mn(s,e);const c=o===32?4294967295:2**o-1>>>0<<r>>>0,l=a<<r>>>0&c|s&~c;return Mn(l>>>0,e)}}throw new Error(`typeshade/cpu: unknown bit builtin ${t}`)};function on(t,e,n){const i=e[0],s=e.slice(1),a=(r,o)=>Y(r)?r[o]:r;return Y(i)?i.map((r,o)=>Vr(t,n,r,s.map(c=>a(c,o)))):Vr(t,n,i,s.map(r=>a(r,0)))}const re=t=>e=>Y(e)?e.map(n=>t(n)):t(e),Vc=t=>(e,n)=>{const i=(s,a)=>Y(s)?s[a]:s;return Y(e)?e.map((s,a)=>t(s,i(n,a))):t(e,i(n,0))},$r=(t,e,n)=>t<e?e:t>n?n:t,hi=(t,e)=>Y(t)?t.map(n=>n*e):t*e,Bn=(t,e)=>Y(t)?t.reduce((n,i,s)=>n+i*e[s],0):t*e,Lr=Vc((t,e)=>t-e),$_={reflect:(t,e)=>Lr(t,hi(e,2*Bn(e,t))),refract:(t,e,n)=>{const i=n,s=Bn(e,t),a=1-i*i*(1-s*s);return a<0?Tt(t):Lr(hi(t,i),hi(e,i*s+Math.sqrt(a)))},faceForward:(t,e,n)=>Bn(n,e)<0?t:hi(t,-1),determinant:t=>Fc(t),transpose:t=>V_(t),length:t=>Y(t)?Math.sqrt(Bn(t,t)):Math.abs(t),dot:(t,e)=>t.reduce((n,i,s)=>n+i*e[s],0),distance:(t,e)=>Y(t)?Math.sqrt(t.reduce((n,i,s)=>{const a=i-e[s];return n+a*a},0)):Math.abs(t-e),normalize:t=>{const e=t,n=Math.sqrt(Bn(e,e));return e.map(i=>i/n)},cross:(t,e)=>{const n=t,i=e;return[n[1]*i[2]-n[2]*i[1],n[2]*i[0]-n[0]*i[2],n[0]*i[1]-n[1]*i[0]]},any:t=>t.some(e=>e===!0),all:t=>t.every(e=>e===!0),countOneBits:re(t=>{let e=t>>>0,n=0;for(;e!==0;)e&=e-1,n++;return n}),countLeadingZeros:re(t=>Math.clz32(t>>>0)),countTrailingZeros:re(t=>{const e=t>>>0;return e===0?32:31-Math.clz32(e&-e)}),"~":t=>on("~",[t],"u32"),reverseBits:t=>on("reverseBits",[t],"u32"),firstLeadingBit:t=>on("firstLeadingBit",[t],"u32"),firstTrailingBit:t=>on("firstTrailingBit",[t],"u32"),extractBits:(t,e,n)=>on("extractBits",[t,e,n],"u32"),insertBits:(t,e,n,i)=>on("insertBits",[t,e,n,i],"u32"),absU:t=>t,dotI:(t,e)=>{const n=t,i=e;return n.reduce((s,a,r)=>s+Math.imul(a,i[r])|0,0)},dotU:(t,e)=>{const n=t,i=e;return n.reduce((s,a,r)=>s+Math.imul(a,i[r])>>>0,0)>>>0},dot4U8Packed:(t,e)=>{const n=t>>>0,i=e>>>0;let s=0;for(const a of[0,8,16,24])s=s+(n>>>a&255)*(i>>>a&255)>>>0;return s>>>0},dot4I8Packed:(t,e)=>{const n=t>>>0,i=e>>>0;let s=0;for(const a of[0,8,16,24]){const r=Math.imul((n>>>a&255)<<24>>24,(i>>>a&255)<<24>>24);s=s+r|0}return s|0},f32:t=>Number(t),f64:t=>Number(t),f64Guard:()=>1,f64FromParts:(t,e)=>t+e,f64Parts:t=>{const e=Math.fround(t);return[e,Math.fround(t-e)]},i32:t=>Math.trunc(t)|0,u32:t=>Math.trunc(t)>>>0,bitcastVec2U32:re($n),bitcastVec3U32:re($n),bitcastVec4U32:re($n),bitcastVec2F32:re(pi),bitcastVec3F32:re(pi),bitcastVec4F32:re(pi),bitcastU32:t=>$n(t),bitcastF32:t=>pi(t),__f64Hi:t=>(rn.setFloat64(0,t,!0),rn.getUint32(4,!0)),__f64Lo:t=>(rn.setFloat64(0,t,!0),rn.getUint32(0,!0)),__f64FromWords:(t,e)=>(rn.setUint32(4,t>>>0,!0),rn.setUint32(0,e>>>0,!0),rn.getFloat64(0,!0)),__f64ToI32:t=>{const e=t;return Number.isNaN(e)?0:Math.min(2147483647,Math.max(-2147483648,Math.trunc(e)))},quantizeToF16:di,quantizeToF16Vec2:di,quantizeToF16Vec3:di,quantizeToF16Vec4:di,unpack4x8unorm:t=>{const e=t>>>0;return[e&255,e>>>8&255,e>>>16&255,e>>>24&255].map(n=>n/255)},unpack4xU8:t=>{const e=t>>>0;return[e&255,e>>>8&255,e>>>16&255,e>>>24&255]},unpack4xI8:t=>{const e=t>>>0;return[0,8,16,24].map(n=>(e>>>n&255)<<24>>24)},pack4xU8:t=>t.reduce((e,n,i)=>e|(n&255)<<8*i,0)>>>0,pack4xI8:t=>t.reduce((e,n,i)=>e|(n&255)<<8*i,0)>>>0,pack4xU8Clamp:t=>t.reduce((e,n,i)=>e|$r(n,0,255)<<8*i,0)>>>0,pack4xI8Clamp:t=>t.reduce((e,n,i)=>e|($r(n,-128,127)&255)<<8*i,0)>>>0,pack4x8unorm:t=>{const e=t,n=i=>Math.round(Math.fround(Math.max(0,Math.min(1,i))*255))&255;return(n(e[0])|n(e[1])<<8|n(e[2])<<16|n(e[3])<<24)>>>0},pack4x8snorm:t=>{const e=t,n=i=>Math.round(Math.fround(Qn(-1,Kn(1,i))*127))&255;return(n(e[0])|n(e[1])<<8|n(e[2])<<16|n(e[3])<<24)>>>0},unpack4x8snorm:t=>{const e=t>>>0;return[e&255,e>>>8&255,e>>>16&255,e>>>24&255].map(n=>Math.max((n<<24>>24)/127,-1))},pack2x16float:t=>{const e=t;return(Ri(e[0])|Ri(e[1])<<16)>>>0},unpack2x16float:t=>{const e=t>>>0;return[Di(e&65535),Di(e>>>16)]},pack2x16unorm:t=>{const e=t,n=i=>Math.round(Math.fround(Math.max(0,Math.min(1,i))*65535))&65535;return(n(e[0])|n(e[1])<<16)>>>0},unpack2x16unorm:t=>{const e=t>>>0;return[(e&65535)/65535,(e>>>16)/65535]},pack2x16snorm:t=>{const e=t,n=i=>Math.round(Math.fround(Math.max(-1,Math.min(1,i))*32767))&65535;return(n(e[0])|n(e[1])<<16)>>>0},unpack2x16snorm:t=>{const e=t>>>0,n=i=>Math.max((i<<16>>16)/32767,-1);return[n(e&65535),n(e>>>16)]},workgroupUniformLoad:t=>t,subgroupAdd:t=>t,subgroupMul:t=>t,subgroupMin:t=>t,subgroupMax:t=>t,subgroupAnd:t=>t,subgroupOr:t=>t,subgroupXor:t=>t,subgroupInclusiveAdd:t=>t,subgroupInclusiveMul:t=>t,subgroupExclusiveAdd:Tt,subgroupExclusiveMul:t=>Y(t)?t.map(()=>1):1,subgroupAll:t=>t,subgroupAny:t=>t,subgroupBallot:t=>[t?1:0,0,0,0],subgroupElect:()=>!0,subgroupBroadcast:t=>t,subgroupBroadcastFirst:t=>t,subgroupShuffle:t=>t,subgroupShuffleDown:t=>t,subgroupShuffleUp:t=>t,subgroupShuffleXor:t=>t,arrayLength:t=>t.length,push:(t,e)=>P_(t,e),...M_,collectionAdd:(t,e)=>{t.add(e)},collectionSet:(t,e,n)=>{t.set(e,bn(n))},collectionHas:(t,e)=>t.has(e),collectionGet:(t,e)=>bn(t.get(e)),collectionSize:t=>t.size},va={sin:{lane:t=>je.sinF64(t),vector:0},cos:{lane:t=>je.cosF64(t),vector:0},tan:{lane:t=>je.tanF64(t),vector:0},asin:{lane:t=>je.asinF64(t),vector:0},acos:{lane:t=>je.acosF64(t),vector:0},atan:{lane:t=>je.atanF64(t),vector:0},sinh:{lane:t=>je.sinhF64(t),vector:0},cosh:{lane:t=>je.coshF64(t),vector:0},tanh:{lane:t=>je.tanhF64(t),vector:0},asinh:{lane:t=>je.asinhF64(t),vector:0},acosh:{lane:t=>je.acoshF64(t),vector:0},atanh:{lane:t=>je.atanhF64(t),vector:0},exp:{lane:t=>je.expF64(t),vector:0},log:{lane:t=>je.logF64(t),vector:0},log2:{lane:t=>je.log2F64(t),vector:0},sqrt:{lane:Math.sqrt,vector:0},exp2:{lane:t=>je.exp2F64(t),vector:0},inverseSqrt:{lane:t=>1/Math.sqrt(t),vector:0},trunc:{lane:Math.trunc,vector:0},round:{lane:Bc,vector:0},floor:{lane:Math.floor,vector:0},ceil:{lane:Math.ceil,vector:0},abs:{lane:Math.abs,vector:0},sign:{lane:Math.sign,vector:0},radians:{lane:t=>t*Math.PI/180,vector:0},degrees:{lane:t=>t*180/Math.PI,vector:0},fract:{lane:_i.fract,vector:0},saturate:{lane:_i.saturate,vector:0},atan2:{lane:(t,e)=>je.atan2F64(t,e),vector:0},mod:{lane:(t,e)=>t-e*Math.floor(t/e),vector:0},pow:{lane:(t,e)=>je.powF64(t,e),vector:0},ldexp:{lane:(t,e)=>je.ldexpF64(t,e),vector:0},fma:{lane:(t,e,n)=>Math.fround(t*e+n),vector:0},min:{lane:Kn,vector:"any"},max:{lane:Qn,vector:"any"},clamp:{lane:_i.clamp,vector:0},mix:{lane:(t,e,n)=>t+(e-t)*n,vector:"any"},smoothstep:{lane:(t,e,n)=>{const i=t===e?+(n>t):Math.max(0,Math.min(1,(n-t)/(e-t)));return i*i*(3-2*i)},vector:2},step:{lane:_i.step,vector:1}},ee=va;function Ur(t,e,n){return Y(e)&&Y(n)?e.map((i,s)=>t(i,n[s])):Y(e)?e.map(i=>t(i,n)):n.map(i=>t(e,i))}function L_(t,e,n){const i=ee.clamp.lane;if(Y(t)){const s=Y(e)?e:null,a=Y(n)?n:null;return t.map((r,o)=>i(r,s?s[o]:e,a?a[o]:n))}return i(t,e,n)}function U_(t,e,n){const i=ee.mix.lane;if(Y(t)||Y(e)||Y(n)){const s=(Y(t)?t:Y(e)?e:n).length,a=(r,o)=>Y(r)?r[o]:r;return Array.from({length:s},(r,o)=>i(a(t,o),a(e,o),a(n,o)))}return i(t,e,n)}const $c={...$_,ldexp:Vc(ee.ldexp.lane),__fround:re(Math.fround),sin:re(ee.sin.lane),cos:re(ee.cos.lane),tan:re(ee.tan.lane),asin:re(ee.asin.lane),acos:re(ee.acos.lane),atan:re(ee.atan.lane),sinh:re(ee.sinh.lane),cosh:re(ee.cosh.lane),tanh:re(ee.tanh.lane),asinh:re(ee.asinh.lane),acosh:re(ee.acosh.lane),atanh:re(ee.atanh.lane),exp:re(ee.exp.lane),log:re(ee.log.lane),log2:re(ee.log2.lane),sqrt:re(ee.sqrt.lane),exp2:re(ee.exp2.lane),inverseSqrt:re(ee.inverseSqrt.lane),trunc:re(ee.trunc.lane),round:re(ee.round.lane),floor:re(ee.floor.lane),ceil:re(ee.ceil.lane),abs:re(ee.abs.lane),sign:re(ee.sign.lane),radians:re(ee.radians.lane),degrees:re(ee.degrees.lane),atan2:(t,e)=>Y(t)?t.map((n,i)=>ee.atan2.lane(n,Y(e)?e[i]:e)):ee.atan2.lane(t,e),mod:(t,e)=>{const n=ee.mod.lane;return Y(t)?t.map((i,s)=>n(i,Y(e)?e[s]:e)):n(t,e)},min:(t,e)=>Y(t)||Y(e)?Ur(ee.min.lane,t,e):ee.min.lane(t,e),max:(t,e)=>Y(t)||Y(e)?Ur(ee.max.lane,t,e):ee.max.lane(t,e),clamp:(t,e,n)=>L_(t,e,n),saturate:re(ee.saturate.lane),mix:(t,e,n)=>U_(t,e,n),smoothstep:(t,e,n)=>{const i=ee.smoothstep.lane;return Y(n)?n.map((s,a)=>i(Y(t)?t[a]:t,Y(e)?e[a]:e,s)):i(t,e,n)},step:(t,e)=>{const n=ee.step.lane;return Y(e)?e.map((i,s)=>n(Y(t)?t[s]:t,i)):n(t,e)},pow:(t,e)=>Y(t)?t.map((n,i)=>ee.pow.lane(n,Y(e)?e[i]:e)):ee.pow.lane(t,e),fract:re(ee.fract.lane),fma:(t,e,n)=>{const i=ee.fma.lane,s=(a,r)=>Y(a)?a[r]:a;return Y(t)?t.map((a,r)=>i(a,s(e,r),s(n,r))):i(t,e,n)}},je=C_({B:$c,L:va,intDiv:ha,intRem:ma}),G_=(t,e)=>e==="f32"?t:Y(t)?t.map(n=>_t(n,e)):_t(t,e),Lc=t=>Number.isNaN(t)?0:Math.min(4294967040,Math.max(0,Math.trunc(t))),Uc=t=>Number.isNaN(t)?0:Math.min(2147483520,Math.max(-2147483648,Math.trunc(t))),Gc=(t,e,n)=>e===n?t:n==="u32"?e==="f32"||e==="f64"?Lc(t):t>>>0:n==="i32"?e==="f32"||e==="f64"?Uc(t):t|0:Number(t),N_=(t,e,n)=>e===n?t:t.map(i=>Gc(i,e,n)),W_={textureSample:()=>[0,0,0,1],textureSampleLevel:()=>[0,0,0,1],fwidth:Tt,dpdx:Tt,dpdy:Tt,fwidthCoarse:Tt,fwidthFine:Tt,dpdxCoarse:Tt,dpdxFine:Tt,dpdyCoarse:Tt,dpdyFine:Tt,textureLoad:()=>[0,0,0,1],textureLoadU:()=>[0,0,0,1],textureLoad3dU:()=>[0,0,0,1],textureLoadArrayU:()=>[0,0,0,1],textureNumLayersStorage:()=>1,textureSampleArray:()=>[0,0,0,1],textureSampleLevelArray:()=>[0,0,0,1],textureLoadArray:()=>[0,0,0,1],textureSampleBias:()=>[0,0,0,1],textureSampleBiasArray:()=>[0,0,0,1],textureSampleGrad:()=>[0,0,0,1],textureSampleGradArray:()=>[0,0,0,1],textureSampleCubeArray:()=>[0,0,0,1],textureSampleLevelCubeArray:()=>[0,0,0,1],textureSampleBiasCubeArray:()=>[0,0,0,1],textureSampleGradCubeArray:()=>[0,0,0,1],textureGather:()=>[0,0,0,1],textureGatherArray:()=>[0,0,0,1],textureGatherDepth:()=>[1,1,1,1],textureGatherDepthArray:()=>[1,1,1,1],textureSampleCompare:()=>1,textureSampleCompareArray:()=>1,textureSampleCompareLevel:()=>1,textureSampleCompareLevelArray:()=>1,textureSampleCompareCube:()=>1,textureSampleCompareLevelCube:()=>1,textureSampleCompareCubeArray:()=>1,textureSampleCompareLevelCubeArray:()=>1,textureGatherCompare:()=>[1,1,1,1],textureGatherCompareArray:()=>[1,1,1,1],textureDimensions:()=>[1,1],textureDimensions3d:()=>[1,1,1],textureDimensions1d:()=>1,textureLoadMs:()=>[0,0,0,1],textureLoadDepthMs:()=>1,textureDimensionsMs:()=>[1,1],textureNumSamples:()=>1,textureNumLayers:()=>1,textureStore:()=>0};function j_(t,e,n,i="f32"){return Y(e)&&Y(n)?e.map((s,a)=>ui(t,s,n[a],i)):Y(e)?e.map(s=>ui(t,s,n,i)):Y(n)?n.map(s=>ui(t,e,s,i)):ui(t,e,n,i)}function Gr(t,e,n,i){switch(t){case"<":return e<n;case">":return e>n;case"<=":return e<=n;case">=":return e>=n;case"==":return i?Math.fround(e)===Math.fround(n):e===n;case"!=":return i?Math.fround(e)!==Math.fround(n):e!==n}}function H_(t,e,n,i){return Y(e)&&Y(n)?e.map((s,a)=>Gr(t,s,n[a],i)):Gr(t,e,n,i)}function K_(t,e,n){const i=e,s=n;return t.map((a,r)=>a?i[r]:s[r])}const Q_=t=>new Error(`typeshade/cpu: ${t}() waits for the other invocations of the workgroup, which a direct call has none of; run the entry with dispatch(name, workgroups)`),Vt=256,zd=64;function Y_(t,e,n){if(t.length===0)return;let i=Nr(t,e,n);for(;i.length>1;)i=Nr(i,e,n);return i[0]}function Nr(t,e,n){const i=[],s=new Array(Vt);for(let a=0;a<t.length;a+=Vt){for(let r=0;r<Vt;r++)s[r]=a+r<t.length?t[a+r]:n();for(let r=Vt>>1;r>0;r>>=1)for(let o=0;o<r;o++)s[o]=e(s[o],s[o+r]);i.push(s[0])}return i}function Ed(t,e){if(e==="bool")return t==="&";if(e==="f32"&&(t==="min"||t==="max"))return t==="min"?Wn:-Wn;const n=e==="f32"||e==="f64"||e==="f16";switch(t){case"+":return n?-0:0;case"*":return 1;case"|":case"^":return 0;case"&":return e==="u32"?4294967295:-1;case"min":return n?1/0:e==="u32"?4294967295:2147483647;case"max":return n?-1/0:e==="u32"?0:-2147483648}}const Wr=/^(0|[1-9]\d*)$/;class q_{constructor(e,n){this.arrays=e,this.f32=n,this.part=e.map(()=>new Map),this.bags=e.map(()=>new Map),this.views=e.map((i,s)=>this.viewOf(i,s))}arrays;f32;part;bags;views;iter=0;get contributions(){let e=0;for(const n of this.bags)for(const i of n.values())e+=i.pos.length;return e}view(e){return this.views[e]}real(e){return this.arrays[e]}viewOf(e,n){return new Proxy(e,{get:(i,s)=>typeof s=="string"&&Wr.test(s)?this.get(n,Number(s)):Reflect.get(i,s),set:(i,s,a)=>(typeof s=="string"&&Wr.test(s)?this.put(n,Number(s),a):Reflect.set(i,s,a),!0)})}get(e,n){return this.part[e].get(n)??-0}put(e,n,i){this.part[e].set(n,i)}end(){this.arrays.forEach((e,n)=>{for(const[i,s]of this.part[n]){let a=this.bags[n].get(i);a===void 0&&this.bags[n].set(i,a={pos:[],val:[]}),a.pos.push(this.iter),a.val.push(s)}this.part[n].clear()}),this.iter++}finish(){this.arrays.forEach((e,n)=>{for(const[i,s]of this.bags[n]){const a=J_(s,this.iter,this.f32);e[i]=this.f32?Math.fround(e[i]+a):e[i]+a}this.bags[n].clear()})}}const vn=new Array(Vt);function J_(t,e,n){let i=t.pos,s=t.val,a=e;do{const r=[],o=[];for(let c=0;c<i.length;){const l=Math.floor(i[c]/Vt);for(vn.fill(void 0);c<i.length&&Math.floor(i[c]/Vt)===l;c++)vn[i[c]-l*Vt]=s[c];for(let u=Vt>>1;u>0;u>>=1)for(let p=0;p<u;p++){const _=vn[p+u];if(_===void 0)continue;const d=vn[p];vn[p]=d===void 0?_:n?Math.fround(d+_):d+_}const f=vn[0];f!==void 0&&(r.push(l),o.push(f))}i=r,s=o,a=Math.ceil(a/Vt)}while(a>1);return s[0]}function X_(t){return new Proxy([],{get:(e,n,i)=>typeof n=="string"&&/^\d+$/.test(n)?bn(t):Reflect.get(e,n,i)})}function Nc(t){return{applyBin:j_,matVec:F_,matMul:O_,matVecShaped:Oc,matMulShaped:Rc,vecMatShaped:B_,matColumn:R_,matTransposeShaped:Dc,setMatColumn:D_,B:$c,L:va,bindings:{},overrides:t?.overrides??{},vars:{},F:{},splat:(e,n)=>new Array(e).fill(n),swiz:(e,n)=>n.map(i=>e[i]),negVec:e=>e.map(n=>-n),wrap:G_,cmpVec:H_,bit:(e,n,i)=>on(e,i,n),selVec:K_,u32Sat:Lc,i32Sat:Uc,atomicAt:(e,n,i,s,a,r)=>{const o=n,c=Dr(e,o[i],s,a,r);return e!=="atomicLoad"&&(o[i]=c.next),c.result},atomicRef:(e,n,i,s,a,r)=>{const o=Dr(e,n(),s,a,r);return e!=="atomicLoad"&&i(o.next),o.result},barrier:e=>{throw Q_(e)},clone:bn,absent:X_,inout:S_,cvt:Gc,cvtVec:N_,tree:Y_,scatter:(e,n)=>new q_(e,n),intDiv:ha,intRem:ma,gpuStub:(e,...n)=>{const i=Ku(e,n);if(i!==void 0)return i;if(!(t?.gpuStubs??!1))throw new Error(`typeshade/cpu: '${e}' is not supported yet on the CPU tier (Rule 8.24); pass compileModule(m, { gpuStubs: true }) to accept placeholder values (X-GIS #763 O3)`);return W_[e](...n)},invocation:void 0,console(e,n,i,s,a){t?.consoleSink?.({method:e,args:rl(n,s,a),span:typeof i=="string"?JSON.parse(i):i,...this.invocation!==void 0?{invocation:[...this.invocation]}:{}})}}}const Wc={i32:[-2147483648,2147483647],u32:[0,4294967295]};function jc(t,e){if(typeof e!="number")return`got ${Lt(e)}`;if(t==="f32"||t==="f64")return;const[n,i]=Wc[t];if(!Number.isInteger(e)||e<n||e>i)return`got ${e}, which is not a whole number in the ${t} range`}function Lt(t){return t===null?"null":Array.isArray(t)?`an array of length ${t.length}`:ArrayBuffer.isView(t)?`a ${t.constructor.name}`:typeof t=="object"?"an object":typeof t=="string"?`the string ${JSON.stringify(t)}`:`${typeof t} ${String(t)}`}function jr(t,e){if(typeof t!="object"||t===null||typeof t.length!="number")return`got ${Lt(t)}`;const n=t;return n.length!==e?Array.isArray(t)?`got ${Lt(t)}`:`got ${Lt(t)} of length ${n.length}`:n}class st{constructor(e,n){this.path=e,this.problem=n}path;problem}function Z_(t,e,n,i){const s=new Array(e);if(n==="f32")for(let a=0;a<e;a++){const r=t[a];if(typeof r!="number")throw new st(`${i}[${a}]`,`got ${Lt(r)}`);s[a]=Math.fround(r)}else if(n==="bool")for(let a=0;a<e;a++){const r=t[a];if(typeof r!="boolean")throw new st(`${i}[${a}]`,`got ${Lt(r)}`);s[a]=r}else for(let a=0;a<e;a++){const r=t[a],o=jc(n,r);if(o!==void 0)throw new st(`${i}[${a}]`,o);s[a]=r}return s}function ki(t,e,n){switch(t.k){case"num":{const i=jc(t.t,e);if(i!==void 0)throw new st(n,i);return t.t==="f32"?Math.fround(e):e}case"bool":if(typeof e!="boolean")throw new st(n,`got ${Lt(e)}`);return e;case"key":{const i=typeof e=="string"?t.m.indexOf(e):-1;if(i<0)throw new st(n,`got ${Lt(e)}, which is not one of ${t.s}`);return i}case"void":throw new st(n,"void takes no value");case"vec":case"mat":{const i=t.k==="vec"?t.n:t.c*t.r,s=jr(e,i);if(typeof s=="string")throw new st(n,s);return Z_(s,i,t.e,n)}case"arr":{const i=jr(e,t.n);if(typeof i=="string")throw new st(n,i);const s=[];for(let a=0;a<t.n;a++)s.push(ki(t.e,i[a],`${n}[${a}]`));return s}case"rec":{if(typeof e!="object"||e===null||Array.isArray(e))throw new st(n,`got ${Lt(e)}`);const i=e,s=Object.keys(i).find(r=>!t.m.includes(r));if(s!==void 0)throw new st(`${n}.${s}`,`the key is none of ${t.m.map(r=>JSON.stringify(r)).join(" | ")}`);const a=[];for(const r of t.m){if(!(r in i))throw new st(`${n}.${r}`,"the key is missing");a.push(ki(t.e,i[r],`${n}.${r}`))}return a}case"struct":{if(typeof e!="object"||e===null||Array.isArray(e))throw new st(n,`got ${Lt(e)}`);const i=e,s={};for(const[a,r]of t.f){if(!(a in i))throw new st(`${n}.${a}`,vo(a));s[_n(a)]=ki(r,i[a],`${n}.${a}`)}return s}}}function ep(t,e){if(t==="bool")return typeof e=="boolean";if(typeof e!="number")return!1;if(t==="f32"||t==="f64")return!0;const[n,i]=Wc[t];return Number.isInteger(e)&&e>=n&&e<=i}function tp(t,e){switch(t.k){case"num":return t.t==="f32"?typeof e=="number"?Math.fround(e):void 0:ep(t.t,e)?e:void 0;case"bool":return typeof e=="boolean"?e:void 0;default:return}}function np(t){if(!(typeof t!="object"||t===null))for(const e of sa){const n=e(t);if(n!==void 0)return n}}function ip(t,e,n,i){const s=`${t}(): parameter "${e}" (${n.s}) takes no ${i} here; pass plain data`;return n.k==="mat"&&n.e==="f64"?`${s}: a matrix of f64 takes plain data only (change 0138, Amendment A13, Q12).`:`${s} (change 0138, R2; Amendment A10, Q-C).`}function Hr(t,e,n,i){const s=tp(n,i);if(s!==void 0)return s;try{return ki(n,i,"")}catch(a){if(!(a instanceof st))throw a;const r=np(i);if(r!==void 0)throw new TypeError(ip(t,e,n,r));const o=a.path===""?"":`at ${a.path}, `;throw new TypeError(`${t}(): parameter "${e}" (${n.s}): ${o}${a.problem}.`)}}function bi(t,e){switch(t.k){case"num":case"bool":return e;case"key":return t.m[e];case"void":return;case"vec":case"mat":{if(!Array.isArray(e))return Array.from(e);const n=new Array(e.length);for(let i=0;i<e.length;i++)n[i]=e[i];return n}case"arr":return Array.from(e,n=>bi(t.e,n));case"rec":{const n=e,i={};return t.m.forEach((s,a)=>i[s]=bi(t.e,n[a])),i}case"struct":{const n=e,i={};for(const[s,a]of t.f)i[s]=bi(a,n[_n(s)]);return i}}}function Vi(t,e,n){switch(t.k){case"arr":return Array.from(e,i=>Vi(t.e,i,n));case"rec":{const i=e,s={};return t.m.forEach((a,r)=>s[a]=Vi(t.e,i[r],n)),s}case"struct":{const i=n.get(t.s),s=i===void 0?{}:Object.create(i);return Hs(s,t,e,n),s}default:return bi(t,e)}}function Hs(t,e,n,i){if(e.k!=="struct")return;const s=n,a=t;for(const[r,o]of e.f)a[r]=Vi(o,s[_n(r)],i)}function Hc(t,e,n,i,s){sp(n.n,n.p.length,s.length);const a=[];n.o!==void 0&&n.c===void 0&&a.push(Hr(n.n,"this",n.o,i));for(let o=0;o<n.p.length;o++){const[c,l]=n.p[o];a.push(Hr(n.n,c,l,s[o]))}t.F.$initPrivates?.();const r=n.fn===void 0?n.z:t.F[n.fn](...a);if(n.c!==void 0){Hs(i,n.o,r,e);return}return n.w!==void 0&&Hs(i,n.o,t.$.inout.values[0],e),n.s!==void 0?i:n.r===void 0?void 0:Vi(n.r,r,e)}function sp(t,e,n){if(n!==e)throw new TypeError(`${t}() takes ${e} argument${e===1?"":"s"}; got ${n}.`)}function Kc(t){qs(t,"CPU")}const ap={schema:4,compiler:"0.1.0",wgsl:`const N: u32 = 256u;
const HALF: u32 = 128u;
const PI: f32 = 3.14159265358979;
const GRAVITY: f32 = 9.81;
const CASCADES: u32 = 3u;

struct Cascade {
  length: f32,
  kLow: f32,
  kHigh: f32,
  choppy: f32,
}

struct Params {
  time: f32,
  dt: f32,
  wind: f32,
  windAngle: f32,
  fetch: f32,
  depth: f32,
  peakEnhancement: f32,
  foamThreshold: f32,
  foamGain: f32,
  activeDecay: f32,
  residualDecay: f32,
  foamSize: f32,
  single: vec4<f32>,
  @align(16) cascades: array<Cascade, 3>,
}

var<workgroup> tile: array<vec2<f32>, 256>;

@group(0) @binding(0) var<uniform> P: Params;
@group(0) @binding(1) var<storage, read_write> h0: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read_write> spec: array<vec2<f32>>;
@group(0) @binding(3) var disp: texture_storage_2d_array<rgba16float, write>;
@group(0) @binding(4) var slope: texture_storage_2d_array<rgba16float, write>;
@group(0) @binding(5) var foamPrev: texture_2d<f32>;
@group(0) @binding(6) var foamNext: texture_storage_2d<rgba16float, write>;
@group(0) @binding(7) var dispIn: texture_2d_array<f32>;
@group(0) @binding(8) var slopeIn: texture_2d_array<f32>;
@group(0) @binding(9) var wrap: sampler;

fn cmul(a: vec2<f32>, b: vec2<f32>) -> vec2<f32> {
  return vec2<f32>(((a.x * b.x) - (a.y * b.y)), ((a.x * b.y) + (a.y * b.x)));
}

fn hash32(x: u32) -> u32 {
  let a = ((x ^ (x >> 16u)) * 2246822519u);
  let b = ((a ^ (a >> 13u)) * 3266489917u);
  return (b ^ (b >> 16u));
}

fn unit(h: u32) -> f32 {
  return ((f32((h >> 8u)) + 0.5) * 5.960464477539063e-8);
}

fn omegaOf(kl: f32) -> f32 {
  return sqrt(((GRAVITY * kl) * tanh(min((kl * P.depth), 20.0))));
}

fn wavevector(x: u32, y: u32, c: u32) -> vec2<f32> {
  let dk = ((2.0 * PI) / P.cascades[c].length);
  return vec2<f32>(((f32(x) - 128.0) * dk), ((f32(y) - 128.0) * dk));
}

fn h0At(x: u32, y: u32, c: u32) -> vec2<f32> {
  let seed = (((((c * N) + y) * N) + x) + 1u);
  let _i0_u1 = unit(hash32(seed));
  let _i0_u2 = unit(hash32((seed ^ 2654435769u)));
  let _i0_r = sqrt((-2.0 * log(_i0_u1)));
  let _cse0 = (2.0 * PI);
  let _lc0 = (_cse0 * _i0_u2);
  let _i0ret = vec2<f32>((_i0_r * cos(_lc0)), (_i0_r * sin(_lc0)));
  let _i4a0 = wavevector(x, y, c);
  var _i4ret: f32;
  let _i4_kl = length(_i4a0);
  let _i4_len = P.cascades[c].length;
  if ((((_i4_kl < P.cascades[c].kLow) || (_i4_kl >= P.cascades[c].kHigh)) || (_i4_kl < 0.00001))) {
    _i4ret = 0.0;
  } else {
    let _gv0 = omegaOf(_i4_kl);
    let _i4_u = P.wind;
    let _i4_alpha = (0.076 * pow(((_i4_u * _i4_u) / (P.fetch * GRAVITY)), 0.22));
    let _i4_wp = (22.0 * pow(((GRAVITY * GRAVITY) / (_i4_u * P.fetch)), 0.3333333333333333));
    let _i4_sigma = select(0.09, 0.07, (_gv0 <= _i4_wp));
    let _lc1 = (_gv0 - _i4_wp);
    let _i4_r = exp(((-(_lc1 * _lc1)) / ((((2.0 * _i4_sigma) * _i4_sigma) * _i4_wp) * _i4_wp)));
    let _gv1 = min((_i4_kl * P.depth), 20.0);
    let _gv2 = tanh(_gv1);
    let _lc2 = (2.0 * _gv1);
    let _gv3 = (_gv2 * _gv2);
    let _i4_ret = (_gv3 / (1.0 + (_lc2 / sinh(_lc2))));
    let _i4_s = ((((((_i4_alpha * GRAVITY) * GRAVITY) / pow(_gv0, 5.0)) * exp((-1.25 * pow((_i4_wp / _gv0), 4.0)))) * pow(P.peakEnhancement, _i4_r)) * _i4_ret);
    let _i4_a0 = (_gv0 / _i4_wp);
    let _i4_a1 = (atan2(_i4a0.y, _i4a0.x) - P.windAngle);
    let _i4_high = pow(10.0, (-0.4 + (0.8393 * exp((-0.567 * log((_i4_a0 * _i4_a0)))))));
    let _i4_beta = select(select(_i4_high, (2.28 * pow(_i4_a0, -1.3)), (_i4_a0 < 1.6)), (2.61 * pow(_i4_a0, 1.3)), (_i4_a0 < 0.95));
    let _i4_wrapped = (_i4_a1 - (_cse0 * floor(((_i4_a1 / _cse0) + 0.5))));
    let _i4_c = cosh(min((_i4_beta * abs(_i4_wrapped)), 30.0));
    let _i4_ret_ = (_i4_beta / (((2.0 * tanh((_i4_beta * PI))) * _i4_c) * _i4_c));
    let _i4_dk = (_cse0 / _i4_len);
    let _i4_ret__ = ((GRAVITY * (_gv2 + (_gv1 * (1.0 - _gv3)))) / (2.0 * _gv0));
    _i4ret = ((0.5 * sqrt(((_i4_s * _i4_ret_) * (_i4_ret__ / _i4_kl)))) * _i4_dk);
  }
  return (_i0ret * _i4ret);
}

@compute @workgroup_size(8, 8)
fn initSpectrum(@builtin(global_invocation_id) gid: vec3<u32>) {
  let x = gid.x;
  let y = gid.y;
  let c = gid.z;
  let _cse0 = vec4<f32>(0.0, 0.0, 0.0, 0.0);
  var v: vec4<f32> = _cse0;
  if (((x > 0u) && (y > 0u))) {
    let a = h0At(x, y, c);
    let b = h0At((N - x), (N - y), c);
    v = vec4<f32>(a.x, a.y, b.x, (-b.y));
  }
  if ((P.single.w > 0.0)) {
    let hit = (((c == 0u) && (f32(x) == P.single.x)) && (f32(y) == P.single.y));
    v = select(_cse0, vec4<f32>(P.single.z, 0.0, 0.0, 0.0), hit);
  }
  h0[((((c * N) + y) * N) + x)] = v;
}

@compute @workgroup_size(8, 8)
fn evolve(@builtin(global_invocation_id) gid: vec3<u32>) {
  let x = gid.x;
  let y = gid.y;
  let c = gid.z;
  let idx = ((((c * N) + y) * N) + x);
  let k = wavevector(x, y, c);
  let kl = max(length(k), 0.00001);
  let phase = ((-omegaOf(kl)) * P.time);
  let e = vec2<f32>(cos(phase), sin(phase));
  let seed = h0[idx];
  let hk = (cmul(seed.xy, e) + cmul(seed.zw, vec2<f32>(e.x, (-e.y))));
  let orbit = (1.0 / max(tanh(min((kl * P.depth), 20.0)), 0.05));
  let nx = ((k.x / kl) * orbit);
  let nz = ((k.y / kl) * orbit);
  let _gv0 = vec2<f32>((-hk.y), hk.x);
  let sDx = (_gv0 * (-nx));
  let sDz = (_gv0 * (-nz));
  let sSx = (_gv0 * k.x);
  let sSz = (_gv0 * k.y);
  let sDxx = (hk * (k.x * nx));
  let sDzz = (hk * (k.y * nz));
  let sDxz = (hk * (k.x * nz));
  let plane = (N * N);
  spec[((((c * 4u) * plane) + (y * N)) + x)] = (hk + vec2<f32>((-sDx.y), sDx.x));
  spec[(((((c * 4u) + 1u) * plane) + (y * N)) + x)] = (sDz + vec2<f32>((-sSx.y), sSx.x));
  spec[(((((c * 4u) + 2u) * plane) + (y * N)) + x)] = (sSz + vec2<f32>((-sDxx.y), sDxx.x));
  spec[(((((c * 4u) + 3u) * plane) + (y * N)) + x)] = (sDzz + vec2<f32>((-sDxz.y), sDxz.x));
}

fn fftLine(base: u32, stride: u32, t: u32) {
  tile[(reverseBits(t) >> 24u)] = spec[(base + (t * stride))];
  let _u1_i = (t + HALF);
  tile[(reverseBits(_u1_i) >> 24u)] = spec[(base + (_u1_i * stride))];
  workgroupBarrier();
  for (var s: u32 = 0u; (s < 8u); s = (s + 1u)) {
    let half = (1u << s);
    let pos = (t & (half - 1u));
    let i0 = (((t >> s) << (s + 1u)) + pos);
    let i1 = (i0 + half);
    let ang = ((PI * f32(pos)) / f32(half));
    let w = vec2<f32>(cos(ang), sin(ang));
    let a = tile[i0];
    let b = cmul(tile[i1], w);
    tile[i0] = (a + b);
    tile[i1] = (a - b);
    workgroupBarrier();
  }
  spec[(base + (t * stride))] = tile[t];
  let _u3_i_1 = (t + HALF);
  spec[(base + (_u3_i_1 * stride))] = tile[_u3_i_1];
}

@compute @workgroup_size(128)
fn fftRows(@builtin(local_invocation_id) lid: vec3<u32>, @builtin(workgroup_id) wid: vec3<u32>) {
  fftLine((((((wid.z * 4u) + wid.y) * N) + wid.x) * N), 1u, lid.x);
}

@compute @workgroup_size(128)
fn fftColumns(@builtin(local_invocation_id) lid: vec3<u32>, @builtin(workgroup_id) wid: vec3<u32>) {
  fftLine((((((wid.z * 4u) + wid.y) * N) * N) + wid.x), N, lid.x);
}

@compute @workgroup_size(8, 8)
fn resolve(@builtin(global_invocation_id) gid: vec3<u32>) {
  let x = gid.x;
  let y = gid.y;
  let c = gid.z;
  let plane = (N * N);
  let at = ((y * N) + x);
  let f0 = spec[(((c * 4u) * plane) + at)];
  let f1 = spec[((((c * 4u) + 1u) * plane) + at)];
  let f2 = spec[((((c * 4u) + 2u) * plane) + at)];
  let f3 = spec[((((c * 4u) + 3u) * plane) + at)];
  let sgn = select(1.0, -1.0, (((x + y) & 1u) == 1u));
  let lam = (-P.cascades[c].choppy);
  let height = (f0.x * sgn);
  let dx = ((f0.y * sgn) * lam);
  let dz = ((f1.x * sgn) * lam);
  let sx = (f1.y * sgn);
  let sz = (f2.x * sgn);
  let dxx = ((f2.y * sgn) * lam);
  let dzz = ((f3.x * sgn) * lam);
  let dxz = ((f3.y * sgn) * lam);
  textureStore(disp, vec2<u32>(x, y), c, vec4<f32>(dx, height, dz, dxz));
  textureStore(slope, vec2<u32>(x, y), c, vec4<f32>(sx, sz, dxx, dzz));
}

@compute @workgroup_size(8, 8)
fn foam(@builtin(global_invocation_id) gid: vec3<u32>) {
  let at = vec2<u32>(gid.xy);
  let size = f32(textureDimensions(foamPrev).x);
  let label = (((vec2<f32>(f32(gid.x), f32(gid.y)) + 0.5) / size) * P.foamSize);
  var dxx: f32 = 0.0;
  var dzz: f32 = 0.0;
  var dxz: f32 = 0.0;
  for (var c: u32 = 0u; (c < 3u); c = (c + 1u)) {
    let uv = (label / P.cascades[c].length);
    let s = textureSampleLevel(slopeIn, wrap, uv, c, 0.0);
    dxx += s.z;
    dzz += s.w;
    dxz += textureSampleLevel(dispIn, wrap, uv, c, 0.0).w;
  }
  let jacobian = (((1.0 + dxx) * (1.0 + dzz)) - (dxz * dxz));
  let here = ((vec2<f32>(f32(gid.x), f32(gid.y)) + 0.5) / size);
  let h = (0.75 / size);
  let _lc0 = (-h);
  let spread = ((((textureSampleLevel(foamPrev, wrap, (here + vec2<f32>(h, h)), 0.0) + textureSampleLevel(foamPrev, wrap, (here + vec2<f32>(_lc0, h)), 0.0)) + textureSampleLevel(foamPrev, wrap, (here + vec2<f32>(h, _lc0)), 0.0)) + textureSampleLevel(foamPrev, wrap, (here + vec2<f32>(_lc0, _lc0)), 0.0)) * 0.25);
  let prev = mix(textureLoad(foamPrev, at, 0u), spread, 0.12);
  let breaking = clamp(((P.foamThreshold - jacobian) * P.foamGain), 0.0, 1.0);
  let active_ = max((prev.x * exp(((-P.dt) / P.activeDecay))), breaking);
  let residual = max((prev.y * exp(((-P.dt) / P.residualDecay))), breaking);
  textureStore(foamNext, at, vec4<f32>(active_, residual, jacobian, breaking));
}
`,bindings:[{name:"P",emitted:"P",emittedGlsl:"P",space:"uniform",group:0,binding:0,type:"struct:Params",resource:{resourceKind:"uniform-buffer",structName:"Params",structEmitted:"Params"},stages:["compute"],rule:"std140",layout:{kind:"struct",size:112,fields:[{name:"time",offset:0,layout:{kind:"scalar",type:"f32"}},{name:"dt",offset:4,layout:{kind:"scalar",type:"f32"}},{name:"wind",offset:8,layout:{kind:"scalar",type:"f32"}},{name:"windAngle",offset:12,layout:{kind:"scalar",type:"f32"}},{name:"fetch",offset:16,layout:{kind:"scalar",type:"f32"}},{name:"depth",offset:20,layout:{kind:"scalar",type:"f32"}},{name:"peakEnhancement",offset:24,layout:{kind:"scalar",type:"f32"}},{name:"foamThreshold",offset:28,layout:{kind:"scalar",type:"f32"}},{name:"foamGain",offset:32,layout:{kind:"scalar",type:"f32"}},{name:"activeDecay",offset:36,layout:{kind:"scalar",type:"f32"}},{name:"residualDecay",offset:40,layout:{kind:"scalar",type:"f32"}},{name:"foamSize",offset:44,layout:{kind:"scalar",type:"f32"}},{name:"single",offset:48,layout:{kind:"vector",size:4,type:"f32"}},{name:"cascades",offset:64,layout:{kind:"array",length:3,stride:16,element:{kind:"struct",size:16,fields:[{name:"length",offset:0,layout:{kind:"scalar",type:"f32"}},{name:"kLow",offset:4,layout:{kind:"scalar",type:"f32"}},{name:"kHigh",offset:8,layout:{kind:"scalar",type:"f32"}},{name:"choppy",offset:12,layout:{kind:"scalar",type:"f32"}}]}}}]}},{name:"h0",emitted:"h0",emittedGlsl:"h0",space:"storage",group:0,binding:1,access:"read_write",type:"array<vec4<f32>>",resource:{resourceKind:"storage-buffer",glslDataTexture:"r32f"},stages:["compute"],rule:"std430",layout:{kind:"array",length:null,stride:16,element:{kind:"vector",size:4,type:"f32"}}},{name:"spec",emitted:"spec",emittedGlsl:"spec",space:"storage",group:0,binding:2,access:"read_write",type:"array<vec2<f32>>",resource:{resourceKind:"storage-buffer",glslDataTexture:"r32f"},stages:["compute"],rule:"std430",layout:{kind:"array",length:null,stride:8,element:{kind:"vector",size:2,type:"f32"}}},{name:"disp",emitted:"disp",emittedGlsl:"disp",space:"uniform",group:0,binding:3,type:"texture_storage_2d_array<rgba16float, write>",resource:{resourceKind:"storage-texture",textureDim:"2d-array",storageFormat:"rgba16float",storageAccess:"write-only"},stages:["compute"]},{name:"slope",emitted:"slope",emittedGlsl:"slope",space:"uniform",group:0,binding:4,type:"texture_storage_2d_array<rgba16float, write>",resource:{resourceKind:"storage-texture",textureDim:"2d-array",storageFormat:"rgba16float",storageAccess:"write-only"},stages:["compute"]},{name:"foamPrev",emitted:"foamPrev",emittedGlsl:"foamPrev",space:"uniform",group:0,binding:5,type:"texture_2d<f32>",resource:{resourceKind:"texture",textureDim:"2d",textureElem:"f32",sampleType:"float"},stages:["compute"]},{name:"foamNext",emitted:"foamNext",emittedGlsl:"foamNext",space:"uniform",group:0,binding:6,type:"texture_storage_2d<rgba16float, write>",resource:{resourceKind:"storage-texture",textureDim:"2d",storageFormat:"rgba16float",storageAccess:"write-only"},stages:["compute"]},{name:"dispIn",emitted:"dispIn",emittedGlsl:"dispIn",space:"uniform",group:0,binding:7,type:"texture_2d_array<f32>",resource:{resourceKind:"texture",textureDim:"2d-array",textureElem:"f32",sampleType:"float"},stages:["compute"]},{name:"slopeIn",emitted:"slopeIn",emittedGlsl:"slopeIn",space:"uniform",group:0,binding:8,type:"texture_2d_array<f32>",resource:{resourceKind:"texture",textureDim:"2d-array",textureElem:"f32",sampleType:"float"},stages:["compute"]},{name:"wrap",emitted:"wrap",space:"uniform",group:0,binding:9,type:"sampler",resource:{resourceKind:"sampler"},stages:["compute"]}],entries:[{name:"initSpectrum",emitted:"initSpectrum",stage:"compute",workgroupSize:[8,8,1],inputs:[{name:"gid",emitted:"gid",type:"vec3<u32>",builtin:"global_invocation_id"}],outputs:[],bindings:[{name:"P",writes:!1},{name:"h0",writes:!0}],line:{file:"/tmp/ts-new/scratch/ocean/src/sim.shade.ts",line:123}},{name:"evolve",emitted:"evolve",stage:"compute",workgroupSize:[8,8,1],inputs:[{name:"gid",emitted:"gid",type:"vec3<u32>",builtin:"global_invocation_id"}],outputs:[],bindings:[{name:"P",writes:!1},{name:"h0",writes:!1},{name:"spec",writes:!0}],line:{file:"/tmp/ts-new/scratch/ocean/src/sim.shade.ts",line:145}},{name:"fftRows",emitted:"fftRows",stage:"compute",workgroupSize:[128,1,1],inputs:[{name:"lid",emitted:"lid",type:"vec3<u32>",builtin:"local_invocation_id"},{name:"wid",emitted:"wid",type:"vec3<u32>",builtin:"workgroup_id"}],outputs:[],bindings:[{name:"spec",writes:!0}],line:{file:"/tmp/ts-new/scratch/ocean/src/sim.shade.ts",line:199}},{name:"fftColumns",emitted:"fftColumns",stage:"compute",workgroupSize:[128,1,1],inputs:[{name:"lid",emitted:"lid",type:"vec3<u32>",builtin:"local_invocation_id"},{name:"wid",emitted:"wid",type:"vec3<u32>",builtin:"workgroup_id"}],outputs:[],bindings:[{name:"spec",writes:!0}],line:{file:"/tmp/ts-new/scratch/ocean/src/sim.shade.ts",line:207}},{name:"resolve",emitted:"resolve",stage:"compute",workgroupSize:[8,8,1],inputs:[{name:"gid",emitted:"gid",type:"vec3<u32>",builtin:"global_invocation_id"}],outputs:[],bindings:[{name:"P",writes:!1},{name:"spec",writes:!1},{name:"disp",writes:!0},{name:"slope",writes:!0}],line:{file:"/tmp/ts-new/scratch/ocean/src/sim.shade.ts",line:215}},{name:"foam",emitted:"foam",stage:"compute",workgroupSize:[8,8,1],inputs:[{name:"gid",emitted:"gid",type:"vec3<u32>",builtin:"global_invocation_id"}],outputs:[],bindings:[{name:"P",writes:!1},{name:"foamPrev",writes:!1},{name:"foamNext",writes:!0},{name:"dispIn",writes:!1},{name:"slopeIn",writes:!1},{name:"wrap",writes:!1}],line:{file:"/tmp/ts-new/scratch/ocean/src/sim.shade.ts",line:240}}],structs:[{name:"Cascade",emitted:"Cascade",fields:[{name:"length",emitted:"length",type:"f32"},{name:"kLow",emitted:"kLow",type:"f32"},{name:"kHigh",emitted:"kHigh",type:"f32"},{name:"choppy",emitted:"choppy",type:"f32"}],uniform:{name:"Cascade",emitted:"Cascade",size:16,align:16,fields:[{name:"length",emitted:"length",type:"f32",offset:0,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"kLow",emitted:"kLow",type:"f32",offset:4,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"kHigh",emitted:"kHigh",type:"f32",offset:8,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"choppy",emitted:"choppy",type:"f32",offset:12,align:4,size:4,shape:{kind:"scalar",type:"f32"}}]},storage:{name:"Cascade",emitted:"Cascade",size:16,align:4,fields:[{name:"length",emitted:"length",type:"f32",offset:0,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"kLow",emitted:"kLow",type:"f32",offset:4,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"kHigh",emitted:"kHigh",type:"f32",offset:8,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"choppy",emitted:"choppy",type:"f32",offset:12,align:4,size:4,shape:{kind:"scalar",type:"f32"}}]}},{name:"Params",emitted:"Params",fields:[{name:"time",emitted:"time",type:"f32"},{name:"dt",emitted:"dt",type:"f32"},{name:"wind",emitted:"wind",type:"f32"},{name:"windAngle",emitted:"windAngle",type:"f32"},{name:"fetch",emitted:"fetch",type:"f32"},{name:"depth",emitted:"depth",type:"f32"},{name:"peakEnhancement",emitted:"peakEnhancement",type:"f32"},{name:"foamThreshold",emitted:"foamThreshold",type:"f32"},{name:"foamGain",emitted:"foamGain",type:"f32"},{name:"activeDecay",emitted:"activeDecay",type:"f32"},{name:"residualDecay",emitted:"residualDecay",type:"f32"},{name:"foamSize",emitted:"foamSize",type:"f32"},{name:"single",emitted:"single",type:"vec4<f32>"},{name:"cascades",emitted:"cascades",type:"array<struct:Cascade,3>"}],uniform:{name:"Params",emitted:"Params",size:112,align:16,fields:[{name:"time",emitted:"time",type:"f32",offset:0,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"dt",emitted:"dt",type:"f32",offset:4,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"wind",emitted:"wind",type:"f32",offset:8,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"windAngle",emitted:"windAngle",type:"f32",offset:12,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"fetch",emitted:"fetch",type:"f32",offset:16,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"depth",emitted:"depth",type:"f32",offset:20,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"peakEnhancement",emitted:"peakEnhancement",type:"f32",offset:24,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"foamThreshold",emitted:"foamThreshold",type:"f32",offset:28,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"foamGain",emitted:"foamGain",type:"f32",offset:32,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"activeDecay",emitted:"activeDecay",type:"f32",offset:36,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"residualDecay",emitted:"residualDecay",type:"f32",offset:40,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"foamSize",emitted:"foamSize",type:"f32",offset:44,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"single",emitted:"single",type:"vec4<f32>",offset:48,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"cascades",emitted:"cascades",type:"array<struct:Cascade,3>",offset:64,align:16,size:48,shape:{kind:"array",element:{kind:"struct",name:"Cascade"},length:3,stride:16}}]},storage:{name:"Params",emitted:"Params",size:112,align:16,fields:[{name:"time",emitted:"time",type:"f32",offset:0,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"dt",emitted:"dt",type:"f32",offset:4,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"wind",emitted:"wind",type:"f32",offset:8,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"windAngle",emitted:"windAngle",type:"f32",offset:12,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"fetch",emitted:"fetch",type:"f32",offset:16,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"depth",emitted:"depth",type:"f32",offset:20,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"peakEnhancement",emitted:"peakEnhancement",type:"f32",offset:24,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"foamThreshold",emitted:"foamThreshold",type:"f32",offset:28,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"foamGain",emitted:"foamGain",type:"f32",offset:32,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"activeDecay",emitted:"activeDecay",type:"f32",offset:36,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"residualDecay",emitted:"residualDecay",type:"f32",offset:40,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"foamSize",emitted:"foamSize",type:"f32",offset:44,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"single",emitted:"single",type:"vec4<f32>",offset:48,align:16,size:16,shape:{kind:"vector",type:"f32",size:4}},{name:"cascades",emitted:"cascades",type:"array<struct:Cascade,3>",offset:64,align:4,size:48,shape:{kind:"array",element:{kind:"struct",name:"Cascade"},length:3,stride:16}}]}}],overrides:[],features:[],gl:{computes:{initSpectrum:{none:"backend 'glsl-es300' cannot emit this module — missing capabilities: storageTexture"},evolve:{none:"backend 'glsl-es300' cannot emit this module — missing capabilities: storageTexture"},fftRows:{none:"backend 'glsl-es300' cannot emit this module — missing capabilities: storageTexture"},fftColumns:{none:"backend 'glsl-es300' cannot emit this module — missing capabilities: storageTexture"},resolve:{none:"backend 'glsl-es300' cannot emit this module — missing capabilities: storageTexture"},foam:{none:"backend 'glsl-es300' cannot emit this module — missing capabilities: storageTexture"}}}},$e=8,Kr=t=>new Promise(e=>setTimeout(e,t));function Qc(t){return{budgetMs:t("budgetms",8),duty:Math.min(1,Math.max(.05,t("duty",.7))),maxSeconds:t("maxsec",60),tile:t("tile",64),hardMs:t("hardms",1e9)}}class Ks{constructor(e,n,i){this.width=e,this.height=n,this.options=i,this.tileW=Math.max($e,Math.round(i.tile/$e)*$e),this.tileH=this.tileW}width;height;options;started=performance.now();tileW;tileH;ceilingArea=1/0;calm=0;streak=0;batch=1;count=0;sum=0;max=0;over=0;halvings=0;growths=0;busy=0;slept=0;perPass=0;stopped=!1;aborted=!1;get timeUp(){return this.aborted||(performance.now()-this.started)/1e3>this.options.maxSeconds}async afterSubmit(e,n){this.count++,this.sum+=e,this.busy+=e,this.max=Math.max(this.max,e);const{budgetMs:i,duty:s}=this.options;if(e>i&&this.over++,e>this.options.hardMs&&(this.aborted=!0),n)if(this.streak=e>i?this.streak+1:0,(this.streak>=2||e>1.5*i)&&(this.tileW>$e||this.tileH>$e))this.streak=0,this.ceilingArea=this.tileW*this.tileH,this.tileW>=this.tileH?this.tileW=Math.max($e,Math.floor(this.tileW/2/$e)*$e):this.tileH=Math.max($e,Math.floor(this.tileH/2/$e)*$e),this.halvings++,this.calm=0;else if(e<i*.6){this.calm++;const o=this.tileW<=this.tileH?[this.tileW*2,this.tileH]:[this.tileW,this.tileH*2];this.calm>=6&&o[0]*o[1]<this.ceilingArea&&o[0]<=this.width&&o[1]<=this.height?(this.tileW=o[0],this.tileH=o[1],this.growths++,this.calm=0):this.calm>=64&&(this.ceilingArea*=2,this.calm=0)}else this.calm=0;const a=Math.max(0,e*(1/s-1)),r=performance.now();await Kr(a),this.slept+=performance.now()-r}async submitTimed(e){const n=performance.now();await e.submit();const i=performance.now()-n;if(await this.afterSubmit(i,!1),this.aborted)throw new Error(`pacer: a submission took ${i.toFixed(1)} ms, above the hard limit ${this.options.hardMs} ms; run stopped`);return i}async timedCall(e){const n=performance.now();await e();const i=performance.now()-n;if(await this.afterSubmit(i,!1),this.aborted)throw new Error(`pacer: a submission took ${i.toFixed(1)} ms, above the hard limit ${this.options.hardMs} ms; run stopped`);return i}async steps(e,n){for(let i=0;i<e;i++){if(this.timeUp)return this.stopped=!0,!1;await this.submitTimed(n(i))}return!0}async pass(e){let n=0;for(let i=0;i<this.height;){const s=this.tileH;for(let a=0;a<this.width;){if(this.timeUp)return this.stopped=!0,!1;const r=Math.min(this.tileW,this.width-a),o=Math.min(s,this.height-i),c=r===this.tileW&&o===s,l=e({x:a,y:i,groupsX:Math.ceil(r/$e),groupsY:Math.ceil(o/$e)}),f=performance.now();await l.submit(),await this.afterSubmit(performance.now()-f,c),n++,a+=r}i+=s}return this.perPass=n,!0}async passBatched(e,n){const{budgetMs:i,duty:s}=this.options;let a=0,r,o=0;const c=async()=>{if(!r)return;const l=performance.now();await r.submit();const f=performance.now()-l;this.count++,this.sum+=f,this.busy+=f,this.max=Math.max(this.max,f),f>i&&this.over++,f>this.options.hardMs&&(this.aborted=!0),this.streak=f>i?this.streak+1:0,this.streak>=2||f>1.5*i?(this.streak=0,this.calm=0,this.batch>1?this.batch=Math.max(1,Math.floor(this.batch/2)):(this.tileW>$e||this.tileH>$e)&&(this.tileW=Math.max($e,Math.floor(this.tileW/2/$e)*$e),this.tileH=this.tileW,this.halvings++),this.halvings+=0):f<i*.6?(this.calm++,this.calm>=3&&(this.batch=Math.min(256,this.batch+Math.max(1,Math.floor(this.batch/4))),this.growths++,this.calm=0)):this.calm=0;const u=performance.now();await Kr(Math.max(0,f*(1/s-1))),this.slept+=performance.now()-u,r=void 0,o=0};for(let l=0;l<this.height;l+=this.tileH)for(let f=0;f<this.width;f+=this.tileW){if(this.timeUp)return this.stopped=!0,await c(),!1;const u=Math.min(this.tileW,this.width-f),p=Math.min(this.tileH,this.height-l);r??=e(),n(r,{x:f,y:l,groupsX:Math.ceil(u/$e),groupsY:Math.ceil(p/$e)}),a++,o++,o>=this.batch&&await c()}return await c(),this.perPass=a,!0}stats(){return{submissions:this.count,meanMs:this.count?this.sum/this.count:0,maxMs:this.max,overBudget:this.over,halvings:this.halvings,growths:this.growths,finalTile:[this.tileW,this.tileH],tilesPerPass:this.perPass,tilesPerSubmission:this.batch,busyMs:this.busy,sleptMs:this.slept,wallMs:performance.now()-this.started,stoppedByTimeLimit:this.stopped,abortedOverHardLimit:this.aborted}}}const He=256,Et=3,rp={wind:10,windAngle:.6,fetch:1e5,depth:200,choppy:1,foamThreshold:.61,foamGain:20},op=9.81,$i=[397,97,17],Zn=[0,1.2,6,44],mi=1024,Yc=3.3,cp=3.53,lp=.6;function gs(t,e,n){return{time:e,dt:n,wind:t.wind,windAngle:t.windAngle,fetch:t.fetch,depth:t.depth,peakEnhancement:Yc,foamThreshold:t.foamThreshold,foamGain:t.foamGain,activeDecay:lp,residualDecay:cp,foamSize:$i[0],single:t.single??[0,0,0,0],cascades:$i.map((i,s)=>({length:i,kLow:Zn[s],kHigh:Zn[s+1],choppy:t.choppy}))}}const ut=512,Yn={cell:4,deanA:.125,foreshoreSlope:.04},fp={sand:[.46,.4,.3],wetFactor:.5,rock:[.2,.18,.16],rockSlope:.78,grass:[.075,.11,.045],grassLine:3.5,soil:[.2,.17,.12]},$t=9.81;function Aa(t){const e=$t*t.fetch/(t.wind*t.wind),n=3.5*$t/t.wind*e**-.33,i=.076*e**-.22;return{peakFrequency:n,peakPeriod:1/n,alpha:i}}function up(t){const{peakPeriod:e}=Aa(t),n=qc(t),i=$t*e*e/(2*Math.PI),s=Yn.foreshoreSlope,a=Math.sqrt(n*i),r=.35*s*a,o=Math.sqrt(n*i*(.563*s*s+.004)),c=n/.78;return{setup:r,swash:o,swashPeriod:Math.max(e,4)*2,surfWidth:(c/Yn.deanA)**1.5,deanA:Yn.deanA,filmRate:o/6,dampRate:o/600}}const Li=(t,e)=>Math.sqrt($t*t*Math.tanh(Math.min(t*e,20)));function Ui(t,e){const n=Math.min(t*e,20),i=Math.tanh(n);return $t*(i+n*(1-i*i))/(2*Li(t,e))}function _p(t,e){const n=Math.min(t*e,20),i=Math.tanh(n);return i*i/(1+2*n/Math.sinh(2*n))}function pp(t,e){const n=Li(e,t.depth),i=t.wind,s=.076*(i*i/(t.fetch*$t))**.22,a=22*($t*$t/(i*t.fetch))**(1/3),r=n<=a?.07:.09,o=Math.exp(-((n-a)**2)/(2*r*r*a*a));return{density:s*$t*$t/n**5*Math.exp(-1.25*(a/n)**4)*Yc**o*_p(e,t.depth)*Ui(e,t.depth),omega:n,peak:a}}function ga(t,e=2*Math.PI/$i[0],n=Zn[3]){let i=0,s=0;const a=4e4,r=Math.log(e),o=Math.log(n);for(let c=0;c<a;c++){const l=Math.exp(r+(c+.5)*(o-r)/a),f=l*((o-r)/a),u=pp(t,l).density;i+=u*f,s+=u*l*l*f}return{m0:i,mss:s}}function qc(t){return 4*Math.sqrt(ga(t).m0)}async function dp(t){const e=t.load(ap),[n,i,s,a,r,o]=await Promise.all([e.compute("initSpectrum"),e.compute("evolve"),e.compute("fftRows"),e.compute("fftColumns"),e.compute("resolve"),e.compute("foam")]),c=Ls(Et*He*He*4,"f32"),l=Ls(Et*4*He*He*2,"f32"),f=w=>t.texture({size:[He,He,Et],format:w,storage:!0}),u=f("rgba16float"),p=f("rgba16float"),_=[0,1].map(()=>t.texture({size:[mi,mi],format:"rgba16float",storage:!0})),d=t.sampler({filter:"linear",address:"repeat"}),x=[mi/8,mi/8,1];let b=0;const h=new Ks(1,1,{...Qc((w,k)=>Number(new URLSearchParams(location.search).get(w)??k)),maxSeconds:1e9});return{h0:c,spec:l,disp:u,slope:p,get foamTexture(){return _[b]},bake(w){const k=t.frame();return k.dispatch(n,{P:gs(w,0,0),h0:c},[He/8,He/8,Et]),k.submit()},async passes(w){const k=gs(w,1,.25),M=[He/8,He/8,Et],E=D=>()=>{const N=t.frame();return D(N),N.submit()};return{evolve:E(D=>D.dispatch(i,{P:k,h0:c,spec:l},M)),fftRows:E(D=>D.dispatch(s,{spec:l},[He,4,Et])),fftColumns:E(D=>D.dispatch(a,{spec:l},[He,4,Et])),resolve:E(D=>D.dispatch(r,{P:k,spec:l,disp:u,slope:p},M)),foam:E(D=>D.dispatch(o,{P:k,dispIn:u,slopeIn:p,wrap:d,foamPrev:_[b],foamNext:_[1-b]},x))}},async step(w,k,M){const E=gs(w,k,M),D=[N=>N.dispatch(i,{P:E,h0:c,spec:l},[He/8,He/8,Et]),N=>N.dispatch(s,{spec:l},[He,4,Et]),N=>N.dispatch(a,{spec:l},[He,4,Et]),N=>N.dispatch(r,{P:E,spec:l,disp:u,slope:p},[He/8,He/8,Et]),N=>N.dispatch(o,{P:E,dispIn:u,slopeIn:p,wrap:d,foamPrev:_[b],foamNext:_[1-b]},x)];for(const N of D){const Z=t.frame();N(Z),await h.submitTimed(Z)}b=1-b},stepStats:()=>h.stats()}}const hp=(function(t){const e=Math.fround,n=t.L.exp.lane,i=t.L.max.lane,s=t.L.abs.lane,a=t.L.sqrt.lane,r=t.B.f32;return t.bindings.A={rayleigh:new Array(3).fill(0),rayleighHeight:0,ozone:new Array(3).fill(0),mieHeight:0,solar:new Array(3).fill(0),mieScattering:0,sunDir:new Array(3).fill(0),mieExtinction:0,mieG:0,bottom:0,top:0,sunCosRadius:0,sunSolidAngle:0,observer:0,haze:0,tile:new Array(2).fill(0)},t.bindings.sunOut=t.absent(new Array(4).fill(0)),t.F={density:function(o){let c,l,f,u;return c=e(o[0]),l=e(o[1]),f=e(o[2]),u=e(e(Math.sqrt(0+c*c+l*l+f*f))-t.bindings.A.bottom),[e(n(e(e(-u)/t.bindings.A.rayleighHeight))),e(n(e(e(-u)/t.bindings.A.mieHeight))),e(i(e(1-e(e(s(e(u-25e3)))/15e3)),0))]},sphereExit:function(o,c,l){let f,u,p,_,d,x,b,h,w;return f=e(o[0]),u=e(o[1]),p=e(o[2]),_=e(c[0]),d=e(c[1]),x=e(c[2]),b=e(l),h=e(0+f*_+u*d+p*x),w=e(e(0+f*f+u*u+p*p)-e(b*b)),e(e(-h)+e(a(e(i(e(e(h*h)-w),0)))))},hitsGround:function(o,c){let l,f,u,p,_,d,x,b;return l=e(o[0]),f=e(o[1]),u=e(o[2]),p=e(c[0]),_=e(c[1]),d=e(c[2]),x=e(0+l*p+f*_+u*d),b=e(e(0+l*l+f*f+u*u)-e(t.bindings.A.bottom*t.bindings.A.bottom)),x<0&&e(e(x*x)-b)>0},opticalDepth:function(o,c,l){let f,u,p,_,d,x,b,h,w,k,M,E,D,N,Z;for(f=e(o[0]),u=e(o[1]),p=e(o[2]),_=e(c[0]),d=e(c[1]),x=e(c[2]),b=e(t.F.sphereExit([f,u,p],[_,d,x],t.bindings.A.top)),h=e(b/e(r(l))),w=[0,0,0],k=0;k<l;k=k+1|0)w=(Z=(M=w,N=(D=t.F.density((E=e(e(e(r(k))+.5)*h),[e(f+e(_*E)),e(u+e(d*E)),e(p+e(x*E))])),[e(D[0]),e(D[1]),e(D[2])]),[M[0]+N[0],M[1]+N[1],M[2]+N[2]]),[e(Z[0]),e(Z[1]),e(Z[2])]);return[e(w[0]*h),e(w[1]*h),e(w[2]*h)]},extinction:function(o){let c,l,f;return c=e(o[0]),l=e(o[1]),f=e(o[2]),[e(n(e(-e(e(e(t.bindings.A.rayleigh[0]*c)+e(e(t.bindings.A.mieExtinction)*l))+e(t.bindings.A.ozone[0]*f))))),e(n(e(-e(e(e(t.bindings.A.rayleigh[1]*c)+e(e(t.bindings.A.mieExtinction)*l))+e(t.bindings.A.ozone[1]*f))))),e(n(e(-e(e(e(t.bindings.A.rayleigh[2]*c)+e(e(t.bindings.A.mieExtinction)*l))+e(t.bindings.A.ozone[2]*f)))))]},sunTransmittance:function(){let o,c,l,f,u,p;return o=[0,e(t.bindings.A.bottom+t.bindings.A.observer),0],p=(f=(l=t.F.extinction((c=t.F.opticalDepth(o,t.bindings.A.sunDir,48),[e(c[0]),e(c[1]),e(c[2])])),[e(l[0]),e(l[1]),e(l[2])]),u=t.F.hitsGround(o,t.bindings.A.sunDir)?0:1,[f[0]*u,f[1]*u,f[2]*u]),[e(p[0]),e(p[1]),e(p[2])]},sunProbe:function(){let o,c,l;t.bindings.sunOut[0]=(l=(c=(o=t.F.sunTransmittance(),[e(o[0]),e(o[1]),e(o[2])]),[c[0],c[1],c[2],1]),[e(l[0]),e(l[1]),e(l[2]),e(l[3])])}},{F:t.F,C:{},$:t}})(Nc({consoleSink:Kc})),mp={schema:4,compiler:"0.1.0",wgsl:`const PI: f32 = 3.14159265358979;

struct Atmosphere {
  rayleigh: vec3<f32>,
  rayleighHeight: f32,
  ozone: vec3<f32>,
  mieHeight: f32,
  solar: vec3<f32>,
  mieScattering: f32,
  sunDir: vec3<f32>,
  mieExtinction: f32,
  mieG: f32,
  bottom: f32,
  top: f32,
  sunCosRadius: f32,
  sunSolidAngle: f32,
  observer: f32,
  haze: f32,
  tile: vec2<f32>,
}

@group(0) @binding(0) var<uniform> A: Atmosphere;
@group(0) @binding(1) var skyTex: texture_2d<f32>;
@group(0) @binding(2) var skySmp: sampler;
@group(0) @binding(3) var skyOut: texture_storage_2d<rgba16float, write>;
@group(0) @binding(4) var<storage, read_write> sunOut: array<vec4<f32>>;

fn _smoothstep_f32(lo: f32, hi: f32, x: f32) -> f32 {
  return select(smoothstep(lo, hi, x), f32((x > lo)), (lo == hi));
}

fn density(p: vec3<f32>) -> vec3<f32> {
  let h = (length(p) - A.bottom);
  let _lc0 = (-h);
  return vec3<f32>(exp((_lc0 / A.rayleighHeight)), exp((_lc0 / A.mieHeight)), max((1.0 - (abs((h - 25000.0)) / 15000.0)), 0.0));
}

fn sphereExit(p: vec3<f32>, d: vec3<f32>, radius: f32) -> f32 {
  let b = dot(p, d);
  let c = (dot(p, p) - (radius * radius));
  return ((-b) + sqrt(max(((b * b) - c), 0.0)));
}

fn hitsGround(p: vec3<f32>, d: vec3<f32>) -> bool {
  let b = dot(p, d);
  let c = (dot(p, p) - (A.bottom * A.bottom));
  return ((b < 0.0) && (((b * b) - c) > 0.0));
}

fn opticalDepth(p: vec3<f32>, d: vec3<f32>, steps: i32) -> vec3<f32> {
  let reach = sphereExit(p, d, A.top);
  let step_ = (reach / f32(steps));
  var sum: vec3<f32> = vec3<f32>(0.0, 0.0, 0.0);
  for (var i: i32 = 0; (i < steps); i = (i + 1)) {
    sum += density((p + (d * ((f32(i) + 0.5) * step_))));
  }
  return (sum * step_);
}

fn extinction(depth: vec3<f32>) -> vec3<f32> {
  return exp((-(((A.rayleigh * depth.x) + (vec3<f32>(A.mieExtinction) * depth.y)) + (A.ozone * depth.z))));
}

fn scattered(dir: vec3<f32>) -> vec3<f32> {
  let _licm0 = A.sunDir;
  let eye = vec3<f32>(0.0, (A.bottom + A.observer), 0.0);
  let reach = sphereExit(eye, dir, A.top);
  let mu = dot(dir, _licm0);
  let _cse0 = vec3<f32>(0.0, 0.0, 0.0);
  var depth: vec3<f32> = _cse0;
  var sumR: vec3<f32> = _cse0;
  var sumM: vec3<f32> = _cse0;
  let _cse1 = f32(24.0);
  for (var i: i32 = 0; (i < 24); i = (i + 1)) {
    let a = (reach * pow((f32(i) / _cse1), 2.0));
    let b = (reach * pow((f32((i + 1)) / _cse1), 2.0));
    let step_ = (b - a);
    let p = (eye + (dir * (0.5 * (a + b))));
    let here = density(p);
    let _gv1 = (here * (0.5 * step_));
    depth += _gv1;
    let lit = select(1.0, 0.0, hitsGround(p, _licm0));
    let through = (extinction((depth + opticalDepth(p, _licm0, 8))) * lit);
    sumR += (through * (here.x * step_));
    sumM += (through * (here.y * step_));
    depth += _gv1;
  }
  let _i0_g = A.mieG;
  let _lc0 = (_i0_g * _i0_g);
  let _gv0 = (1.0 + (mu * mu));
  let _i0ret = ((((3.0 / (8.0 * PI)) * (1.0 - _lc0)) * _gv0) / ((2.0 + _lc0) * pow(((1.0 + _lc0) - ((2.0 * _i0_g) * mu)), 1.5)));
  return (A.solar * (((A.rayleigh * sumR) * ((3.0 / (16.0 * PI)) * _gv0)) + ((vec3<f32>(A.mieScattering) * sumM) * _i0ret)));
}

fn directionOf(uv: vec2<f32>) -> vec3<f32> {
  let azimuth = ((uv.x * 2.0) * PI);
  let elevation = (((uv.y * uv.y) * 0.5) * PI);
  let _lc0 = cos(elevation);
  return vec3<f32>((_lc0 * cos(azimuth)), sin(elevation), (_lc0 * sin(azimuth)));
}

@compute @workgroup_size(8, 8)
fn skyBake(@builtin(global_invocation_id) gid: vec3<u32>) {
  let size = vec2<f32>(textureDimensions(skyOut));
  let at = (gid.xy + vec2<u32>(A.tile));
  let uv = vec2<f32>((f32(at.x) / size.x), (f32(at.y) / (size.y - 1.0)));
  textureStore(skyOut, at, vec4<f32>(scattered(directionOf(uv)), 1.0));
}

@compute @workgroup_size(1)
fn sunProbe() {
  let _i1_eye = vec3<f32>(0.0, (A.bottom + A.observer), 0.0);
  let _i1ret = (extinction(opticalDepth(_i1_eye, A.sunDir, 48)) * select(1.0, 0.0, hitsGround(_i1_eye, A.sunDir)));
  sunOut[0] = vec4<f32>(_i1ret, 1.0);
}

fn sunDisc(dir: vec3<f32>, sunIrradiance: vec3<f32>) -> vec3<f32> {
  return ((sunIrradiance / A.sunSolidAngle) * _smoothstep_f32((A.sunCosRadius - 0.000002), (A.sunCosRadius + 0.000002), dot(dir, A.sunDir)));
}

fn aerial(radiance: vec3<f32>, viewDirection: vec3<f32>, range: f32) -> vec3<f32> {
  let through = exp(((-(A.rayleigh + vec3<f32>((A.mieExtinction + A.haze)))) * range));
  let flat = normalize(vec3<f32>(viewDirection.x, 0.015, viewDirection.z));
  let _i2_size = vec2<f32>(textureDimensions(skyTex));
  let _i2_elevation = asin(clamp(flat.y, 0.0, 1.0));
  let _i2_u = (atan2(flat.z, flat.x) / (2.0 * PI));
  let _i2_v = sqrt((_i2_elevation / (0.5 * PI)));
  let _i2ret = textureSampleLevel(skyTex, skySmp, vec2<f32>(_i2_u, (((_i2_v * (_i2_size.y - 1.0)) + 0.5) / _i2_size.y)), 0.0).rgb;
  return ((radiance * through) + (_i2ret * (vec3<f32>(1.0, 1.0, 1.0) - through)));
}
`,bindings:[{name:"A",emitted:"A",emittedGlsl:"A",space:"uniform",group:0,binding:0,type:"struct:Atmosphere",resource:{resourceKind:"uniform-buffer",structName:"Atmosphere",structEmitted:"Atmosphere"},stages:["compute"],rule:"std140",layout:{kind:"struct",size:112,fields:[{name:"rayleigh",offset:0,layout:{kind:"vector",size:3,type:"f32"}},{name:"rayleighHeight",offset:12,layout:{kind:"scalar",type:"f32"}},{name:"ozone",offset:16,layout:{kind:"vector",size:3,type:"f32"}},{name:"mieHeight",offset:28,layout:{kind:"scalar",type:"f32"}},{name:"solar",offset:32,layout:{kind:"vector",size:3,type:"f32"}},{name:"mieScattering",offset:44,layout:{kind:"scalar",type:"f32"}},{name:"sunDir",offset:48,layout:{kind:"vector",size:3,type:"f32"}},{name:"mieExtinction",offset:60,layout:{kind:"scalar",type:"f32"}},{name:"mieG",offset:64,layout:{kind:"scalar",type:"f32"}},{name:"bottom",offset:68,layout:{kind:"scalar",type:"f32"}},{name:"top",offset:72,layout:{kind:"scalar",type:"f32"}},{name:"sunCosRadius",offset:76,layout:{kind:"scalar",type:"f32"}},{name:"sunSolidAngle",offset:80,layout:{kind:"scalar",type:"f32"}},{name:"observer",offset:84,layout:{kind:"scalar",type:"f32"}},{name:"haze",offset:88,layout:{kind:"scalar",type:"f32"}},{name:"tile",offset:96,layout:{kind:"vector",size:2,type:"f32"}}]}},{name:"skyTex",emitted:"skyTex",emittedGlsl:"skyTex",space:"uniform",group:0,binding:1,type:"texture_2d<f32>",resource:{resourceKind:"texture",textureDim:"2d",textureElem:"f32",sampleType:"unfilterable-float"},stages:[]},{name:"skySmp",emitted:"skySmp",space:"uniform",group:0,binding:2,type:"sampler",resource:{resourceKind:"sampler"},stages:[]},{name:"skyOut",emitted:"skyOut",emittedGlsl:"skyOut",space:"uniform",group:0,binding:3,type:"texture_storage_2d<rgba16float, write>",resource:{resourceKind:"storage-texture",textureDim:"2d",storageFormat:"rgba16float",storageAccess:"write-only"},stages:["compute"]},{name:"sunOut",emitted:"sunOut",emittedGlsl:"sunOut",space:"storage",group:0,binding:4,access:"read_write",type:"array<vec4<f32>>",resource:{resourceKind:"storage-buffer",glslDataTexture:"r32f"},stages:["compute"],rule:"std430",layout:{kind:"array",length:null,stride:16,element:{kind:"vector",size:4,type:"f32"}}}],entries:[{name:"skyBake",emitted:"skyBake",stage:"compute",workgroupSize:[8,8,1],inputs:[{name:"gid",emitted:"gid",type:"vec3<u32>",builtin:"global_invocation_id"}],outputs:[],bindings:[{name:"A",writes:!1},{name:"skyOut",writes:!0}],line:{file:"/tmp/ts-new/scratch/ocean/src/sky.shade.ts",line:102}},{name:"sunProbe",emitted:"sunProbe",stage:"compute",workgroupSize:[1,1,1],inputs:[],outputs:[],bindings:[{name:"A",writes:!1},{name:"sunOut",writes:!0}],line:{file:"/tmp/ts-new/scratch/ocean/src/sky.shade.ts",line:115}}],structs:[{name:"Atmosphere",emitted:"Atmosphere",fields:[{name:"rayleigh",emitted:"rayleigh",type:"vec3<f32>"},{name:"rayleighHeight",emitted:"rayleighHeight",type:"f32"},{name:"ozone",emitted:"ozone",type:"vec3<f32>"},{name:"mieHeight",emitted:"mieHeight",type:"f32"},{name:"solar",emitted:"solar",type:"vec3<f32>"},{name:"mieScattering",emitted:"mieScattering",type:"f32"},{name:"sunDir",emitted:"sunDir",type:"vec3<f32>"},{name:"mieExtinction",emitted:"mieExtinction",type:"f32"},{name:"mieG",emitted:"mieG",type:"f32"},{name:"bottom",emitted:"bottom",type:"f32"},{name:"top",emitted:"top",type:"f32"},{name:"sunCosRadius",emitted:"sunCosRadius",type:"f32"},{name:"sunSolidAngle",emitted:"sunSolidAngle",type:"f32"},{name:"observer",emitted:"observer",type:"f32"},{name:"haze",emitted:"haze",type:"f32"},{name:"tile",emitted:"tile",type:"vec2<f32>"}],uniform:{name:"Atmosphere",emitted:"Atmosphere",size:112,align:16,fields:[{name:"rayleigh",emitted:"rayleigh",type:"vec3<f32>",offset:0,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"rayleighHeight",emitted:"rayleighHeight",type:"f32",offset:12,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"ozone",emitted:"ozone",type:"vec3<f32>",offset:16,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"mieHeight",emitted:"mieHeight",type:"f32",offset:28,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"solar",emitted:"solar",type:"vec3<f32>",offset:32,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"mieScattering",emitted:"mieScattering",type:"f32",offset:44,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"sunDir",emitted:"sunDir",type:"vec3<f32>",offset:48,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"mieExtinction",emitted:"mieExtinction",type:"f32",offset:60,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"mieG",emitted:"mieG",type:"f32",offset:64,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"bottom",emitted:"bottom",type:"f32",offset:68,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"top",emitted:"top",type:"f32",offset:72,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"sunCosRadius",emitted:"sunCosRadius",type:"f32",offset:76,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"sunSolidAngle",emitted:"sunSolidAngle",type:"f32",offset:80,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"observer",emitted:"observer",type:"f32",offset:84,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"haze",emitted:"haze",type:"f32",offset:88,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"tile",emitted:"tile",type:"vec2<f32>",offset:96,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}}]},storage:{name:"Atmosphere",emitted:"Atmosphere",size:112,align:16,fields:[{name:"rayleigh",emitted:"rayleigh",type:"vec3<f32>",offset:0,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"rayleighHeight",emitted:"rayleighHeight",type:"f32",offset:12,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"ozone",emitted:"ozone",type:"vec3<f32>",offset:16,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"mieHeight",emitted:"mieHeight",type:"f32",offset:28,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"solar",emitted:"solar",type:"vec3<f32>",offset:32,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"mieScattering",emitted:"mieScattering",type:"f32",offset:44,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"sunDir",emitted:"sunDir",type:"vec3<f32>",offset:48,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"mieExtinction",emitted:"mieExtinction",type:"f32",offset:60,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"mieG",emitted:"mieG",type:"f32",offset:64,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"bottom",emitted:"bottom",type:"f32",offset:68,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"top",emitted:"top",type:"f32",offset:72,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"sunCosRadius",emitted:"sunCosRadius",type:"f32",offset:76,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"sunSolidAngle",emitted:"sunSolidAngle",type:"f32",offset:80,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"observer",emitted:"observer",type:"f32",offset:84,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"haze",emitted:"haze",type:"f32",offset:88,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"tile",emitted:"tile",type:"vec2<f32>",offset:96,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}}]}}],overrides:[],features:[],gl:{computes:{skyBake:{entry:"skyBake",layout:{width:2048,layerRows:2048},vertex:`#version 300 es
precision highp float;
precision highp int;
precision highp usampler2DArray;

const float PI = 3.14159265358979;
uint _phx_pc = 0u;
vec2 _phv0_size = vec2(0.0);
uvec2 _phv1_at = uvec2(0u);
vec2 _phv2_uv = vec2(0.0);
ivec2 _phv3_c = ivec2(0);
vec4 _phv4_v = vec4(0.0);
uint _phx_t0 = 0u;
uint[16] _phx_la = uint[16](0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u);
uint[16] _phx_lv = uint[16](0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u);
uint _phx_ln = 0u;
uint _phx_wg = 0u;
layout(std140) uniform Atmosphere {
  vec3 rayleigh;
  float rayleighHeight;
  vec3 ozone;
  float mieHeight;
  vec3 solar;
  float mieScattering;
  vec3 sunDir;
  float mieExtinction;
  float mieG;
  float bottom;
  float top;
  float sunCosRadius;
  float sunSolidAngle;
  float observer;
  float haze;
  vec2 tile;
} A;

layout(std140) uniform _PhSize0 {
  uvec4 s;
} _phx_size0;

layout(std140) uniform _PhCtl {
  uvec4 nwg;
  uvec4 misc;
  uvec4[4] lens;
} _phx_ctl;

uniform usampler2DArray _phx_rec;

uniform usampler2DArray _phx_inv;
uint _udiv(uint a, uint b) {
  return a / max(b, 1u);
}

uint _urem(uint a, uint b) {
  return a % max(b, 1u);
}

uint _f2u(float x) {
  return uint(mix(clamp(x, 0.0, 4294967040.0), 0.0, isnan(x)));
}

uvec2 _f2u(vec2 x) {
  return uvec2(_f2u(x.x), _f2u(x.y));
}
vec3 density(vec3 p) {
  float h = (length(p) - A.bottom);
  float _lc0 = (-h);
  return vec3(exp((_lc0 / A.rayleighHeight)), exp((_lc0 / A.mieHeight)), max((1.0 - (abs((h - 25000.0)) / 15000.0)), 0.0));
}

float sphereExit(vec3 p, vec3 d, float radius) {
  float b = dot(p, d);
  float c = (dot(p, p) - (radius * radius));
  return ((-b) + sqrt(max(((b * b) - c), 0.0)));
}

vec3 opticalDepth(vec3 p, vec3 d, int steps) {
  float reach = sphereExit(p, d, A.top);
  float step_ = (reach / float(steps));
  vec3 sum = vec3(0.0, 0.0, 0.0);
  for (int i = 0; (i < steps); i = (i + 1)) {
    sum += density((p + (d * ((float(i) + 0.5) * step_))));
  }
  return (sum * step_);
}

vec3 scattered(vec3 dir) {
  vec3 _licm0 = A.sunDir;
  float _licm1 = (A.bottom * A.bottom);
  vec3 _licm2 = A.rayleigh;
  vec3 _licm3 = vec3(A.mieExtinction);
  vec3 _licm4 = A.ozone;
  vec3 eye = vec3(0.0, (A.bottom + A.observer), 0.0);
  float reach = sphereExit(eye, dir, A.top);
  float mu = dot(dir, _licm0);
  vec3 _cse0 = vec3(0.0, 0.0, 0.0);
  vec3 depth = _cse0;
  vec3 sumR = _cse0;
  vec3 sumM = _cse0;
  float _cse1 = float(24.0);
  for (int i = 0; (i < 24); i = (i + 1)) {
    float a = (reach * pow((float(i) / _cse1), 2.0));
    float b = (reach * pow((float((i + 1)) / _cse1), 2.0));
    float step_ = (b - a);
    vec3 p = (eye + (dir * (0.5 * (a + b))));
    vec3 here = density(p);
    vec3 _gv1 = (here * (0.5 * step_));
    depth += _gv1;
    float _i0_b = dot(p, _licm0);
    float _i0_c = (dot(p, p) - _licm1);
    bool _i0ret = ((_i0_b < 0.0) && (((_i0_b * _i0_b) - _i0_c) > 0.0));
    float lit = mix(1.0, 0.0, _i0ret);
    vec3 _i1a0 = (depth + opticalDepth(p, _licm0, 8));
    vec3 through = (exp((-(((_licm2 * _i1a0.x) + (_licm3 * _i1a0.y)) + (_licm4 * _i1a0.z)))) * lit);
    sumR += (through * (here.x * step_));
    sumM += (through * (here.y * step_));
    depth += _gv1;
  }
  float _i2_g = A.mieG;
  float _lc0 = (_i2_g * _i2_g);
  float _gv0 = (1.0 + (mu * mu));
  float _i2ret = ((((3.0 / (8.0 * PI)) * (1.0 - _lc0)) * _gv0) / ((2.0 + _lc0) * pow(((1.0 + _lc0) - ((2.0 * _i2_g) * mu)), 1.5)));
  return (A.solar * (((_licm2 * sumR) * ((3.0 / (16.0 * PI)) * _gv0)) + ((vec3(A.mieScattering) * sumM) * _i2ret)));
}

void _phStore(uint root, uint word, uint bits) {
  switch (root) {
    case 0u: {
      if ((word < (_phx_ctl.lens[0u].x * 4u))) {
        _phx_la[_phx_ln] = word;
        _phx_lv[_phx_ln] = bits;
        _phx_ln = (_phx_ln + 1u);
      }
      break;
    }
    default: {

    }
  }
}

void _phx_run(uvec3 gid) {
  for (int _phx_loop = 0; true; _phx_loop = (_phx_loop + 1)) {
    switch (_phx_pc) {
      case 0u: {
        _phv0_size = vec2(uvec2(_phx_size0.s.x, _phx_size0.s.y));
        _phv1_at = (gid.xy + _f2u(A.tile));
        _phv2_uv = vec2((float(_phv1_at.x) / _phv0_size.x), (float(_phv1_at.y) / (_phv0_size.y - 1.0)));
        _phv3_c = ivec2(_phv1_at);
        float _i3_azimuth = ((_phv2_uv.x * 2.0) * PI);
        float _i3_elevation = (((_phv2_uv.y * _phv2_uv.y) * 0.5) * PI);
        float _lc0 = cos(_i3_elevation);
        vec3 _i3ret = vec3((_lc0 * cos(_i3_azimuth)), sin(_i3_elevation), (_lc0 * sin(_i3_azimuth)));
        _phv4_v = vec4(scattered(_i3ret), 1.0);
        if ((((_phv3_c.x >= 0) && (_phv3_c.x < int(_phx_size0.s.x))) && ((_phv3_c.y >= 0) && (_phv3_c.y < int(_phx_size0.s.y))))) {
          _phx_pc = 3u;
        } else {
          _phx_pc = 4u;
        }
        break;
      }
      case 1u: {
        _phx_pc = 6u;
        return;
      }
      case 2u: {
        _phx_pc = 1u;
        break;
      }
      case 3u: {
        _phx_t0 = ((uint(_phv3_c.y) * _phx_size0.s.x) + uint(_phv3_c.x));
        _phStore(0u, (_phx_t0 * 4u), floatBitsToUint(_phv4_v.x));
        _phStore(0u, ((_phx_t0 * 4u) + 1u), floatBitsToUint(_phv4_v.y));
        _phStore(0u, ((_phx_t0 * 4u) + 2u), floatBitsToUint(_phv4_v.z));
        _phStore(0u, ((_phx_t0 * 4u) + 3u), floatBitsToUint(_phv4_v.w));
        _phx_pc = 2u;
        break;
      }
      case 4u: {
        _phx_pc = 2u;
        break;
      }
      case 5u: {
        _phx_pc = 6u;
        return;
      }
      default: {
        return;
      }
    }
  }
}
flat out uvec4 _phx_o0;
flat out uvec4 _phx_o1;
flat out uvec4 _phx_o2;
flat out uvec4 _phx_o3;
flat out uvec4 _phx_o4;
flat out uvec4 _phx_o5;
flat out uvec4 _phx_o6;
flat out uvec4 _phx_o7;
flat out uvec4 _phx_o8;
flat out uvec4 _phx_o9;
flat out uvec4 _phx_o10;
flat out uvec4 _phx_o11;
flat out uvec4 _phx_o12;

void main() {
  uint vi = uint(gl_VertexID);
  uint[52] o = uint[52](0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u);
  uint local = (vi - _phx_ctl.misc.z);
  if ((vi < _phx_ctl.misc.y)) {
    uint lidx = (vi % 64u);
    uint wl = (vi / 64u);
    uvec3 wid = uvec3(_urem(wl, _phx_ctl.nwg.x), _urem(_udiv(wl, _phx_ctl.nwg.x), _phx_ctl.nwg.y), _udiv(wl, (_phx_ctl.nwg.x * _phx_ctl.nwg.y)));
    uvec3 lid = uvec3((lidx % 8u), ((lidx / 8u) % 8u), (lidx / 64u));
    _phx_wg = wl;
    _phx_ln = 0u;
    if (((_phx_ctl.misc.w & 1u) != 0u)) {
      _phx_pc = 0u;
      _phv0_size = vec2(uintBitsToFloat(0u), uintBitsToFloat(0u));
      _phv1_at = uvec2(0u, 0u);
      _phv2_uv = vec2(uintBitsToFloat(0u), uintBitsToFloat(0u));
      _phv3_c = ivec2(0, 0);
      _phv4_v = vec4(uintBitsToFloat(0u), uintBitsToFloat(0u), uintBitsToFloat(0u), uintBitsToFloat(0u));
      _phx_t0 = 0u;
    } else {
      uvec4 _phx_rt0 = texelFetch(_phx_rec, ivec3(ivec2(0, int((local % 2048u))), int(int((local / 2048u)))), int(0));
      uvec4 _phx_rt5 = texelFetch(_phx_rec, ivec3(ivec2(5, int((local % 2048u))), int(int((local / 2048u)))), int(0));
      uvec4 _phx_rt6 = texelFetch(_phx_rec, ivec3(ivec2(6, int((local % 2048u))), int(int((local / 2048u)))), int(0));
      uvec4 _phx_rt7 = texelFetch(_phx_rec, ivec3(ivec2(7, int((local % 2048u))), int(int((local / 2048u)))), int(0));
      uvec4 _phx_rt8 = texelFetch(_phx_rec, ivec3(ivec2(8, int((local % 2048u))), int(int((local / 2048u)))), int(0));
      _phx_pc = _phx_rt0.x;
      _phv0_size = vec2(uintBitsToFloat(_phx_rt5.y), uintBitsToFloat(_phx_rt5.z));
      _phv1_at = uvec2(_phx_rt5.w, _phx_rt6.x);
      _phv2_uv = vec2(uintBitsToFloat(_phx_rt6.y), uintBitsToFloat(_phx_rt6.z));
      _phv3_c = ivec2(int(_phx_rt6.w), int(_phx_rt7.x));
      _phv4_v = vec4(uintBitsToFloat(_phx_rt7.y), uintBitsToFloat(_phx_rt7.z), uintBitsToFloat(_phx_rt7.w), uintBitsToFloat(_phx_rt8.x));
      _phx_t0 = _phx_rt8.y;
    }
    uvec4 _phx_iv = uvec4(1u, 0u, 0u, 0u);
    if (((_phx_ctl.misc.w & 2u) == 0u)) {
      _phx_iv = texelFetch(_phx_inv, ivec3(ivec2(int((vi % 2048u)), int(((vi / 2048u) % 2048u))), int(int(((vi / 2048u) / 2048u)))), int(0));
    }
    if ((_phx_iv.x != 0u)) {
      switch (_phx_pc) {
        default: {

        }
      }
      _phx_run(((wid * uvec3(8u, 8u, 1u)) + lid));
    }
    o[0u] = _phx_pc;
    o[21u] = floatBitsToUint(_phv0_size.x);
    o[22u] = floatBitsToUint(_phv0_size.y);
    o[23u] = _phv1_at.x;
    o[24u] = _phv1_at.y;
    o[25u] = floatBitsToUint(_phv2_uv.x);
    o[26u] = floatBitsToUint(_phv2_uv.y);
    o[27u] = uint(_phv3_c.x);
    o[28u] = uint(_phv3_c.y);
    o[29u] = floatBitsToUint(_phv4_v.x);
    o[30u] = floatBitsToUint(_phv4_v.y);
    o[31u] = floatBitsToUint(_phv4_v.z);
    o[32u] = floatBitsToUint(_phv4_v.w);
    o[33u] = _phx_t0;
    o[1u] = _phx_ln;
    o[5u] = _phx_la[0u];
    o[34u] = _phx_lv[0u];
    o[6u] = _phx_la[1u];
    o[35u] = _phx_lv[1u];
    o[7u] = _phx_la[2u];
    o[36u] = _phx_lv[2u];
    o[8u] = _phx_la[3u];
    o[37u] = _phx_lv[3u];
    o[9u] = _phx_la[4u];
    o[38u] = _phx_lv[4u];
    o[10u] = _phx_la[5u];
    o[39u] = _phx_lv[5u];
    o[11u] = _phx_la[6u];
    o[40u] = _phx_lv[6u];
    o[12u] = _phx_la[7u];
    o[41u] = _phx_lv[7u];
    o[13u] = _phx_la[8u];
    o[42u] = _phx_lv[8u];
    o[14u] = _phx_la[9u];
    o[43u] = _phx_lv[9u];
    o[15u] = _phx_la[10u];
    o[44u] = _phx_lv[10u];
    o[16u] = _phx_la[11u];
    o[45u] = _phx_lv[11u];
    o[17u] = _phx_la[12u];
    o[46u] = _phx_lv[12u];
    o[18u] = _phx_la[13u];
    o[47u] = _phx_lv[13u];
    o[19u] = _phx_la[14u];
    o[48u] = _phx_lv[14u];
    o[20u] = _phx_la[15u];
    o[49u] = _phx_lv[15u];
    switch (_phx_pc) {
      default: {

      }
    }
  }
  gl_Position = vec4(0.0, 0.0, 0.0, 1.0);
  _phx_o0 = uvec4(o[(_phx_ctl.misc.x * 52u)], o[((_phx_ctl.misc.x * 52u) + 1u)], o[((_phx_ctl.misc.x * 52u) + 2u)], o[((_phx_ctl.misc.x * 52u) + 3u)]);
  _phx_o1 = uvec4(o[((_phx_ctl.misc.x * 52u) + 4u)], o[((_phx_ctl.misc.x * 52u) + 5u)], o[((_phx_ctl.misc.x * 52u) + 6u)], o[((_phx_ctl.misc.x * 52u) + 7u)]);
  _phx_o2 = uvec4(o[((_phx_ctl.misc.x * 52u) + 8u)], o[((_phx_ctl.misc.x * 52u) + 9u)], o[((_phx_ctl.misc.x * 52u) + 10u)], o[((_phx_ctl.misc.x * 52u) + 11u)]);
  _phx_o3 = uvec4(o[((_phx_ctl.misc.x * 52u) + 12u)], o[((_phx_ctl.misc.x * 52u) + 13u)], o[((_phx_ctl.misc.x * 52u) + 14u)], o[((_phx_ctl.misc.x * 52u) + 15u)]);
  _phx_o4 = uvec4(o[((_phx_ctl.misc.x * 52u) + 16u)], o[((_phx_ctl.misc.x * 52u) + 17u)], o[((_phx_ctl.misc.x * 52u) + 18u)], o[((_phx_ctl.misc.x * 52u) + 19u)]);
  _phx_o5 = uvec4(o[((_phx_ctl.misc.x * 52u) + 20u)], o[((_phx_ctl.misc.x * 52u) + 21u)], o[((_phx_ctl.misc.x * 52u) + 22u)], o[((_phx_ctl.misc.x * 52u) + 23u)]);
  _phx_o6 = uvec4(o[((_phx_ctl.misc.x * 52u) + 24u)], o[((_phx_ctl.misc.x * 52u) + 25u)], o[((_phx_ctl.misc.x * 52u) + 26u)], o[((_phx_ctl.misc.x * 52u) + 27u)]);
  _phx_o7 = uvec4(o[((_phx_ctl.misc.x * 52u) + 28u)], o[((_phx_ctl.misc.x * 52u) + 29u)], o[((_phx_ctl.misc.x * 52u) + 30u)], o[((_phx_ctl.misc.x * 52u) + 31u)]);
  _phx_o8 = uvec4(o[((_phx_ctl.misc.x * 52u) + 32u)], o[((_phx_ctl.misc.x * 52u) + 33u)], o[((_phx_ctl.misc.x * 52u) + 34u)], o[((_phx_ctl.misc.x * 52u) + 35u)]);
  _phx_o9 = uvec4(o[((_phx_ctl.misc.x * 52u) + 36u)], o[((_phx_ctl.misc.x * 52u) + 37u)], o[((_phx_ctl.misc.x * 52u) + 38u)], o[((_phx_ctl.misc.x * 52u) + 39u)]);
  _phx_o10 = uvec4(o[((_phx_ctl.misc.x * 52u) + 40u)], o[((_phx_ctl.misc.x * 52u) + 41u)], o[((_phx_ctl.misc.x * 52u) + 42u)], o[((_phx_ctl.misc.x * 52u) + 43u)]);
  _phx_o11 = uvec4(o[((_phx_ctl.misc.x * 52u) + 44u)], o[((_phx_ctl.misc.x * 52u) + 45u)], o[((_phx_ctl.misc.x * 52u) + 46u)], o[((_phx_ctl.misc.x * 52u) + 47u)]);
  _phx_o12 = uvec4(o[((_phx_ctl.misc.x * 52u) + 48u)], o[((_phx_ctl.misc.x * 52u) + 49u)], o[((_phx_ctl.misc.x * 52u) + 50u)], o[((_phx_ctl.misc.x * 52u) + 51u)]);
}
`,varyings:["_phx_o0","_phx_o1","_phx_o2","_phx_o3","_phx_o4","_phx_o5","_phx_o6","_phx_o7","_phx_o8","_phx_o9","_phx_o10","_phx_o11","_phx_o12"],workgroupSize:[8,8,1],roots:[{name:"skyOut",space:"storage",fixed:0,stride:4}],recordTexels:13,sliceTexels:13,slices:1,pcWord:0,countWord:1,requestAt:2,keysAt:5,valuesAt:34,init:[[0,[0]],[21,[0,0]],[23,[0,0]],[25,[0,0]],[27,[0,0]],[29,[0,0,0,0]],[33,[0]]],lengthWords:{},done:6,cuts:{},barriers:{},requests:{},uniforms:[{name:"A",block:"Atmosphere",layout:{kind:"struct",size:112,fields:[{name:"rayleigh",offset:0,layout:{kind:"vector",size:3,type:"f32"}},{name:"rayleighHeight",offset:12,layout:{kind:"scalar",type:"f32"}},{name:"ozone",offset:16,layout:{kind:"vector",size:3,type:"f32"}},{name:"mieHeight",offset:28,layout:{kind:"scalar",type:"f32"}},{name:"solar",offset:32,layout:{kind:"vector",size:3,type:"f32"}},{name:"mieScattering",offset:44,layout:{kind:"scalar",type:"f32"}},{name:"sunDir",offset:48,layout:{kind:"vector",size:3,type:"f32"}},{name:"mieExtinction",offset:60,layout:{kind:"scalar",type:"f32"}},{name:"mieG",offset:64,layout:{kind:"scalar",type:"f32"}},{name:"bottom",offset:68,layout:{kind:"scalar",type:"f32"}},{name:"top",offset:72,layout:{kind:"scalar",type:"f32"}},{name:"sunCosRadius",offset:76,layout:{kind:"scalar",type:"f32"}},{name:"sunSolidAngle",offset:80,layout:{kind:"scalar",type:"f32"}},{name:"observer",offset:84,layout:{kind:"scalar",type:"f32"}},{name:"haze",offset:88,layout:{kind:"scalar",type:"f32"}},{name:"tile",offset:96,layout:{kind:"vector",size:2,type:"f32"}}]}},{name:"_phx_size0",block:"_PhSize0",layout:{kind:"struct",size:16,fields:[{name:"s",offset:0,layout:{kind:"vector",size:4,type:"u32"}}]}}],storageTextures:[{name:"skyOut",format:"rgba16float",access:"write",texel:"float",size:"_phx_size0"}]},sunProbe:{none:"backend 'glsl-es300' cannot emit this module — missing capabilities: storageTexture"}}}},vp={k:"struct",f:[["rayleigh",{k:"vec",n:3,e:"f32",s:"vec3"}],["rayleighHeight",{k:"num",t:"f32",s:"f32"}],["ozone",{k:"vec",n:3,e:"f32",s:"vec3"}],["mieHeight",{k:"num",t:"f32",s:"f32"}],["solar",{k:"vec",n:3,e:"f32",s:"vec3"}],["mieScattering",{k:"num",t:"f32",s:"f32"}],["sunDir",{k:"vec",n:3,e:"f32",s:"vec3"}],["mieExtinction",{k:"num",t:"f32",s:"f32"}],["mieG",{k:"num",t:"f32",s:"f32"}],["bottom",{k:"num",t:"f32",s:"f32"}],["top",{k:"num",t:"f32",s:"f32"}],["sunCosRadius",{k:"num",t:"f32",s:"f32"}],["sunSolidAngle",{k:"num",t:"f32",s:"f32"}],["observer",{k:"num",t:"f32",s:"f32"}],["haze",{k:"num",t:"f32",s:"f32"}],["tile",{k:"vec",n:2,e:"f32",s:"vec2"}]],s:"Atmosphere"},Ap={n:"new Atmosphere",p:[],o:vp,c:1,z:{rayleigh:[0,0,0],rayleighHeight:0,ozone:[0,0,0],mieHeight:0,solar:[0,0,0],mieScattering:0,sunDir:[0,0,0],mieExtinction:0,mieG:0,bottom:0,top:0,sunCosRadius:0,sunSolidAngle:0,observer:0,haze:0,tile:[0,0]}},Jc={Atmosphere:class{constructor(){Hc(hp,gp,Ap,this,arguments)}static[Symbol.for("typeshade.layout")]={u:{k:"o",f:[["rayleigh",0,{k:"v",n:3,t:"f32"}],["rayleighHeight",12,{k:"s",t:"f32"}],["ozone",16,{k:"v",n:3,t:"f32"}],["mieHeight",28,{k:"s",t:"f32"}],["solar",32,{k:"v",n:3,t:"f32"}],["mieScattering",44,{k:"s",t:"f32"}],["sunDir",48,{k:"v",n:3,t:"f32"}],["mieExtinction",60,{k:"s",t:"f32"}],["mieG",64,{k:"s",t:"f32"}],["bottom",68,{k:"s",t:"f32"}],["top",72,{k:"s",t:"f32"}],["sunCosRadius",76,{k:"s",t:"f32"}],["sunSolidAngle",80,{k:"s",t:"f32"}],["observer",84,{k:"s",t:"f32"}],["haze",88,{k:"s",t:"f32"}],["tile",96,{k:"v",n:2,t:"f32"}]],sz:112},s:{k:"a",n:null,st:112,e:{k:"o",f:[["rayleigh",0,{k:"v",n:3,t:"f32"}],["rayleighHeight",12,{k:"s",t:"f32"}],["ozone",16,{k:"v",n:3,t:"f32"}],["mieHeight",28,{k:"s",t:"f32"}],["solar",32,{k:"v",n:3,t:"f32"}],["mieScattering",44,{k:"s",t:"f32"}],["sunDir",48,{k:"v",n:3,t:"f32"}],["mieExtinction",60,{k:"s",t:"f32"}],["mieG",64,{k:"s",t:"f32"}],["bottom",68,{k:"s",t:"f32"}],["top",72,{k:"s",t:"f32"}],["sunCosRadius",76,{k:"s",t:"f32"}],["sunSolidAngle",80,{k:"s",t:"f32"}],["observer",84,{k:"s",t:"f32"}],["haze",88,{k:"s",t:"f32"}],["tile",96,{k:"v",n:2,t:"f32"}]],sz:112}}}}}.Atmosphere,gp=new Map([["Atmosphere",Jc.prototype]]);uc("A","sky.shade.ts",Jc);const Si=[680,550,440],yp=1.33,xp=[.46543,.05746,.00885],wp=[.0505,.04111,.10963],kp=[.693,.64927,.67175],bp=t=>.00288*(500/t)**4.32,Sp=.0183,zp=.924,Ep=.33,Tp=.55,Xc=[1.474,1.8504,1.91198],Fn={absorption:Si.map(t=>.041*Math.exp(-.0123*(t-443))),scattering:.5,backscatter:.5*.019};function Cp(t,e,n=0){const i=t<2?.5*(Math.log10(t)-.3):0,s=Si.map(l=>.416*t**.766*(l/550)**i),a=Si.map(bp),r=Si.map((l,f)=>xp[f]+wp[f]*t**kp[f]+n*(Fn.absorption[f]+Fn.backscatter)),o=ga(e).mss,c=Qr(e.wind);return{attenuation:r,index:yp,scattering:a.map((l,f)=>l+s[f]+n*Fn.scattering),particleG:zp,backscatter:a.map((l,f)=>.5*l+Sp*s[f]+n*Fn.backscatter),subgridSlope:Math.max(Qr(e.wind).total-o,.002),particleScattering:s.map(l=>l+n*Fn.scattering),foamAlbedo:Tp,white:Xc,reflectanceFactor:Ep,upwindShare:c.upwind/(c.upwind+c.crosswind)}}function Qr(t){const e=t/.98;return{total:.003+.00512*e,upwind:.00316*e,crosswind:.003+.00192*e}}function Yr(t){return{rayleigh:[58e-7,136e-7,331e-7],rayleighHeight:8e3,ozone:[65e-11,188e-11,85e-12],mieHeight:1200,solar:Xc,mieScattering:4e-6,sunDir:t,mieExtinction:444e-8,mieG:.8,bottom:636e4,top:642e4,sunCosRadius:Math.cos(.004675),sunSolidAngle:Math.PI*.004675*.004675,observer:10,haze:0,tile:[0,0]}}function Qs(t,e){let n=t*t/op;for(let i=0;i<40;i++){const s=Li(n,e)**2-t*t,a=2*Li(n,e)*Ui(n,e);n=Math.max(n-s/a,1e-6)}return n}const Ip=Math.SQRT2*.42,qr=32;function Pp(t){const e=2*Math.PI*Aa(t).peakFrequency,n=qc(t),i=Ui(Qs(e,t.depth),t.depth),s=[],a=[];for(let r=0;r<32;r++){const o=Math.max((r/31)**2*qr,.001),c=Math.min(Math.sqrt(i/Ui(Qs(e,o),o)),3),l=Ip*o/n;s.push(r===0?0:Math.min(c,l)),a.push(Math.min(Math.max((c/l-.8)/.4,0),1))}return{shoal:s,breaking:a,shoalDepth:qr,hs:n,peakOmega:e}}function Mp(t){const e=Qs(2*Math.PI*Aa(t).peakFrequency,t.depth);return $i.map((n,i)=>{const s=Math.max(Zn[i],2*Math.PI/n),a=Zn[i+1];return{length:n,shortWave:2*Math.PI/a,longWave:2*Math.PI/(i===0?e:Math.sqrt(s*a)),variance:ga(t,s,a).mss}})}const Bp={schema:4,compiler:"0.1.0",wgsl:`const TAU: f32 = 6.28318530717959;
const GRAVITY: f32 = 9.81;
const UPRUSH: f32 = 0.35;
const PI: f32 = 3.14159265358979;
const glitter_PI: f32 = 3.14159265358979;
const bed_PI: f32 = 3.14159265358979;
const DETAIL_FADE: f32 = 5.0;
const DETAIL_GONE: f32 = 9.0;

struct _Pad16_f32 {
  @size(16) v: f32,
}

struct Cascade {
  length: f32,
  shortWave: f32,
  longWave: f32,
  variance: f32,
}

struct View {
  viewProj: mat4x4<f32>,
  invViewProj: mat4x4<f32>,
  camera: vec3<f32>,
  time: f32,
  sunDir: vec3<f32>,
  horizon: f32,
  sunIrradiance: vec3<f32>,
  exposure: f32,
  skyIrradiance: vec3<f32>,
  debug: f32,
  grid: vec2<f32>,
  screen: vec2<f32>,
  terrainGrid: vec2<f32>,
  terrainMesh: vec2<f32>,
  terrainSize: f32,
  dt: f32,
  setup: f32,
  swash: f32,
  swashPeriod: f32,
  surfWidth: f32,
  deanA: f32,
  filmRate: f32,
  dampRate: f32,
  waterOff: f32,
  shoalDepth: f32,
  hs: f32,
  fadeOff: f32,
  windAngle: f32,
  foamScale: f32,
  windSpeed: f32,
  @align(16) cascades: array<Cascade, 3>,
  @align(16) shoal: array<_Pad16_f32, 32>,
  @align(16) breaking: array<_Pad16_f32, 32>,
  tile: vec2<f32>,
  skip: f32,
  surfSediment: f32,
}

struct Atmosphere {
  rayleigh: vec3<f32>,
  rayleighHeight: f32,
  ozone: vec3<f32>,
  mieHeight: f32,
  solar: vec3<f32>,
  mieScattering: f32,
  sunDir: vec3<f32>,
  mieExtinction: f32,
  mieG: f32,
  bottom: f32,
  top: f32,
  sunCosRadius: f32,
  sunSolidAngle: f32,
  observer: f32,
  haze: f32,
  tile: vec2<f32>,
}

struct Optics {
  attenuation: vec3<f32>,
  index: f32,
  scattering: vec3<f32>,
  particleG: f32,
  backscatter: vec3<f32>,
  subgridSlope: f32,
  particleScattering: vec3<f32>,
  foamAlbedo: f32,
  white: vec3<f32>,
  reflectanceFactor: f32,
  upwindShare: f32,
}

struct SlopeFrame {
  normal: vec3<f32>,
  along: vec3<f32>,
  across: vec3<f32>,
  variance: vec2<f32>,
}

struct Materials {
  sand: vec3<f32>,
  wetFactor: f32,
  rock: vec3<f32>,
  rockSlope: f32,
  grass: vec3<f32>,
  grassLine: f32,
  soil: vec3<f32>,
  cell: f32,
}

struct Ground {
  radiance: vec3<f32>,
  sandW: f32,
  grassW: f32,
  rockW: f32,
  damp: f32,
  film: f32,
  under: f32,
}

struct SceneOut {
  @location(0) color: vec4<f32>,
  @location(1) depth: f32,
}

struct TerrainVarying {
  @builtin(position) pos: vec4<f32>,
  @location(0) world: vec3<f32>,
}

@group(0) @binding(0) var<uniform> V: View;
@group(0) @binding(1) var terrainTex: texture_2d<f32>;
@group(0) @binding(2) var clampSmp: sampler;
@group(0) @binding(3) var<uniform> A: Atmosphere;
@group(0) @binding(4) var skyTex: texture_2d<f32>;
@group(0) @binding(5) var skySmp: sampler;
@group(0) @binding(6) var<uniform> M: Materials;
@group(0) @binding(7) var wetTex: texture_2d<f32>;
@group(0) @binding(8) var slope: texture_2d_array<f32>;
@group(0) @binding(9) var smp: sampler;
@group(0) @binding(10) var<uniform> O: Optics;

fn _smoothstep_f32(lo: f32, hi: f32, x: f32) -> f32 {
  return select(smoothstep(lo, hi, x), f32((x > lo)), (lo == hi));
}

fn terrainSample(p: vec2<f32>) -> vec4<f32> {
  return textureSampleLevel(terrainTex, clampSmp, ((p / V.terrainSize) + 0.5), 0.0);
}

fn hash32(x: u32) -> u32 {
  let a = ((x ^ (x >> 16u)) * 2246822519u);
  let b = ((a ^ (a >> 13u)) * 3266489917u);
  return (b ^ (b >> 16u));
}

fn unitOf(h: u32) -> f32 {
  return ((f32((h >> 8u)) + 0.5) * 5.960464477539063e-8);
}

fn gradient(p: vec2<i32>) -> vec2<f32> {
  let a = (unitOf(hash32(((u32(p.x) * 2654435761u) + hash32(u32(p.y))))) * TAU);
  return vec2<f32>(cos(a), sin(a));
}

fn gnoise(p: vec2<f32>) -> f32 {
  let i = floor(p);
  let f = (p - i);
  let u = (((f * f) * f) * ((f * ((f * 6.0) - 15.0)) + 10.0));
  let c = vec2<i32>(i);
  let a = dot(gradient(c), f);
  let b = dot(gradient((c + vec2<i32>(1, 0))), (f - vec2<f32>(1.0, 0.0)));
  let d = dot(gradient((c + vec2<i32>(0, 1))), (f - vec2<f32>(0.0, 1.0)));
  let e = dot(gradient((c + vec2<i32>(1, 1))), (f - vec2<f32>(1.0, 1.0)));
  return (mix(mix(a, b, u.x), mix(d, e, u.x), u.y) * 1.41421356);
}

fn fbm(p: vec2<f32>, octaves: i32) -> f32 {
  let _licm0 = vec2<f32>(17.3, 9.1);
  var sum: f32 = 0.0;
  var amp: f32 = 0.5;
  var q: vec2<f32> = p;
  for (var o: i32 = 0; (o < octaves); o = (o + 1)) {
    sum += (amp * gnoise(q));
    q = ((q * 2.0) + _licm0);
    amp *= 0.5;
  }
  return sum;
}

fn shoreLevel(p: vec2<f32>, offshore: f32) -> f32 {
  let _i6_theta = (((V.time + ((1.5 * pow(offshore, 0.6666666666666666)) / sqrt((GRAVITY * V.deanA)))) / (0.5 * V.swashPeriod)) + (0.07 * ((1.7 * sin(((p.x / 47.0) + (1.3 * sin((p.y / 61.0)))))) + (1.1 * sin(((p.y / 38.0) + 0.6))))));
  let _gv0 = floor(_i6_theta);
  let _i6_k = i32(_gv0);
  let _i6_u = (_i6_theta - _gv0);
  let _i6_x = select(((_i6_u - UPRUSH) / (1.0 - UPRUSH)), (1.0 - (_i6_u / UPRUSH)), (_i6_u < UPRUSH));
  let _i6_run = (1.0 - (_i6_x * _i6_x));
  let _i6_reach = clamp((1.0 - (offshore / (0.3 * V.surfWidth))), 0.0, 1.0);
  let _i6_u_ = unitOf(hash32(((u32(_i6_k) * 2654435761u) + 1481765933u)));
  let _i6_ret = clamp(sqrt((-log(_i6_u_))), 0.45, 1.75);
  let _i6_level = ((V.setup * clamp((1.0 - (offshore / V.surfWidth)), 0.0, 1.0)) + ((V.swash * ((_i6_run * clamp((0.45 + (0.6 * _i6_ret)), 0.65, 1.1)) - 0.5)) * _i6_reach));
  return _i6_level;
}

fn skyRadiance(dir: vec3<f32>) -> vec3<f32> {
  let size = vec2<f32>(textureDimensions(skyTex));
  let elevation = asin(clamp(dir.y, 0.0, 1.0));
  let u = (atan2(dir.z, dir.x) / (2.0 * PI));
  let v = sqrt((elevation / (0.5 * PI)));
  return textureSampleLevel(skyTex, skySmp, vec2<f32>(u, (((v * (size.y - 1.0)) + 0.5) / size.y)), 0.0).rgb;
}

fn fresnel(cosI: f32, n: f32) -> f32 {
  let c = clamp(cosI, 0.0, 1.0);
  let sinT2 = ((1.0 - (c * c)) / (n * n));
  let cosT = sqrt(max((1.0 - sinT2), 0.0));
  let _lc0 = (n * cosT);
  let rs = ((c - _lc0) / (c + _lc0));
  let _lc1 = (n * c);
  let rp = ((_lc1 - cosT) / (_lc1 + cosT));
  return (0.5 * ((rs * rs) + (rp * rp)));
}

fn directionVariance(f: ptr<function, SlopeFrame>, d: vec3<f32>) -> f32 {
  let x = dot(d, (*f).along);
  let y = dot(d, (*f).across);
  let _lc0 = (x * x);
  let _lc1 = (y * y);
  return ((((_lc0 * (*f).variance.x) + (_lc1 * (*f).variance.y)) + (1e-9 * (*f).variance.x)) / ((_lc0 + _lc1) + 1e-9));
}

fn smithLambda(cosine: f32, variance: f32) -> f32 {
  let c = clamp(cosine, 0.001, 0.9999);
  let a = (c / sqrt((((1.0 - (c * c)) * 2.0) * variance)));
  let _cse0 = sqrt(glitter_PI);
  let _lc0 = exp(((-a) * a));
  return max(((_lc0 - ((a * _cse0) * ((2.0 * _lc0) / ((2.319 * a) + sqrt((4.0 + ((1.52 * a) * a))))))) / ((2.0 * a) * _cse0)), 0.0);
}

fn sunShadow(world: vec3<f32>, steps: i32, growth: f32) -> f32 {
  let _licm0 = world.xz;
  let _licm1 = world.y;
  let sun = V.sunDir;
  let flat = length(sun.xz);
  let _gv0 = max(flat, 0.0001);
  let dir = (sun.xz / _gv0);
  let rise = (sun.y / _gv0);
  var lit: f32 = 1.0;
  var reach: f32 = (M.cell * 1.5);
  for (var i: i32 = 0; (i < steps); i = (i + 1)) {
    let h = terrainSample((_licm0 + (dir * reach))).x;
    let ray = (_licm1 + (rise * reach));
    lit = min(lit, clamp(((((ray - h) / reach) * 12.0) + 0.5), 0.0, 1.0));
    reach *= growth;
  }
  return lit;
}

fn slopeAt(p: vec2<f32>, amplitude: f32, depth: f32) -> vec2<f32> {
  let _licm1 = (-depth);
  var sum: vec2<f32> = vec2<f32>(0.0, 0.0);
  for (var c: u32 = 0u; (c < 3u); c = (c + 1u)) {
    let _gv0 = V.cascades[c].length;
    let sharp = exp((_licm1 / (0.15 * _gv0)));
    sum += (textureSampleLevel(slope, smp, (p / _gv0), c, 0.0).xy * sharp);
  }
  return (sum * amplitude);
}

fn bedOffset(surface: vec2<f32>, depth: f32, amplitude: f32) -> vec2<f32> {
  let s = slopeAt(surface, amplitude, depth);
  let r = refract((-V.sunDir), normalize(vec3<f32>((-s.x), 1.0, (-s.y))), (1.0 / O.index));
  return (surface + ((r.xz / max((-r.y), 0.05)) * depth));
}

@vertex
fn skyVs(@builtin(vertex_index) vi: u32) -> @builtin(position) vec4<f32> {
  let x = ((f32((vi & 1u)) * 4.0) - 1.0);
  let y = ((f32((vi >> 1u)) * 4.0) - 1.0);
  return vec4<f32>(x, y, 1.0, 1.0);
}

@fragment
fn skyFs(@builtin(position) p: vec4<f32>) -> SceneOut {
  let _i0a0 = p.xy;
  let _gv0 = (((_i0a0.x / V.screen.x) * 2.0) - 1.0);
  let _gv1 = (1.0 - ((_i0a0.y / V.screen.y) * 2.0));
  let _i0_near = (V.invViewProj * vec4<f32>(_gv0, _gv1, 0.0, 1.0));
  let _i0_far = (V.invViewProj * vec4<f32>(_gv0, _gv1, 1.0, 1.0));
  let _i0ret = normalize(((_i0_far.xyz / _i0_far.w) - (_i0_near.xyz / _i0_near.w)));
  return SceneOut(vec4<f32>((skyRadiance(_i0ret) + ((V.sunIrradiance / A.sunSolidAngle) * _smoothstep_f32((A.sunCosRadius - 0.000002), (A.sunCosRadius + 0.000002), dot(_i0ret, A.sunDir)))), 1.0), 1.0);
}

@vertex
fn terrainVs(@builtin(vertex_index) vi: u32) -> TerrainVarying {
  let _i1a1 = u32(V.terrainMesh.x);
  let _i1_quad = (vi / 6u);
  let _i1_corner = (vi % 6u);
  let _i1_cx = f32(((_i1_quad % _i1a1) + u32((((_i1_corner == 1u) || (_i1_corner == 3u)) || (_i1_corner == 4u)))));
  let _i1_cy = f32(((_i1_quad / _i1a1) + u32((((_i1_corner == 2u) || (_i1_corner == 4u)) || (_i1_corner == 5u)))));
  let _i1ret = vec2<f32>(_i1_cx, _i1_cy);
  let c = (_i1ret / V.terrainMesh);
  let p = ((c - 0.5) * V.terrainSize);
  let world = vec3<f32>(p.x, terrainSample(p).x, p.y);
  return TerrainVarying((V.viewProj * vec4<f32>(world, 1.0)), world);
}

@fragment
fn terrainFs(t: TerrainVarying) -> SceneOut {
  let here = terrainSample(t.world.xz);
  let deep = (shoreLevel(t.world.xz, max((-here.z), 0.0)) - t.world.y);
  let _cse0 = (V.waterOff == 0.0);
  if ((((((deep > 0.1) && _cse0) && ((u32(V.skip) & 512u) == 0u)) && (V.debug != 1.0)) && (V.debug != 2.0))) {
    return SceneOut(vec4<f32>(0.0, 0.0, 0.0, 1.0), t.pos.z);
  }
  let _i11a0 = t.world;
  let _i11_p = _i11a0.xz;
  let _i11_s = terrainSample(_i11_p);
  let _i11_h = _i11a0.y;
  let _i11_a1 = M.cell;
  let _lc0 = vec2<f32>(_i11_a1, 0.0);
  let _i11_hx = (terrainSample((_i11_p + _lc0)).x - terrainSample((_i11_p - _lc0)).x);
  let _lc1 = vec2<f32>(0.0, _i11_a1);
  let _i11_hz = (terrainSample((_i11_p + _lc1)).x - terrainSample((_i11_p - _lc1)).x);
  let _i11_ret = normalize(vec3<f32>((-_i11_hx), (2.0 * _i11_a1), (-_i11_hz)));
  let _i11_tangent = (sqrt(max((1.0 - (_i11_ret.y * _i11_ret.y)), 0.0)) / max(_i11_ret.y, 0.05));
  let _i11_patch = fbm((_i11_p / 23.0), 4);
  let _i11_level = shoreLevel(_i11_p, max((-_i11_s.z), 0.0));
  let _i11_under = (false || ((_i11_h < _i11_level) && _cse0));
  let _i11_depth = max((_i11_level - _i11_h), 0.0);
  let _gv0 = f32(_i11_under);
  let _i11_seen = (1.0 - (_gv0 * smoothstep(DETAIL_FADE, DETAIL_GONE, _i11_depth)));
  let _gv10 = distance(V.camera, _i11a0);
  let _gv1 = (1.0 - smoothstep(60.0, 300.0, _gv10));
  let _i11_seeGrain = (_i11_seen * _gv1);
  var _i11_grain: f32 = 0.0;
  if ((_i11_seeGrain > 0.0)) {
    _i11_grain = (fbm((_i11_p / 1.7), 3) * _i11_seeGrain);
  }
  let _i11_rockW = _smoothstep_f32((M.rockSlope * 0.72), M.rockSlope, (_i11_tangent + (0.25 * _i11_patch)));
  let _i11_coastal = (1.0 - smoothstep(4.0, 9.0, (_i11_h + (2.0 * _i11_patch))));
  let _gv2 = (1.0 - _i11_rockW);
  let _i11_sandW = clamp((max((_i11_s.y * _i11_coastal), (1.0 - smoothstep(0.2, 0.8, _i11_h))) * _gv2), 0.0, 1.0);
  let _gv3 = (1.0 - _i11_sandW);
  let _i11_grassW = ((_gv3 * _gv2) * _smoothstep_f32(M.grassLine, (M.grassLine + 3.0), (_i11_h + (3.0 * _i11_patch))));
  let _i11_soilW = max(((_gv3 - _i11_rockW) - _i11_grassW), 0.0);
  let _i11_near = (1.0 - smoothstep(150.0, 600.0, _gv10));
  let _i11_strata = (0.9 + ((0.25 * _i11_near) * gnoise(vec2<f32>(((_i11_h * 0.11) + (_i11_patch * 1.5)), 0.5))));
  let _lc2 = (1.0 + (0.3 * _i11_grain));
  var _i11_albedo: vec3<f32> = (((((M.sand * (1.0 + (0.12 * _i11_grain))) * _i11_sandW) + (((M.rock * _i11_strata) * _lc2) * _i11_rockW)) + ((M.grass * ((1.0 + (0.5 * _i11_patch)) + (0.2 * _i11_grain))) * _i11_grassW)) + ((M.soil * _lc2) * _i11_soilW));
  let _i11_bumpiness = (((((_gv1 * 0.5) * _i11_rockW) + (0.08 * _i11_sandW)) + (0.25 * _i11_grassW)) + (0.2 * _i11_soilW));
  var _i11_bump: vec2<f32> = vec2<f32>(0.0, 0.0);
  let _gv4 = (_i11_seen > 0.0);
  if ((_gv4 && (false == false))) {
    let _cse1 = vec2<f32>(0.35, 0.0);
    let _cse2 = vec2<f32>(0.0, 0.35);
    _i11_bump = (vec2<f32>((fbm(((_i11_p + _cse1) / 1.3), 3) - fbm(((_i11_p - _cse1) / 1.3), 3)), (fbm(((_i11_p + _cse2) / 1.3), 3) - fbm(((_i11_p - _cse2) / 1.3), 3))) * _i11_seen);
  }
  let _i11_n = normalize((_i11_ret + ((vec3<f32>((-_i11_bump.x), 0.0, (-_i11_bump.y)) * (_i11_bumpiness / 0.7)) * 1.3)));
  let _i11_wet = textureSampleLevel(wetTex, clampSmp, ((_i11_p / V.terrainSize) + 0.5), 0.0);
  let _i11_damp = max(smoothstep(-0.02, 0.1, (_i11_wet.x - _i11_h)), _gv0);
  let _i11_film = (((max(smoothstep(0.0, 0.05, (_i11_wet.y - _i11_h)), 0.0) * (1.0 - smoothstep(0.02, 0.3, (_i11_h - _i11_level)))) * f32((_i11_under == false))) * _i11_sandW);
  _i11_albedo *= mix(1.0, M.wetFactor, (_i11_damp * (1.0 - _i11_grassW)));
  let _i11_sun = V.sunDir;
  var _i11_shadow: f32 = 1.0;
  if (_gv4) {
    var _i11_steps: i32 = 28;
    var _i11_growth: f32 = 1.22;
    _i11_shadow = mix(1.0, sunShadow(_i11a0, _i11_steps, _i11_growth), _i11_seen);
  }
  let _i11_skyVis = (0.5 + (0.5 * _i11_n.y));
  var _i11_sunLight: vec3<f32> = ((V.sunIrradiance * clamp(dot(_i11_n, _i11_sun), 0.0, 1.0)) * _i11_shadow);
  let _gv5 = max(_i11_sun.y, 0.0);
  let _i11_ground = ((((V.sunIrradiance * _gv5) + V.skyIrradiance) * 0.2) * (1.0 - _i11_skyVis));
  let _gv6 = (V.skyIrradiance * _i11_skyVis);
  var _i11_skyLight: vec3<f32> = (_gv6 + _i11_ground);
  if (_i11_under) {
    let _cse3 = vec3<f32>(0.0, 1.0, 0.0);
    let _cse4 = (1.0 / O.index);
    let _i11_inWater = refract((-_i11_sun), _cse3, _cse4);
    let _i11_down = max((-_i11_inWater.y), 0.05);
    let _i11_enter = (((1.0 - fresnel(_i11_sun.y, O.index)) * _gv5) / _i11_down);
    let _i11_sharp = (_i11_seen * exp(((-_gv10) / 180.0)));
    var _i11_focus: f32 = 1.0;
    if ((_i11_sharp > 0.02)) {
      let _i11_a0 = (-_i11_s.x);
      let _i11_x = (sqrt(clamp((_i11_a0 / V.shoalDepth), 0.0, 1.0)) * 31.0);
      let _i11_i = u32(min(floor(_i11_x), 30.0));
      let _i11_f = (_i11_x - f32(_i11_i));
      let _lc3 = (_i11_i + 1u);
      let _i11_ret_ = vec2<f32>(mix(V.shoal[_i11_i].v, V.shoal[_lc3].v, _i11_f), 0.0);
      let _i11_ret__ = _i11_ret_.x;
      let _i11_flat = refract((-V.sunDir), _cse3, _cse4);
      let _i11_surface = (_i11_p - ((_i11_flat.xz / max((-_i11_flat.y), 0.05)) * _i11_depth));
      let _i11_e = max(0.1, (0.04 * _i11_depth));
      let _gv7 = vec2<f32>(_i11_e, 0.0);
      let _i11_px = bedOffset((_i11_surface + _gv7), _i11_depth, _i11_ret__);
      let _i11_mx = bedOffset((_i11_surface - _gv7), _i11_depth, _i11_ret__);
      let _gv8 = vec2<f32>(0.0, _i11_e);
      let _i11_pz = bedOffset((_i11_surface + _gv8), _i11_depth, _i11_ret__);
      let _i11_mz = bedOffset((_i11_surface - _gv8), _i11_depth, _i11_ret__);
      let _gv9 = (2.0 * _i11_e);
      let _i11_dx = ((_i11_px - _i11_mx) / _gv9);
      let _i11_dz = ((_i11_pz - _i11_mz) / _gv9);
      let _i11_area = abs(((_i11_dx.x * _i11_dz.y) - (_i11_dx.y * _i11_dz.x)));
      let _i11_ret___ = min((1.0 / max(_i11_area, 0.15)), 5.0);
      _i11_focus = mix(1.0, _i11_ret___, _i11_sharp);
    }
    let _cse5 = (-O.attenuation);
    _i11_sunLight = (((((V.sunIrradiance * _i11_enter) * clamp(dot(_i11_n, (-_i11_inWater)), 0.0, 1.0)) * _i11_shadow) * _i11_focus) * exp((_cse5 * (_i11_depth / _i11_down))));
    _i11_skyLight = ((_gv6 * (1.0 - fresnel(0.5, O.index))) * exp((_cse5 * _i11_depth)));
  }
  var _i11_radiance: vec3<f32> = ((_i11_albedo / bed_PI) * (_i11_sunLight + _i11_skyLight));
  if ((_i11_film > 0.0)) {
    let _i11_toEye = normalize((V.camera - _i11a0));
    let _i11_mirror = reflect((-_i11_toEye), _i11_ret);
    let _i11_shine = fresnel(clamp(dot(_i11_ret, _i11_toEye), 0.0, 1.0), O.index);
    let _i11_reflected = skyRadiance(vec3<f32>(_i11_mirror.x, abs(_i11_mirror.y), _i11_mirror.z));
    let _i11_a1_ = V.windAngle;
    let _i11_a2 = O.subgridSlope;
    let _i11_a3 = O.upwindShare;
    let _i11_wind = vec3<f32>(cos(_i11_a1_), 0.0, sin(_i11_a1_));
    let _i11_along = normalize((_i11_wind - (_i11_ret * dot(_i11_wind, _i11_ret))));
    let _i11_across = cross(_i11_ret, _i11_along);
    let _i11_variance = max(vec2<f32>((_i11_a2 * _i11_a3), (_i11_a2 * (1.0 - _i11_a3))), vec2<f32>(0.00002, 0.00002));
    var _i11_ret____: SlopeFrame = SlopeFrame(_i11_ret, _i11_along, _i11_across, _i11_variance);
    let _i11_a3_ = O.index;
    let _i11_h_ = normalize((_i11_sun + _i11_toEye));
    let _i11_hz_ = max(dot(_i11_h_, _i11_ret), 0.05);
    let _i11_sx = (dot(_i11_h_, _i11_along) / _i11_hz_);
    let _i11_sy = (dot(_i11_h_, _i11_across) / _i11_hz_);
    let _i11_density = (exp((-0.5 * (((_i11_sx * _i11_sx) / _i11_variance.x) + ((_i11_sy * _i11_sy) / _i11_variance.y)))) / ((2.0 * glitter_PI) * sqrt((_i11_variance.x * _i11_variance.y))));
    let _i11_cosView = max(dot(_i11_toEye, _i11_ret), 0.01);
    let _i11_cosSun = dot(_i11_sun, _i11_ret);
    let _i11_masking = ((1.0 + smithLambda(_i11_cosView, directionVariance(&_i11_ret____, _i11_toEye))) + smithLambda(_i11_cosSun, directionVariance(&_i11_ret____, _i11_sun)));
    let _i11_ret_____ = (((fresnel(dot(_i11_h_, _i11_toEye), _i11_a3_) * _i11_density) * step(0.0, _i11_cosSun)) / ((((((4.0 * _i11_hz_) * _i11_hz_) * _i11_hz_) * _i11_hz_) * _i11_cosView) * _i11_masking));
    let _i11_glint = (((V.sunIrradiance * _i11_ret_____) * step(0.0, _i11_sun.y)) * _i11_shadow);
    _i11_radiance = mix(_i11_radiance, (((_i11_radiance * (1.0 - _i11_shine)) + (_i11_reflected * _i11_shine)) + _i11_glint), _i11_film);
  }
  var _i11ret: Ground = Ground(_i11_radiance, _i11_sandW, _i11_grassW, _i11_rockW, _i11_damp, _i11_film, _gv0);
  let toEye = normalize((V.camera - t.world));
  var radiance: vec3<f32> = _i11ret.radiance;
  if (((_i11ret.under < 0.5) || (A.haze > 0.0))) {
    let _i7a1 = (-toEye);
    let _i7a2 = distance(V.camera, t.world);
    let _i7_through = exp(((-(A.rayleigh + vec3<f32>((A.mieExtinction + A.haze)))) * _i7a2));
    let _i7_flat = normalize(vec3<f32>(_i7a1.x, 0.015, _i7a1.z));
    let _i7ret = ((radiance * _i7_through) + (skyRadiance(_i7_flat) * (vec3<f32>(1.0, 1.0, 1.0) - _i7_through)));
    radiance = _i7ret;
  }
  radiance = select(radiance, vec3<f32>(_i11ret.sandW, _i11ret.grassW, _i11ret.rockW), (V.debug == 1.0));
  radiance = select(radiance, vec3<f32>(_i11ret.damp, _i11ret.film, _i11ret.under), (V.debug == 2.0));
  return SceneOut(vec4<f32>(radiance, 1.0), t.pos.z);
}
`,bindings:[{name:"V",emitted:"V",emittedGlsl:"V",space:"uniform",group:0,binding:0,type:"struct:View",resource:{resourceKind:"uniform-buffer",structName:"View",structEmitted:"View"},stages:["vertex","fragment"],rule:"std140",layout:{kind:"struct",size:1376,fields:[{name:"viewProj",offset:0,layout:{kind:"matrix",columns:4,rows:4,columnStride:16}},{name:"invViewProj",offset:64,layout:{kind:"matrix",columns:4,rows:4,columnStride:16}},{name:"camera",offset:128,layout:{kind:"vector",size:3,type:"f32"}},{name:"time",offset:140,layout:{kind:"scalar",type:"f32"}},{name:"sunDir",offset:144,layout:{kind:"vector",size:3,type:"f32"}},{name:"horizon",offset:156,layout:{kind:"scalar",type:"f32"}},{name:"sunIrradiance",offset:160,layout:{kind:"vector",size:3,type:"f32"}},{name:"exposure",offset:172,layout:{kind:"scalar",type:"f32"}},{name:"skyIrradiance",offset:176,layout:{kind:"vector",size:3,type:"f32"}},{name:"debug",offset:188,layout:{kind:"scalar",type:"f32"}},{name:"grid",offset:192,layout:{kind:"vector",size:2,type:"f32"}},{name:"screen",offset:200,layout:{kind:"vector",size:2,type:"f32"}},{name:"terrainGrid",offset:208,layout:{kind:"vector",size:2,type:"f32"}},{name:"terrainMesh",offset:216,layout:{kind:"vector",size:2,type:"f32"}},{name:"terrainSize",offset:224,layout:{kind:"scalar",type:"f32"}},{name:"dt",offset:228,layout:{kind:"scalar",type:"f32"}},{name:"setup",offset:232,layout:{kind:"scalar",type:"f32"}},{name:"swash",offset:236,layout:{kind:"scalar",type:"f32"}},{name:"swashPeriod",offset:240,layout:{kind:"scalar",type:"f32"}},{name:"surfWidth",offset:244,layout:{kind:"scalar",type:"f32"}},{name:"deanA",offset:248,layout:{kind:"scalar",type:"f32"}},{name:"filmRate",offset:252,layout:{kind:"scalar",type:"f32"}},{name:"dampRate",offset:256,layout:{kind:"scalar",type:"f32"}},{name:"waterOff",offset:260,layout:{kind:"scalar",type:"f32"}},{name:"shoalDepth",offset:264,layout:{kind:"scalar",type:"f32"}},{name:"hs",offset:268,layout:{kind:"scalar",type:"f32"}},{name:"fadeOff",offset:272,layout:{kind:"scalar",type:"f32"}},{name:"windAngle",offset:276,layout:{kind:"scalar",type:"f32"}},{name:"foamScale",offset:280,layout:{kind:"scalar",type:"f32"}},{name:"windSpeed",offset:284,layout:{kind:"scalar",type:"f32"}},{name:"cascades",offset:288,layout:{kind:"array",length:3,stride:16,element:{kind:"struct",size:16,fields:[{name:"length",offset:0,layout:{kind:"scalar",type:"f32"}},{name:"shortWave",offset:4,layout:{kind:"scalar",type:"f32"}},{name:"longWave",offset:8,layout:{kind:"scalar",type:"f32"}},{name:"variance",offset:12,layout:{kind:"scalar",type:"f32"}}]}}},{name:"shoal",offset:336,layout:{kind:"array",length:32,stride:16,element:{kind:"scalar",type:"f32"}}},{name:"breaking",offset:848,layout:{kind:"array",length:32,stride:16,element:{kind:"scalar",type:"f32"}}},{name:"tile",offset:1360,layout:{kind:"vector",size:2,type:"f32"}},{name:"skip",offset:1368,layout:{kind:"scalar",type:"f32"}},{name:"surfSediment",offset:1372,layout:{kind:"scalar",type:"f32"}}]}},{name:"terrainTex",emitted:"terrainTex",emittedGlsl:"terrainTex",space:"uniform",group:0,binding:1,type:"texture_2d<f32>",resource:{resourceKind:"texture",textureDim:"2d",textureElem:"f32",sampleType:"float"},stages:["vertex","fragment"]},{name:"clampSmp",emitted:"clampSmp",space:"uniform",group:0,binding:2,type:"sampler",resource:{resourceKind:"sampler"},stages:["vertex","fragment"]},{name:"A",emitted:"A",emittedGlsl:"A",space:"uniform",group:0,binding:3,type:"struct:Atmosphere",resource:{resourceKind:"uniform-buffer",structName:"Atmosphere",structEmitted:"Atmosphere"},stages:["fragment"],rule:"std140",layout:{kind:"struct",size:112,fields:[{name:"rayleigh",offset:0,layout:{kind:"vector",size:3,type:"f32"}},{name:"rayleighHeight",offset:12,layout:{kind:"scalar",type:"f32"}},{name:"ozone",offset:16,layout:{kind:"vector",size:3,type:"f32"}},{name:"mieHeight",offset:28,layout:{kind:"scalar",type:"f32"}},{name:"solar",offset:32,layout:{kind:"vector",size:3,type:"f32"}},{name:"mieScattering",offset:44,layout:{kind:"scalar",type:"f32"}},{name:"sunDir",offset:48,layout:{kind:"vector",size:3,type:"f32"}},{name:"mieExtinction",offset:60,layout:{kind:"scalar",type:"f32"}},{name:"mieG",offset:64,layout:{kind:"scalar",type:"f32"}},{name:"bottom",offset:68,layout:{kind:"scalar",type:"f32"}},{name:"top",offset:72,layout:{kind:"scalar",type:"f32"}},{name:"sunCosRadius",offset:76,layout:{kind:"scalar",type:"f32"}},{name:"sunSolidAngle",offset:80,layout:{kind:"scalar",type:"f32"}},{name:"observer",offset:84,layout:{kind:"scalar",type:"f32"}},{name:"haze",offset:88,layout:{kind:"scalar",type:"f32"}},{name:"tile",offset:96,layout:{kind:"vector",size:2,type:"f32"}}]}},{name:"skyTex",emitted:"skyTex",emittedGlsl:"skyTex",space:"uniform",group:0,binding:4,type:"texture_2d<f32>",resource:{resourceKind:"texture",textureDim:"2d",textureElem:"f32",sampleType:"float"},stages:["fragment"]},{name:"skySmp",emitted:"skySmp",space:"uniform",group:0,binding:5,type:"sampler",resource:{resourceKind:"sampler"},stages:["fragment"]},{name:"M",emitted:"M",emittedGlsl:"M",space:"uniform",group:0,binding:6,type:"struct:Materials",resource:{resourceKind:"uniform-buffer",structName:"Materials",structEmitted:"Materials"},stages:["fragment"],rule:"std140",layout:{kind:"struct",size:64,fields:[{name:"sand",offset:0,layout:{kind:"vector",size:3,type:"f32"}},{name:"wetFactor",offset:12,layout:{kind:"scalar",type:"f32"}},{name:"rock",offset:16,layout:{kind:"vector",size:3,type:"f32"}},{name:"rockSlope",offset:28,layout:{kind:"scalar",type:"f32"}},{name:"grass",offset:32,layout:{kind:"vector",size:3,type:"f32"}},{name:"grassLine",offset:44,layout:{kind:"scalar",type:"f32"}},{name:"soil",offset:48,layout:{kind:"vector",size:3,type:"f32"}},{name:"cell",offset:60,layout:{kind:"scalar",type:"f32"}}]}},{name:"wetTex",emitted:"wetTex",emittedGlsl:"wetTex",space:"uniform",group:0,binding:7,type:"texture_2d<f32>",resource:{resourceKind:"texture",textureDim:"2d",textureElem:"f32",sampleType:"float"},stages:["fragment"]},{name:"slope",emitted:"slope",emittedGlsl:"slope",space:"uniform",group:0,binding:8,type:"texture_2d_array<f32>",resource:{resourceKind:"texture",textureDim:"2d-array",textureElem:"f32",sampleType:"float"},stages:["fragment"]},{name:"smp",emitted:"smp",space:"uniform",group:0,binding:9,type:"sampler",resource:{resourceKind:"sampler"},stages:["fragment"]},{name:"O",emitted:"O",emittedGlsl:"O",space:"uniform",group:0,binding:10,type:"struct:Optics",resource:{resourceKind:"uniform-buffer",structName:"Optics",structEmitted:"Optics"},stages:["fragment"],rule:"std140",layout:{kind:"struct",size:96,fields:[{name:"attenuation",offset:0,layout:{kind:"vector",size:3,type:"f32"}},{name:"index",offset:12,layout:{kind:"scalar",type:"f32"}},{name:"scattering",offset:16,layout:{kind:"vector",size:3,type:"f32"}},{name:"particleG",offset:28,layout:{kind:"scalar",type:"f32"}},{name:"backscatter",offset:32,layout:{kind:"vector",size:3,type:"f32"}},{name:"subgridSlope",offset:44,layout:{kind:"scalar",type:"f32"}},{name:"particleScattering",offset:48,layout:{kind:"vector",size:3,type:"f32"}},{name:"foamAlbedo",offset:60,layout:{kind:"scalar",type:"f32"}},{name:"white",offset:64,layout:{kind:"vector",size:3,type:"f32"}},{name:"reflectanceFactor",offset:76,layout:{kind:"scalar",type:"f32"}},{name:"upwindShare",offset:80,layout:{kind:"scalar",type:"f32"}}]}}],entries:[{name:"skyVs",emitted:"skyVs",stage:"vertex",inputs:[{name:"vi",emitted:"vi",type:"u32",builtin:"vertex_index"}],outputs:[{name:"_ret",emitted:"_ret",type:"vec4<f32>",builtin:"position"}],bindings:[],line:{file:"/tmp/ts-new/scratch/ocean/src/scene.shade.ts",line:19}},{name:"skyFs",emitted:"skyFs",stage:"fragment",inputs:[{name:"p",emitted:"p",type:"vec4<f32>",builtin:"position"}],outputs:[{name:"color",emitted:"color",type:"vec4<f32>",location:0},{name:"depth",emitted:"depth",type:"f32",location:1}],bindings:[{name:"V",writes:!1},{name:"A",writes:!1},{name:"skyTex",writes:!1},{name:"skySmp",writes:!1}],line:{file:"/tmp/ts-new/scratch/ocean/src/scene.shade.ts",line:26}},{name:"terrainVs",emitted:"terrainVs",stage:"vertex",inputs:[{name:"vi",emitted:"vi",type:"u32",builtin:"vertex_index"}],outputs:[{name:"pos",emitted:"pos",type:"vec4<f32>",builtin:"position"},{name:"world",emitted:"world",type:"vec3<f32>",location:0,interpolate:["perspective","center"],emittedGlsl:"world"}],bindings:[{name:"V",writes:!1},{name:"terrainTex",writes:!1},{name:"clampSmp",writes:!1}],line:{file:"/tmp/ts-new/scratch/ocean/src/scene.shade.ts",line:32}},{name:"terrainFs",emitted:"terrainFs",stage:"fragment",inputs:[{name:"pos",emitted:"pos",type:"vec4<f32>",builtin:"position"},{name:"world",emitted:"world",type:"vec3<f32>",location:0,interpolate:["perspective","center"],emittedGlsl:"world"}],outputs:[{name:"color",emitted:"color",type:"vec4<f32>",location:0},{name:"depth",emitted:"depth",type:"f32",location:1}],bindings:[{name:"V",writes:!1},{name:"terrainTex",writes:!1},{name:"clampSmp",writes:!1},{name:"A",writes:!1},{name:"skyTex",writes:!1},{name:"skySmp",writes:!1},{name:"M",writes:!1},{name:"wetTex",writes:!1},{name:"slope",writes:!1},{name:"smp",writes:!1},{name:"O",writes:!1}],line:{file:"/tmp/ts-new/scratch/ocean/src/scene.shade.ts",line:40}}],structs:[{name:"Cascade",emitted:"Cascade",fields:[{name:"length",emitted:"length",type:"f32"},{name:"shortWave",emitted:"shortWave",type:"f32"},{name:"longWave",emitted:"longWave",type:"f32"},{name:"variance",emitted:"variance",type:"f32"}],uniform:{name:"Cascade",emitted:"Cascade",size:16,align:16,fields:[{name:"length",emitted:"length",type:"f32",offset:0,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"shortWave",emitted:"shortWave",type:"f32",offset:4,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"longWave",emitted:"longWave",type:"f32",offset:8,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"variance",emitted:"variance",type:"f32",offset:12,align:4,size:4,shape:{kind:"scalar",type:"f32"}}]},storage:{name:"Cascade",emitted:"Cascade",size:16,align:4,fields:[{name:"length",emitted:"length",type:"f32",offset:0,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"shortWave",emitted:"shortWave",type:"f32",offset:4,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"longWave",emitted:"longWave",type:"f32",offset:8,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"variance",emitted:"variance",type:"f32",offset:12,align:4,size:4,shape:{kind:"scalar",type:"f32"}}]}},{name:"View",emitted:"View",fields:[{name:"viewProj",emitted:"viewProj",type:"mat4x4<f32>"},{name:"invViewProj",emitted:"invViewProj",type:"mat4x4<f32>"},{name:"camera",emitted:"camera",type:"vec3<f32>"},{name:"time",emitted:"time",type:"f32"},{name:"sunDir",emitted:"sunDir",type:"vec3<f32>"},{name:"horizon",emitted:"horizon",type:"f32"},{name:"sunIrradiance",emitted:"sunIrradiance",type:"vec3<f32>"},{name:"exposure",emitted:"exposure",type:"f32"},{name:"skyIrradiance",emitted:"skyIrradiance",type:"vec3<f32>"},{name:"debug",emitted:"debug",type:"f32"},{name:"grid",emitted:"grid",type:"vec2<f32>"},{name:"screen",emitted:"screen",type:"vec2<f32>"},{name:"terrainGrid",emitted:"terrainGrid",type:"vec2<f32>"},{name:"terrainMesh",emitted:"terrainMesh",type:"vec2<f32>"},{name:"terrainSize",emitted:"terrainSize",type:"f32"},{name:"dt",emitted:"dt",type:"f32"},{name:"setup",emitted:"setup",type:"f32"},{name:"swash",emitted:"swash",type:"f32"},{name:"swashPeriod",emitted:"swashPeriod",type:"f32"},{name:"surfWidth",emitted:"surfWidth",type:"f32"},{name:"deanA",emitted:"deanA",type:"f32"},{name:"filmRate",emitted:"filmRate",type:"f32"},{name:"dampRate",emitted:"dampRate",type:"f32"},{name:"waterOff",emitted:"waterOff",type:"f32"},{name:"shoalDepth",emitted:"shoalDepth",type:"f32"},{name:"hs",emitted:"hs",type:"f32"},{name:"fadeOff",emitted:"fadeOff",type:"f32"},{name:"windAngle",emitted:"windAngle",type:"f32"},{name:"foamScale",emitted:"foamScale",type:"f32"},{name:"windSpeed",emitted:"windSpeed",type:"f32"},{name:"cascades",emitted:"cascades",type:"array<struct:Cascade,3>"},{name:"shoal",emitted:"shoal",type:"array<f32,32>"},{name:"breaking",emitted:"breaking",type:"array<f32,32>"},{name:"tile",emitted:"tile",type:"vec2<f32>"},{name:"skip",emitted:"skip",type:"f32"},{name:"surfSediment",emitted:"surfSediment",type:"f32"}],uniform:{name:"View",emitted:"View",size:1376,align:16,fields:[{name:"viewProj",emitted:"viewProj",type:"mat4x4<f32>",offset:0,align:16,size:64,shape:{kind:"matrix",columns:4,rows:4,columnStride:16}},{name:"invViewProj",emitted:"invViewProj",type:"mat4x4<f32>",offset:64,align:16,size:64,shape:{kind:"matrix",columns:4,rows:4,columnStride:16}},{name:"camera",emitted:"camera",type:"vec3<f32>",offset:128,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"time",emitted:"time",type:"f32",offset:140,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"sunDir",emitted:"sunDir",type:"vec3<f32>",offset:144,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"horizon",emitted:"horizon",type:"f32",offset:156,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"sunIrradiance",emitted:"sunIrradiance",type:"vec3<f32>",offset:160,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"exposure",emitted:"exposure",type:"f32",offset:172,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"skyIrradiance",emitted:"skyIrradiance",type:"vec3<f32>",offset:176,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"debug",emitted:"debug",type:"f32",offset:188,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"grid",emitted:"grid",type:"vec2<f32>",offset:192,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"screen",emitted:"screen",type:"vec2<f32>",offset:200,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"terrainGrid",emitted:"terrainGrid",type:"vec2<f32>",offset:208,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"terrainMesh",emitted:"terrainMesh",type:"vec2<f32>",offset:216,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"terrainSize",emitted:"terrainSize",type:"f32",offset:224,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"dt",emitted:"dt",type:"f32",offset:228,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"setup",emitted:"setup",type:"f32",offset:232,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"swash",emitted:"swash",type:"f32",offset:236,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"swashPeriod",emitted:"swashPeriod",type:"f32",offset:240,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"surfWidth",emitted:"surfWidth",type:"f32",offset:244,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"deanA",emitted:"deanA",type:"f32",offset:248,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"filmRate",emitted:"filmRate",type:"f32",offset:252,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"dampRate",emitted:"dampRate",type:"f32",offset:256,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"waterOff",emitted:"waterOff",type:"f32",offset:260,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"shoalDepth",emitted:"shoalDepth",type:"f32",offset:264,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"hs",emitted:"hs",type:"f32",offset:268,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"fadeOff",emitted:"fadeOff",type:"f32",offset:272,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"windAngle",emitted:"windAngle",type:"f32",offset:276,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"foamScale",emitted:"foamScale",type:"f32",offset:280,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"windSpeed",emitted:"windSpeed",type:"f32",offset:284,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"cascades",emitted:"cascades",type:"array<struct:Cascade,3>",offset:288,align:16,size:48,shape:{kind:"array",element:{kind:"struct",name:"Cascade"},length:3,stride:16}},{name:"shoal",emitted:"shoal",type:"array<f32,32>",offset:336,align:16,size:512,shape:{kind:"array",element:{kind:"scalar",type:"f32"},length:32,stride:16}},{name:"breaking",emitted:"breaking",type:"array<f32,32>",offset:848,align:16,size:512,shape:{kind:"array",element:{kind:"scalar",type:"f32"},length:32,stride:16}},{name:"tile",emitted:"tile",type:"vec2<f32>",offset:1360,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"skip",emitted:"skip",type:"f32",offset:1368,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"surfSediment",emitted:"surfSediment",type:"f32",offset:1372,align:4,size:4,shape:{kind:"scalar",type:"f32"}}]},storage:{name:"View",emitted:"View",size:608,align:16,fields:[{name:"viewProj",emitted:"viewProj",type:"mat4x4<f32>",offset:0,align:16,size:64,shape:{kind:"matrix",columns:4,rows:4,columnStride:16}},{name:"invViewProj",emitted:"invViewProj",type:"mat4x4<f32>",offset:64,align:16,size:64,shape:{kind:"matrix",columns:4,rows:4,columnStride:16}},{name:"camera",emitted:"camera",type:"vec3<f32>",offset:128,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"time",emitted:"time",type:"f32",offset:140,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"sunDir",emitted:"sunDir",type:"vec3<f32>",offset:144,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"horizon",emitted:"horizon",type:"f32",offset:156,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"sunIrradiance",emitted:"sunIrradiance",type:"vec3<f32>",offset:160,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"exposure",emitted:"exposure",type:"f32",offset:172,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"skyIrradiance",emitted:"skyIrradiance",type:"vec3<f32>",offset:176,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"debug",emitted:"debug",type:"f32",offset:188,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"grid",emitted:"grid",type:"vec2<f32>",offset:192,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"screen",emitted:"screen",type:"vec2<f32>",offset:200,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"terrainGrid",emitted:"terrainGrid",type:"vec2<f32>",offset:208,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"terrainMesh",emitted:"terrainMesh",type:"vec2<f32>",offset:216,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"terrainSize",emitted:"terrainSize",type:"f32",offset:224,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"dt",emitted:"dt",type:"f32",offset:228,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"setup",emitted:"setup",type:"f32",offset:232,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"swash",emitted:"swash",type:"f32",offset:236,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"swashPeriod",emitted:"swashPeriod",type:"f32",offset:240,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"surfWidth",emitted:"surfWidth",type:"f32",offset:244,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"deanA",emitted:"deanA",type:"f32",offset:248,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"filmRate",emitted:"filmRate",type:"f32",offset:252,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"dampRate",emitted:"dampRate",type:"f32",offset:256,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"waterOff",emitted:"waterOff",type:"f32",offset:260,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"shoalDepth",emitted:"shoalDepth",type:"f32",offset:264,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"hs",emitted:"hs",type:"f32",offset:268,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"fadeOff",emitted:"fadeOff",type:"f32",offset:272,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"windAngle",emitted:"windAngle",type:"f32",offset:276,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"foamScale",emitted:"foamScale",type:"f32",offset:280,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"windSpeed",emitted:"windSpeed",type:"f32",offset:284,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"cascades",emitted:"cascades",type:"array<struct:Cascade,3>",offset:288,align:4,size:48,shape:{kind:"array",element:{kind:"struct",name:"Cascade"},length:3,stride:16}},{name:"shoal",emitted:"shoal",type:"array<f32,32>",offset:336,align:4,size:128,shape:{kind:"array",element:{kind:"scalar",type:"f32"},length:32,stride:4}},{name:"breaking",emitted:"breaking",type:"array<f32,32>",offset:464,align:4,size:128,shape:{kind:"array",element:{kind:"scalar",type:"f32"},length:32,stride:4}},{name:"tile",emitted:"tile",type:"vec2<f32>",offset:592,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"skip",emitted:"skip",type:"f32",offset:600,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"surfSediment",emitted:"surfSediment",type:"f32",offset:604,align:4,size:4,shape:{kind:"scalar",type:"f32"}}]}},{name:"Atmosphere",emitted:"Atmosphere",fields:[{name:"rayleigh",emitted:"rayleigh",type:"vec3<f32>"},{name:"rayleighHeight",emitted:"rayleighHeight",type:"f32"},{name:"ozone",emitted:"ozone",type:"vec3<f32>"},{name:"mieHeight",emitted:"mieHeight",type:"f32"},{name:"solar",emitted:"solar",type:"vec3<f32>"},{name:"mieScattering",emitted:"mieScattering",type:"f32"},{name:"sunDir",emitted:"sunDir",type:"vec3<f32>"},{name:"mieExtinction",emitted:"mieExtinction",type:"f32"},{name:"mieG",emitted:"mieG",type:"f32"},{name:"bottom",emitted:"bottom",type:"f32"},{name:"top",emitted:"top",type:"f32"},{name:"sunCosRadius",emitted:"sunCosRadius",type:"f32"},{name:"sunSolidAngle",emitted:"sunSolidAngle",type:"f32"},{name:"observer",emitted:"observer",type:"f32"},{name:"haze",emitted:"haze",type:"f32"},{name:"tile",emitted:"tile",type:"vec2<f32>"}],uniform:{name:"Atmosphere",emitted:"Atmosphere",size:112,align:16,fields:[{name:"rayleigh",emitted:"rayleigh",type:"vec3<f32>",offset:0,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"rayleighHeight",emitted:"rayleighHeight",type:"f32",offset:12,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"ozone",emitted:"ozone",type:"vec3<f32>",offset:16,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"mieHeight",emitted:"mieHeight",type:"f32",offset:28,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"solar",emitted:"solar",type:"vec3<f32>",offset:32,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"mieScattering",emitted:"mieScattering",type:"f32",offset:44,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"sunDir",emitted:"sunDir",type:"vec3<f32>",offset:48,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"mieExtinction",emitted:"mieExtinction",type:"f32",offset:60,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"mieG",emitted:"mieG",type:"f32",offset:64,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"bottom",emitted:"bottom",type:"f32",offset:68,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"top",emitted:"top",type:"f32",offset:72,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"sunCosRadius",emitted:"sunCosRadius",type:"f32",offset:76,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"sunSolidAngle",emitted:"sunSolidAngle",type:"f32",offset:80,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"observer",emitted:"observer",type:"f32",offset:84,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"haze",emitted:"haze",type:"f32",offset:88,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"tile",emitted:"tile",type:"vec2<f32>",offset:96,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}}]},storage:{name:"Atmosphere",emitted:"Atmosphere",size:112,align:16,fields:[{name:"rayleigh",emitted:"rayleigh",type:"vec3<f32>",offset:0,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"rayleighHeight",emitted:"rayleighHeight",type:"f32",offset:12,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"ozone",emitted:"ozone",type:"vec3<f32>",offset:16,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"mieHeight",emitted:"mieHeight",type:"f32",offset:28,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"solar",emitted:"solar",type:"vec3<f32>",offset:32,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"mieScattering",emitted:"mieScattering",type:"f32",offset:44,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"sunDir",emitted:"sunDir",type:"vec3<f32>",offset:48,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"mieExtinction",emitted:"mieExtinction",type:"f32",offset:60,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"mieG",emitted:"mieG",type:"f32",offset:64,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"bottom",emitted:"bottom",type:"f32",offset:68,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"top",emitted:"top",type:"f32",offset:72,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"sunCosRadius",emitted:"sunCosRadius",type:"f32",offset:76,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"sunSolidAngle",emitted:"sunSolidAngle",type:"f32",offset:80,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"observer",emitted:"observer",type:"f32",offset:84,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"haze",emitted:"haze",type:"f32",offset:88,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"tile",emitted:"tile",type:"vec2<f32>",offset:96,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}}]}},{name:"Optics",emitted:"Optics",fields:[{name:"attenuation",emitted:"attenuation",type:"vec3<f32>"},{name:"index",emitted:"index",type:"f32"},{name:"scattering",emitted:"scattering",type:"vec3<f32>"},{name:"particleG",emitted:"particleG",type:"f32"},{name:"backscatter",emitted:"backscatter",type:"vec3<f32>"},{name:"subgridSlope",emitted:"subgridSlope",type:"f32"},{name:"particleScattering",emitted:"particleScattering",type:"vec3<f32>"},{name:"foamAlbedo",emitted:"foamAlbedo",type:"f32"},{name:"white",emitted:"white",type:"vec3<f32>"},{name:"reflectanceFactor",emitted:"reflectanceFactor",type:"f32"},{name:"upwindShare",emitted:"upwindShare",type:"f32"}],uniform:{name:"Optics",emitted:"Optics",size:96,align:16,fields:[{name:"attenuation",emitted:"attenuation",type:"vec3<f32>",offset:0,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"index",emitted:"index",type:"f32",offset:12,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"scattering",emitted:"scattering",type:"vec3<f32>",offset:16,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"particleG",emitted:"particleG",type:"f32",offset:28,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"backscatter",emitted:"backscatter",type:"vec3<f32>",offset:32,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"subgridSlope",emitted:"subgridSlope",type:"f32",offset:44,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"particleScattering",emitted:"particleScattering",type:"vec3<f32>",offset:48,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"foamAlbedo",emitted:"foamAlbedo",type:"f32",offset:60,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"white",emitted:"white",type:"vec3<f32>",offset:64,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"reflectanceFactor",emitted:"reflectanceFactor",type:"f32",offset:76,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"upwindShare",emitted:"upwindShare",type:"f32",offset:80,align:4,size:4,shape:{kind:"scalar",type:"f32"}}]},storage:{name:"Optics",emitted:"Optics",size:96,align:16,fields:[{name:"attenuation",emitted:"attenuation",type:"vec3<f32>",offset:0,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"index",emitted:"index",type:"f32",offset:12,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"scattering",emitted:"scattering",type:"vec3<f32>",offset:16,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"particleG",emitted:"particleG",type:"f32",offset:28,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"backscatter",emitted:"backscatter",type:"vec3<f32>",offset:32,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"subgridSlope",emitted:"subgridSlope",type:"f32",offset:44,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"particleScattering",emitted:"particleScattering",type:"vec3<f32>",offset:48,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"foamAlbedo",emitted:"foamAlbedo",type:"f32",offset:60,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"white",emitted:"white",type:"vec3<f32>",offset:64,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"reflectanceFactor",emitted:"reflectanceFactor",type:"f32",offset:76,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"upwindShare",emitted:"upwindShare",type:"f32",offset:80,align:4,size:4,shape:{kind:"scalar",type:"f32"}}]}},{name:"SlopeFrame",emitted:"SlopeFrame",fields:[{name:"normal",emitted:"normal",type:"vec3<f32>"},{name:"along",emitted:"along",type:"vec3<f32>"},{name:"across",emitted:"across",type:"vec3<f32>"},{name:"variance",emitted:"variance",type:"vec2<f32>"}],uniform:{name:"SlopeFrame",emitted:"SlopeFrame",size:64,align:16,fields:[{name:"normal",emitted:"normal",type:"vec3<f32>",offset:0,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"along",emitted:"along",type:"vec3<f32>",offset:16,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"across",emitted:"across",type:"vec3<f32>",offset:32,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"variance",emitted:"variance",type:"vec2<f32>",offset:48,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}}]},storage:{name:"SlopeFrame",emitted:"SlopeFrame",size:64,align:16,fields:[{name:"normal",emitted:"normal",type:"vec3<f32>",offset:0,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"along",emitted:"along",type:"vec3<f32>",offset:16,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"across",emitted:"across",type:"vec3<f32>",offset:32,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"variance",emitted:"variance",type:"vec2<f32>",offset:48,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}}]}},{name:"Materials",emitted:"Materials",fields:[{name:"sand",emitted:"sand",type:"vec3<f32>"},{name:"wetFactor",emitted:"wetFactor",type:"f32"},{name:"rock",emitted:"rock",type:"vec3<f32>"},{name:"rockSlope",emitted:"rockSlope",type:"f32"},{name:"grass",emitted:"grass",type:"vec3<f32>"},{name:"grassLine",emitted:"grassLine",type:"f32"},{name:"soil",emitted:"soil",type:"vec3<f32>"},{name:"cell",emitted:"cell",type:"f32"}],uniform:{name:"Materials",emitted:"Materials",size:64,align:16,fields:[{name:"sand",emitted:"sand",type:"vec3<f32>",offset:0,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"wetFactor",emitted:"wetFactor",type:"f32",offset:12,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"rock",emitted:"rock",type:"vec3<f32>",offset:16,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"rockSlope",emitted:"rockSlope",type:"f32",offset:28,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"grass",emitted:"grass",type:"vec3<f32>",offset:32,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"grassLine",emitted:"grassLine",type:"f32",offset:44,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"soil",emitted:"soil",type:"vec3<f32>",offset:48,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"cell",emitted:"cell",type:"f32",offset:60,align:4,size:4,shape:{kind:"scalar",type:"f32"}}]},storage:{name:"Materials",emitted:"Materials",size:64,align:16,fields:[{name:"sand",emitted:"sand",type:"vec3<f32>",offset:0,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"wetFactor",emitted:"wetFactor",type:"f32",offset:12,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"rock",emitted:"rock",type:"vec3<f32>",offset:16,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"rockSlope",emitted:"rockSlope",type:"f32",offset:28,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"grass",emitted:"grass",type:"vec3<f32>",offset:32,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"grassLine",emitted:"grassLine",type:"f32",offset:44,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"soil",emitted:"soil",type:"vec3<f32>",offset:48,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"cell",emitted:"cell",type:"f32",offset:60,align:4,size:4,shape:{kind:"scalar",type:"f32"}}]}},{name:"Ground",emitted:"Ground",fields:[{name:"radiance",emitted:"radiance",type:"vec3<f32>"},{name:"sandW",emitted:"sandW",type:"f32"},{name:"grassW",emitted:"grassW",type:"f32"},{name:"rockW",emitted:"rockW",type:"f32"},{name:"damp",emitted:"damp",type:"f32"},{name:"film",emitted:"film",type:"f32"},{name:"under",emitted:"under",type:"f32"}],uniform:{name:"Ground",emitted:"Ground",size:48,align:16,fields:[{name:"radiance",emitted:"radiance",type:"vec3<f32>",offset:0,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"sandW",emitted:"sandW",type:"f32",offset:12,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"grassW",emitted:"grassW",type:"f32",offset:16,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"rockW",emitted:"rockW",type:"f32",offset:20,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"damp",emitted:"damp",type:"f32",offset:24,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"film",emitted:"film",type:"f32",offset:28,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"under",emitted:"under",type:"f32",offset:32,align:4,size:4,shape:{kind:"scalar",type:"f32"}}]},storage:{name:"Ground",emitted:"Ground",size:48,align:16,fields:[{name:"radiance",emitted:"radiance",type:"vec3<f32>",offset:0,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"sandW",emitted:"sandW",type:"f32",offset:12,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"grassW",emitted:"grassW",type:"f32",offset:16,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"rockW",emitted:"rockW",type:"f32",offset:20,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"damp",emitted:"damp",type:"f32",offset:24,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"film",emitted:"film",type:"f32",offset:28,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"under",emitted:"under",type:"f32",offset:32,align:4,size:4,shape:{kind:"scalar",type:"f32"}}]}},{name:"SceneOut",emitted:"SceneOut",fields:[{name:"color",emitted:"color",type:"vec4<f32>"},{name:"depth",emitted:"depth",type:"f32"}]},{name:"TerrainVarying",emitted:"TerrainVarying",fields:[{name:"pos",emitted:"pos",type:"vec4<f32>"},{name:"world",emitted:"world",type:"vec3<f32>"}]}],overrides:[],features:[],gl:{vertices:{skyVs:{vertex:`#version 300 es
precision highp float;
precision highp int;

const float TAU = 6.28318530717959;
const float GRAVITY = 9.81;
const float UPRUSH = 0.35;
const float PI = 3.14159265358979;
const float glitter_PI = 3.14159265358979;
const float bed_PI = 3.14159265358979;
const float DETAIL_FADE = 5.0;
const float DETAIL_GONE = 9.0;

void main() {
  uint vi = uint(gl_VertexID);
  float x = ((float((vi & 1u)) * 4.0) - 1.0);
  float y = ((float((vi >> 1u)) * 4.0) - 1.0);
  gl_Position = vec4(x, y, 1.0, 1.0);
}
`,blocks:{},samplers:{}},terrainVs:{vertex:`#version 300 es
precision highp float;
precision highp int;

struct Cascade {
  float length;
  float shortWave;
  float longWave;
  float variance;
};

struct TerrainVarying {
  vec4 pos;
  vec3 world;
};
const float TAU = 6.28318530717959;
const float GRAVITY = 9.81;
const float UPRUSH = 0.35;
const float PI = 3.14159265358979;
const float glitter_PI = 3.14159265358979;
const float bed_PI = 3.14159265358979;
const float DETAIL_FADE = 5.0;
const float DETAIL_GONE = 9.0;
layout(std140) uniform View {
  mat4 viewProj;
  mat4 invViewProj;
  vec3 camera;
  float time;
  vec3 sunDir;
  float horizon;
  vec3 sunIrradiance;
  float exposure;
  vec3 skyIrradiance;
  float debug;
  vec2 grid;
  vec2 screen;
  vec2 terrainGrid;
  vec2 terrainMesh;
  float terrainSize;
  float dt;
  float setup;
  float swash;
  float swashPeriod;
  float surfWidth;
  float deanA;
  float filmRate;
  float dampRate;
  float waterOff;
  float shoalDepth;
  float hs;
  float fadeOff;
  float windAngle;
  float foamScale;
  float windSpeed;
  Cascade[3] cascades;
  float[32] shoal;
  float[32] breaking;
  vec2 tile;
  float skip;
  float surfSediment;
} V;

uniform sampler2D terrainTex;
uint _udiv(uint a, uint b) {
  return a / max(b, 1u);
}

uint _urem(uint a, uint b) {
  return a % max(b, 1u);
}

uint _f2u(float x) {
  return uint(mix(clamp(x, 0.0, 4294967040.0), 0.0, isnan(x)));
}
vec4 terrainSample(vec2 p) {
  return textureLod(terrainTex, ((p / V.terrainSize) + 0.5), 0.0);
}
out vec3 world;

TerrainVarying terrainVs_impl(uint vi) {
  uint _i1a1 = _f2u(V.terrainMesh.x);
  uint _i1_quad = (vi / 6u);
  uint _i1_corner = (vi % 6u);
  float _i1_cx = float((_urem(_i1_quad, _i1a1) + uint((((_i1_corner == 1u) || (_i1_corner == 3u)) || (_i1_corner == 4u)))));
  float _i1_cy = float((_udiv(_i1_quad, _i1a1) + uint((((_i1_corner == 2u) || (_i1_corner == 4u)) || (_i1_corner == 5u)))));
  vec2 _i1ret = vec2(_i1_cx, _i1_cy);
  vec2 c = (_i1ret / V.terrainMesh);
  vec2 p = ((c - 0.5) * V.terrainSize);
  vec3 world = vec3(p.x, terrainSample(p).x, p.y);
  return TerrainVarying((V.viewProj * vec4(world, 1.0)), world);
}

void main() {
  TerrainVarying _out = terrainVs_impl(uint(gl_VertexID));
  gl_Position = _out.pos;
  world = _out.world;
}
`,blocks:{V:"View"},samplers:{terrainTex:"clampSmp"}}},draws:{skyFs:{fragment:`#version 300 es
precision highp float;
precision highp int;

struct Cascade {
  float length;
  float shortWave;
  float longWave;
  float variance;
};
const float TAU = 6.28318530717959;
const float GRAVITY = 9.81;
const float UPRUSH = 0.35;
const float PI = 3.14159265358979;
const float glitter_PI = 3.14159265358979;
const float bed_PI = 3.14159265358979;
const float DETAIL_FADE = 5.0;
const float DETAIL_GONE = 9.0;
layout(std140) uniform View {
  mat4 viewProj;
  mat4 invViewProj;
  vec3 camera;
  float time;
  vec3 sunDir;
  float horizon;
  vec3 sunIrradiance;
  float exposure;
  vec3 skyIrradiance;
  float debug;
  vec2 grid;
  vec2 screen;
  vec2 terrainGrid;
  vec2 terrainMesh;
  float terrainSize;
  float dt;
  float setup;
  float swash;
  float swashPeriod;
  float surfWidth;
  float deanA;
  float filmRate;
  float dampRate;
  float waterOff;
  float shoalDepth;
  float hs;
  float fadeOff;
  float windAngle;
  float foamScale;
  float windSpeed;
  Cascade[3] cascades;
  float[32] shoal;
  float[32] breaking;
  vec2 tile;
  float skip;
  float surfSediment;
} V;

layout(std140) uniform Atmosphere {
  vec3 rayleigh;
  float rayleighHeight;
  vec3 ozone;
  float mieHeight;
  vec3 solar;
  float mieScattering;
  vec3 sunDir;
  float mieExtinction;
  float mieG;
  float bottom;
  float top;
  float sunCosRadius;
  float sunSolidAngle;
  float observer;
  float haze;
  vec2 tile;
} A;

uniform sampler2D skyTex;
float _smoothstep_f32(float lo, float hi, float x) {
  return ((lo == hi) ? float((x > lo)) : smoothstep(lo, hi, x));
}

vec3 skyRadiance(vec3 dir) {
  vec2 size = vec2(uvec2(textureSize(skyTex, 0)));
  float elevation = asin(clamp(dir.y, 0.0, 1.0));
  float u = (atan(dir.z, dir.x) / (2.0 * PI));
  float v = sqrt((elevation / (0.5 * PI)));
  return textureLod(skyTex, vec2(u, (((v * (size.y - 1.0)) + 0.5) / size.y)), 0.0).rgb;
}
layout(location = 0) out vec4 color;
layout(location = 1) out float depth;

void main() {
  vec4 p = gl_FragCoord;
  vec2 _i0a0 = p.xy;
  float _gv0 = (((_i0a0.x / V.screen.x) * 2.0) - 1.0);
  float _gv1 = (1.0 - ((_i0a0.y / V.screen.y) * 2.0));
  vec4 _i0_near = (V.invViewProj * vec4(_gv0, _gv1, 0.0, 1.0));
  vec4 _i0_far = (V.invViewProj * vec4(_gv0, _gv1, 1.0, 1.0));
  vec3 _i0ret = normalize(((_i0_far.xyz / _i0_far.w) - (_i0_near.xyz / _i0_near.w)));
  color = vec4((skyRadiance(_i0ret) + ((V.sunIrradiance / A.sunSolidAngle) * _smoothstep_f32((A.sunCosRadius - 0.000002), (A.sunCosRadius + 0.000002), dot(_i0ret, A.sunDir)))), 1.0);
  depth = 1.0;
}
`,blocks:{V:"View",A:"Atmosphere"},samplers:{skyTex:"skySmp"}},terrainFs:{fragment:`#version 300 es
precision highp float;
precision highp int;
precision highp sampler2DArray;

struct Cascade {
  float length;
  float shortWave;
  float longWave;
  float variance;
};

struct SlopeFrame {
  vec3 normal;
  vec3 along;
  vec3 across;
  vec2 variance;
};

struct Ground {
  vec3 radiance;
  float sandW;
  float grassW;
  float rockW;
  float damp;
  float film;
  float under;
};

struct SceneOut {
  vec4 color;
  float depth;
};

struct TerrainVarying {
  vec4 pos;
  vec3 world;
};
const float TAU = 6.28318530717959;
const float GRAVITY = 9.81;
const float UPRUSH = 0.35;
const float PI = 3.14159265358979;
const float glitter_PI = 3.14159265358979;
const float bed_PI = 3.14159265358979;
const float DETAIL_FADE = 5.0;
const float DETAIL_GONE = 9.0;
layout(std140) uniform View {
  mat4 viewProj;
  mat4 invViewProj;
  vec3 camera;
  float time;
  vec3 sunDir;
  float horizon;
  vec3 sunIrradiance;
  float exposure;
  vec3 skyIrradiance;
  float debug;
  vec2 grid;
  vec2 screen;
  vec2 terrainGrid;
  vec2 terrainMesh;
  float terrainSize;
  float dt;
  float setup;
  float swash;
  float swashPeriod;
  float surfWidth;
  float deanA;
  float filmRate;
  float dampRate;
  float waterOff;
  float shoalDepth;
  float hs;
  float fadeOff;
  float windAngle;
  float foamScale;
  float windSpeed;
  Cascade[3] cascades;
  float[32] shoal;
  float[32] breaking;
  vec2 tile;
  float skip;
  float surfSediment;
} V;

uniform sampler2D terrainTex;

layout(std140) uniform Atmosphere {
  vec3 rayleigh;
  float rayleighHeight;
  vec3 ozone;
  float mieHeight;
  vec3 solar;
  float mieScattering;
  vec3 sunDir;
  float mieExtinction;
  float mieG;
  float bottom;
  float top;
  float sunCosRadius;
  float sunSolidAngle;
  float observer;
  float haze;
  vec2 tile;
} A;

uniform sampler2D skyTex;

layout(std140) uniform Materials {
  vec3 sand;
  float wetFactor;
  vec3 rock;
  float rockSlope;
  vec3 grass;
  float grassLine;
  vec3 soil;
  float cell;
} M;

uniform sampler2D wetTex;

uniform sampler2DArray slope;

layout(std140) uniform Optics {
  vec3 attenuation;
  float index;
  vec3 scattering;
  float particleG;
  vec3 backscatter;
  float subgridSlope;
  vec3 particleScattering;
  float foamAlbedo;
  vec3 white;
  float reflectanceFactor;
  float upwindShare;
} O;
int _f2i(float x) {
  return int(mix(clamp(x, -2147483648.0, 2147483520.0), 0.0, isnan(x)));
}

ivec2 _f2i(vec2 x) {
  return ivec2(_f2i(x.x), _f2i(x.y));
}

uint _f2u(float x) {
  return uint(mix(clamp(x, 0.0, 4294967040.0), 0.0, isnan(x)));
}
float _smoothstep_f32(float lo, float hi, float x) {
  return ((lo == hi) ? float((x > lo)) : smoothstep(lo, hi, x));
}

vec4 terrainSample(vec2 p) {
  return textureLod(terrainTex, ((p / V.terrainSize) + 0.5), 0.0);
}

uint hash32(uint x) {
  uint a = ((x ^ (x >> 16u)) * 2246822519u);
  uint b = ((a ^ (a >> 13u)) * 3266489917u);
  return (b ^ (b >> 16u));
}

float unitOf(uint h) {
  return ((float((h >> 8u)) + 0.5) * 5.960464477539063e-8);
}

vec2 gradient(ivec2 p) {
  float a = (unitOf(hash32(((uint(p.x) * 2654435761u) + hash32(uint(p.y))))) * TAU);
  return vec2(cos(a), sin(a));
}

float gnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = (p - i);
  vec2 u = (((f * f) * f) * ((f * ((f * 6.0) - 15.0)) + 10.0));
  ivec2 c = _f2i(i);
  float a = dot(gradient(c), f);
  float b = dot(gradient((c + ivec2(1, 0))), (f - vec2(1.0, 0.0)));
  float d = dot(gradient((c + ivec2(0, 1))), (f - vec2(0.0, 1.0)));
  float e = dot(gradient((c + ivec2(1, 1))), (f - vec2(1.0, 1.0)));
  return (mix(mix(a, b, u.x), mix(d, e, u.x), u.y) * 1.41421356);
}

float fbm(vec2 p, int octaves) {
  vec2 _licm0 = vec2(17.3, 9.1);
  float sum = 0.0;
  float amp = 0.5;
  vec2 q = p;
  for (int o = 0; (o < octaves); o = (o + 1)) {
    sum += (amp * gnoise(q));
    q = ((q * 2.0) + _licm0);
    amp *= 0.5;
  }
  return sum;
}

float shoreLevel(vec2 p, float offshore) {
  float _i6_theta = (((V.time + ((1.5 * pow(offshore, 0.6666666666666666)) / sqrt((GRAVITY * V.deanA)))) / (0.5 * V.swashPeriod)) + (0.07 * ((1.7 * sin(((p.x / 47.0) + (1.3 * sin((p.y / 61.0)))))) + (1.1 * sin(((p.y / 38.0) + 0.6))))));
  float _gv0 = floor(_i6_theta);
  int _i6_k = _f2i(_gv0);
  float _i6_u = (_i6_theta - _gv0);
  float _i6_x = mix(((_i6_u - UPRUSH) / (1.0 - UPRUSH)), (1.0 - (_i6_u / UPRUSH)), (_i6_u < UPRUSH));
  float _i6_run = (1.0 - (_i6_x * _i6_x));
  float _i6_reach = clamp((1.0 - (offshore / (0.3 * V.surfWidth))), 0.0, 1.0);
  float _i6_u_ = unitOf(hash32(((uint(_i6_k) * 2654435761u) + 1481765933u)));
  float _i6_ret = clamp(sqrt((-log(_i6_u_))), 0.45, 1.75);
  float _i6_level = ((V.setup * clamp((1.0 - (offshore / V.surfWidth)), 0.0, 1.0)) + ((V.swash * ((_i6_run * clamp((0.45 + (0.6 * _i6_ret)), 0.65, 1.1)) - 0.5)) * _i6_reach));
  return _i6_level;
}

vec3 skyRadiance(vec3 dir) {
  vec2 size = vec2(uvec2(textureSize(skyTex, 0)));
  float elevation = asin(clamp(dir.y, 0.0, 1.0));
  float u = (atan(dir.z, dir.x) / (2.0 * PI));
  float v = sqrt((elevation / (0.5 * PI)));
  return textureLod(skyTex, vec2(u, (((v * (size.y - 1.0)) + 0.5) / size.y)), 0.0).rgb;
}

float fresnel(float cosI, float n) {
  float c = clamp(cosI, 0.0, 1.0);
  float sinT2 = ((1.0 - (c * c)) / (n * n));
  float cosT = sqrt(max((1.0 - sinT2), 0.0));
  float _lc0 = (n * cosT);
  float rs = ((c - _lc0) / (c + _lc0));
  float _lc1 = (n * c);
  float rp = ((_lc1 - cosT) / (_lc1 + cosT));
  return (0.5 * ((rs * rs) + (rp * rp)));
}

float directionVariance(SlopeFrame f, vec3 d) {
  float x = dot(d, f.along);
  float y = dot(d, f.across);
  float _lc0 = (x * x);
  float _lc1 = (y * y);
  return ((((_lc0 * f.variance.x) + (_lc1 * f.variance.y)) + (1e-9 * f.variance.x)) / ((_lc0 + _lc1) + 1e-9));
}

float smithLambda(float cosine, float variance) {
  float c = clamp(cosine, 0.001, 0.9999);
  float a = (c / sqrt((((1.0 - (c * c)) * 2.0) * variance)));
  float _cse0 = sqrt(glitter_PI);
  float _lc0 = exp(((-a) * a));
  return max(((_lc0 - ((a * _cse0) * ((2.0 * _lc0) / ((2.319 * a) + sqrt((4.0 + ((1.52 * a) * a))))))) / ((2.0 * a) * _cse0)), 0.0);
}

float sunShadow(vec3 world, int steps, float growth) {
  vec2 _licm0 = world.xz;
  float _licm1 = world.y;
  vec3 sun = V.sunDir;
  float flat_ = length(sun.xz);
  float _gv0 = max(flat_, 0.0001);
  vec2 dir = (sun.xz / _gv0);
  float rise = (sun.y / _gv0);
  float lit = 1.0;
  float reach = (M.cell * 1.5);
  for (int i = 0; (i < steps); i = (i + 1)) {
    float h = terrainSample((_licm0 + (dir * reach))).x;
    float ray = (_licm1 + (rise * reach));
    lit = min(lit, clamp(((((ray - h) / reach) * 12.0) + 0.5), 0.0, 1.0));
    reach *= growth;
  }
  return lit;
}

vec2 slopeAt(vec2 p, float amplitude, float depth) {
  Cascade[3] _licm0 = V.cascades;
  float _licm1 = (-depth);
  vec2 sum = vec2(0.0, 0.0);
  for (uint c = 0u; (c < 3u); c = (c + 1u)) {
    float _gv0 = _licm0[c].length;
    float sharp = exp((_licm1 / (0.15 * _gv0)));
    sum += (textureLod(slope, vec3((p / _gv0), float(c)), 0.0).xy * sharp);
  }
  return (sum * amplitude);
}

vec2 bedOffset(vec2 surface, float depth, float amplitude) {
  vec2 s = slopeAt(surface, amplitude, depth);
  vec3 r = refract((-V.sunDir), normalize(vec3((-s.x), 1.0, (-s.y))), (1.0 / O.index));
  return (surface + ((r.xz / max((-r.y), 0.05)) * depth));
}
in vec3 world;
layout(location = 0) out vec4 color;
layout(location = 1) out float depth;

SceneOut terrainFs_impl(TerrainVarying t) {
  vec4 here = terrainSample(t.world.xz);
  float deep = (shoreLevel(t.world.xz, max((-here.z), 0.0)) - t.world.y);
  bool _cse0 = (V.waterOff == 0.0);
  if ((((((deep > 0.1) && _cse0) && ((_f2u(V.skip) & 512u) == 0u)) && (V.debug != 1.0)) && (V.debug != 2.0))) {
    return SceneOut(vec4(0.0, 0.0, 0.0, 1.0), t.pos.z);
  }
  vec3 _i11a0 = t.world;
  vec2 _i11_p = _i11a0.xz;
  vec4 _i11_s = terrainSample(_i11_p);
  float _i11_h = _i11a0.y;
  float _i11_a1 = M.cell;
  vec2 _lc0 = vec2(_i11_a1, 0.0);
  float _i11_hx = (terrainSample((_i11_p + _lc0)).x - terrainSample((_i11_p - _lc0)).x);
  vec2 _lc1 = vec2(0.0, _i11_a1);
  float _i11_hz = (terrainSample((_i11_p + _lc1)).x - terrainSample((_i11_p - _lc1)).x);
  vec3 _i11_ret = normalize(vec3((-_i11_hx), (2.0 * _i11_a1), (-_i11_hz)));
  float _i11_tangent = (sqrt(max((1.0 - (_i11_ret.y * _i11_ret.y)), 0.0)) / max(_i11_ret.y, 0.05));
  float _i11_patch = fbm((_i11_p / 23.0), 4);
  float _i11_level = shoreLevel(_i11_p, max((-_i11_s.z), 0.0));
  bool _i11_under = (false || ((_i11_h < _i11_level) && _cse0));
  float _i11_depth = max((_i11_level - _i11_h), 0.0);
  float _gv0 = float(_i11_under);
  float _i11_seen = (1.0 - (_gv0 * smoothstep(DETAIL_FADE, DETAIL_GONE, _i11_depth)));
  float _gv10 = distance(V.camera, _i11a0);
  float _gv1 = (1.0 - smoothstep(60.0, 300.0, _gv10));
  float _i11_seeGrain = (_i11_seen * _gv1);
  float _i11_grain = 0.0;
  if ((_i11_seeGrain > 0.0)) {
    _i11_grain = (fbm((_i11_p / 1.7), 3) * _i11_seeGrain);
  }
  float _i11_rockW = _smoothstep_f32((M.rockSlope * 0.72), M.rockSlope, (_i11_tangent + (0.25 * _i11_patch)));
  float _i11_coastal = (1.0 - smoothstep(4.0, 9.0, (_i11_h + (2.0 * _i11_patch))));
  float _gv2 = (1.0 - _i11_rockW);
  float _i11_sandW = clamp((max((_i11_s.y * _i11_coastal), (1.0 - smoothstep(0.2, 0.8, _i11_h))) * _gv2), 0.0, 1.0);
  float _gv3 = (1.0 - _i11_sandW);
  float _i11_grassW = ((_gv3 * _gv2) * _smoothstep_f32(M.grassLine, (M.grassLine + 3.0), (_i11_h + (3.0 * _i11_patch))));
  float _i11_soilW = max(((_gv3 - _i11_rockW) - _i11_grassW), 0.0);
  float _i11_near = (1.0 - smoothstep(150.0, 600.0, _gv10));
  float _i11_strata = (0.9 + ((0.25 * _i11_near) * gnoise(vec2(((_i11_h * 0.11) + (_i11_patch * 1.5)), 0.5))));
  float _lc2 = (1.0 + (0.3 * _i11_grain));
  vec3 _i11_albedo = (((((M.sand * (1.0 + (0.12 * _i11_grain))) * _i11_sandW) + (((M.rock * _i11_strata) * _lc2) * _i11_rockW)) + ((M.grass * ((1.0 + (0.5 * _i11_patch)) + (0.2 * _i11_grain))) * _i11_grassW)) + ((M.soil * _lc2) * _i11_soilW));
  float _i11_bumpiness = (((((_gv1 * 0.5) * _i11_rockW) + (0.08 * _i11_sandW)) + (0.25 * _i11_grassW)) + (0.2 * _i11_soilW));
  vec2 _i11_bump = vec2(0.0, 0.0);
  bool _gv4 = (_i11_seen > 0.0);
  if ((_gv4 && (false == false))) {
    vec2 _cse1 = vec2(0.35, 0.0);
    vec2 _cse2 = vec2(0.0, 0.35);
    _i11_bump = (vec2((fbm(((_i11_p + _cse1) / 1.3), 3) - fbm(((_i11_p - _cse1) / 1.3), 3)), (fbm(((_i11_p + _cse2) / 1.3), 3) - fbm(((_i11_p - _cse2) / 1.3), 3))) * _i11_seen);
  }
  vec3 _i11_n = normalize((_i11_ret + ((vec3((-_i11_bump.x), 0.0, (-_i11_bump.y)) * (_i11_bumpiness / 0.7)) * 1.3)));
  vec4 _i11_wet = textureLod(wetTex, ((_i11_p / V.terrainSize) + 0.5), 0.0);
  float _i11_damp = max(smoothstep(-0.02, 0.1, (_i11_wet.x - _i11_h)), _gv0);
  float _i11_film = (((max(smoothstep(0.0, 0.05, (_i11_wet.y - _i11_h)), 0.0) * (1.0 - smoothstep(0.02, 0.3, (_i11_h - _i11_level)))) * float((_i11_under == false))) * _i11_sandW);
  _i11_albedo *= mix(1.0, M.wetFactor, (_i11_damp * (1.0 - _i11_grassW)));
  vec3 _i11_sun = V.sunDir;
  float _i11_shadow = 1.0;
  if (_gv4) {
    int _i11_steps = 28;
    float _i11_growth = 1.22;
    _i11_shadow = mix(1.0, sunShadow(_i11a0, _i11_steps, _i11_growth), _i11_seen);
  }
  float _i11_skyVis = (0.5 + (0.5 * _i11_n.y));
  vec3 _i11_sunLight = ((V.sunIrradiance * clamp(dot(_i11_n, _i11_sun), 0.0, 1.0)) * _i11_shadow);
  float _gv5 = max(_i11_sun.y, 0.0);
  vec3 _i11_ground = ((((V.sunIrradiance * _gv5) + V.skyIrradiance) * 0.2) * (1.0 - _i11_skyVis));
  vec3 _gv6 = (V.skyIrradiance * _i11_skyVis);
  vec3 _i11_skyLight = (_gv6 + _i11_ground);
  if (_i11_under) {
    vec3 _cse3 = vec3(0.0, 1.0, 0.0);
    float _cse4 = (1.0 / O.index);
    vec3 _i11_inWater = refract((-_i11_sun), _cse3, _cse4);
    float _i11_down = max((-_i11_inWater.y), 0.05);
    float _i11_enter = (((1.0 - fresnel(_i11_sun.y, O.index)) * _gv5) / _i11_down);
    float _i11_sharp = (_i11_seen * exp(((-_gv10) / 180.0)));
    float _i11_focus = 1.0;
    if ((_i11_sharp > 0.02)) {
      float _i11_a0 = (-_i11_s.x);
      float _i11_x = (sqrt(clamp((_i11_a0 / V.shoalDepth), 0.0, 1.0)) * 31.0);
      uint _i11_i = _f2u(min(floor(_i11_x), 30.0));
      float _i11_f = (_i11_x - float(_i11_i));
      uint _lc3 = (_i11_i + 1u);
      vec2 _i11_ret_ = vec2(mix(V.shoal[_i11_i], V.shoal[_lc3], _i11_f), 0.0);
      float _i11_ret_1 = _i11_ret_.x;
      vec3 _i11_flat = refract((-V.sunDir), _cse3, _cse4);
      vec2 _i11_surface = (_i11_p - ((_i11_flat.xz / max((-_i11_flat.y), 0.05)) * _i11_depth));
      float _i11_e = max(0.1, (0.04 * _i11_depth));
      vec2 _gv7 = vec2(_i11_e, 0.0);
      vec2 _i11_px = bedOffset((_i11_surface + _gv7), _i11_depth, _i11_ret_1);
      vec2 _i11_mx = bedOffset((_i11_surface - _gv7), _i11_depth, _i11_ret_1);
      vec2 _gv8 = vec2(0.0, _i11_e);
      vec2 _i11_pz = bedOffset((_i11_surface + _gv8), _i11_depth, _i11_ret_1);
      vec2 _i11_mz = bedOffset((_i11_surface - _gv8), _i11_depth, _i11_ret_1);
      float _gv9 = (2.0 * _i11_e);
      vec2 _i11_dx = ((_i11_px - _i11_mx) / _gv9);
      vec2 _i11_dz = ((_i11_pz - _i11_mz) / _gv9);
      float _i11_area = abs(((_i11_dx.x * _i11_dz.y) - (_i11_dx.y * _i11_dz.x)));
      float _i11_ret_2 = min((1.0 / max(_i11_area, 0.15)), 5.0);
      _i11_focus = mix(1.0, _i11_ret_2, _i11_sharp);
    }
    vec3 _cse5 = (-O.attenuation);
    _i11_sunLight = (((((V.sunIrradiance * _i11_enter) * clamp(dot(_i11_n, (-_i11_inWater)), 0.0, 1.0)) * _i11_shadow) * _i11_focus) * exp((_cse5 * (_i11_depth / _i11_down))));
    _i11_skyLight = ((_gv6 * (1.0 - fresnel(0.5, O.index))) * exp((_cse5 * _i11_depth)));
  }
  vec3 _i11_radiance = ((_i11_albedo / bed_PI) * (_i11_sunLight + _i11_skyLight));
  if ((_i11_film > 0.0)) {
    vec3 _i11_toEye = normalize((V.camera - _i11a0));
    vec3 _i11_mirror = reflect((-_i11_toEye), _i11_ret);
    float _i11_shine = fresnel(clamp(dot(_i11_ret, _i11_toEye), 0.0, 1.0), O.index);
    vec3 _i11_reflected = skyRadiance(vec3(_i11_mirror.x, abs(_i11_mirror.y), _i11_mirror.z));
    float _i11_a1_ = V.windAngle;
    float _i11_a2 = O.subgridSlope;
    float _i11_a3 = O.upwindShare;
    vec3 _i11_wind = vec3(cos(_i11_a1_), 0.0, sin(_i11_a1_));
    vec3 _i11_along = normalize((_i11_wind - (_i11_ret * dot(_i11_wind, _i11_ret))));
    vec3 _i11_across = cross(_i11_ret, _i11_along);
    vec2 _i11_variance = max(vec2((_i11_a2 * _i11_a3), (_i11_a2 * (1.0 - _i11_a3))), vec2(0.00002, 0.00002));
    SlopeFrame _i11_ret_3 = SlopeFrame(_i11_ret, _i11_along, _i11_across, _i11_variance);
    float _i11_a3_ = O.index;
    vec3 _i11_h_ = normalize((_i11_sun + _i11_toEye));
    float _i11_hz_ = max(dot(_i11_h_, _i11_ret), 0.05);
    float _i11_sx = (dot(_i11_h_, _i11_along) / _i11_hz_);
    float _i11_sy = (dot(_i11_h_, _i11_across) / _i11_hz_);
    float _i11_density = (exp((-0.5 * (((_i11_sx * _i11_sx) / _i11_variance.x) + ((_i11_sy * _i11_sy) / _i11_variance.y)))) / ((2.0 * glitter_PI) * sqrt((_i11_variance.x * _i11_variance.y))));
    float _i11_cosView = max(dot(_i11_toEye, _i11_ret), 0.01);
    float _i11_cosSun = dot(_i11_sun, _i11_ret);
    float _i11_masking = ((1.0 + smithLambda(_i11_cosView, directionVariance(_i11_ret_3, _i11_toEye))) + smithLambda(_i11_cosSun, directionVariance(_i11_ret_3, _i11_sun)));
    float _i11_ret_4 = (((fresnel(dot(_i11_h_, _i11_toEye), _i11_a3_) * _i11_density) * step(0.0, _i11_cosSun)) / ((((((4.0 * _i11_hz_) * _i11_hz_) * _i11_hz_) * _i11_hz_) * _i11_cosView) * _i11_masking));
    vec3 _i11_glint = (((V.sunIrradiance * _i11_ret_4) * step(0.0, _i11_sun.y)) * _i11_shadow);
    _i11_radiance = mix(_i11_radiance, (((_i11_radiance * (1.0 - _i11_shine)) + (_i11_reflected * _i11_shine)) + _i11_glint), _i11_film);
  }
  Ground _i11ret = Ground(_i11_radiance, _i11_sandW, _i11_grassW, _i11_rockW, _i11_damp, _i11_film, _gv0);
  vec3 toEye = normalize((V.camera - t.world));
  vec3 radiance = _i11ret.radiance;
  if (((_i11ret.under < 0.5) || (A.haze > 0.0))) {
    vec3 _i7a1 = (-toEye);
    float _i7a2 = distance(V.camera, t.world);
    vec3 _i7_through = exp(((-(A.rayleigh + vec3((A.mieExtinction + A.haze)))) * _i7a2));
    vec3 _i7_flat = normalize(vec3(_i7a1.x, 0.015, _i7a1.z));
    vec3 _i7ret = ((radiance * _i7_through) + (skyRadiance(_i7_flat) * (vec3(1.0, 1.0, 1.0) - _i7_through)));
    radiance = _i7ret;
  }
  radiance = mix(radiance, vec3(_i11ret.sandW, _i11ret.grassW, _i11ret.rockW), bvec3((V.debug == 1.0)));
  radiance = mix(radiance, vec3(_i11ret.damp, _i11ret.film, _i11ret.under), bvec3((V.debug == 2.0)));
  return SceneOut(vec4(radiance, 1.0), t.pos.z);
}

void main() {
  TerrainVarying t;
  t.pos = gl_FragCoord;
  t.world = world;
  SceneOut _out = terrainFs_impl(t);
  color = _out.color;
  depth = _out.depth;
}
`,blocks:{V:"View",A:"Atmosphere",M:"Materials",O:"Optics"},samplers:{terrainTex:"clampSmp",skyTex:"skySmp",wetTex:"clampSmp",slope:"smp"}}}}},Fp={schema:4,compiler:"0.1.0",wgsl:`const sky_PI: f32 = 3.14159265358979;
const optics_PI: f32 = 3.14159265358979;
const AGX_SATURATION: f32 = 1.2;
const TAU: f32 = 6.28318530717959;
const shore_PI: f32 = 3.14159265358979;
const GRAVITY: f32 = 9.81;
const BREAKER_INDEX: f32 = 0.78;
const BORE_INDEX: f32 = 0.55;
const SURF_ACTIVE: f32 = 0.6;
const SURF_RESIDUAL: f32 = 3.53;
const FOAM_ADVANCE: f32 = 0.6;
const UPRUSH: f32 = 0.35;
const glitter_PI: f32 = 3.14159265358979;
const bed_PI: f32 = 3.14159265358979;
const DETAIL_FADE: f32 = 5.0;
const DETAIL_GONE: f32 = 9.0;
const TAU_MAX: f32 = 24.0;
const OMEGA_MAX: f32 = 0.99;
const MU_MIN: f32 = 0.1;
const TT_ALPHA: f32 = 0.99483;
const TT_FORWARD: f32 = 0.93496;
const TT_BACK: f32 = -0.39491;
const PI: f32 = 3.14159265358979;
const SURF_ACTIVE_DECAY: f32 = 0.6;
const SURF_RESIDUAL_DECAY: f32 = 3.53;
const SURF_DRIFT: f32 = 0.2;
const ANISOTROPY: i32 = 4;
const RIPPLE_SCALE: f32 = 4.3;
const RIPPLE_SHARE: f32 = 0.55;
const FRESH_ALBEDO: f32 = 0.92;
const FOAM_TRACE: f32 = 0.055;
const BUBBLE_ALBEDO: f32 = 0.2;
const THIN_PATH: f32 = 3.0;
const SEDIMENT_ABSORPTION: vec3<f32> = vec3<f32>(0.0022, 0.011, 0.0426);
const SEDIMENT_BACKSCATTER: f32 = 0.0095;
const CHORD_DEPTH: f32 = 0.25;
const SURF_TAKEOVER: f32 = 0.4;

struct _Pad16_f32 {
  @size(16) v: f32,
}

struct Cascade {
  length: f32,
  shortWave: f32,
  longWave: f32,
  variance: f32,
}

struct View {
  viewProj: mat4x4<f32>,
  invViewProj: mat4x4<f32>,
  camera: vec3<f32>,
  time: f32,
  sunDir: vec3<f32>,
  horizon: f32,
  sunIrradiance: vec3<f32>,
  exposure: f32,
  skyIrradiance: vec3<f32>,
  debug: f32,
  grid: vec2<f32>,
  screen: vec2<f32>,
  terrainGrid: vec2<f32>,
  terrainMesh: vec2<f32>,
  terrainSize: f32,
  dt: f32,
  setup: f32,
  swash: f32,
  swashPeriod: f32,
  surfWidth: f32,
  deanA: f32,
  filmRate: f32,
  dampRate: f32,
  waterOff: f32,
  shoalDepth: f32,
  hs: f32,
  fadeOff: f32,
  windAngle: f32,
  foamScale: f32,
  windSpeed: f32,
  @align(16) cascades: array<Cascade, 3>,
  @align(16) shoal: array<_Pad16_f32, 32>,
  @align(16) breaking: array<_Pad16_f32, 32>,
  tile: vec2<f32>,
  skip: f32,
  surfSediment: f32,
}

struct Atmosphere {
  rayleigh: vec3<f32>,
  rayleighHeight: f32,
  ozone: vec3<f32>,
  mieHeight: f32,
  solar: vec3<f32>,
  mieScattering: f32,
  sunDir: vec3<f32>,
  mieExtinction: f32,
  mieG: f32,
  bottom: f32,
  top: f32,
  sunCosRadius: f32,
  sunSolidAngle: f32,
  observer: f32,
  haze: f32,
  tile: vec2<f32>,
}

struct Optics {
  attenuation: vec3<f32>,
  index: f32,
  scattering: vec3<f32>,
  particleG: f32,
  backscatter: vec3<f32>,
  subgridSlope: f32,
  particleScattering: vec3<f32>,
  foamAlbedo: f32,
  white: vec3<f32>,
  reflectanceFactor: f32,
  upwindShare: f32,
}

struct Surf {
  height: f32,
  slope: vec2<f32>,
  active_: f32,
  residual: f32,
  weight: f32,
  crest: f32,
  shift: vec2<f32>,
  phase: f32,
  amplitude: f32,
  widths: vec2<f32>,
  run: f32,
  seaward: vec2<f32>,
}

struct SlopeFrame {
  normal: vec3<f32>,
  along: vec3<f32>,
  across: vec3<f32>,
  variance: vec2<f32>,
}

struct Materials {
  sand: vec3<f32>,
  wetFactor: f32,
  rock: vec3<f32>,
  rockSlope: f32,
  grass: vec3<f32>,
  grassLine: f32,
  soil: vec3<f32>,
  cell: f32,
}

struct Ground {
  radiance: vec3<f32>,
  sandW: f32,
  grassW: f32,
  rockW: f32,
  damp: f32,
  film: f32,
  under: f32,
}

struct WaterVarying {
  @builtin(position) pos: vec4<f32>,
  @location(0) ground: vec2<f32>,
  @location(1) world: vec3<f32>,
  @location(2) amplitude: f32,
}

struct FoamLayer {
  cover: f32,
  thick: f32,
}

struct Foam {
  cover: f32,
  thick: f32,
  age: f32,
  under: f32,
  height: f32,
}

@group(0) @binding(0) var disp: texture_2d_array<f32>;
@group(0) @binding(1) var foam: texture_2d<f32>;
@group(0) @binding(2) var surfPrev: texture_2d<f32>;
@group(0) @binding(3) var surfNext: texture_storage_2d<rgba16float, write>;
@group(0) @binding(4) var sceneColor: texture_2d<f32>;
@group(0) @binding(5) var sceneDepth: texture_2d<f32>;
@group(0) @binding(6) var<uniform> V: View;
@group(0) @binding(7) var terrainTex: texture_2d<f32>;
@group(0) @binding(8) var clampSmp: sampler;
@group(0) @binding(9) var<uniform> M: Materials;
@group(0) @binding(10) var wetTex: texture_2d<f32>;
@group(0) @binding(11) var slope: texture_2d_array<f32>;
@group(0) @binding(12) var smp: sampler;
@group(0) @binding(13) var<uniform> A: Atmosphere;
@group(0) @binding(14) var skyTex: texture_2d<f32>;
@group(0) @binding(15) var skySmp: sampler;
@group(0) @binding(16) var<uniform> O: Optics;
@group(0) @binding(17) var noiseTex: texture_2d<f32>;
@group(0) @binding(18) var noiseSmp: sampler;
@group(0) @binding(19) var slabLut: texture_2d<f32>;

fn _smoothstep_f32(lo: f32, hi: f32, x: f32) -> f32 {
  return select(smoothstep(lo, hi, x), f32((x > lo)), (lo == hi));
}

fn unproject(px: vec2<i32>, depth: f32) -> vec3<f32> {
  let ndc = vec2<f32>(((((f32(px.x) + 0.5) / V.screen.x) * 2.0) - 1.0), (1.0 - (((f32(px.y) + 0.5) / V.screen.y) * 2.0)));
  let q = (V.invViewProj * vec4<f32>(ndc.x, ndc.y, depth, 1.0));
  return (q.xyz / q.w);
}

fn terrainSample(p: vec2<f32>) -> vec4<f32> {
  return textureSampleLevel(terrainTex, clampSmp, ((p / V.terrainSize) + 0.5), 0.0);
}

fn skyRadiance(dir: vec3<f32>) -> vec3<f32> {
  let size = vec2<f32>(textureDimensions(skyTex));
  let elevation = asin(clamp(dir.y, 0.0, 1.0));
  let u = (atan2(dir.z, dir.x) / (2.0 * sky_PI));
  let v = sqrt((elevation / (0.5 * sky_PI)));
  return textureSampleLevel(skyTex, skySmp, vec2<f32>(u, (((v * (size.y - 1.0)) + 0.5) / size.y)), 0.0).rgb;
}

fn fresnel(cosI: f32, n: f32) -> f32 {
  let c = clamp(cosI, 0.0, 1.0);
  let sinT2 = ((1.0 - (c * c)) / (n * n));
  let cosT = sqrt(max((1.0 - sinT2), 0.0));
  let _lc0 = (n * cosT);
  let rs = ((c - _lc0) / (c + _lc0));
  let _lc1 = (n * c);
  let rp = ((_lc1 - cosT) / (_lc1 + cosT));
  return (0.5 * ((rs * rs) + (rp * rp)));
}

fn henyeyGreenstein(cosine: f32, g: f32) -> f32 {
  let _cse0 = (g * g);
  return ((1.0 - _cse0) / ((4.0 * optics_PI) * pow(((1.0 + _cse0) - ((2.0 * g) * cosine)), 1.5)));
}

fn waterPhase(cosine: f32) -> f32 {
  return ((3.0 / (16.0 * optics_PI)) * (1.0 + (cosine * cosine)));
}

fn deepReflectance() -> vec3<f32> {
  return ((O.backscatter * O.reflectanceFactor) / max((O.attenuation - O.backscatter), vec3<f32>(0.0001, 0.0001, 0.0001)));
}

fn display(radiance: vec3<f32>, exposure: f32) -> vec3<f32> {
  let _i7a0 = ((radiance / O.white) * exposure);
  let _i7_toRec2020 = mat3x3<f32>(vec3<f32>(0.6274, 0.0691, 0.0164), vec3<f32>(0.3293, 0.9195, 0.088), vec3<f32>(0.0433, 0.0113, 0.8956));
  let _i7_toSrgb = mat3x3<f32>(vec3<f32>(1.6605, -0.1246, -0.0182), vec3<f32>(-0.5876, 1.1329, -0.1006), vec3<f32>(-0.0728, -0.0083, 1.1187));
  let _i7_inset = mat3x3<f32>(vec3<f32>(0.856627153315983, 0.137318972929847, 0.11189821299995), vec3<f32>(0.0951212405381588, 0.761241990602591, 0.0767994186031903), vec3<f32>(0.0482516061458583, 0.101439036467562, 0.811302368396859));
  let _i7_outset = mat3x3<f32>(vec3<f32>(1.1271005818144368, -0.1413297634984383, -0.14132976349843826), vec3<f32>(-0.11060664309660323, 1.157823702216272, -0.11060664309660294), vec3<f32>(-0.016493938717834573, -0.016493938717834257, 1.2519364065950405));
  let _i7_scene = (_i7_inset * (_i7_toRec2020 * _i7a0));
  let _cse0 = vec3<f32>(0.0);
  let _cse1 = vec3<f32>(1.0);
  let _i7_encoded = clamp(((log2(max(_i7_scene, vec3<f32>(1e-10))) - vec3<f32>(-12.47393)) / 16.499999), _cse0, _cse1);
  let _i7_x2 = (_i7_encoded * _i7_encoded);
  let _i7_x4 = (_i7_x2 * _i7_x2);
  let _i7_ret = ((((((((_i7_x4 * _i7_x2) * 15.5) - ((_i7_x4 * _i7_encoded) * 40.14)) + (_i7_x4 * 31.96)) - ((_i7_x2 * _i7_encoded) * 6.868)) + (_i7_x2 * 0.4298)) + (_i7_encoded * 0.1191)) - vec3<f32>(0.00232));
  let _i7_gray = vec3<f32>(dot(_i7_ret, vec3<f32>(0.2126, 0.7152, 0.0722)));
  let _i7_curved = (_i7_outset * (_i7_gray + ((_i7_ret - _i7_gray) * AGX_SATURATION)));
  let _i7_linear = (_i7_toSrgb * pow(max(_i7_curved, _cse0), vec3<f32>(2.2)));
  let _i7_a0 = clamp(_i7_linear, _cse0, _cse1);
  let _i7_low = (_i7_a0 * 12.92);
  let _i7_high = ((1.055 * pow(_i7_a0, vec3<f32>(0.4166666666666667))) - 0.055);
  let _i7_ret_ = select(_i7_high, _i7_low, (_i7_a0 <= vec3<f32>(0.0031308)));
  return _i7_ret_;
}

fn hash32(x: u32) -> u32 {
  let a = ((x ^ (x >> 16u)) * 2246822519u);
  let b = ((a ^ (a >> 13u)) * 3266489917u);
  return (b ^ (b >> 16u));
}

fn unitOf(h: u32) -> f32 {
  return ((f32((h >> 8u)) + 0.5) * 5.960464477539063e-8);
}

fn cellHash(p: vec2<i32>) -> u32 {
  return hash32(((u32(p.x) * 2654435761u) + hash32(u32(p.y))));
}

fn gradient(p: vec2<i32>) -> vec2<f32> {
  let a = (unitOf(cellHash(p)) * TAU);
  return vec2<f32>(cos(a), sin(a));
}

fn gnoise(p: vec2<f32>) -> f32 {
  let i = floor(p);
  let f = (p - i);
  let u = (((f * f) * f) * ((f * ((f * 6.0) - 15.0)) + 10.0));
  let c = vec2<i32>(i);
  let a = dot(gradient(c), f);
  let b = dot(gradient((c + vec2<i32>(1, 0))), (f - vec2<f32>(1.0, 0.0)));
  let d = dot(gradient((c + vec2<i32>(0, 1))), (f - vec2<f32>(0.0, 1.0)));
  let e = dot(gradient((c + vec2<i32>(1, 1))), (f - vec2<f32>(1.0, 1.0)));
  return (mix(mix(a, b, u.x), mix(d, e, u.x), u.y) * 1.41421356);
}

fn fbm(p: vec2<f32>, octaves: i32) -> f32 {
  let _licm0 = vec2<f32>(17.3, 9.1);
  var sum: f32 = 0.0;
  var amp: f32 = 0.5;
  var q: vec2<f32> = p;
  for (var o: i32 = 0; (o < octaves); o = (o + 1)) {
    sum += (amp * gnoise(q));
    q = ((q * 2.0) + _licm0);
    amp *= 0.5;
  }
  return sum;
}

fn wnoise(p: vec2<f32>) -> f32 {
  return textureSampleLevel(noiseTex, noiseSmp, (p * 0.0078125), 0.0).x;
}

fn table(depth: f32) -> vec2<f32> {
  let x = (sqrt(clamp((depth / V.shoalDepth), 0.0, 1.0)) * 31.0);
  let i = u32(min(floor(x), 30.0));
  let f = (x - f32(i));
  let _lc0 = (i + 1u);
  return vec2<f32>(mix(V.shoal[i].v, V.shoal[_lc0].v, f), mix(V.breaking[i].v, V.breaking[_lc0].v, f));
}

fn surfFactor(offshore: f32) -> f32 {
  return clamp((1.0 - (offshore / V.surfWidth)), 0.0, 1.0);
}

fn surfPhase(p: vec2<f32>, offshore: f32) -> f32 {
  return (((V.time + ((1.5 * pow(offshore, 0.6666666666666666)) / sqrt((GRAVITY * V.deanA)))) / (0.5 * V.swashPeriod)) + (0.07 * ((1.7 * sin(((p.x / 47.0) + (1.3 * sin((p.y / 61.0)))))) + (1.1 * sin(((p.y / 38.0) + 0.6))))));
}

fn waveSize(k: i32) -> f32 {
  let u = unitOf(hash32(((u32(k) * 2654435761u) + 1481765933u)));
  return clamp(sqrt((-log(u))), 0.45, 1.75);
}

fn swashState(p: vec2<f32>, offshore: f32) -> vec2<f32> {
  let theta = surfPhase(p, offshore);
  let _gv0 = floor(theta);
  let k = i32(_gv0);
  let u = (theta - _gv0);
  let x = select(((u - UPRUSH) / (1.0 - UPRUSH)), (1.0 - (u / UPRUSH)), (u < UPRUSH));
  let run = (1.0 - (x * x));
  let reach = clamp((1.0 - (offshore / (0.3 * V.surfWidth))), 0.0, 1.0);
  let level = ((V.setup * surfFactor(offshore)) + ((V.swash * ((run * clamp((0.45 + (0.6 * waveSize(k))), 0.65, 1.1)) - 0.5)) * reach));
  return vec2<f32>(level, u);
}

fn breakerRatio(height: f32, depth: f32) -> f32 {
  let period = (0.5 * V.swashPeriod);
  let ks = clamp(pow((((GRAVITY * period) * period) / (((16.0 * shore_PI) * shore_PI) * depth)), 0.25), 0.9, 1.8);
  return ((height * ks) / (BREAKER_INDEX * depth));
}

fn surfWaves_into(_dst: ptr<function, Surf>, p: vec2<f32>, t: vec4<f32>) {
  let offshore = max((-t.z), 0.0);
  let _cse0 = (-t.x);
  let depth = max((_cse0 + (V.setup * surfFactor(offshore))), 0.05);
  let weight = ((((1.0 - _smoothstep_f32((0.75 * V.surfWidth), (1.3 * V.surfWidth), offshore)) * smoothstep(1.0, 10.0, offshore)) * (1.0 - smoothstep(3.5, 6.0, depth))) * step(0.02, _cse0));
  if ((weight <= 0.0)) {
    let _cse1 = vec2<f32>(0.0, 0.0);
    (*_dst) = Surf(0.0, _cse1, 0.0, 0.0, 0.0, 0.0, _cse1, 0.0, 0.0, _cse1, 0.0, _cse1);
    return;
  }
  let _cse2 = vec2<f32>(6.0, 0.0);
  let gx = (terrainSample((p + _cse2)).z - terrainSample((p - _cse2)).z);
  let _cse3 = vec2<f32>(0.0, 6.0);
  let gz = (terrainSample((p + _cse3)).z - terrainSample((p - _cse3)).z);
  let _lc0 = vec2<f32>(gx, gz);
  let sea = ((-_lc0) / max(length(_lc0), 0.001));
  let period = (0.5 * V.swashPeriod);
  let theta = ((surfPhase(p, offshore) + (0.04 * wnoise((p / 17.0)))) + (0.025 * wnoise((p / 4.5))));
  let _gv0 = floor((theta + 0.5));
  let k = i32(_gv0);
  let u = (theta - _gv0);
  let _i9_seed = vec2<f32>((f32((k % 97)) * 5.17), (f32((k % 89)) * 1.93));
  let _cse4 = (p / 29.0);
  let _i9_along = ((1.0 + (0.5 * wnoise((_cse4 + _i9_seed)))) + (0.3 * wnoise(((p / 8.5) + _i9_seed.yx))));
  let _cse5 = (V.hs / 1.41421356);
  let _i9ret = ((_cse5 * waveSize(k)) * _i9_along);
  let ratio = breakerRatio(_i9ret, depth);
  let broken = smoothstep(0.95, 1.15, ratio);
  let amplitude = (min((ratio * BREAKER_INDEX), mix(BREAKER_INDEX, BORE_INDEX, broken)) * depth);
  let steep = smoothstep(0.75, 1.05, ratio);
  let front = mix(0.19, 0.06, steep);
  let back = mix(0.18, 0.24, steep);
  let _gv1 = (u < 0.0);
  let width = select(back, front, _gv1);
  let _gv2 = (-(u * u));
  let _gv3 = (width * width);
  let shape = exp((_gv2 / _gv3));
  let level = (amplitude * (shape - (0.886 * (front + back))));
  let _gv4 = (period * sqrt((GRAVITY * max(depth, 0.2))));
  let rise = (((amplitude * shape) * ((-2.0 * u) / _gv3)) / _gv4);
  var dense: f32 = ((broken * exp((_gv2 / ((2.6 * front) * front)))) * f32(_gv1));
  var trace: f32 = dense;
  for (var j: i32 = 0; (j < 2); j = (j + 1)) {
    let age = ((u + f32(j)) * period);
    if ((age >= 0.0)) {
      var b: f32 = broken;
      if ((j > 0)) {
        let _lc1 = (k - j);
        let old = ((_cse5 * waveSize(_lc1)) * (1.0 + (0.5 * wnoise((_cse4 + vec2<f32>((f32((_lc1 % 97)) * 5.17), (f32((_lc1 % 89)) * 1.93)))))));
        b = smoothstep(0.95, 1.15, breakerRatio(old, depth));
      }
      let _gv5 = (-age);
      dense = max(dense, (b * exp((_gv5 / SURF_ACTIVE))));
      trace = max(trace, ((0.8 * b) * exp((_gv5 / SURF_RESIDUAL))));
    }
  }
  let phase = (theta - floor(theta));
  (*_dst) = Surf((level * weight), ((sea * clamp(rise, -0.7, 0.7)) * weight), (dense * weight), (trace * weight), weight, ((shape * weight) * smoothstep(0.15, 0.6, amplitude)), ((sea * ((FOAM_ADVANCE * period) * phase)) * weight), u, (amplitude * weight), vec2<f32>(front, back), _gv4, sea);
}

fn slopeFrame_into(_dst: ptr<function, SlopeFrame>, normal: vec3<f32>, windAngle: f32, mss: f32, upwindShare: f32) {
  let wind = vec3<f32>(cos(windAngle), 0.0, sin(windAngle));
  let along = normalize((wind - (normal * dot(wind, normal))));
  let across = cross(normal, along);
  let variance = _flow56_shared(mss, upwindShare);
  (*_dst) = SlopeFrame(normal, along, across, variance);
}

fn directionVariance(f: ptr<function, SlopeFrame>, d: vec3<f32>) -> f32 {
  let x = dot(d, (*f).along);
  let y = dot(d, (*f).across);
  let _lc0 = (x * x);
  let _lc1 = (y * y);
  return ((((_lc0 * (*f).variance.x) + (_lc1 * (*f).variance.y)) + (1e-9 * (*f).variance.x)) / ((_lc0 + _lc1) + 1e-9));
}

fn erfcPositive(x: f32) -> f32 {
  return ((2.0 * exp(((-x) * x))) / ((2.319 * x) + sqrt((4.0 + ((1.52 * x) * x)))));
}

fn smithLambda(cosine: f32, variance: f32) -> f32 {
  let c = clamp(cosine, 0.001, 0.9999);
  let a = (c / sqrt((((1.0 - (c * c)) * 2.0) * variance)));
  let _cse0 = sqrt(glitter_PI);
  return max(((exp(((-a) * a)) - ((a * _cse0) * erfcPositive(a))) / ((2.0 * a) * _cse0)), 0.0);
}

fn sunGlitter(f: ptr<function, SlopeFrame>, toEye: vec3<f32>, sun: vec3<f32>, index: f32) -> f32 {
  let h = normalize((sun + toEye));
  let hz = max(dot(h, (*f).normal), 0.05);
  let sx = (dot(h, (*f).along) / hz);
  let sy = (dot(h, (*f).across) / hz);
  let density = _flow61_shared(sx, (*f).variance.x, sy, (*f).variance.y);
  let cosView = max(dot(toEye, (*f).normal), 0.01);
  let cosSun = dot(sun, (*f).normal);
  let masking = ((1.0 + smithLambda(cosView, directionVariance(f, toEye))) + smithLambda(cosSun, directionVariance(f, sun)));
  return _flow68_shared(fresnel(dot(h, toEye), index), density, cosSun, hz, cosView, masking);
}

fn meanSky(f: ptr<function, SlopeFrame>, toEye: vec3<f32>) -> vec3<f32> {
  let _licm0 = (*f).normal;
  let _licm1 = (*f).along;
  let _licm2 = (*f).across;
  let deviation = sqrt((*f).variance);
  let _cse0 = (-toEye);
  let mirror = reflect(_cse0, _licm0);
  var sum: vec3<f32> = vec3<f32>(0.0, 0.0, 0.0);
  var total: f32 = 0.0;
  for (var k: i32 = 0; (k < 5); k = (k + 1)) {
    let side = select(-1.7320508, 1.7320508, ((k & 1) == 1));
    let glitter_slope = (vec2<f32>(select(0.0, side, ((k == 1) || (k == 2))), select(0.0, side, (k > 2))) * deviation);
    let facet = normalize(((_licm0 + (_licm1 * glitter_slope.x)) + (_licm2 * glitter_slope.y)));
    let seen = (max(dot(facet, toEye), 0.0) / max(dot(facet, _licm0), 0.05));
    let weight = (select(0.16666666666666666, 0.3333333333333333, (k == 0)) * seen);
    let r = reflect(_cse0, facet);
    sum += (skyRadiance(vec3<f32>(r.x, abs(r.y), r.z)) * weight);
    total += weight;
  }
  let fallback = skyRadiance(vec3<f32>(mirror.x, abs(mirror.y), mirror.z));
  return select(fallback, (sum / max(total, 0.000001)), (total > 0.000001));
}

fn sunShadow(world: vec3<f32>, steps: i32, growth: f32) -> f32 {
  let _licm0 = world.xz;
  let _licm1 = world.y;
  let sun = V.sunDir;
  let flat = length(sun.xz);
  let _gv0 = max(flat, 0.0001);
  let dir = (sun.xz / _gv0);
  let rise = (sun.y / _gv0);
  var lit: f32 = 1.0;
  var reach: f32 = (M.cell * 1.5);
  for (var i: i32 = 0; (i < steps); i = (i + 1)) {
    let h = terrainSample((_licm0 + (dir * reach))).x;
    let ray = (_licm1 + (rise * reach));
    lit = min(lit, clamp(((((ray - h) / reach) * 12.0) + 0.5), 0.0, 1.0));
    reach *= growth;
  }
  return lit;
}

fn slopeAt(p: vec2<f32>, amplitude: f32, depth: f32) -> vec2<f32> {
  let _licm1 = (-depth);
  var sum: vec2<f32> = vec2<f32>(0.0, 0.0);
  for (var c: u32 = 0u; (c < 3u); c = (c + 1u)) {
    let _gv0 = V.cascades[c].length;
    let sharp = exp((_licm1 / (0.15 * _gv0)));
    sum += (textureSampleLevel(slope, smp, (p / _gv0), c, 0.0).xy * sharp);
  }
  return (sum * amplitude);
}

fn bedOffset(surface: vec2<f32>, depth: f32, amplitude: f32) -> vec2<f32> {
  let s = slopeAt(surface, amplitude, depth);
  let r = refract((-V.sunDir), normalize(vec3<f32>((-s.x), 1.0, (-s.y))), (1.0 / O.index));
  return (surface + ((r.xz / max((-r.y), 0.05)) * depth));
}

fn multipleOf(tau: f32, omega: f32, muS: f32, muV: f32) -> f32 {
  let x = ((0.5 + (sqrt(clamp((tau / TAU_MAX), 0.0, 1.0)) * 31.0)) * 0.03125);
  let row = (0.5 + ((1.0 - sqrt((1.0 - clamp((omega / OMEGA_MAX), 0.0, 1.0)))) * 15.0));
  let _cse0 = (1.0 - MU_MIN);
  let s = (clamp(((muS - MU_MIN) / _cse0), 0.0, 1.0) * 3.0);
  let low = min(floor(s), 2.0);
  let a = textureSampleLevel(slabLut, clampSmp, vec2<f32>(x, (((low * 16.0) + row) * 0.015625)), 0.0);
  let b = textureSampleLevel(slabLut, clampSmp, vec2<f32>(x, ((((low + 1.0) * 16.0) + row) * 0.015625)), 0.0);
  let v = (clamp(((muV - MU_MIN) / _cse0), 0.0, 1.0) * 3.0);
  let weight = max((vec4<f32>(1.0) - abs((vec4<f32>(0.0, 1.0, 2.0, 3.0) - vec4<f32>(v)))), vec4<f32>(0.0));
  return dot(mix(a, b, (s - low)), weight);
}

fn slabThrough(thickness: f32, muS: f32, muV: f32, cosine: f32) -> vec3<f32> {
  let c = (max((O.attenuation - O.backscatter), vec3<f32>(0.0001, 0.0001, 0.0001)) + O.scattering);
  let tau = (c * thickness);
  let omega = (O.scattering / c);
  let k = ((1.0 / muS) - (1.0 / muV));
  let inside = select(((vec3<f32>(1.0) - exp(((-k) * tau))) / k), tau, (abs(k) < 0.001));
  let _i14_particle = ((TT_ALPHA * henyeyGreenstein(cosine, TT_FORWARD)) + ((1.0 - TT_ALPHA) * henyeyGreenstein(cosine, TT_BACK)));
  let _i14ret = (((O.scattering - O.particleScattering) * waterPhase(cosine)) + (O.particleScattering * _i14_particle));
  let single = ((((_i14ret / c) * exp(((-tau) / muV))) * inside) / (muS * muV));
  let multiple = vec3<f32>(multipleOf(tau.x, omega.x, muS, muV), multipleOf(tau.y, omega.y, muS, muV), multipleOf(tau.z, omega.z, muS, muV));
  return (single + multiple);
}

fn noSurf_into(_dst: ptr<function, Surf>) {
  let _cse0 = vec2<f32>(0.0, 0.0);
  (*_dst) = Surf(0.0, _cse0, 0.0, 0.0, 0.0, 0.0, _cse0, 0.0, 0.0, _cse0, 0.0, _cse0);
}

fn groundPoint(ndc: vec2<f32>) -> vec3<f32> {
  let near = (V.invViewProj * vec4<f32>(ndc.x, ndc.y, 0.0, 1.0));
  let far = (V.invViewProj * vec4<f32>(ndc.x, ndc.y, 1.0, 1.0));
  let a = (near.xyz / near.w);
  let b = (far.xyz / far.w);
  let dir = (b - a);
  let t = ((-a.y) / min(dir.y, -0.0001));
  return (a + (dir * t));
}

fn gridNdc(cell: vec2<f32>) -> vec2<f32> {
  let uv = (cell / V.grid);
  return vec2<f32>(((uv.x * 2.6) - 1.3), mix(-2.2, V.horizon, uv.y));
}

fn keep(c: u32, spacing: f32) -> f32 {
  let k = (1.0 - _smoothstep_f32((0.5 * V.cascades[c].shortWave), (0.5 * V.cascades[c].longWave), spacing));
  return max(k, V.fadeOff);
}

@vertex
fn vs(@builtin(vertex_index) vi: u32) -> WaterVarying {
  let _i0a0 = (vi + u32(V.tile.x));
  let _i0a1 = u32(V.grid.x);
  let _i0_quad = (_i0a0 / 6u);
  let _i0_corner = (_i0a0 % 6u);
  let _i0_cx = f32(((_i0_quad % _i0a1) + u32((((_i0_corner == 1u) || (_i0_corner == 3u)) || (_i0_corner == 4u)))));
  let _i0_cy = f32(((_i0_quad / _i0a1) + u32((((_i0_corner == 2u) || (_i0_corner == 4u)) || (_i0_corner == 5u)))));
  let _i0ret = vec2<f32>(_i0_cx, _i0_cy);
  let g = groundPoint(gridNdc(_i0ret));
  let gu = groundPoint(gridNdc((_i0ret + vec2<f32>(1.0, 0.0))));
  let gv = groundPoint(gridNdc((_i0ret + vec2<f32>(0.0, 1.0))));
  let spacing = max(distance(g, gu), distance(g, gv));
  let offset = vec3<f32>(0.0, 0.0, 0.0);
  let _u0_s = textureSampleLevel(disp, smp, (g.xz / V.cascades[0u].length), 0u, 0.0);
  let offset_1 = (offset + (_u0_s.xyz * keep(0u, spacing)));
  let _u1_s = textureSampleLevel(disp, smp, (g.xz / V.cascades[1u].length), 1u, 0.0);
  let offset_2 = (offset_1 + (_u1_s.xyz * keep(1u, spacing)));
  let _u2_s = textureSampleLevel(disp, smp, (g.xz / V.cascades[2u].length), 2u, 0.0);
  let offset_3 = (offset_2 + (_u2_s.xyz * keep(2u, spacing)));
  let t = terrainSample(g.xz);
  var surf: Surf;
  noSurf_into(&surf);
  if ((((u32(V.skip) & 256u) != 0u) == false)) {
    surfWaves_into(&surf, g.xz, t);
  }
  let a = (table((-t.x)).x * (1.0 - (SURF_TAKEOVER * surf.weight)));
  let world = vec3<f32>((g.x + (offset_3.x * a)), (((offset_3.y * a) + swashState(g.xz, max((-t.z), 0.0)).x) + surf.height), (g.z + (offset_3.z * a)));
  return WaterVarying((V.viewProj * vec4<f32>(world, 1.0)), g.xz, world, a);
}

@vertex
fn screenVs(@builtin(vertex_index) vi: u32) -> @builtin(position) vec4<f32> {
  return vec4<f32>(((f32((vi & 1u)) * 4.0) - 1.0), ((f32((vi >> 1u)) * 4.0) - 1.0), 1.0, 1.0);
}

@fragment
fn blitFs(@builtin(position) p: vec4<f32>) -> @location(0) vec4<f32> {
  let px = vec2<i32>(p.xy);
  let linear = textureLoad(sceneColor, px, 0u).rgb;
  let depth = textureLoad(sceneDepth, px, 0u).x;
  var _sel0: f32;
  if ((depth > 0.99999)) {
    _sel0 = 60000.0;
  } else {
    _sel0 = distance(unproject(px, depth), V.camera);
  }
  let range = _sel0;
  var _sel1: vec3<f32>;
  if ((V.debug > 19.5)) {
    _sel1 = linear;
  } else {
    _sel1 = display(linear, V.exposure);
  }
  return vec4<f32>(_sel1, select(1.0, range, (V.debug == 29.0)));
}

fn cellular(p: vec2<f32>) -> vec2<f32> {
  let _licm0 = vec2<f32>(0.15, 0.15);
  let base = floor((p - vec2<f32>(0.5, 0.5)));
  let f = (p - base);
  var nearest: f32 = 8.0;
  var second: f32 = 8.0;
  for (var j: i32 = 0; (j <= 1); j = (j + 1)) {
    for (var i: i32 = 0; (i <= 1); i = (i + 1)) {
      let h = cellHash((vec2<i32>(base) + vec2<i32>(i, j)));
      let site = ((vec2<f32>(f32(i), f32(j)) + _licm0) + (0.7 * vec2<f32>(unitOf(h), unitOf(hash32((h ^ 1757159915u))))));
      let d = distance(site, f);
      second = select(second, select(d, nearest, (d < nearest)), (d < second));
      nearest = min(nearest, d);
    }
  }
  return vec2<f32>(nearest, second);
}

fn foamNoise(p: vec2<f32>, footprint: f32) -> vec2<f32> {
  var sum: f32 = 0.0;
  var kept: f32 = 0.0;
  var size: f32 = 1.6;
  var amplitude: f32 = 0.5;
  for (var o: i32 = 0; (o < 5); o = (o + 1)) {
    let see = (1.0 - smoothstep(0.25, 0.7, (footprint / size)));
    if ((see > 0.0)) {
      let _lc0 = f32(o);
      sum += ((amplitude * see) * wnoise(((p / size) + vec2<f32>((_lc0 * 5.3), (_lc0 * 2.9)))));
    }
    kept += (((amplitude * amplitude) * see) * see);
    size *= 0.47;
    amplitude *= 0.68;
  }
  let gain = (9.5 * sqrt((0.461 / max(kept, 0.002))));
  return vec2<f32>((1.0 / (1.0 + exp(((-gain) * sum)))), (1.0 - (kept / 0.461)));
}

fn foamPatch_into(_dst: ptr<function, FoamLayer>, p: vec2<f32>, share: f32, footprint: f32, soft: f32) {
  let n = foamNoise(p, footprint);
  let depth = (n.x - (1.0 - share));
  let inside = (_smoothstep_f32((-soft), soft, depth) * clamp((share / max(soft, 0.001)), 0.0, 1.0));
  let thick = clamp(((depth * 3.0) + 0.2), 0.0, 1.0);
  (*_dst) = FoamLayer(mix(inside, share, n.y), mix(thick, 0.45, n.y));
}

fn foamLook_into(_dst: ptr<function, Foam>, label: vec2<f32>, active_1: f32, residual: f32, footprint: f32) {
  let raw = clamp(max(active_1, residual), 0.0, 1.0);
  let amount = (raw * _smoothstep_f32((0.5 * FOAM_TRACE), FOAM_TRACE, raw));
  let age = smoothstep(0.2, 0.8, (1.0 - ((1.8 * active_1) / max(residual, 0.001))));
  if ((amount <= 0.0)) {
    (*_dst) = Foam(0.0, 0.0, age, 0.0, 0.0);
    return;
  }
  let wind = vec2<f32>(cos(V.windAngle), sin(V.windAngle));
  let plain = vec2<f32>(dot(label, wind), dot(label, vec2<f32>((-wind.y), wind.x)));
  let _lc0 = (plain / 2.7);
  let bend = (0.45 * vec2<f32>(wnoise(_lc0), wnoise((_lc0 + vec2<f32>(5.3, 1.9)))));
  let seeCurl = (1.0 - smoothstep(0.2, 0.8, (footprint / 0.63)));
  var curl: vec2<f32> = vec2<f32>(0.0, 0.0);
  if ((seeCurl > 0.0)) {
    let _lc1 = (plain / 0.63);
    curl = ((0.14 * seeCurl) * vec2<f32>(wnoise((_lc1 + vec2<f32>(8.1, 3.3))), wnoise((_lc1 + vec2<f32>(1.4, 6.8)))));
  }
  let q = ((plain + bend) + curl);
  let seeBroken = (1.0 - smoothstep(0.2, 0.8, (footprint / 0.8)));
  var broken: f32 = 0.0;
  if ((seeBroken > 0.0)) {
    broken = (((0.55 * wnoise(((q / 0.8) + vec2<f32>(6.1, 2.2)))) + (0.35 * wnoise(((q / 0.29) + vec2<f32>(2.7, 7.4))))) * seeBroken);
  }
  let share = clamp((min(amount, 0.8) + (broken * min(amount, 0.55))), 0.0, 0.9);
  let seeFine = (1.0 - smoothstep(0.2, 0.8, (footprint / 0.11)));
  var fine: vec2<f32> = vec2<f32>(0.5, 1.0);
  if ((seeFine > 0.0)) {
    fine = cellular(((q / 0.11) + vec2<f32>(1.7, 5.1)));
  }
  let wall = (1.0 - smoothstep(0.03, 0.4, (fine.y - fine.x)));
  let lace = mix(0.62, (0.25 + (0.75 * wall)), seeFine);
  var freshCover: f32 = 0.0;
  var freshThick: f32 = 0.0;
  if ((age < 0.99)) {
    var young: FoamLayer;
    foamPatch_into(&young, (q * vec2<f32>(1.35, 0.8)), share, footprint, 0.09);
    freshCover = (young.cover * mix(lace, 1.0, young.thick));
    freshThick = young.thick;
  }
  var oldCover: f32 = 0.0;
  var oldThick: f32 = 0.0;
  if ((age > 0.01)) {
    let seeCell = (1.0 - smoothstep(0.2, 0.8, (footprint / 0.34)));
    var holes: f32 = 0.6;
    if ((seeCell > 0.0)) {
      let cell = cellular(((q / 0.34) + vec2<f32>(7.3, 2.9)));
      let open = smoothstep(-0.35, 0.35, wnoise(((q / 0.9) + vec2<f32>(2.2, 7.7))));
      holes = mix(0.6, (1.0 - ((0.45 + (0.65 * open)) * smoothstep(0.05, 0.5, (cell.y - cell.x)))), seeCell);
    }
    var worn: FoamLayer;
    foamPatch_into(&worn, ((q * vec2<f32>(0.7, 1.2)) + vec2<f32>(31.7, 11.3)), share, footprint, 0.16);
    let speckle = mix(0.7, (0.3 + (0.9 * wall)), seeFine);
    oldCover = ((worn.cover * holes) * mix(speckle, 1.0, (0.5 * worn.thick)));
    oldThick = (0.65 * worn.thick);
  }
  let cover = mix(freshCover, oldCover, age);
  let thick = mix(freshThick, oldThick, age);
  let cloud = (wnoise(((q / 1.7) + vec2<f32>(3.7, 8.2))) + (0.5 * wnoise(((q / 0.8) + vec2<f32>(1.1, 4.6)))));
  let under = ((smoothstep(-0.3, 0.4, (((0.8 * cloud) + share) - 0.7)) * clamp((share * 1.6), 0.0, 1.0)) * (1.0 - (0.65 * age)));
  let seeLump = (1.0 - smoothstep(0.2, 0.8, (footprint / 0.31)));
  var lumps: f32 = (((1.0 - smoothstep(0.0, 0.9, fine.x)) * 0.02) * seeFine);
  if ((seeLump > 0.0)) {
    lumps += ((0.025 * wnoise((q / 0.31))) * seeLump);
  }
  (*_dst) = Foam(cover, thick, age, under, (((0.09 * thick) + lumps) * clamp((cover * 2.0), 0.0, 1.0)));
}

@compute @workgroup_size(8, 8)
fn surfStep(@builtin(global_invocation_id) gid: vec3<u32>) {
  let at = (gid.xy + vec2<u32>(V.tile));
  let p = ((((vec2<f32>(f32(at.x), f32(at.y)) + 0.5) / V.terrainGrid) - 0.5) * V.terrainSize);
  let t = textureLoad(terrainTex, at, 0u);
  let a = table((-t.x)).x;
  var height: f32 = 0.0;
  var labelSlope: vec2<f32> = vec2<f32>(0.0, 0.0);
  for (var c: u32 = 0u; (c < 3u); c = (c + 1u)) {
    let uv = (p / V.cascades[c].length);
    height += textureSampleLevel(disp, smp, uv, c, 0.0).y;
    labelSlope += textureSampleLevel(slope, smp, uv, c, 0.0).xy;
  }
  let level = swashState(p, max((-t.z), 0.0)).x;
  let _i8a0 = (-t.x);
  let _i16a0 = (labelSlope * a);
  let _i16_heading = vec2<f32>(cos(V.windAngle), sin(V.windAngle));
  let _i16ret = smoothstep(0.02, 0.14, (-dot(_i16a0, _i16_heading)));
  let breaking = (((table(_i8a0).y * step(0.02, _i8a0)) * (smoothstep(0.22, 0.5, ((((height * a) + level) - level) / max((V.hs * a), 0.3))) * smoothstep(0.03, 0.12, a))) * _i16ret);
  let heading = vec2<f32>(cos(V.windAngle), sin(V.windAngle));
  let drift = (((heading * SURF_DRIFT) * sqrt((9.81 * max((-t.x), 0.3)))) * V.dt);
  let prev = textureSampleLevel(surfPrev, smp, (((p - drift) / V.terrainSize) + 0.5), 0.0);
  let active_1 = max((prev.x * exp(((-V.dt) / SURF_ACTIVE_DECAY))), breaking);
  let residual = max((prev.y * exp(((-V.dt) / SURF_RESIDUAL_DECAY))), breaking);
  textureStore(surfNext, at, vec4<f32>(active_1, residual, breaking, 0.0));
}

fn bedReach(from_: vec3<f32>, dir: vec3<f32>) -> f32 {
  let down = max((-dir.y), 0.05);
  var reach: f32 = (max((from_.y - terrainSample(from_.xz).x), 0.0) / down);
  for (var i: i32 = 0; (i < 8); i = (i + 1)) {
    let p = (from_ + (dir * reach));
    let miss = (p.y - terrainSample(p.xz).x);
    if ((abs(miss) < ((0.002 * reach) + 0.005))) {
      break;
    }
    reach = clamp((reach + ((0.6 * miss) / down)), 0.0, 1000.0);
  }
  return reach;
}

fn longWaves(label: vec2<f32>, amplitude: f32, footprint: f32) -> f32 {
  let height_1 = ((textureSampleLevel(disp, smp, (label / V.cascades[0u].length), 0u, 0.0).y * amplitude) * keep(0u, footprint));
  let height_2 = (height_1 + ((textureSampleLevel(disp, smp, (label / V.cascades[1u].length), 1u, 0.0).y * amplitude) * keep(1u, footprint)));
  return height_2;
}

fn seaChord(label: vec2<f32>, along: vec2<f32>, amplitude: f32, footprint: f32) -> vec3<f32> {
  let _licm0 = vec2<f32>(0.0, 0.0);
  let _licm1 = V.cascades[0u].length;
  let _licm2 = keep(0u, footprint);
  let _licm3 = V.cascades[1u].length;
  let _licm4 = keep(1u, footprint);
  let level = (longWaves(label, amplitude, footprint) - CHORD_DEPTH);
  var before: f32 = 0.0;
  var under: f32 = (-CHORD_DEPTH);
  var t: f32 = 0.35;
  for (var i: i32 = 0; (i < 6); i = (i + 1)) {
    let above = (level - longWaves((label + (along * t)), amplitude, footprint));
    if ((above > 0.0)) {
      let reach = _flow73_shared(before, t, under, above);
      let at = (label + (along * reach));
      let tilt_1 = (_licm0 + ((textureSampleLevel(slope, smp, (at / _licm1), 0u, 0.0).xy * amplitude) * _licm2));
      let tilt_2 = (tilt_1 + ((textureSampleLevel(slope, smp, (at / _licm3), 1u, 0.0).xy * amplitude) * _licm4));
      return vec3<f32>(reach, tilt_2.x, tilt_2.y);
    }
    before = t;
    under = above;
    t *= 1.85;
  }
  return vec3<f32>(-1.0, 0.0, 0.0);
}

fn surfChord(surf: ptr<function, Surf>, along: vec2<f32>) -> vec3<f32> {
  let _licm0 = (*surf).phase;
  let _licm1 = (*surf).widths.x;
  let _licm2 = (*surf).widths.y;
  let _licm3 = (*surf).amplitude;
  let _licm4 = (*surf).seaward;
  let here = (_licm0 / select(_licm2, _licm1, (_licm0 < 0.0)));
  let level = ((_licm3 * exp(((-here) * here))) - CHORD_DEPTH);
  let _cse0 = max((*surf).run, 0.1);
  let toSea = (dot(along, _licm4) / _cse0);
  var before: f32 = 0.0;
  var under: f32 = (-CHORD_DEPTH);
  var t: f32 = 0.2;
  for (var i: i32 = 0; (i < 6); i = (i + 1)) {
    let u = (_licm0 + (toSea * t));
    let width = select(_licm2, _licm1, (u < 0.0));
    let _gv0 = (width * width);
    let shape = (_licm3 * exp(((-(u * u)) / _gv0)));
    let above = (level - shape);
    if ((above > 0.0)) {
      let reach = _flow73_shared(before, t, under, above);
      let rise = ((shape * ((-2.0 * u) / _gv0)) / _cse0);
      let tilt = (_licm4 * clamp(rise, -1.0, 1.0));
      return vec3<f32>(reach, tilt.x, tilt.y);
    }
    before = t;
    under = above;
    t *= 1.85;
  }
  return vec3<f32>(-1.0, 0.0, 0.0);
}

fn rippleSlope(ground: vec2<f32>, longAxis: vec2<f32>, scale: f32, turn: f32) -> vec2<f32> {
  let _licm0 = V.cascades[2].length;
  let c = cos(turn);
  let s = sin(turn);
  var sum: vec2<f32> = vec2<f32>(0.0, 0.0);
  let _cse0 = f32(ANISOTROPY);
  for (var k: i32 = 0; (k < ANISOTROPY); k = (k + 1)) {
    let at = (ground + (longAxis * (((f32(k) + 0.5) / _cse0) - 0.5)));
    let turned = (vec2<f32>(((c * at.x) + (s * at.y)), ((c * at.y) - (s * at.x))) * scale);
    sum += textureSampleLevel(slope, smp, (turned / _licm0), 2, 0.0).xy;
  }
  sum /= _cse0;
  return vec2<f32>(((c * sum.x) - (s * sum.y)), ((s * sum.x) + (c * sum.y)));
}

@fragment
fn fs(w: WaterVarying) -> @location(0) vec4<f32> {
  let _licm1 = V.fadeOff;
  let _licm2 = vec4<f32>(0.0, 0.0, 0.0, 0.0);
  let _cse26 = u32(V.skip);
  let _licm3 = ((_cse26 & 1u) != 0u);
  let _licm4 = w.ground;
  let _licm5 = w.amplitude;
  let gx = dpdx(_licm4);
  let gy = dpdy(_licm4);
  let _gv0 = length(gx);
  let _gv1 = length(gy);
  let footprint = max(_gv0, _gv1);
  let longAxis = select(gy, gx, (_gv0 > _gv1));
  let _cse0 = f32(ANISOTROPY);
  let narrow = max(min(_gv0, _gv1), (footprint / _cse0));
  let _cse1 = vec2<f32>(0.0, 0.0);
  var labelSlope: vec2<f32> = _cse1;
  let _cse2 = vec3<f32>(0.0, 0.0, 0.0);
  var stretch: vec3<f32> = _cse2;
  let _cse3 = (V.debug == 23.0);
  var hidden: f32 = select(O.subgridSlope, 0.0, _cse3);
  for (var c: u32 = 0u; (c < 3u); c = (c + 1u)) {
    let _gv19 = V.cascades[c].length;
    let texel = (_gv19 * 0.00390625);
    let seen = max((1.0 - smoothstep(0.6, 1.6, (narrow / texel))), _licm1);
    var sl: vec4<f32> = _licm2;
    var fold: f32 = 0.0;
    var _sel2: i32;
    if (_licm3) {
      _sel2 = 1;
    } else {
      _sel2 = i32(clamp(ceil(((footprint / narrow) - 0.25)), 1.0, _cse0));
    }
    let taps = _sel2;
    for (var k: i32 = 0; (k < taps); k = (k + 1)) {
      let at = (_licm4 + (longAxis * (((f32(k) + 0.5) / f32(taps)) - 0.5)));
      let uv = (at / _gv19);
      sl += textureSampleLevel(slope, smp, uv, c, 0.0);
      fold += textureSampleLevel(disp, smp, uv, c, 0.0).w;
    }
    let _gv20 = f32(taps);
    sl /= _gv20;
    labelSlope += (sl.xy * seen);
    stretch += (vec3<f32>(sl.z, sl.w, (fold / _gv20)) * seen);
    hidden += ((((1.0 - seen) * V.cascades[c].variance) * _licm5) * _licm5);
  }
  labelSlope *= _licm5;
  stretch *= _licm5;
  let still = terrainSample(_licm4);
  var surf: Surf;
  noSurf_into(&surf);
  if ((((_cse26 & 128u) != 0u) == false)) {
    surfWaves_into(&surf, _licm4, still);
  }
  let _cse27 = cos(V.windAngle);
  let _cse28 = sin(V.windAngle);
  let _cse4 = vec2<f32>(_cse27, _cse28);
  let _gv34 = dot(_licm4, _cse4);
  let _gv41 = vec2<f32>((-_cse28), _cse27);
  let _gv43 = dot(_licm4, _gv41);
  let gustAt = vec2<f32>((_gv34 / 37.0), (_gv43 / 13.0));
  let gust = clamp(((1.0 + (1.4 * wnoise((gustAt - vec2<f32>((V.time * 0.12), 0.0))))) + (0.7 * wnoise(((gustAt * 3.1) + vec2<f32>(4.1, 9.2))))), 0.25, 1.9);
  let rippleTexel = (V.cascades[2].length / (256.0 * RIPPLE_SCALE));
  let rippleSeen = ((1.0 - smoothstep(1.0, 3.5, (narrow / rippleTexel))) * select(1.0, 0.0, _cse3));
  let rippleVariance = (RIPPLE_SHARE * O.subgridSlope);
  let rippleGain = (sqrt((((0.5 * rippleVariance) * gust) / max(V.cascades[2].variance, 0.00001))) * rippleSeen);
  if ((((_cse26 & 2u) != 0u) == false)) {
    labelSlope += ((rippleSlope(_licm4, longAxis, RIPPLE_SCALE, 0.45) + rippleSlope((_licm4 + vec2<f32>(5.31, 2.77)), longAxis, (RIPPLE_SCALE * 0.47), -0.5)) * rippleGain);
  }
  hidden = max(((hidden + ((gust - 1.0) * rippleVariance)) - (((gust * rippleVariance) * rippleSeen) * rippleSeen)), 0.002);
  let _gv2 = (1.0 + stretch.x);
  let _gv3 = (1.0 + stretch.y);
  let area = max(((_gv2 * _gv3) - (stretch.z * stretch.z)), 0.25);
  let slopes = ((vec2<f32>(((_gv3 * labelSlope.x) - (stretch.z * labelSlope.y)), ((_gv2 * labelSlope.y) - (stretch.z * labelSlope.x))) / area) + surf.slope);
  let _cse5 = (_licm4 / 1.9);
  let ragged = (1.2 * vec2<f32>(wnoise(_cse5), wnoise((_cse5 + vec2<f32>(4.2, 7.9)))));
  let foamAt = textureSample(foam, smp, ((_licm4 + ragged) / V.cascades[0].length));
  let toEye = normalize((V.camera - w.world));
  let range = distance(V.camera, w.world);
  let resolved = normalize(vec3<f32>((-slopes.x), 1.0, (-slopes.y)));
  let n = select(resolved, reflect(resolved, toEye), (dot(resolved, toEye) < 0.0));
  var frame: SlopeFrame;
  slopeFrame_into(&frame, n, V.windAngle, hidden, O.upwindShare);
  let dx = dpdx(slopes);
  let dy = dpdy(slopes);
  let _lc0 = dot(dx, _cse4);
  let _lc1 = dot(dy, _cse4);
  let _lc2 = dot(dx, _gv41);
  let _lc3 = dot(dy, _gv41);
  let spread = (vec2<f32>(((_lc0 * _lc0) + (_lc1 * _lc1)), ((_lc2 * _lc2) + (_lc3 * _lc3))) / 12.0);
  frame.variance += select(_cse1, min(spread, vec2<f32>(0.1, 0.1)), (V.debug == 28.0));
  let _i12a0 = dot(n, toEye);
  let _i12a1 = sqrt(directionVariance(&frame, toEye));
  let _i12a2 = O.index;
  let _lc4 = ((_i12a2 - 1.0) / (_i12a2 + 1.0));
  let _i12_r0 = (_lc4 * _lc4);
  let _i12_rise = pow(max((1.0 - clamp(_i12a0, 0.0, 1.0)), 0.0001), (5.0 * exp((-2.69 * _i12a1))));
  let _i12ret = (_i12_r0 + (((1.0 - _i12_r0) * _i12_rise) / (1.0 + (22.7 * pow(_i12a1, 1.5)))));
  var sky: vec3<f32> = _cse2;
  if ((((_cse26 & 64u) != 0u) == false)) {
    sky = meanSky(&frame, toEye);
  }
  let sun = V.sunDir;
  let sunOn = select(1.0, 0.0, (V.debug == 21.0));
  let sparkle = (((V.sunIrradiance * sunGlitter(&frame, toEye, sun, O.index)) * step(0.0, sun.y)) * sunOn);
  let px = vec2<i32>(w.pos.xy);
  let straight = textureLoad(sceneColor, px, 0u).rgb;
  let straightDepth = textureLoad(sceneDepth, px, 0u).x;
  let straightBed = unproject(px, straightDepth);
  let straightSky = (straightDepth > 0.99999);
  if ((V.debug == 40.0)) {
    return vec4<f32>(w.world, (1.0 + f32(((straightSky == false) && (distance(straightBed, V.camera) < range)))));
  }
  if ((V.debug == 41.0)) {
    return vec4<f32>(_licm4, _licm5, range);
  }
  if ((V.debug == 42.0)) {
    return vec4<f32>(straightBed, straightDepth);
  }
  if ((V.debug == 43.0)) {
    return vec4<f32>(gx, gy);
  }
  let _gv4 = (straightSky == false);
  let nearer = (_gv4 && (distance(straightBed, V.camera) < range));
  var sheet: f32 = 0.0;
  let _cse29 = terrainSample(w.world.xz).x;
  let _cse6 = (w.world.y - _cse29);
  if ((_gv4 && (nearer || (_cse6 < 0.03)))) {
    sheet = max((swashState(straightBed.xz, max((-terrainSample(straightBed.xz).z), 0.0)).x - straightBed.y), 0.0);
  }
  let _gv42 = (-still.z);
  let _gv36 = max(_gv42, 0.0);
  let _gv5 = swashState(_licm4, _gv36);
  let _gv6 = max(_cse6, sheet);
  let _gv7 = (1.0 - smoothstep(12.0, 30.0, _gv42));
  let _gv8 = step(-0.5, still.z);
  let _gv37 = (((1.0 - smoothstep(0.02, 0.16, _gv6)) * _gv7) * _gv8);
  var edgeFoam_h2: f32 = _gv37;
  let _cse7 = smoothstep(-0.35, 0.3, wnoise(((_licm4 / 1.3) + vec2<f32>(2.0, 8.0))));
  edgeFoam_h2 = select(edgeFoam_h2, (edgeFoam_h2 * _cse7), (edgeFoam_h2 > 0.0));
  let _gv38 = (1.0 - smoothstep(0.3, 0.55, _gv5.y));
  let _gv39 = exp(((((-max((_gv5.y - 0.35), 0.0)) * 0.5) * V.swashPeriod) / 3.53));
  var clump_h5: f32 = 1.0;
  let _cse8 = (((_cse26 & 2048u) != 0u) == false);
  let _cse9 = vec2<f32>(3.3, 9.1);
  let _cse10 = vec2<f32>(8.4, 2.6);
  let _gv9 = ((surf.residual > 0.0) && _cse8);
  if (_gv9) {
    let at_1_h6 = (_licm4 + surf.shift);
    clump_h5 = clamp(((1.0 + (1.6 * wnoise(((at_1_h6 / 3.5) + _cse9)))) + (1.1 * wnoise(((at_1_h6 / 9.0) + _cse10)))), 0.0, 1.8);
  }
  let _gv10 = (foamAt.x * V.foamScale);
  let active_h7 = max(_gv10, max((surf.active_ * clump_h5), (edgeFoam_h2 * _gv38)));
  let _gv11 = (foamAt.y * V.foamScale);
  let residual_h8 = max(_gv11, max((surf.residual * clump_h5), ((edgeFoam_h2 * 0.7) * _gv39)));
  let _gv12 = sqrt((footprint * narrow));
  var _cse11: Foam = Foam(0.0, 0.0, 0.0, 0.0, 0.0);
  var froth_h10: Foam = _cse11;
  let _cse12 = (((_cse26 & 4u) != 0u) == false);
  if (_cse12) {
    foamLook_into(&froth_h10, (_licm4 + surf.shift), active_h7, residual_h8, _gv12);
  }
  let hoist_d_h11 = dpdx(w.world);
  let hoist_d_h12 = dpdy(w.world);
  let hoist_d_h13 = dpdx(froth_h10.height);
  let hoist_d_h14 = dpdy(froth_h10.height);
  let _cse13 = (V.debug == 34.0);
  let _cse14 = (V.debug > 19.5);
  let _cse15 = (V.debug == 29.0);
  if (((V.waterOff > 0.0) || (nearer && (sheet <= 0.0)))) {
    if (_cse13) {
      return vec4<f32>(-1.0, 0.0, 0.0, 1.0);
    }
    let there = select(distance(straightBed, V.camera), 60000.0, straightSky);
    var _sel3: vec3<f32>;
    if (_cse14) {
      _sel3 = straight;
    } else {
      _sel3 = display(straight, V.exposure);
    }
    return vec4<f32>(_sel3, select(1.0, there, _cse15));
  }
  let _cse16 = (1.0 / O.index);
  let _gv13 = (-toEye);
  let inWater = refract(_gv13, n, _cse16);
  var reach: f32 = 1000.0;
  if ((((_cse26 & 16u) != 0u) == false)) {
    reach = bedReach(w.world, inWater);
  }
  let open = ((inWater.y > -0.02) || (reach >= 999.0));
  let path = select(reach, 1000.0, open);
  if ((V.debug == 44.0)) {
    return vec4<f32>(path, reach, _cse29, _gv5.x);
  }
  var through: vec3<f32> = _cse2;
  let _cse19 = vec3<f32>(0.0, 1.0, 0.0);
  let _cse20 = (-V.sunDir);
  let _cse21 = (1.0 - fresnel(0.5, O.index));
  let _cse30 = (-O.attenuation);
  if ((((open == false) && (reach < 200.0)) && (((_cse26 & 32u) != 0u) == false))) {
    let hit = (w.world + (inWater * reach));
    let _i18a0 = vec3<f32>(hit.x, terrainSample(hit.xz).x, hit.z);
    let _i18_p = _i18a0.xz;
    let _i18_s = terrainSample(_i18_p);
    let _i18_h = _i18a0.y;
    let _i18_a1 = M.cell;
    let _lc5 = vec2<f32>(_i18_a1, 0.0);
    let _i18_hx = (terrainSample((_i18_p + _lc5)).x - terrainSample((_i18_p - _lc5)).x);
    let _lc6 = vec2<f32>(0.0, _i18_a1);
    let _i18_hz = (terrainSample((_i18_p + _lc6)).x - terrainSample((_i18_p - _lc6)).x);
    let _i18_ret = normalize(vec3<f32>((-_i18_hx), (2.0 * _i18_a1), (-_i18_hz)));
    let _i18_tangent = (sqrt(max((1.0 - (_i18_ret.y * _i18_ret.y)), 0.0)) / max(_i18_ret.y, 0.05));
    let _i18_patch = fbm((_i18_p / 23.0), 4);
    let _i18_level = swashState(_i18_p, max((-_i18_s.z), 0.0)).x;
    let _i18_under = (true || ((_i18_h < _i18_level) && (V.waterOff == 0.0)));
    let _i18_depth = max((_i18_level - _i18_h), 0.0);
    let _gv21 = f32(_i18_under);
    let _i18_seen = (1.0 - (_gv21 * smoothstep(DETAIL_FADE, DETAIL_GONE, _i18_depth)));
    let _gv40 = distance(V.camera, _i18a0);
    let _gv22 = (1.0 - smoothstep(60.0, 300.0, _gv40));
    let _i18_seeGrain = (_i18_seen * _gv22);
    var _i18_grain: f32 = 0.0;
    if ((_i18_seeGrain > 0.0)) {
      _i18_grain = (fbm((_i18_p / 1.7), 3) * _i18_seeGrain);
    }
    let _i18_rockW = _smoothstep_f32((M.rockSlope * 0.72), M.rockSlope, (_i18_tangent + (0.25 * _i18_patch)));
    let _i18_coastal = (1.0 - smoothstep(4.0, 9.0, (_i18_h + (2.0 * _i18_patch))));
    let _gv23 = (1.0 - _i18_rockW);
    let _i18_sandW = clamp((max((_i18_s.y * _i18_coastal), (1.0 - smoothstep(0.2, 0.8, _i18_h))) * _gv23), 0.0, 1.0);
    let _gv24 = (1.0 - _i18_sandW);
    let _i18_grassW = ((_gv24 * _gv23) * _smoothstep_f32(M.grassLine, (M.grassLine + 3.0), (_i18_h + (3.0 * _i18_patch))));
    let _i18_soilW = max(((_gv24 - _i18_rockW) - _i18_grassW), 0.0);
    let _i18_near = (1.0 - smoothstep(150.0, 600.0, _gv40));
    let _i18_strata = (0.9 + ((0.25 * _i18_near) * gnoise(vec2<f32>(((_i18_h * 0.11) + (_i18_patch * 1.5)), 0.5))));
    let _lc7 = (1.0 + (0.3 * _i18_grain));
    var _i18_albedo: vec3<f32> = (((((M.sand * (1.0 + (0.12 * _i18_grain))) * _i18_sandW) + (((M.rock * _i18_strata) * _lc7) * _i18_rockW)) + ((M.grass * ((1.0 + (0.5 * _i18_patch)) + (0.2 * _i18_grain))) * _i18_grassW)) + ((M.soil * _lc7) * _i18_soilW));
    let _i18_bumpiness = (((((_gv22 * 0.5) * _i18_rockW) + (0.08 * _i18_sandW)) + (0.25 * _i18_grassW)) + (0.2 * _i18_soilW));
    var _i18_bump: vec2<f32> = _cse1;
    let _gv25 = (_i18_seen > 0.0);
    if ((_gv25 && (true == false))) {
      let _cse17 = vec2<f32>(0.35, 0.0);
      let _cse18 = vec2<f32>(0.0, 0.35);
      _i18_bump = (vec2<f32>((fbm(((_i18_p + _cse17) / 1.3), 3) - fbm(((_i18_p - _cse17) / 1.3), 3)), (fbm(((_i18_p + _cse18) / 1.3), 3) - fbm(((_i18_p - _cse18) / 1.3), 3))) * _i18_seen);
    }
    let _i18_n = normalize((_i18_ret + ((vec3<f32>((-_i18_bump.x), 0.0, (-_i18_bump.y)) * (_i18_bumpiness / 0.7)) * 1.3)));
    let _i18_wet = textureSampleLevel(wetTex, clampSmp, ((_i18_p / V.terrainSize) + 0.5), 0.0);
    let _i18_damp = max(smoothstep(-0.02, 0.1, (_i18_wet.x - _i18_h)), _gv21);
    let _i18_film = (((max(smoothstep(0.0, 0.05, (_i18_wet.y - _i18_h)), 0.0) * (1.0 - smoothstep(0.02, 0.3, (_i18_h - _i18_level)))) * f32((_i18_under == false))) * _i18_sandW);
    _i18_albedo *= mix(1.0, M.wetFactor, (_i18_damp * (1.0 - _i18_grassW)));
    let _i18_sun = V.sunDir;
    var _i18_shadow: f32 = 1.0;
    if (_gv25) {
      var _i18_steps: i32 = 12;
      var _i18_growth: f32 = 1.55;
      _i18_shadow = mix(1.0, sunShadow(_i18a0, _i18_steps, _i18_growth), _i18_seen);
    }
    let _i18_skyVis = (0.5 + (0.5 * _i18_n.y));
    var _i18_sunLight: vec3<f32> = ((V.sunIrradiance * clamp(dot(_i18_n, _i18_sun), 0.0, 1.0)) * _i18_shadow);
    let _gv26 = max(_i18_sun.y, 0.0);
    let _i18_ground = ((((V.sunIrradiance * _gv26) + V.skyIrradiance) * 0.2) * (1.0 - _i18_skyVis));
    let _gv27 = (V.skyIrradiance * _i18_skyVis);
    var _i18_skyLight: vec3<f32> = (_gv27 + _i18_ground);
    if (_i18_under) {
      let _i18_inWater = refract((-_i18_sun), _cse19, _cse16);
      let _i18_down = max((-_i18_inWater.y), 0.05);
      let _i18_enter = (((1.0 - fresnel(_i18_sun.y, O.index)) * _gv26) / _i18_down);
      let _i18_sharp = (_i18_seen * exp(((-_gv40) / 180.0)));
      var _i18_focus: f32 = 1.0;
      if ((_i18_sharp > 0.02)) {
        let _i18_a2 = table((-_i18_s.x)).x;
        let _i18_flat = refract(_cse20, _cse19, _cse16);
        let _i18_surface = (_i18_p - ((_i18_flat.xz / max((-_i18_flat.y), 0.05)) * _i18_depth));
        let _i18_e = max(0.1, (0.04 * _i18_depth));
        let _gv28 = vec2<f32>(_i18_e, 0.0);
        let _i18_px = bedOffset((_i18_surface + _gv28), _i18_depth, _i18_a2);
        let _i18_mx = bedOffset((_i18_surface - _gv28), _i18_depth, _i18_a2);
        let _gv29 = vec2<f32>(0.0, _i18_e);
        let _i18_pz = bedOffset((_i18_surface + _gv29), _i18_depth, _i18_a2);
        let _i18_mz = bedOffset((_i18_surface - _gv29), _i18_depth, _i18_a2);
        let _gv30 = (2.0 * _i18_e);
        let _i18_dx = ((_i18_px - _i18_mx) / _gv30);
        let _i18_dz = ((_i18_pz - _i18_mz) / _gv30);
        let _i18_area = abs(((_i18_dx.x * _i18_dz.y) - (_i18_dx.y * _i18_dz.x)));
        let _i18_ret_ = min((1.0 / max(_i18_area, 0.15)), 5.0);
        _i18_focus = mix(1.0, _i18_ret_, _i18_sharp);
      }
      _i18_sunLight = (((((V.sunIrradiance * _i18_enter) * clamp(dot(_i18_n, (-_i18_inWater)), 0.0, 1.0)) * _i18_shadow) * _i18_focus) * exp((_cse30 * (_i18_depth / _i18_down))));
      _i18_skyLight = ((_gv27 * _cse21) * exp((_cse30 * _i18_depth)));
    }
    var _i18_radiance: vec3<f32> = ((_i18_albedo / bed_PI) * (_i18_sunLight + _i18_skyLight));
    if ((_i18_film > 0.0)) {
      let _i18_toEye = normalize((V.camera - _i18a0));
      let _i18_mirror = reflect((-_i18_toEye), _i18_ret);
      let _i18_shine = fresnel(clamp(dot(_i18_ret, _i18_toEye), 0.0, 1.0), O.index);
      let _i18_reflected = skyRadiance(vec3<f32>(_i18_mirror.x, abs(_i18_mirror.y), _i18_mirror.z));
      let _i18_glint = (((V.sunIrradiance * _flow27_fused(_i18_ret, V.windAngle, O.subgridSlope, O.upwindShare, _i18_toEye, _i18_sun, O.index)) * step(0.0, _i18_sun.y)) * _i18_shadow);
      _i18_radiance = mix(_i18_radiance, (((_i18_radiance * (1.0 - _i18_shine)) + (_i18_reflected * _i18_shine)) + _i18_glint), _i18_film);
    }
    var _i18ret: Ground = Ground(_i18_radiance, _i18_sandW, _i18_grassW, _i18_rockW, _i18_damp, _i18_film, _gv21);
    through = (_i18ret.radiance * exp((_cse30 * path)));
  }
  let level = _gv5.x;
  let _gv14 = (w.world.y - level);
  let lift = (_gv14 / max((V.hs * _licm5), 0.3));
  let raised = max(_gv14, 0.0);
  let _cse22 = vec3<f32>(1.0, 1.0, 1.0);
  let inCrest = (_cse22 - exp((_cse30 * (2.0 * raised))));
  let toViewer = normalize((toEye.xz + vec2<f32>(0.00001, 0.0)));
  var chord: vec3<f32> = vec3<f32>(-1.0, 0.0, 0.0);
  if (((((_cse26 & 512u) != 0u) == false) && (raised > 0.05))) {
    if ((surf.weight > 0.5)) {
      if ((surf.crest > 0.1)) {
        chord = surfChord(&surf, (-toViewer));
      }
    } else if (((lift > 0.0) && (_licm5 > 0.03))) {
      chord = seaChord(_licm4, (-toViewer), _licm5, narrow);
    }
  }
  let crossing = (chord.x > 0.0);
  let sunInWater = refract((-sun), _cse19, _cse16);
  let sunDown = max((-sunInWater.y), 0.05);
  let _gv15 = (1.0 - fresnel(sun.y, O.index));
  let _gv16 = max(sun.y, 0.0);
  let beam = ((V.sunIrradiance * _gv15) * (_gv16 / sunDown));
  let _gv17 = (-inWater);
  let _i4a0 = dot(sunInWater, _gv17);
  let _i4a2 = (-inWater.y);
  let _i4_rate = (O.attenuation * (1.0 + (max(_i4a2, 0.0) / max(sunDown, 0.05))));
  let _i4_molecular = (O.scattering - O.particleScattering);
  let _i4_ret = ((_i4_molecular * waterPhase(_i4a0)) + (O.particleScattering * henyeyGreenstein(_i4a0, O.particleG)));
  let _i4ret = ((_i4_ret * (_cse22 - exp(((-_i4_rate) * path)))) / _i4_rate);
  let sunScatter = (beam * _i4ret);
  let skyEnter = (V.skyIrradiance * _cse21);
  let _cse23 = deepReflectance();
  let _gv18 = (_cse22 - exp((_cse30 * (2.0 * path))));
  let skyScatter = (((skyEnter * _cse23) / PI) * _gv18);
  var wave: vec3<f32> = _cse2;
  if (crossing) {
    let _i17a0 = normalize(vec3<f32>((-chord.y), 1.0, (-chord.z)));
    let _i17a3 = chord.x;
    let _i17_axis = vec3<f32>(toViewer.x, 0.0, toViewer.y);
    let _i17_muV = clamp(dot(_gv17, _i17_axis), 0.1, 1.0);
    var _i17_light: vec3<f32> = ((V.skyIrradiance * 0.465) * slabThrough(_i17a3, 0.6, _i17_muV, dot(_i17_axis, _gv17)));
    let _i17_lit = dot(V.sunDir, _i17a0);
    if (((_i17_lit > 0.0) && (V.sunDir.y > 0.0))) {
      let _i17_into = refract(_cse20, _i17a0, _cse16);
      let _i17_across = dot(_i17_into, _i17_axis);
      if ((_i17_across > 0.0)) {
        let _i17_down = max((-dot(_i17_into, _i17a0)), 0.66);
        let _i17_flux = (V.sunIrradiance * (((_i17_lit * (1.0 - fresnel(_i17_lit, O.index))) * _i17_across) / _i17_down));
        _i17_light += (_i17_flux * slabThrough(_i17a3, clamp(_i17_across, 0.1, 1.0), _i17_muV, dot(_i17_into, _gv17)));
      }
    }
    wave = (_i17_light * inCrest);
  }
  var body: vec3<f32> = (((through + sunScatter) + skyScatter) + wave);
  let silt = (V.surfSediment * surfFactor(_gv36));
  if ((silt > 0.0)) {
    let _gv31 = (SEDIMENT_ABSORPTION * silt);
    let _gv32 = vec3<f32>((SEDIMENT_BACKSCATTER * silt));
    let added = (_gv31 + _gv32);
    let hidden2 = exp(((-2.0 * added) * path));
    let absorbing = ((O.attenuation - O.backscatter) + _gv31);
    let backward = (O.backscatter + _gv32);
    let layer = ((backward * O.reflectanceFactor) / absorbing);
    let filled = (_cse22 - exp(((-2.0 * (absorbing + backward)) * path)));
    let down = ((V.sunIrradiance * (_gv16 * _gv15)) + skyEnter);
    let clear = (_cse23 * _gv18);
    body = ((body * hidden2) + ((down * ((layer * filled) - (clear * hidden2))) / PI));
  }
  let _cse24 = (O.index * O.index);
  let leaving = (body * ((1.0 - _i12ret) / _cse24));
  let heightSpread = ((0.25 * V.hs) * _licm5);
  if (((((_cse26 & 1024u) != 0u) == false) && (heightSpread > 0.01))) {
    let out = reflect(_gv13, n);
    let up = vec3<f32>(out.x, abs(out.y), out.z);
    let mss = ((((V.cascades[0].variance + V.cascades[1].variance) + V.cascades[2].variance) * _licm5) * _licm5);
    let along = _flow49_fused(_cse19, V.windAngle, mss, O.upwindShare, up);
    let _i10a0 = (_gv14 / heightSpread);
    let _i10a1 = up.y;
    let _i10_tail = (0.5 * erfcPositive((abs(_i10a0) * 0.70710678)));
    let _i10_below = select(_i10_tail, (1.0 - _i10_tail), (_i10a0 >= 0.0));
    let _i10ret = pow(max(_i10_below, 0.0001), smithLambda(_i10a1, along));
    if ((_i10ret < 0.995)) {
      let _i11a3 = O.index;
      let _i11_flat = max(length(up.xz), 0.0001);
      let _i11_deviation = sqrt(max(along, 0.000001));
      let _gv33 = (up.y / _i11_flat);
      let _i11_least = (_gv33 / _i11_deviation);
      let _i11_steep = ((_i11_deviation * (0.3989423 * exp(((-0.5 * _i11_least) * _i11_least)))) / max((0.5 * erfcPositive((_i11_least * 0.70710678))), 0.000001));
      let _i11_face = atan(max(_i11_steep, _gv33));
      let _i11_rise = atan(_gv33);
      let _i11_again = min(((2.0 * _i11_face) - _i11_rise), 1.5);
      let _i11_reflected = fresnel(clamp(sin((_i11_face - _i11_rise)), 0.02, 1.0), _i11a3);
      let _i11_to = ((up.xz / _i11_flat) * cos(_i11_again));
      let _i11ret = ((skyRadiance(vec3<f32>(_i11_to.x, sin(_i11_again), _i11_to.y)) * _i11_reflected) + (body * ((1.0 - _i11_reflected) / (_i11a3 * _i11a3))));
      sky = mix(_i11ret, sky, _i10ret);
    }
  }
  var color: vec3<f32> = ((leaving + (sky * _i12ret)) + sparkle);
  var edgeFoam: f32 = _gv37;
  edgeFoam = select(edgeFoam, (edgeFoam * _cse7), (edgeFoam > 0.0));
  var clump: f32 = 1.0;
  if (_gv9) {
    let at_1 = (_licm4 + surf.shift);
    clump = clamp(((1.0 + (1.6 * wnoise(((at_1 / 3.5) + _cse9)))) + (1.1 * wnoise(((at_1 / 9.0) + _cse10)))), 0.0, 1.8);
  }
  let active_1 = max(_gv10, max((surf.active_ * clump), (edgeFoam * _gv38)));
  let residual = max(_gv11, max((surf.residual * clump), ((edgeFoam * 0.7) * _gv39)));
  var froth: Foam;
  if (_cse12) {
    foamLook_into(&froth, (_licm4 + surf.shift), active_1, residual, _gv12);
  } else {
    froth = _cse11;
  }
  var streak: f32 = 0.0;
  if ((((_cse26 & 8u) != 0u) == false)) {
    var _i15ret: f32;
    let _i15_strength = smoothstep(8.0, 18.0, V.windSpeed);
    if ((_i15_strength <= 0.0)) {
      _i15ret = 0.0;
    } else {
      let _i15_plain = vec2<f32>(_gv34, _gv43);
      let _i15_sway = ((0.9 * wnoise((_i15_plain / 13.0))) + (0.25 * wnoise((_i15_plain / 2.9))));
      let _i15_row = vec2<f32>((_gv34 / 24.0), ((_gv43 / 1.5) + _i15_sway));
      let _i15_value = (wnoise(_i15_row) + (0.45 * wnoise(((_i15_row * 2.3) + vec2<f32>(7.7, 3.1)))));
      let _i15_broken = smoothstep(-0.1, 0.45, wnoise(((_i15_plain / vec2<f32>(2.4, 0.7)) + vec2<f32>(2.9, 4.4))));
      let _i15_patchy = smoothstep(-0.15, 0.4, wnoise(((_i15_plain / 47.0) + vec2<f32>(9.4, 1.2))));
      let _i15_seeGrain = (1.0 - smoothstep(0.2, 0.8, (_gv12 / 0.16)));
      var _i15_grain: f32 = 0.0;
      if ((_i15_seeGrain > 0.0)) {
        _i15_grain = (wnoise(((_i15_plain / vec2<f32>(0.34, 0.16)) + vec2<f32>(2.4, 9.9))) + (0.5 * wnoise((_i15_plain / 0.07))));
      }
      let _i15_dots = mix(0.5, smoothstep(-0.3, 0.35, _i15_grain), _i15_seeGrain);
      let _i15_line = ((smoothstep(0.45, 0.8, _i15_value) * _i15_broken) * _i15_dots);
      let _i15_see = (1.0 - smoothstep(0.2, 0.9, (_gv12 / 0.75)));
      _i15ret = (((mix(0.03, _i15_line, _i15_see) * _i15_patchy) * _i15_strength) * 0.7);
    }
    streak = _i15ret;
  }
  let foamOn = select(1.0, select(0.0, 1.0, ((V.debug == 22.0) || _cse15)), _cse14);
  let opacity = min((froth.cover * mix(0.85, 1.15, froth.thick)), 1.0);
  let cover = (1.0 - ((1.0 - opacity) * (1.0 - streak)));
  let down_1 = ((V.sunIrradiance * _gv16) + V.skyIrradiance);
  let _cse25 = exp((_cse30 * THIN_PATH));
  let bubbleLight = ((down_1 * _cse25) * (BUBBLE_ALBEDO / PI));
  color += (((bubbleLight * (1.0 - _i12ret)) * froth.under) * foamOn);
  let base = normalize((n + _cse19));
  let r1 = cross(hoist_d_h12, base);
  let r2 = cross(base, hoist_d_h11);
  let det = dot(hoist_d_h11, r1);
  let bump = (((r1 * hoist_d_h13) + (r2 * hoist_d_h14)) * sign(det));
  let foamNormal = normalize(((base * max(abs(det), 1e-9)) - bump));
  let albedo = (mix(0.68, FRESH_ALBEDO, froth.thick) * (1.0 - (0.12 * froth.age)));
  let foamLight = ((V.sunIrradiance * max(dot(foamNormal, sun), 0.0)) + (V.skyIrradiance * (0.7 + (0.3 * foamNormal.y))));
  let dense = mix((smoothstep(0.0, 0.36, froth.thick) * (1.0 - (0.2 * froth.age))), 0.7, (streak / ((streak + opacity) + 0.0001)));
  let filtered = mix(_cse25, _cse22, dense);
  color = mix(color, (((foamLight * albedo) * filtered) / PI), (cover * foamOn));
  color = select(color, through, (V.debug == 4.0));
  color = select(color, sunScatter, (V.debug == 5.0));
  color = select(color, skyScatter, (V.debug == 6.0));
  color = select(color, ((sky * _i12ret) + sparkle), (V.debug == 7.0));
  if ((V.debug == 3.0)) {
    color = ((V.sunIrradiance * vec3<f32>(foamAt.w, (clamp((1.0 - foamAt.z), 0.0, 1.0) * 0.5), foamAt.y)) * 0.2);
  }
  color = select(color, ((V.sunIrradiance * vec3<f32>(cover, cover, cover)) * 0.2), (V.debug == 8.0));
  color = select(color, (sky * _i12ret), (V.debug == 24.0));
  color = select(color, leaving, (V.debug == 25.0));
  if ((V.debug == 27.0)) {
    return vec4<f32>(chord.x, select(0.0, 1.0, crossing), (lift + 1000.0), 1.0);
  }
  color = select(color, (wave * ((1.0 - _i12ret) / _cse24)), (V.debug == 26.0));
  if ((V.debug == 30.0)) {
    return vec4<f32>(cover, cover, cover, 1.0);
  }
  if ((V.debug == 31.0)) {
    return vec4<f32>((through * ((1.0 - _i12ret) / _cse24)), 1.0);
  }
  if ((V.debug == 32.0)) {
    return vec4<f32>((sky * _i12ret), 1.0);
  }
  if ((V.debug == 33.0)) {
    return vec4<f32>(sparkle, 1.0);
  }
  if (_cse13) {
    return vec4<f32>(path, cover, _cse6, 1.0);
  }
  let _i2_through = exp(((-(A.rayleigh + vec3<f32>((A.mieExtinction + A.haze)))) * range));
  let _i2_flat = normalize(vec3<f32>(_gv13.x, 0.015, _gv13.z));
  let _i2ret = ((color * _i2_through) + (skyRadiance(_i2_flat) * (_cse22 - _i2_through)));
  color = _i2ret;
  let edge = max(smoothstep(0.0, 0.03, path), smoothstep(0.0, 0.01, sheet));
  color = mix(straight, color, edge);
  var _sel4: vec3<f32>;
  if (_cse14) {
    _sel4 = color;
  } else {
    _sel4 = display(color, V.exposure);
  }
  return vec4<f32>(_sel4, select(1.0, range, _cse15));
}

fn _flow27_fused(_flow0_input: vec3<f32>, _flow1_input: f32, _flow2_input: f32, _flow3_input: f32, _flow12_input: vec3<f32>, _flow13_input: vec3<f32>, _flow14_input: f32) -> f32 {
  let _flow4_local = vec3<f32>(cos(_flow1_input), 0.0, sin(_flow1_input));
  let _flow5_local = normalize((_flow4_local - (_flow0_input * dot(_flow4_local, _flow0_input))));
  let _flow6_local = cross(_flow0_input, _flow5_local);
  let _flow7_local = _flow56_shared(_flow2_input, _flow3_input);
  let _flow15_local = normalize((_flow13_input + _flow12_input));
  let _flow16_local = max(dot(_flow15_local, _flow0_input), 0.05);
  let _flow17_local = (dot(_flow15_local, _flow5_local) / _flow16_local);
  let _flow18_local = (dot(_flow15_local, _flow6_local) / _flow16_local);
  let _flow19_local = _flow61_shared(_flow17_local, _flow7_local.x, _flow18_local, _flow7_local.y);
  let _flow20_local = max(dot(_flow12_input, _flow0_input), 0.01);
  let _flow21_local = dot(_flow13_input, _flow0_input);
  var _lc0: SlopeFrame = SlopeFrame(_flow0_input, _flow5_local, _flow6_local, _flow7_local);
  let _flow22_local = ((1.0 + smithLambda(_flow20_local, directionVariance(&_lc0, _flow12_input))) + smithLambda(_flow21_local, directionVariance(&_lc0, _flow13_input)));
  return _flow68_shared(fresnel(dot(_flow15_local, _flow12_input), _flow14_input), _flow19_local, _flow21_local, _flow16_local, _flow20_local, _flow22_local);
}

fn _flow49_fused(_flow32_input: vec3<f32>, _flow33_input: f32, _flow34_input: f32, _flow35_input: f32, _flow44_input: vec3<f32>) -> f32 {
  let _flow36_local = vec3<f32>(cos(_flow33_input), 0.0, sin(_flow33_input));
  let _flow37_local = normalize((_flow36_local - (_flow32_input * dot(_flow36_local, _flow32_input))));
  let _flow38_local = cross(_flow32_input, _flow37_local);
  let _flow39_local = _flow56_shared(_flow34_input, _flow35_input);
  let _flow45_local = dot(_flow44_input, _flow37_local);
  let _flow46_local = dot(_flow44_input, _flow38_local);
  let _lc0 = (_flow45_local * _flow45_local);
  let _lc1 = (_flow46_local * _flow46_local);
  return ((((_lc0 * _flow39_local.x) + (_lc1 * _flow39_local.y)) + (1e-9 * _flow39_local.x)) / ((_lc0 + _lc1) + 1e-9));
}

fn _flow56_shared(_flow54_input: f32, _flow55_input: f32) -> vec2<f32> {
  return max(vec2<f32>((_flow54_input * _flow55_input), (_flow54_input * (1.0 - _flow55_input))), vec2<f32>(0.00002, 0.00002));
}

fn _flow61_shared(_flow57_input: f32, _flow58_input: f32, _flow59_input: f32, _flow60_input: f32) -> f32 {
  return (exp((-0.5 * (((_flow57_input * _flow57_input) / _flow58_input) + ((_flow59_input * _flow59_input) / _flow60_input)))) / ((2.0 * glitter_PI) * sqrt((_flow58_input * _flow60_input))));
}

fn _flow68_shared(_flow62_input: f32, _flow63_input: f32, _flow64_input: f32, _flow65_input: f32, _flow66_input: f32, _flow67_input: f32) -> f32 {
  return (((_flow62_input * _flow63_input) * step(0.0, _flow64_input)) / ((((((4.0 * _flow65_input) * _flow65_input) * _flow65_input) * _flow65_input) * _flow66_input) * _flow67_input));
}

fn _flow73_shared(_flow69_input: f32, _flow70_input: f32, _flow71_input: f32, _flow72_input: f32) -> f32 {
  return (_flow69_input + ((_flow70_input - _flow69_input) * clamp(((-_flow71_input) / max((_flow72_input - _flow71_input), 0.0001)), 0.0, 1.0)));
}
`,bindings:[{name:"disp",emitted:"disp",emittedGlsl:"disp",space:"uniform",group:0,binding:0,type:"texture_2d_array<f32>",resource:{resourceKind:"texture",textureDim:"2d-array",textureElem:"f32",sampleType:"float"},stages:["vertex","fragment","compute"]},{name:"foam",emitted:"foam",emittedGlsl:"foam",space:"uniform",group:0,binding:1,type:"texture_2d<f32>",resource:{resourceKind:"texture",textureDim:"2d",textureElem:"f32",sampleType:"float"},stages:["fragment"]},{name:"surfPrev",emitted:"surfPrev",emittedGlsl:"surfPrev",space:"uniform",group:0,binding:2,type:"texture_2d<f32>",resource:{resourceKind:"texture",textureDim:"2d",textureElem:"f32",sampleType:"float"},stages:["compute"]},{name:"surfNext",emitted:"surfNext",emittedGlsl:"surfNext",space:"uniform",group:0,binding:3,type:"texture_storage_2d<rgba16float, write>",resource:{resourceKind:"storage-texture",textureDim:"2d",storageFormat:"rgba16float",storageAccess:"write-only"},stages:["compute"]},{name:"sceneColor",emitted:"sceneColor",emittedGlsl:"sceneColor",space:"uniform",group:0,binding:4,type:"texture_2d<f32>",resource:{resourceKind:"texture",textureDim:"2d",textureElem:"f32",sampleType:"unfilterable-float"},stages:["fragment"]},{name:"sceneDepth",emitted:"sceneDepth",emittedGlsl:"sceneDepth",space:"uniform",group:0,binding:5,type:"texture_2d<f32>",resource:{resourceKind:"texture",textureDim:"2d",textureElem:"f32",sampleType:"unfilterable-float"},stages:["fragment"]},{name:"V",emitted:"V",emittedGlsl:"V",space:"uniform",group:0,binding:6,type:"struct:View",resource:{resourceKind:"uniform-buffer",structName:"View",structEmitted:"View"},stages:["vertex","fragment","compute"],rule:"std140",layout:{kind:"struct",size:1376,fields:[{name:"viewProj",offset:0,layout:{kind:"matrix",columns:4,rows:4,columnStride:16}},{name:"invViewProj",offset:64,layout:{kind:"matrix",columns:4,rows:4,columnStride:16}},{name:"camera",offset:128,layout:{kind:"vector",size:3,type:"f32"}},{name:"time",offset:140,layout:{kind:"scalar",type:"f32"}},{name:"sunDir",offset:144,layout:{kind:"vector",size:3,type:"f32"}},{name:"horizon",offset:156,layout:{kind:"scalar",type:"f32"}},{name:"sunIrradiance",offset:160,layout:{kind:"vector",size:3,type:"f32"}},{name:"exposure",offset:172,layout:{kind:"scalar",type:"f32"}},{name:"skyIrradiance",offset:176,layout:{kind:"vector",size:3,type:"f32"}},{name:"debug",offset:188,layout:{kind:"scalar",type:"f32"}},{name:"grid",offset:192,layout:{kind:"vector",size:2,type:"f32"}},{name:"screen",offset:200,layout:{kind:"vector",size:2,type:"f32"}},{name:"terrainGrid",offset:208,layout:{kind:"vector",size:2,type:"f32"}},{name:"terrainMesh",offset:216,layout:{kind:"vector",size:2,type:"f32"}},{name:"terrainSize",offset:224,layout:{kind:"scalar",type:"f32"}},{name:"dt",offset:228,layout:{kind:"scalar",type:"f32"}},{name:"setup",offset:232,layout:{kind:"scalar",type:"f32"}},{name:"swash",offset:236,layout:{kind:"scalar",type:"f32"}},{name:"swashPeriod",offset:240,layout:{kind:"scalar",type:"f32"}},{name:"surfWidth",offset:244,layout:{kind:"scalar",type:"f32"}},{name:"deanA",offset:248,layout:{kind:"scalar",type:"f32"}},{name:"filmRate",offset:252,layout:{kind:"scalar",type:"f32"}},{name:"dampRate",offset:256,layout:{kind:"scalar",type:"f32"}},{name:"waterOff",offset:260,layout:{kind:"scalar",type:"f32"}},{name:"shoalDepth",offset:264,layout:{kind:"scalar",type:"f32"}},{name:"hs",offset:268,layout:{kind:"scalar",type:"f32"}},{name:"fadeOff",offset:272,layout:{kind:"scalar",type:"f32"}},{name:"windAngle",offset:276,layout:{kind:"scalar",type:"f32"}},{name:"foamScale",offset:280,layout:{kind:"scalar",type:"f32"}},{name:"windSpeed",offset:284,layout:{kind:"scalar",type:"f32"}},{name:"cascades",offset:288,layout:{kind:"array",length:3,stride:16,element:{kind:"struct",size:16,fields:[{name:"length",offset:0,layout:{kind:"scalar",type:"f32"}},{name:"shortWave",offset:4,layout:{kind:"scalar",type:"f32"}},{name:"longWave",offset:8,layout:{kind:"scalar",type:"f32"}},{name:"variance",offset:12,layout:{kind:"scalar",type:"f32"}}]}}},{name:"shoal",offset:336,layout:{kind:"array",length:32,stride:16,element:{kind:"scalar",type:"f32"}}},{name:"breaking",offset:848,layout:{kind:"array",length:32,stride:16,element:{kind:"scalar",type:"f32"}}},{name:"tile",offset:1360,layout:{kind:"vector",size:2,type:"f32"}},{name:"skip",offset:1368,layout:{kind:"scalar",type:"f32"}},{name:"surfSediment",offset:1372,layout:{kind:"scalar",type:"f32"}}]}},{name:"terrainTex",emitted:"terrainTex",emittedGlsl:"terrainTex",space:"uniform",group:0,binding:7,type:"texture_2d<f32>",resource:{resourceKind:"texture",textureDim:"2d",textureElem:"f32",sampleType:"float"},stages:["vertex","fragment","compute"]},{name:"clampSmp",emitted:"clampSmp",space:"uniform",group:0,binding:8,type:"sampler",resource:{resourceKind:"sampler"},stages:["vertex","fragment"]},{name:"M",emitted:"M",emittedGlsl:"M",space:"uniform",group:0,binding:9,type:"struct:Materials",resource:{resourceKind:"uniform-buffer",structName:"Materials",structEmitted:"Materials"},stages:["fragment"],rule:"std140",layout:{kind:"struct",size:64,fields:[{name:"sand",offset:0,layout:{kind:"vector",size:3,type:"f32"}},{name:"wetFactor",offset:12,layout:{kind:"scalar",type:"f32"}},{name:"rock",offset:16,layout:{kind:"vector",size:3,type:"f32"}},{name:"rockSlope",offset:28,layout:{kind:"scalar",type:"f32"}},{name:"grass",offset:32,layout:{kind:"vector",size:3,type:"f32"}},{name:"grassLine",offset:44,layout:{kind:"scalar",type:"f32"}},{name:"soil",offset:48,layout:{kind:"vector",size:3,type:"f32"}},{name:"cell",offset:60,layout:{kind:"scalar",type:"f32"}}]}},{name:"wetTex",emitted:"wetTex",emittedGlsl:"wetTex",space:"uniform",group:0,binding:10,type:"texture_2d<f32>",resource:{resourceKind:"texture",textureDim:"2d",textureElem:"f32",sampleType:"float"},stages:["fragment"]},{name:"slope",emitted:"slope",emittedGlsl:"slope",space:"uniform",group:0,binding:11,type:"texture_2d_array<f32>",resource:{resourceKind:"texture",textureDim:"2d-array",textureElem:"f32",sampleType:"float"},stages:["fragment","compute"]},{name:"smp",emitted:"smp",space:"uniform",group:0,binding:12,type:"sampler",resource:{resourceKind:"sampler"},stages:["vertex","fragment","compute"]},{name:"A",emitted:"A",emittedGlsl:"A",space:"uniform",group:0,binding:13,type:"struct:Atmosphere",resource:{resourceKind:"uniform-buffer",structName:"Atmosphere",structEmitted:"Atmosphere"},stages:["fragment"],rule:"std140",layout:{kind:"struct",size:112,fields:[{name:"rayleigh",offset:0,layout:{kind:"vector",size:3,type:"f32"}},{name:"rayleighHeight",offset:12,layout:{kind:"scalar",type:"f32"}},{name:"ozone",offset:16,layout:{kind:"vector",size:3,type:"f32"}},{name:"mieHeight",offset:28,layout:{kind:"scalar",type:"f32"}},{name:"solar",offset:32,layout:{kind:"vector",size:3,type:"f32"}},{name:"mieScattering",offset:44,layout:{kind:"scalar",type:"f32"}},{name:"sunDir",offset:48,layout:{kind:"vector",size:3,type:"f32"}},{name:"mieExtinction",offset:60,layout:{kind:"scalar",type:"f32"}},{name:"mieG",offset:64,layout:{kind:"scalar",type:"f32"}},{name:"bottom",offset:68,layout:{kind:"scalar",type:"f32"}},{name:"top",offset:72,layout:{kind:"scalar",type:"f32"}},{name:"sunCosRadius",offset:76,layout:{kind:"scalar",type:"f32"}},{name:"sunSolidAngle",offset:80,layout:{kind:"scalar",type:"f32"}},{name:"observer",offset:84,layout:{kind:"scalar",type:"f32"}},{name:"haze",offset:88,layout:{kind:"scalar",type:"f32"}},{name:"tile",offset:96,layout:{kind:"vector",size:2,type:"f32"}}]}},{name:"skyTex",emitted:"skyTex",emittedGlsl:"skyTex",space:"uniform",group:0,binding:14,type:"texture_2d<f32>",resource:{resourceKind:"texture",textureDim:"2d",textureElem:"f32",sampleType:"float"},stages:["fragment"]},{name:"skySmp",emitted:"skySmp",space:"uniform",group:0,binding:15,type:"sampler",resource:{resourceKind:"sampler"},stages:["fragment"]},{name:"O",emitted:"O",emittedGlsl:"O",space:"uniform",group:0,binding:16,type:"struct:Optics",resource:{resourceKind:"uniform-buffer",structName:"Optics",structEmitted:"Optics"},stages:["fragment"],rule:"std140",layout:{kind:"struct",size:96,fields:[{name:"attenuation",offset:0,layout:{kind:"vector",size:3,type:"f32"}},{name:"index",offset:12,layout:{kind:"scalar",type:"f32"}},{name:"scattering",offset:16,layout:{kind:"vector",size:3,type:"f32"}},{name:"particleG",offset:28,layout:{kind:"scalar",type:"f32"}},{name:"backscatter",offset:32,layout:{kind:"vector",size:3,type:"f32"}},{name:"subgridSlope",offset:44,layout:{kind:"scalar",type:"f32"}},{name:"particleScattering",offset:48,layout:{kind:"vector",size:3,type:"f32"}},{name:"foamAlbedo",offset:60,layout:{kind:"scalar",type:"f32"}},{name:"white",offset:64,layout:{kind:"vector",size:3,type:"f32"}},{name:"reflectanceFactor",offset:76,layout:{kind:"scalar",type:"f32"}},{name:"upwindShare",offset:80,layout:{kind:"scalar",type:"f32"}}]}},{name:"noiseTex",emitted:"noiseTex",emittedGlsl:"noiseTex",space:"uniform",group:0,binding:17,type:"texture_2d<f32>",resource:{resourceKind:"texture",textureDim:"2d",textureElem:"f32",sampleType:"float"},stages:["vertex","fragment"]},{name:"noiseSmp",emitted:"noiseSmp",space:"uniform",group:0,binding:18,type:"sampler",resource:{resourceKind:"sampler"},stages:["vertex","fragment"]},{name:"slabLut",emitted:"slabLut",emittedGlsl:"slabLut",space:"uniform",group:0,binding:19,type:"texture_2d<f32>",resource:{resourceKind:"texture",textureDim:"2d",textureElem:"f32",sampleType:"float"},stages:["fragment"]}],entries:[{name:"vs",emitted:"vs",stage:"vertex",inputs:[{name:"vi",emitted:"vi",type:"u32",builtin:"vertex_index"}],outputs:[{name:"pos",emitted:"pos",type:"vec4<f32>",builtin:"position"},{name:"ground",emitted:"ground",type:"vec2<f32>",location:0,interpolate:["perspective","center"],emittedGlsl:"ground"},{name:"world",emitted:"world",type:"vec3<f32>",location:1,interpolate:["perspective","center"],emittedGlsl:"world"},{name:"amplitude",emitted:"amplitude",type:"f32",location:2,interpolate:["perspective","center"],emittedGlsl:"amplitude"}],bindings:[{name:"disp",writes:!1},{name:"V",writes:!1},{name:"terrainTex",writes:!1},{name:"clampSmp",writes:!1},{name:"smp",writes:!1},{name:"noiseTex",writes:!1},{name:"noiseSmp",writes:!1}],line:{file:"/tmp/ts-new/scratch/ocean/src/water.shade.ts",line:78}},{name:"screenVs",emitted:"screenVs",stage:"vertex",inputs:[{name:"vi",emitted:"vi",type:"u32",builtin:"vertex_index"}],outputs:[{name:"_ret",emitted:"_ret",type:"vec4<f32>",builtin:"position"}],bindings:[],line:{file:"/tmp/ts-new/scratch/ocean/src/water.shade.ts",line:103}},{name:"blitFs",emitted:"blitFs",stage:"fragment",inputs:[{name:"p",emitted:"p",type:"vec4<f32>",builtin:"position"}],outputs:[{name:"_ret",emitted:"_ret",type:"vec4<f32>",location:0}],bindings:[{name:"sceneColor",writes:!1},{name:"sceneDepth",writes:!1},{name:"V",writes:!1},{name:"O",writes:!1}],line:{file:"/tmp/ts-new/scratch/ocean/src/water.shade.ts",line:108}},{name:"surfStep",emitted:"surfStep",stage:"compute",workgroupSize:[8,8,1],inputs:[{name:"gid",emitted:"gid",type:"vec3<u32>",builtin:"global_invocation_id"}],outputs:[],bindings:[{name:"disp",writes:!1},{name:"surfPrev",writes:!1},{name:"surfNext",writes:!0},{name:"V",writes:!1},{name:"terrainTex",writes:!1},{name:"slope",writes:!1},{name:"smp",writes:!1}],line:{file:"/tmp/ts-new/scratch/ocean/src/water.shade.ts",line:293}},{name:"fs",emitted:"fs",stage:"fragment",inputs:[{name:"pos",emitted:"pos",type:"vec4<f32>",builtin:"position"},{name:"ground",emitted:"ground",type:"vec2<f32>",location:0,interpolate:["perspective","center"],emittedGlsl:"ground"},{name:"world",emitted:"world",type:"vec3<f32>",location:1,interpolate:["perspective","center"],emittedGlsl:"world"},{name:"amplitude",emitted:"amplitude",type:"f32",location:2,interpolate:["perspective","center"],emittedGlsl:"amplitude"}],outputs:[{name:"_ret",emitted:"_ret",type:"vec4<f32>",location:0}],bindings:[{name:"disp",writes:!1},{name:"foam",writes:!1},{name:"sceneColor",writes:!1},{name:"sceneDepth",writes:!1},{name:"V",writes:!1},{name:"terrainTex",writes:!1},{name:"clampSmp",writes:!1},{name:"M",writes:!1},{name:"wetTex",writes:!1},{name:"slope",writes:!1},{name:"smp",writes:!1},{name:"A",writes:!1},{name:"skyTex",writes:!1},{name:"skySmp",writes:!1},{name:"O",writes:!1},{name:"noiseTex",writes:!1},{name:"noiseSmp",writes:!1},{name:"slabLut",writes:!1}],line:{file:"/tmp/ts-new/scratch/ocean/src/water.shade.ts",line:429}}],structs:[{name:"Cascade",emitted:"Cascade",fields:[{name:"length",emitted:"length",type:"f32"},{name:"shortWave",emitted:"shortWave",type:"f32"},{name:"longWave",emitted:"longWave",type:"f32"},{name:"variance",emitted:"variance",type:"f32"}],uniform:{name:"Cascade",emitted:"Cascade",size:16,align:16,fields:[{name:"length",emitted:"length",type:"f32",offset:0,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"shortWave",emitted:"shortWave",type:"f32",offset:4,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"longWave",emitted:"longWave",type:"f32",offset:8,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"variance",emitted:"variance",type:"f32",offset:12,align:4,size:4,shape:{kind:"scalar",type:"f32"}}]},storage:{name:"Cascade",emitted:"Cascade",size:16,align:4,fields:[{name:"length",emitted:"length",type:"f32",offset:0,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"shortWave",emitted:"shortWave",type:"f32",offset:4,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"longWave",emitted:"longWave",type:"f32",offset:8,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"variance",emitted:"variance",type:"f32",offset:12,align:4,size:4,shape:{kind:"scalar",type:"f32"}}]}},{name:"View",emitted:"View",fields:[{name:"viewProj",emitted:"viewProj",type:"mat4x4<f32>"},{name:"invViewProj",emitted:"invViewProj",type:"mat4x4<f32>"},{name:"camera",emitted:"camera",type:"vec3<f32>"},{name:"time",emitted:"time",type:"f32"},{name:"sunDir",emitted:"sunDir",type:"vec3<f32>"},{name:"horizon",emitted:"horizon",type:"f32"},{name:"sunIrradiance",emitted:"sunIrradiance",type:"vec3<f32>"},{name:"exposure",emitted:"exposure",type:"f32"},{name:"skyIrradiance",emitted:"skyIrradiance",type:"vec3<f32>"},{name:"debug",emitted:"debug",type:"f32"},{name:"grid",emitted:"grid",type:"vec2<f32>"},{name:"screen",emitted:"screen",type:"vec2<f32>"},{name:"terrainGrid",emitted:"terrainGrid",type:"vec2<f32>"},{name:"terrainMesh",emitted:"terrainMesh",type:"vec2<f32>"},{name:"terrainSize",emitted:"terrainSize",type:"f32"},{name:"dt",emitted:"dt",type:"f32"},{name:"setup",emitted:"setup",type:"f32"},{name:"swash",emitted:"swash",type:"f32"},{name:"swashPeriod",emitted:"swashPeriod",type:"f32"},{name:"surfWidth",emitted:"surfWidth",type:"f32"},{name:"deanA",emitted:"deanA",type:"f32"},{name:"filmRate",emitted:"filmRate",type:"f32"},{name:"dampRate",emitted:"dampRate",type:"f32"},{name:"waterOff",emitted:"waterOff",type:"f32"},{name:"shoalDepth",emitted:"shoalDepth",type:"f32"},{name:"hs",emitted:"hs",type:"f32"},{name:"fadeOff",emitted:"fadeOff",type:"f32"},{name:"windAngle",emitted:"windAngle",type:"f32"},{name:"foamScale",emitted:"foamScale",type:"f32"},{name:"windSpeed",emitted:"windSpeed",type:"f32"},{name:"cascades",emitted:"cascades",type:"array<struct:Cascade,3>"},{name:"shoal",emitted:"shoal",type:"array<f32,32>"},{name:"breaking",emitted:"breaking",type:"array<f32,32>"},{name:"tile",emitted:"tile",type:"vec2<f32>"},{name:"skip",emitted:"skip",type:"f32"},{name:"surfSediment",emitted:"surfSediment",type:"f32"}],uniform:{name:"View",emitted:"View",size:1376,align:16,fields:[{name:"viewProj",emitted:"viewProj",type:"mat4x4<f32>",offset:0,align:16,size:64,shape:{kind:"matrix",columns:4,rows:4,columnStride:16}},{name:"invViewProj",emitted:"invViewProj",type:"mat4x4<f32>",offset:64,align:16,size:64,shape:{kind:"matrix",columns:4,rows:4,columnStride:16}},{name:"camera",emitted:"camera",type:"vec3<f32>",offset:128,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"time",emitted:"time",type:"f32",offset:140,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"sunDir",emitted:"sunDir",type:"vec3<f32>",offset:144,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"horizon",emitted:"horizon",type:"f32",offset:156,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"sunIrradiance",emitted:"sunIrradiance",type:"vec3<f32>",offset:160,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"exposure",emitted:"exposure",type:"f32",offset:172,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"skyIrradiance",emitted:"skyIrradiance",type:"vec3<f32>",offset:176,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"debug",emitted:"debug",type:"f32",offset:188,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"grid",emitted:"grid",type:"vec2<f32>",offset:192,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"screen",emitted:"screen",type:"vec2<f32>",offset:200,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"terrainGrid",emitted:"terrainGrid",type:"vec2<f32>",offset:208,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"terrainMesh",emitted:"terrainMesh",type:"vec2<f32>",offset:216,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"terrainSize",emitted:"terrainSize",type:"f32",offset:224,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"dt",emitted:"dt",type:"f32",offset:228,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"setup",emitted:"setup",type:"f32",offset:232,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"swash",emitted:"swash",type:"f32",offset:236,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"swashPeriod",emitted:"swashPeriod",type:"f32",offset:240,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"surfWidth",emitted:"surfWidth",type:"f32",offset:244,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"deanA",emitted:"deanA",type:"f32",offset:248,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"filmRate",emitted:"filmRate",type:"f32",offset:252,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"dampRate",emitted:"dampRate",type:"f32",offset:256,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"waterOff",emitted:"waterOff",type:"f32",offset:260,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"shoalDepth",emitted:"shoalDepth",type:"f32",offset:264,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"hs",emitted:"hs",type:"f32",offset:268,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"fadeOff",emitted:"fadeOff",type:"f32",offset:272,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"windAngle",emitted:"windAngle",type:"f32",offset:276,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"foamScale",emitted:"foamScale",type:"f32",offset:280,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"windSpeed",emitted:"windSpeed",type:"f32",offset:284,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"cascades",emitted:"cascades",type:"array<struct:Cascade,3>",offset:288,align:16,size:48,shape:{kind:"array",element:{kind:"struct",name:"Cascade"},length:3,stride:16}},{name:"shoal",emitted:"shoal",type:"array<f32,32>",offset:336,align:16,size:512,shape:{kind:"array",element:{kind:"scalar",type:"f32"},length:32,stride:16}},{name:"breaking",emitted:"breaking",type:"array<f32,32>",offset:848,align:16,size:512,shape:{kind:"array",element:{kind:"scalar",type:"f32"},length:32,stride:16}},{name:"tile",emitted:"tile",type:"vec2<f32>",offset:1360,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"skip",emitted:"skip",type:"f32",offset:1368,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"surfSediment",emitted:"surfSediment",type:"f32",offset:1372,align:4,size:4,shape:{kind:"scalar",type:"f32"}}]},storage:{name:"View",emitted:"View",size:608,align:16,fields:[{name:"viewProj",emitted:"viewProj",type:"mat4x4<f32>",offset:0,align:16,size:64,shape:{kind:"matrix",columns:4,rows:4,columnStride:16}},{name:"invViewProj",emitted:"invViewProj",type:"mat4x4<f32>",offset:64,align:16,size:64,shape:{kind:"matrix",columns:4,rows:4,columnStride:16}},{name:"camera",emitted:"camera",type:"vec3<f32>",offset:128,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"time",emitted:"time",type:"f32",offset:140,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"sunDir",emitted:"sunDir",type:"vec3<f32>",offset:144,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"horizon",emitted:"horizon",type:"f32",offset:156,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"sunIrradiance",emitted:"sunIrradiance",type:"vec3<f32>",offset:160,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"exposure",emitted:"exposure",type:"f32",offset:172,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"skyIrradiance",emitted:"skyIrradiance",type:"vec3<f32>",offset:176,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"debug",emitted:"debug",type:"f32",offset:188,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"grid",emitted:"grid",type:"vec2<f32>",offset:192,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"screen",emitted:"screen",type:"vec2<f32>",offset:200,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"terrainGrid",emitted:"terrainGrid",type:"vec2<f32>",offset:208,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"terrainMesh",emitted:"terrainMesh",type:"vec2<f32>",offset:216,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"terrainSize",emitted:"terrainSize",type:"f32",offset:224,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"dt",emitted:"dt",type:"f32",offset:228,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"setup",emitted:"setup",type:"f32",offset:232,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"swash",emitted:"swash",type:"f32",offset:236,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"swashPeriod",emitted:"swashPeriod",type:"f32",offset:240,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"surfWidth",emitted:"surfWidth",type:"f32",offset:244,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"deanA",emitted:"deanA",type:"f32",offset:248,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"filmRate",emitted:"filmRate",type:"f32",offset:252,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"dampRate",emitted:"dampRate",type:"f32",offset:256,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"waterOff",emitted:"waterOff",type:"f32",offset:260,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"shoalDepth",emitted:"shoalDepth",type:"f32",offset:264,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"hs",emitted:"hs",type:"f32",offset:268,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"fadeOff",emitted:"fadeOff",type:"f32",offset:272,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"windAngle",emitted:"windAngle",type:"f32",offset:276,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"foamScale",emitted:"foamScale",type:"f32",offset:280,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"windSpeed",emitted:"windSpeed",type:"f32",offset:284,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"cascades",emitted:"cascades",type:"array<struct:Cascade,3>",offset:288,align:4,size:48,shape:{kind:"array",element:{kind:"struct",name:"Cascade"},length:3,stride:16}},{name:"shoal",emitted:"shoal",type:"array<f32,32>",offset:336,align:4,size:128,shape:{kind:"array",element:{kind:"scalar",type:"f32"},length:32,stride:4}},{name:"breaking",emitted:"breaking",type:"array<f32,32>",offset:464,align:4,size:128,shape:{kind:"array",element:{kind:"scalar",type:"f32"},length:32,stride:4}},{name:"tile",emitted:"tile",type:"vec2<f32>",offset:592,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"skip",emitted:"skip",type:"f32",offset:600,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"surfSediment",emitted:"surfSediment",type:"f32",offset:604,align:4,size:4,shape:{kind:"scalar",type:"f32"}}]}},{name:"Atmosphere",emitted:"Atmosphere",fields:[{name:"rayleigh",emitted:"rayleigh",type:"vec3<f32>"},{name:"rayleighHeight",emitted:"rayleighHeight",type:"f32"},{name:"ozone",emitted:"ozone",type:"vec3<f32>"},{name:"mieHeight",emitted:"mieHeight",type:"f32"},{name:"solar",emitted:"solar",type:"vec3<f32>"},{name:"mieScattering",emitted:"mieScattering",type:"f32"},{name:"sunDir",emitted:"sunDir",type:"vec3<f32>"},{name:"mieExtinction",emitted:"mieExtinction",type:"f32"},{name:"mieG",emitted:"mieG",type:"f32"},{name:"bottom",emitted:"bottom",type:"f32"},{name:"top",emitted:"top",type:"f32"},{name:"sunCosRadius",emitted:"sunCosRadius",type:"f32"},{name:"sunSolidAngle",emitted:"sunSolidAngle",type:"f32"},{name:"observer",emitted:"observer",type:"f32"},{name:"haze",emitted:"haze",type:"f32"},{name:"tile",emitted:"tile",type:"vec2<f32>"}],uniform:{name:"Atmosphere",emitted:"Atmosphere",size:112,align:16,fields:[{name:"rayleigh",emitted:"rayleigh",type:"vec3<f32>",offset:0,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"rayleighHeight",emitted:"rayleighHeight",type:"f32",offset:12,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"ozone",emitted:"ozone",type:"vec3<f32>",offset:16,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"mieHeight",emitted:"mieHeight",type:"f32",offset:28,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"solar",emitted:"solar",type:"vec3<f32>",offset:32,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"mieScattering",emitted:"mieScattering",type:"f32",offset:44,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"sunDir",emitted:"sunDir",type:"vec3<f32>",offset:48,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"mieExtinction",emitted:"mieExtinction",type:"f32",offset:60,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"mieG",emitted:"mieG",type:"f32",offset:64,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"bottom",emitted:"bottom",type:"f32",offset:68,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"top",emitted:"top",type:"f32",offset:72,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"sunCosRadius",emitted:"sunCosRadius",type:"f32",offset:76,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"sunSolidAngle",emitted:"sunSolidAngle",type:"f32",offset:80,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"observer",emitted:"observer",type:"f32",offset:84,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"haze",emitted:"haze",type:"f32",offset:88,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"tile",emitted:"tile",type:"vec2<f32>",offset:96,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}}]},storage:{name:"Atmosphere",emitted:"Atmosphere",size:112,align:16,fields:[{name:"rayleigh",emitted:"rayleigh",type:"vec3<f32>",offset:0,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"rayleighHeight",emitted:"rayleighHeight",type:"f32",offset:12,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"ozone",emitted:"ozone",type:"vec3<f32>",offset:16,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"mieHeight",emitted:"mieHeight",type:"f32",offset:28,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"solar",emitted:"solar",type:"vec3<f32>",offset:32,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"mieScattering",emitted:"mieScattering",type:"f32",offset:44,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"sunDir",emitted:"sunDir",type:"vec3<f32>",offset:48,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"mieExtinction",emitted:"mieExtinction",type:"f32",offset:60,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"mieG",emitted:"mieG",type:"f32",offset:64,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"bottom",emitted:"bottom",type:"f32",offset:68,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"top",emitted:"top",type:"f32",offset:72,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"sunCosRadius",emitted:"sunCosRadius",type:"f32",offset:76,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"sunSolidAngle",emitted:"sunSolidAngle",type:"f32",offset:80,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"observer",emitted:"observer",type:"f32",offset:84,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"haze",emitted:"haze",type:"f32",offset:88,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"tile",emitted:"tile",type:"vec2<f32>",offset:96,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}}]}},{name:"Optics",emitted:"Optics",fields:[{name:"attenuation",emitted:"attenuation",type:"vec3<f32>"},{name:"index",emitted:"index",type:"f32"},{name:"scattering",emitted:"scattering",type:"vec3<f32>"},{name:"particleG",emitted:"particleG",type:"f32"},{name:"backscatter",emitted:"backscatter",type:"vec3<f32>"},{name:"subgridSlope",emitted:"subgridSlope",type:"f32"},{name:"particleScattering",emitted:"particleScattering",type:"vec3<f32>"},{name:"foamAlbedo",emitted:"foamAlbedo",type:"f32"},{name:"white",emitted:"white",type:"vec3<f32>"},{name:"reflectanceFactor",emitted:"reflectanceFactor",type:"f32"},{name:"upwindShare",emitted:"upwindShare",type:"f32"}],uniform:{name:"Optics",emitted:"Optics",size:96,align:16,fields:[{name:"attenuation",emitted:"attenuation",type:"vec3<f32>",offset:0,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"index",emitted:"index",type:"f32",offset:12,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"scattering",emitted:"scattering",type:"vec3<f32>",offset:16,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"particleG",emitted:"particleG",type:"f32",offset:28,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"backscatter",emitted:"backscatter",type:"vec3<f32>",offset:32,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"subgridSlope",emitted:"subgridSlope",type:"f32",offset:44,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"particleScattering",emitted:"particleScattering",type:"vec3<f32>",offset:48,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"foamAlbedo",emitted:"foamAlbedo",type:"f32",offset:60,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"white",emitted:"white",type:"vec3<f32>",offset:64,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"reflectanceFactor",emitted:"reflectanceFactor",type:"f32",offset:76,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"upwindShare",emitted:"upwindShare",type:"f32",offset:80,align:4,size:4,shape:{kind:"scalar",type:"f32"}}]},storage:{name:"Optics",emitted:"Optics",size:96,align:16,fields:[{name:"attenuation",emitted:"attenuation",type:"vec3<f32>",offset:0,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"index",emitted:"index",type:"f32",offset:12,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"scattering",emitted:"scattering",type:"vec3<f32>",offset:16,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"particleG",emitted:"particleG",type:"f32",offset:28,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"backscatter",emitted:"backscatter",type:"vec3<f32>",offset:32,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"subgridSlope",emitted:"subgridSlope",type:"f32",offset:44,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"particleScattering",emitted:"particleScattering",type:"vec3<f32>",offset:48,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"foamAlbedo",emitted:"foamAlbedo",type:"f32",offset:60,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"white",emitted:"white",type:"vec3<f32>",offset:64,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"reflectanceFactor",emitted:"reflectanceFactor",type:"f32",offset:76,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"upwindShare",emitted:"upwindShare",type:"f32",offset:80,align:4,size:4,shape:{kind:"scalar",type:"f32"}}]}},{name:"Surf",emitted:"Surf",fields:[{name:"height",emitted:"height",type:"f32"},{name:"slope",emitted:"slope",type:"vec2<f32>"},{name:"active",emitted:"active_",type:"f32"},{name:"residual",emitted:"residual",type:"f32"},{name:"weight",emitted:"weight",type:"f32"},{name:"crest",emitted:"crest",type:"f32"},{name:"shift",emitted:"shift",type:"vec2<f32>"},{name:"phase",emitted:"phase",type:"f32"},{name:"amplitude",emitted:"amplitude",type:"f32"},{name:"widths",emitted:"widths",type:"vec2<f32>"},{name:"run",emitted:"run",type:"f32"},{name:"seaward",emitted:"seaward",type:"vec2<f32>"}],uniform:{name:"Surf",emitted:"Surf",size:80,align:16,fields:[{name:"height",emitted:"height",type:"f32",offset:0,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"slope",emitted:"slope",type:"vec2<f32>",offset:8,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"active",emitted:"active_",type:"f32",offset:16,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"residual",emitted:"residual",type:"f32",offset:20,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"weight",emitted:"weight",type:"f32",offset:24,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"crest",emitted:"crest",type:"f32",offset:28,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"shift",emitted:"shift",type:"vec2<f32>",offset:32,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"phase",emitted:"phase",type:"f32",offset:40,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"amplitude",emitted:"amplitude",type:"f32",offset:44,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"widths",emitted:"widths",type:"vec2<f32>",offset:48,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"run",emitted:"run",type:"f32",offset:56,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"seaward",emitted:"seaward",type:"vec2<f32>",offset:64,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}}]},storage:{name:"Surf",emitted:"Surf",size:72,align:8,fields:[{name:"height",emitted:"height",type:"f32",offset:0,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"slope",emitted:"slope",type:"vec2<f32>",offset:8,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"active",emitted:"active_",type:"f32",offset:16,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"residual",emitted:"residual",type:"f32",offset:20,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"weight",emitted:"weight",type:"f32",offset:24,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"crest",emitted:"crest",type:"f32",offset:28,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"shift",emitted:"shift",type:"vec2<f32>",offset:32,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"phase",emitted:"phase",type:"f32",offset:40,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"amplitude",emitted:"amplitude",type:"f32",offset:44,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"widths",emitted:"widths",type:"vec2<f32>",offset:48,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"run",emitted:"run",type:"f32",offset:56,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"seaward",emitted:"seaward",type:"vec2<f32>",offset:64,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}}]}},{name:"SlopeFrame",emitted:"SlopeFrame",fields:[{name:"normal",emitted:"normal",type:"vec3<f32>"},{name:"along",emitted:"along",type:"vec3<f32>"},{name:"across",emitted:"across",type:"vec3<f32>"},{name:"variance",emitted:"variance",type:"vec2<f32>"}],uniform:{name:"SlopeFrame",emitted:"SlopeFrame",size:64,align:16,fields:[{name:"normal",emitted:"normal",type:"vec3<f32>",offset:0,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"along",emitted:"along",type:"vec3<f32>",offset:16,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"across",emitted:"across",type:"vec3<f32>",offset:32,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"variance",emitted:"variance",type:"vec2<f32>",offset:48,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}}]},storage:{name:"SlopeFrame",emitted:"SlopeFrame",size:64,align:16,fields:[{name:"normal",emitted:"normal",type:"vec3<f32>",offset:0,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"along",emitted:"along",type:"vec3<f32>",offset:16,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"across",emitted:"across",type:"vec3<f32>",offset:32,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"variance",emitted:"variance",type:"vec2<f32>",offset:48,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}}]}},{name:"Materials",emitted:"Materials",fields:[{name:"sand",emitted:"sand",type:"vec3<f32>"},{name:"wetFactor",emitted:"wetFactor",type:"f32"},{name:"rock",emitted:"rock",type:"vec3<f32>"},{name:"rockSlope",emitted:"rockSlope",type:"f32"},{name:"grass",emitted:"grass",type:"vec3<f32>"},{name:"grassLine",emitted:"grassLine",type:"f32"},{name:"soil",emitted:"soil",type:"vec3<f32>"},{name:"cell",emitted:"cell",type:"f32"}],uniform:{name:"Materials",emitted:"Materials",size:64,align:16,fields:[{name:"sand",emitted:"sand",type:"vec3<f32>",offset:0,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"wetFactor",emitted:"wetFactor",type:"f32",offset:12,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"rock",emitted:"rock",type:"vec3<f32>",offset:16,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"rockSlope",emitted:"rockSlope",type:"f32",offset:28,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"grass",emitted:"grass",type:"vec3<f32>",offset:32,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"grassLine",emitted:"grassLine",type:"f32",offset:44,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"soil",emitted:"soil",type:"vec3<f32>",offset:48,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"cell",emitted:"cell",type:"f32",offset:60,align:4,size:4,shape:{kind:"scalar",type:"f32"}}]},storage:{name:"Materials",emitted:"Materials",size:64,align:16,fields:[{name:"sand",emitted:"sand",type:"vec3<f32>",offset:0,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"wetFactor",emitted:"wetFactor",type:"f32",offset:12,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"rock",emitted:"rock",type:"vec3<f32>",offset:16,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"rockSlope",emitted:"rockSlope",type:"f32",offset:28,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"grass",emitted:"grass",type:"vec3<f32>",offset:32,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"grassLine",emitted:"grassLine",type:"f32",offset:44,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"soil",emitted:"soil",type:"vec3<f32>",offset:48,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"cell",emitted:"cell",type:"f32",offset:60,align:4,size:4,shape:{kind:"scalar",type:"f32"}}]}},{name:"Ground",emitted:"Ground",fields:[{name:"radiance",emitted:"radiance",type:"vec3<f32>"},{name:"sandW",emitted:"sandW",type:"f32"},{name:"grassW",emitted:"grassW",type:"f32"},{name:"rockW",emitted:"rockW",type:"f32"},{name:"damp",emitted:"damp",type:"f32"},{name:"film",emitted:"film",type:"f32"},{name:"under",emitted:"under",type:"f32"}],uniform:{name:"Ground",emitted:"Ground",size:48,align:16,fields:[{name:"radiance",emitted:"radiance",type:"vec3<f32>",offset:0,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"sandW",emitted:"sandW",type:"f32",offset:12,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"grassW",emitted:"grassW",type:"f32",offset:16,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"rockW",emitted:"rockW",type:"f32",offset:20,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"damp",emitted:"damp",type:"f32",offset:24,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"film",emitted:"film",type:"f32",offset:28,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"under",emitted:"under",type:"f32",offset:32,align:4,size:4,shape:{kind:"scalar",type:"f32"}}]},storage:{name:"Ground",emitted:"Ground",size:48,align:16,fields:[{name:"radiance",emitted:"radiance",type:"vec3<f32>",offset:0,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"sandW",emitted:"sandW",type:"f32",offset:12,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"grassW",emitted:"grassW",type:"f32",offset:16,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"rockW",emitted:"rockW",type:"f32",offset:20,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"damp",emitted:"damp",type:"f32",offset:24,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"film",emitted:"film",type:"f32",offset:28,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"under",emitted:"under",type:"f32",offset:32,align:4,size:4,shape:{kind:"scalar",type:"f32"}}]}},{name:"WaterVarying",emitted:"WaterVarying",fields:[{name:"pos",emitted:"pos",type:"vec4<f32>"},{name:"ground",emitted:"ground",type:"vec2<f32>"},{name:"world",emitted:"world",type:"vec3<f32>"},{name:"amplitude",emitted:"amplitude",type:"f32"}]},{name:"FoamLayer",emitted:"FoamLayer",fields:[{name:"cover",emitted:"cover",type:"f32"},{name:"thick",emitted:"thick",type:"f32"}],uniform:{name:"FoamLayer",emitted:"FoamLayer",size:16,align:16,fields:[{name:"cover",emitted:"cover",type:"f32",offset:0,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"thick",emitted:"thick",type:"f32",offset:4,align:4,size:4,shape:{kind:"scalar",type:"f32"}}]},storage:{name:"FoamLayer",emitted:"FoamLayer",size:8,align:4,fields:[{name:"cover",emitted:"cover",type:"f32",offset:0,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"thick",emitted:"thick",type:"f32",offset:4,align:4,size:4,shape:{kind:"scalar",type:"f32"}}]}},{name:"Foam",emitted:"Foam",fields:[{name:"cover",emitted:"cover",type:"f32"},{name:"thick",emitted:"thick",type:"f32"},{name:"age",emitted:"age",type:"f32"},{name:"under",emitted:"under",type:"f32"},{name:"height",emitted:"height",type:"f32"}],uniform:{name:"Foam",emitted:"Foam",size:32,align:16,fields:[{name:"cover",emitted:"cover",type:"f32",offset:0,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"thick",emitted:"thick",type:"f32",offset:4,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"age",emitted:"age",type:"f32",offset:8,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"under",emitted:"under",type:"f32",offset:12,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"height",emitted:"height",type:"f32",offset:16,align:4,size:4,shape:{kind:"scalar",type:"f32"}}]},storage:{name:"Foam",emitted:"Foam",size:20,align:4,fields:[{name:"cover",emitted:"cover",type:"f32",offset:0,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"thick",emitted:"thick",type:"f32",offset:4,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"age",emitted:"age",type:"f32",offset:8,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"under",emitted:"under",type:"f32",offset:12,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"height",emitted:"height",type:"f32",offset:16,align:4,size:4,shape:{kind:"scalar",type:"f32"}}]}}],overrides:[],features:[],gl:{vertices:{vs:{vertex:`#version 300 es
precision highp float;
precision highp int;
precision highp sampler2DArray;

struct Cascade {
  float length;
  float shortWave;
  float longWave;
  float variance;
};

struct Surf {
  float height;
  vec2 slope;
  float active_;
  float residual;
  float weight;
  float crest;
  vec2 shift;
  float phase;
  float amplitude;
  vec2 widths;
  float run;
  vec2 seaward;
};

struct WaterVarying {
  vec4 pos;
  vec2 ground;
  vec3 world;
  float amplitude;
};
const float sky_PI = 3.14159265358979;
const float optics_PI = 3.14159265358979;
const float AGX_SATURATION = 1.2;
const float TAU = 6.28318530717959;
const float shore_PI = 3.14159265358979;
const float GRAVITY = 9.81;
const float BREAKER_INDEX = 0.78;
const float BORE_INDEX = 0.55;
const float SURF_ACTIVE = 0.6;
const float SURF_RESIDUAL = 3.53;
const float FOAM_ADVANCE = 0.6;
const float UPRUSH = 0.35;
const float glitter_PI = 3.14159265358979;
const float bed_PI = 3.14159265358979;
const float DETAIL_FADE = 5.0;
const float DETAIL_GONE = 9.0;
const float TAU_MAX = 24.0;
const float OMEGA_MAX = 0.99;
const float MU_MIN = 0.1;
const float TT_ALPHA = 0.99483;
const float TT_FORWARD = 0.93496;
const float TT_BACK = -0.39491;
const float PI = 3.14159265358979;
const float SURF_ACTIVE_DECAY = 0.6;
const float SURF_RESIDUAL_DECAY = 3.53;
const float SURF_DRIFT = 0.2;
const int ANISOTROPY = 4;
const float RIPPLE_SCALE = 4.3;
const float RIPPLE_SHARE = 0.55;
const float FRESH_ALBEDO = 0.92;
const float FOAM_TRACE = 0.055;
const float BUBBLE_ALBEDO = 0.2;
const float THIN_PATH = 3.0;
const vec3 SEDIMENT_ABSORPTION = vec3(0.0022, 0.011, 0.0426);
const float SEDIMENT_BACKSCATTER = 0.0095;
const float CHORD_DEPTH = 0.25;
const float SURF_TAKEOVER = 0.4;
uniform sampler2DArray disp;

layout(std140) uniform View {
  mat4 viewProj;
  mat4 invViewProj;
  vec3 camera;
  float time;
  vec3 sunDir;
  float horizon;
  vec3 sunIrradiance;
  float exposure;
  vec3 skyIrradiance;
  float debug;
  vec2 grid;
  vec2 screen;
  vec2 terrainGrid;
  vec2 terrainMesh;
  float terrainSize;
  float dt;
  float setup;
  float swash;
  float swashPeriod;
  float surfWidth;
  float deanA;
  float filmRate;
  float dampRate;
  float waterOff;
  float shoalDepth;
  float hs;
  float fadeOff;
  float windAngle;
  float foamScale;
  float windSpeed;
  Cascade[3] cascades;
  float[32] shoal;
  float[32] breaking;
  vec2 tile;
  float skip;
  float surfSediment;
} V;

uniform sampler2D terrainTex;

uniform sampler2D noiseTex;
int _irem(int a, int b) {
  int d = (b == 0 || (a == int(0x80000000u) && b == -1)) ? 1 : b;
  return a - (a / d) * d;
}

uint _udiv(uint a, uint b) {
  return a / max(b, 1u);
}

uint _urem(uint a, uint b) {
  return a % max(b, 1u);
}

int _f2i(float x) {
  return int(mix(clamp(x, -2147483648.0, 2147483520.0), 0.0, isnan(x)));
}

uint _f2u(float x) {
  return uint(mix(clamp(x, 0.0, 4294967040.0), 0.0, isnan(x)));
}
float _smoothstep_f32(float lo, float hi, float x) {
  return ((lo == hi) ? float((x > lo)) : smoothstep(lo, hi, x));
}

vec4 terrainSample(vec2 p) {
  return textureLod(terrainTex, ((p / V.terrainSize) + 0.5), 0.0);
}

uint hash32(uint x) {
  uint a = ((x ^ (x >> 16u)) * 2246822519u);
  uint b = ((a ^ (a >> 13u)) * 3266489917u);
  return (b ^ (b >> 16u));
}

float unitOf(uint h) {
  return ((float((h >> 8u)) + 0.5) * 5.960464477539063e-8);
}

float wnoise(vec2 p) {
  return textureLod(noiseTex, (p * 0.0078125), 0.0).x;
}

float waveFactor(float depth) {
  float _i8_x = (sqrt(clamp((depth / V.shoalDepth), 0.0, 1.0)) * 31.0);
  uint _i8_i = _f2u(min(floor(_i8_x), 30.0));
  float _i8_f = (_i8_x - float(_i8_i));
  uint _lc0 = (_i8_i + 1u);
  vec2 _i8ret = vec2(mix(V.shoal[_i8_i], V.shoal[_lc0], _i8_f), 0.0);
  return _i8ret.x;
}

float surfFactor(float offshore) {
  return clamp((1.0 - (offshore / V.surfWidth)), 0.0, 1.0);
}

float surfPhase(vec2 p, float offshore) {
  return (((V.time + ((1.5 * pow(offshore, 0.6666666666666666)) / sqrt((GRAVITY * V.deanA)))) / (0.5 * V.swashPeriod)) + (0.07 * ((1.7 * sin(((p.x / 47.0) + (1.3 * sin((p.y / 61.0)))))) + (1.1 * sin(((p.y / 38.0) + 0.6))))));
}

float waveSize(int k) {
  float u = unitOf(hash32(((uint(k) * 2654435761u) + 1481765933u)));
  return clamp(sqrt((-log(u))), 0.45, 1.75);
}

vec2 swashState(vec2 p, float offshore) {
  float theta = surfPhase(p, offshore);
  float _gv0 = floor(theta);
  int k = _f2i(_gv0);
  float u = (theta - _gv0);
  float x = mix(((u - UPRUSH) / (1.0 - UPRUSH)), (1.0 - (u / UPRUSH)), (u < UPRUSH));
  float run = (1.0 - (x * x));
  float reach = clamp((1.0 - (offshore / (0.3 * V.surfWidth))), 0.0, 1.0);
  float level = ((V.setup * surfFactor(offshore)) + ((V.swash * ((run * clamp((0.45 + (0.6 * waveSize(k))), 0.65, 1.1)) - 0.5)) * reach));
  return vec2(level, u);
}

float breakerRatio(float height, float depth) {
  float period = (0.5 * V.swashPeriod);
  float ks = clamp(pow((((GRAVITY * period) * period) / (((16.0 * shore_PI) * shore_PI) * depth)), 0.25), 0.9, 1.8);
  return ((height * ks) / (BREAKER_INDEX * depth));
}

Surf surfWaves(vec2 p, vec4 t) {
  float offshore = max((-t.z), 0.0);
  float _cse0 = (-t.x);
  float depth = max((_cse0 + (V.setup * surfFactor(offshore))), 0.05);
  float weight = ((((1.0 - _smoothstep_f32((0.75 * V.surfWidth), (1.3 * V.surfWidth), offshore)) * smoothstep(1.0, 10.0, offshore)) * (1.0 - smoothstep(3.5, 6.0, depth))) * step(0.02, _cse0));
  if ((weight <= 0.0)) {
    vec2 _cse1 = vec2(0.0, 0.0);
    return Surf(0.0, _cse1, 0.0, 0.0, 0.0, 0.0, _cse1, 0.0, 0.0, _cse1, 0.0, _cse1);
  }
  vec2 _cse2 = vec2(6.0, 0.0);
  float gx = (terrainSample((p + _cse2)).z - terrainSample((p - _cse2)).z);
  vec2 _cse3 = vec2(0.0, 6.0);
  float gz = (terrainSample((p + _cse3)).z - terrainSample((p - _cse3)).z);
  vec2 _lc0 = vec2(gx, gz);
  vec2 sea = ((-_lc0) / max(length(_lc0), 0.001));
  float period = (0.5 * V.swashPeriod);
  float theta = ((surfPhase(p, offshore) + (0.04 * wnoise((p / 17.0)))) + (0.025 * wnoise((p / 4.5))));
  float _gv0 = floor((theta + 0.5));
  int k = _f2i(_gv0);
  float u = (theta - _gv0);
  vec2 _i9_seed = vec2((float(_irem(k, 97)) * 5.17), (float(_irem(k, 89)) * 1.93));
  vec2 _cse4 = (p / 29.0);
  float _i9_along = ((1.0 + (0.5 * wnoise((_cse4 + _i9_seed)))) + (0.3 * wnoise(((p / 8.5) + _i9_seed.yx))));
  float _cse5 = (V.hs / 1.41421356);
  float _i9ret = ((_cse5 * waveSize(k)) * _i9_along);
  float ratio = breakerRatio(_i9ret, depth);
  float broken = smoothstep(0.95, 1.15, ratio);
  float amplitude = (min((ratio * BREAKER_INDEX), mix(BREAKER_INDEX, BORE_INDEX, broken)) * depth);
  float steep = smoothstep(0.75, 1.05, ratio);
  float front = mix(0.19, 0.06, steep);
  float back = mix(0.18, 0.24, steep);
  bool _gv1 = (u < 0.0);
  float width = mix(back, front, _gv1);
  float _gv2 = (-(u * u));
  float _gv3 = (width * width);
  float shape = exp((_gv2 / _gv3));
  float level = (amplitude * (shape - (0.886 * (front + back))));
  float _gv4 = (period * sqrt((GRAVITY * max(depth, 0.2))));
  float rise = (((amplitude * shape) * ((-2.0 * u) / _gv3)) / _gv4);
  float dense = ((broken * exp((_gv2 / ((2.6 * front) * front)))) * float(_gv1));
  float trace = dense;
  for (int j = 0; (j < 2); j = (j + 1)) {
    float age = ((u + float(j)) * period);
    if ((age >= 0.0)) {
      float b = broken;
      if ((j > 0)) {
        int _lc1 = (k - j);
        float old = ((_cse5 * waveSize(_lc1)) * (1.0 + (0.5 * wnoise((_cse4 + vec2((float(_irem(_lc1, 97)) * 5.17), (float(_irem(_lc1, 89)) * 1.93)))))));
        b = smoothstep(0.95, 1.15, breakerRatio(old, depth));
      }
      float _gv5 = (-age);
      dense = max(dense, (b * exp((_gv5 / SURF_ACTIVE))));
      trace = max(trace, ((0.8 * b) * exp((_gv5 / SURF_RESIDUAL))));
    }
  }
  float phase = (theta - floor(theta));
  return Surf((level * weight), ((sea * clamp(rise, -0.7, 0.7)) * weight), (dense * weight), (trace * weight), weight, ((shape * weight) * smoothstep(0.15, 0.6, amplitude)), ((sea * ((FOAM_ADVANCE * period) * phase)) * weight), u, (amplitude * weight), vec2(front, back), _gv4, sea);
}

Surf noSurf() {
  vec2 _cse0 = vec2(0.0, 0.0);
  return Surf(0.0, _cse0, 0.0, 0.0, 0.0, 0.0, _cse0, 0.0, 0.0, _cse0, 0.0, _cse0);
}

vec3 groundPoint(vec2 ndc) {
  vec4 near = (V.invViewProj * vec4(ndc.x, ndc.y, 0.0, 1.0));
  vec4 far = (V.invViewProj * vec4(ndc.x, ndc.y, 1.0, 1.0));
  vec3 a = (near.xyz / near.w);
  vec3 b = (far.xyz / far.w);
  vec3 dir = (b - a);
  float t = ((-a.y) / min(dir.y, -0.0001));
  return (a + (dir * t));
}

vec2 gridNdc(vec2 cell) {
  vec2 uv = (cell / V.grid);
  return vec2(((uv.x * 2.6) - 1.3), mix(-2.2, V.horizon, uv.y));
}

float keep(uint c, float spacing) {
  float k = (1.0 - _smoothstep_f32((0.5 * V.cascades[c].shortWave), (0.5 * V.cascades[c].longWave), spacing));
  return max(k, V.fadeOff);
}
out vec2 ground;
out vec3 world;
out float amplitude;

WaterVarying vs_impl(uint vi) {
  uint _i0a0 = (vi + _f2u(V.tile.x));
  uint _i0a1 = _f2u(V.grid.x);
  uint _i0_quad = (_i0a0 / 6u);
  uint _i0_corner = (_i0a0 % 6u);
  float _i0_cx = float((_urem(_i0_quad, _i0a1) + uint((((_i0_corner == 1u) || (_i0_corner == 3u)) || (_i0_corner == 4u)))));
  float _i0_cy = float((_udiv(_i0_quad, _i0a1) + uint((((_i0_corner == 2u) || (_i0_corner == 4u)) || (_i0_corner == 5u)))));
  vec2 _i0ret = vec2(_i0_cx, _i0_cy);
  vec3 g = groundPoint(gridNdc(_i0ret));
  vec3 gu = groundPoint(gridNdc((_i0ret + vec2(1.0, 0.0))));
  vec3 gv = groundPoint(gridNdc((_i0ret + vec2(0.0, 1.0))));
  float spacing = max(distance(g, gu), distance(g, gv));
  vec3 offset = vec3(0.0, 0.0, 0.0);
  vec4 _u0_s = textureLod(disp, vec3((g.xz / V.cascades[0u].length), float(0u)), 0.0);
  vec3 offset_1 = (offset + (_u0_s.xyz * keep(0u, spacing)));
  vec4 _u1_s = textureLod(disp, vec3((g.xz / V.cascades[1u].length), float(1u)), 0.0);
  vec3 offset_2 = (offset_1 + (_u1_s.xyz * keep(1u, spacing)));
  vec4 _u2_s = textureLod(disp, vec3((g.xz / V.cascades[2u].length), float(2u)), 0.0);
  vec3 offset_3 = (offset_2 + (_u2_s.xyz * keep(2u, spacing)));
  vec4 t = terrainSample(g.xz);
  Surf surf = noSurf();
  if ((((_f2u(V.skip) & 256u) != 0u) == false)) {
    surf = surfWaves(g.xz, t);
  }
  float a = (waveFactor((-t.x)) * (1.0 - (SURF_TAKEOVER * surf.weight)));
  vec3 world = vec3((g.x + (offset_3.x * a)), (((offset_3.y * a) + swashState(g.xz, max((-t.z), 0.0)).x) + surf.height), (g.z + (offset_3.z * a)));
  return WaterVarying((V.viewProj * vec4(world, 1.0)), g.xz, world, a);
}

void main() {
  WaterVarying _out = vs_impl(uint(gl_VertexID));
  gl_Position = _out.pos;
  ground = _out.ground;
  world = _out.world;
  amplitude = _out.amplitude;
}
`,blocks:{V:"View"},samplers:{disp:"smp",terrainTex:"clampSmp",noiseTex:"noiseSmp"}},screenVs:{vertex:`#version 300 es
precision highp float;
precision highp int;

const float sky_PI = 3.14159265358979;
const float optics_PI = 3.14159265358979;
const float AGX_SATURATION = 1.2;
const float TAU = 6.28318530717959;
const float shore_PI = 3.14159265358979;
const float GRAVITY = 9.81;
const float BREAKER_INDEX = 0.78;
const float BORE_INDEX = 0.55;
const float SURF_ACTIVE = 0.6;
const float SURF_RESIDUAL = 3.53;
const float FOAM_ADVANCE = 0.6;
const float UPRUSH = 0.35;
const float glitter_PI = 3.14159265358979;
const float bed_PI = 3.14159265358979;
const float DETAIL_FADE = 5.0;
const float DETAIL_GONE = 9.0;
const float TAU_MAX = 24.0;
const float OMEGA_MAX = 0.99;
const float MU_MIN = 0.1;
const float TT_ALPHA = 0.99483;
const float TT_FORWARD = 0.93496;
const float TT_BACK = -0.39491;
const float PI = 3.14159265358979;
const float SURF_ACTIVE_DECAY = 0.6;
const float SURF_RESIDUAL_DECAY = 3.53;
const float SURF_DRIFT = 0.2;
const int ANISOTROPY = 4;
const float RIPPLE_SCALE = 4.3;
const float RIPPLE_SHARE = 0.55;
const float FRESH_ALBEDO = 0.92;
const float FOAM_TRACE = 0.055;
const float BUBBLE_ALBEDO = 0.2;
const float THIN_PATH = 3.0;
const vec3 SEDIMENT_ABSORPTION = vec3(0.0022, 0.011, 0.0426);
const float SEDIMENT_BACKSCATTER = 0.0095;
const float CHORD_DEPTH = 0.25;
const float SURF_TAKEOVER = 0.4;

void main() {
  uint vi = uint(gl_VertexID);
  gl_Position = vec4(((float((vi & 1u)) * 4.0) - 1.0), ((float((vi >> 1u)) * 4.0) - 1.0), 1.0, 1.0);
}
`,blocks:{},samplers:{}}},draws:{blitFs:{fragment:`#version 300 es
precision highp float;
precision highp int;

struct Cascade {
  float length;
  float shortWave;
  float longWave;
  float variance;
};
const float sky_PI = 3.14159265358979;
const float optics_PI = 3.14159265358979;
const float AGX_SATURATION = 1.2;
const float TAU = 6.28318530717959;
const float shore_PI = 3.14159265358979;
const float GRAVITY = 9.81;
const float BREAKER_INDEX = 0.78;
const float BORE_INDEX = 0.55;
const float SURF_ACTIVE = 0.6;
const float SURF_RESIDUAL = 3.53;
const float FOAM_ADVANCE = 0.6;
const float UPRUSH = 0.35;
const float glitter_PI = 3.14159265358979;
const float bed_PI = 3.14159265358979;
const float DETAIL_FADE = 5.0;
const float DETAIL_GONE = 9.0;
const float TAU_MAX = 24.0;
const float OMEGA_MAX = 0.99;
const float MU_MIN = 0.1;
const float TT_ALPHA = 0.99483;
const float TT_FORWARD = 0.93496;
const float TT_BACK = -0.39491;
const float PI = 3.14159265358979;
const float SURF_ACTIVE_DECAY = 0.6;
const float SURF_RESIDUAL_DECAY = 3.53;
const float SURF_DRIFT = 0.2;
const int ANISOTROPY = 4;
const float RIPPLE_SCALE = 4.3;
const float RIPPLE_SHARE = 0.55;
const float FRESH_ALBEDO = 0.92;
const float FOAM_TRACE = 0.055;
const float BUBBLE_ALBEDO = 0.2;
const float THIN_PATH = 3.0;
const vec3 SEDIMENT_ABSORPTION = vec3(0.0022, 0.011, 0.0426);
const float SEDIMENT_BACKSCATTER = 0.0095;
const float CHORD_DEPTH = 0.25;
const float SURF_TAKEOVER = 0.4;
uniform sampler2D sceneColor;

uniform sampler2D sceneDepth;

layout(std140) uniform View {
  mat4 viewProj;
  mat4 invViewProj;
  vec3 camera;
  float time;
  vec3 sunDir;
  float horizon;
  vec3 sunIrradiance;
  float exposure;
  vec3 skyIrradiance;
  float debug;
  vec2 grid;
  vec2 screen;
  vec2 terrainGrid;
  vec2 terrainMesh;
  float terrainSize;
  float dt;
  float setup;
  float swash;
  float swashPeriod;
  float surfWidth;
  float deanA;
  float filmRate;
  float dampRate;
  float waterOff;
  float shoalDepth;
  float hs;
  float fadeOff;
  float windAngle;
  float foamScale;
  float windSpeed;
  Cascade[3] cascades;
  float[32] shoal;
  float[32] breaking;
  vec2 tile;
  float skip;
  float surfSediment;
} V;

layout(std140) uniform Optics {
  vec3 attenuation;
  float index;
  vec3 scattering;
  float particleG;
  vec3 backscatter;
  float subgridSlope;
  vec3 particleScattering;
  float foamAlbedo;
  vec3 white;
  float reflectanceFactor;
  float upwindShare;
} O;
int _f2i(float x) {
  return int(mix(clamp(x, -2147483648.0, 2147483520.0), 0.0, isnan(x)));
}

ivec2 _f2i(vec2 x) {
  return ivec2(_f2i(x.x), _f2i(x.y));
}
vec3 unproject(ivec2 px, float depth) {
  vec2 ndc = vec2(((((float(px.x) + 0.5) / V.screen.x) * 2.0) - 1.0), (1.0 - (((float(px.y) + 0.5) / V.screen.y) * 2.0)));
  vec4 q = (V.invViewProj * vec4(ndc.x, ndc.y, depth, 1.0));
  return (q.xyz / q.w);
}

vec3 display(vec3 radiance, float exposure) {
  vec3 _i7a0 = ((radiance / O.white) * exposure);
  mat3 _i7_toRec2020 = mat3(vec3(0.6274, 0.0691, 0.0164), vec3(0.3293, 0.9195, 0.088), vec3(0.0433, 0.0113, 0.8956));
  mat3 _i7_toSrgb = mat3(vec3(1.6605, -0.1246, -0.0182), vec3(-0.5876, 1.1329, -0.1006), vec3(-0.0728, -0.0083, 1.1187));
  mat3 _i7_inset = mat3(vec3(0.856627153315983, 0.137318972929847, 0.11189821299995), vec3(0.0951212405381588, 0.761241990602591, 0.0767994186031903), vec3(0.0482516061458583, 0.101439036467562, 0.811302368396859));
  mat3 _i7_outset = mat3(vec3(1.1271005818144368, -0.1413297634984383, -0.14132976349843826), vec3(-0.11060664309660323, 1.157823702216272, -0.11060664309660294), vec3(-0.016493938717834573, -0.016493938717834257, 1.2519364065950405));
  vec3 _i7_scene = (_i7_inset * (_i7_toRec2020 * _i7a0));
  vec3 _cse0 = vec3(0.0);
  vec3 _cse1 = vec3(1.0);
  vec3 _i7_encoded = clamp(((log2(max(_i7_scene, vec3(1e-10))) - vec3(-12.47393)) / 16.499999), _cse0, _cse1);
  vec3 _i7_x2 = (_i7_encoded * _i7_encoded);
  vec3 _i7_x4 = (_i7_x2 * _i7_x2);
  vec3 _i7_ret = ((((((((_i7_x4 * _i7_x2) * 15.5) - ((_i7_x4 * _i7_encoded) * 40.14)) + (_i7_x4 * 31.96)) - ((_i7_x2 * _i7_encoded) * 6.868)) + (_i7_x2 * 0.4298)) + (_i7_encoded * 0.1191)) - vec3(0.00232));
  vec3 _i7_gray = vec3(dot(_i7_ret, vec3(0.2126, 0.7152, 0.0722)));
  vec3 _i7_curved = (_i7_outset * (_i7_gray + ((_i7_ret - _i7_gray) * AGX_SATURATION)));
  vec3 _i7_linear = (_i7_toSrgb * pow(max(_i7_curved, _cse0), vec3(2.2)));
  vec3 _i7_a0 = clamp(_i7_linear, _cse0, _cse1);
  vec3 _i7_low = (_i7_a0 * 12.92);
  vec3 _i7_high = ((1.055 * pow(_i7_a0, vec3(0.4166666666666667))) - 0.055);
  vec3 _i7_ret_ = mix(_i7_high, _i7_low, lessThanEqual(_i7_a0, vec3(0.0031308)));
  return _i7_ret_;
}
layout(location = 0) out vec4 _ret;

void main() {
  vec4 p = gl_FragCoord;
  ivec2 px = _f2i(p.xy);
  vec3 linear = texelFetch(sceneColor, px, int(0u)).rgb;
  float depth = texelFetch(sceneDepth, px, int(0u)).x;
  float _sel0;
  if ((depth > 0.99999)) {
    _sel0 = 60000.0;
  } else {
    _sel0 = distance(unproject(px, depth), V.camera);
  }
  float range = _sel0;
  vec3 _sel1;
  if ((V.debug > 19.5)) {
    _sel1 = linear;
  } else {
    _sel1 = display(linear, V.exposure);
  }
  _ret = vec4(_sel1, mix(1.0, range, (V.debug == 29.0)));
}
`,blocks:{V:"View",O:"Optics"},samplers:{sceneColor:null,sceneDepth:null}},fs:{fragment:`#version 300 es
precision highp float;
precision highp int;
precision highp sampler2DArray;

struct Cascade {
  float length;
  float shortWave;
  float longWave;
  float variance;
};

struct Surf {
  float height;
  vec2 slope;
  float active_;
  float residual;
  float weight;
  float crest;
  vec2 shift;
  float phase;
  float amplitude;
  vec2 widths;
  float run;
  vec2 seaward;
};

struct SlopeFrame {
  vec3 normal;
  vec3 along;
  vec3 across;
  vec2 variance;
};

struct Ground {
  vec3 radiance;
  float sandW;
  float grassW;
  float rockW;
  float damp;
  float film;
  float under;
};

struct WaterVarying {
  vec4 pos;
  vec2 ground;
  vec3 world;
  float amplitude;
};

struct FoamLayer {
  float cover;
  float thick;
};

struct Foam {
  float cover;
  float thick;
  float age;
  float under;
  float height;
};
const float sky_PI = 3.14159265358979;
const float optics_PI = 3.14159265358979;
const float AGX_SATURATION = 1.2;
const float TAU = 6.28318530717959;
const float shore_PI = 3.14159265358979;
const float GRAVITY = 9.81;
const float BREAKER_INDEX = 0.78;
const float BORE_INDEX = 0.55;
const float SURF_ACTIVE = 0.6;
const float SURF_RESIDUAL = 3.53;
const float FOAM_ADVANCE = 0.6;
const float UPRUSH = 0.35;
const float glitter_PI = 3.14159265358979;
const float bed_PI = 3.14159265358979;
const float DETAIL_FADE = 5.0;
const float DETAIL_GONE = 9.0;
const float TAU_MAX = 24.0;
const float OMEGA_MAX = 0.99;
const float MU_MIN = 0.1;
const float TT_ALPHA = 0.99483;
const float TT_FORWARD = 0.93496;
const float TT_BACK = -0.39491;
const float PI = 3.14159265358979;
const float SURF_ACTIVE_DECAY = 0.6;
const float SURF_RESIDUAL_DECAY = 3.53;
const float SURF_DRIFT = 0.2;
const int ANISOTROPY = 4;
const float RIPPLE_SCALE = 4.3;
const float RIPPLE_SHARE = 0.55;
const float FRESH_ALBEDO = 0.92;
const float FOAM_TRACE = 0.055;
const float BUBBLE_ALBEDO = 0.2;
const float THIN_PATH = 3.0;
const vec3 SEDIMENT_ABSORPTION = vec3(0.0022, 0.011, 0.0426);
const float SEDIMENT_BACKSCATTER = 0.0095;
const float CHORD_DEPTH = 0.25;
const float SURF_TAKEOVER = 0.4;
uniform sampler2DArray disp;

uniform sampler2D foam;

uniform sampler2D sceneColor;

uniform sampler2D sceneDepth;

layout(std140) uniform View {
  mat4 viewProj;
  mat4 invViewProj;
  vec3 camera;
  float time;
  vec3 sunDir;
  float horizon;
  vec3 sunIrradiance;
  float exposure;
  vec3 skyIrradiance;
  float debug;
  vec2 grid;
  vec2 screen;
  vec2 terrainGrid;
  vec2 terrainMesh;
  float terrainSize;
  float dt;
  float setup;
  float swash;
  float swashPeriod;
  float surfWidth;
  float deanA;
  float filmRate;
  float dampRate;
  float waterOff;
  float shoalDepth;
  float hs;
  float fadeOff;
  float windAngle;
  float foamScale;
  float windSpeed;
  Cascade[3] cascades;
  float[32] shoal;
  float[32] breaking;
  vec2 tile;
  float skip;
  float surfSediment;
} V;

uniform sampler2D terrainTex;

layout(std140) uniform Materials {
  vec3 sand;
  float wetFactor;
  vec3 rock;
  float rockSlope;
  vec3 grass;
  float grassLine;
  vec3 soil;
  float cell;
} M;

uniform sampler2D wetTex;

uniform sampler2DArray slope;

layout(std140) uniform Atmosphere {
  vec3 rayleigh;
  float rayleighHeight;
  vec3 ozone;
  float mieHeight;
  vec3 solar;
  float mieScattering;
  vec3 sunDir;
  float mieExtinction;
  float mieG;
  float bottom;
  float top;
  float sunCosRadius;
  float sunSolidAngle;
  float observer;
  float haze;
  vec2 tile;
} A;

uniform sampler2D skyTex;

layout(std140) uniform Optics {
  vec3 attenuation;
  float index;
  vec3 scattering;
  float particleG;
  vec3 backscatter;
  float subgridSlope;
  vec3 particleScattering;
  float foamAlbedo;
  vec3 white;
  float reflectanceFactor;
  float upwindShare;
} O;

uniform sampler2D noiseTex;

uniform sampler2D slabLut;
int _irem(int a, int b) {
  int d = (b == 0 || (a == int(0x80000000u) && b == -1)) ? 1 : b;
  return a - (a / d) * d;
}

int _f2i(float x) {
  return int(mix(clamp(x, -2147483648.0, 2147483520.0), 0.0, isnan(x)));
}

ivec2 _f2i(vec2 x) {
  return ivec2(_f2i(x.x), _f2i(x.y));
}

uint _f2u(float x) {
  return uint(mix(clamp(x, 0.0, 4294967040.0), 0.0, isnan(x)));
}
float _smoothstep_f32(float lo, float hi, float x) {
  return ((lo == hi) ? float((x > lo)) : smoothstep(lo, hi, x));
}

vec3 unproject(ivec2 px, float depth) {
  vec2 ndc = vec2(((((float(px.x) + 0.5) / V.screen.x) * 2.0) - 1.0), (1.0 - (((float(px.y) + 0.5) / V.screen.y) * 2.0)));
  vec4 q = (V.invViewProj * vec4(ndc.x, ndc.y, depth, 1.0));
  return (q.xyz / q.w);
}

vec4 terrainSample(vec2 p) {
  return textureLod(terrainTex, ((p / V.terrainSize) + 0.5), 0.0);
}

vec3 skyRadiance(vec3 dir) {
  vec2 size = vec2(uvec2(textureSize(skyTex, 0)));
  float elevation = asin(clamp(dir.y, 0.0, 1.0));
  float u = (atan(dir.z, dir.x) / (2.0 * sky_PI));
  float v = sqrt((elevation / (0.5 * sky_PI)));
  return textureLod(skyTex, vec2(u, (((v * (size.y - 1.0)) + 0.5) / size.y)), 0.0).rgb;
}

float fresnel(float cosI, float n) {
  float c = clamp(cosI, 0.0, 1.0);
  float sinT2 = ((1.0 - (c * c)) / (n * n));
  float cosT = sqrt(max((1.0 - sinT2), 0.0));
  float _lc0 = (n * cosT);
  float rs = ((c - _lc0) / (c + _lc0));
  float _lc1 = (n * c);
  float rp = ((_lc1 - cosT) / (_lc1 + cosT));
  return (0.5 * ((rs * rs) + (rp * rp)));
}

float henyeyGreenstein(float cosine, float g) {
  float _cse0 = (g * g);
  return ((1.0 - _cse0) / ((4.0 * optics_PI) * pow(((1.0 + _cse0) - ((2.0 * g) * cosine)), 1.5)));
}

float waterPhase(float cosine) {
  return ((3.0 / (16.0 * optics_PI)) * (1.0 + (cosine * cosine)));
}

vec3 deepReflectance() {
  return ((O.backscatter * O.reflectanceFactor) / max((O.attenuation - O.backscatter), vec3(0.0001, 0.0001, 0.0001)));
}

vec3 display(vec3 radiance, float exposure) {
  vec3 _i7a0 = ((radiance / O.white) * exposure);
  mat3 _i7_toRec2020 = mat3(vec3(0.6274, 0.0691, 0.0164), vec3(0.3293, 0.9195, 0.088), vec3(0.0433, 0.0113, 0.8956));
  mat3 _i7_toSrgb = mat3(vec3(1.6605, -0.1246, -0.0182), vec3(-0.5876, 1.1329, -0.1006), vec3(-0.0728, -0.0083, 1.1187));
  mat3 _i7_inset = mat3(vec3(0.856627153315983, 0.137318972929847, 0.11189821299995), vec3(0.0951212405381588, 0.761241990602591, 0.0767994186031903), vec3(0.0482516061458583, 0.101439036467562, 0.811302368396859));
  mat3 _i7_outset = mat3(vec3(1.1271005818144368, -0.1413297634984383, -0.14132976349843826), vec3(-0.11060664309660323, 1.157823702216272, -0.11060664309660294), vec3(-0.016493938717834573, -0.016493938717834257, 1.2519364065950405));
  vec3 _i7_scene = (_i7_inset * (_i7_toRec2020 * _i7a0));
  vec3 _cse0 = vec3(0.0);
  vec3 _cse1 = vec3(1.0);
  vec3 _i7_encoded = clamp(((log2(max(_i7_scene, vec3(1e-10))) - vec3(-12.47393)) / 16.499999), _cse0, _cse1);
  vec3 _i7_x2 = (_i7_encoded * _i7_encoded);
  vec3 _i7_x4 = (_i7_x2 * _i7_x2);
  vec3 _i7_ret = ((((((((_i7_x4 * _i7_x2) * 15.5) - ((_i7_x4 * _i7_encoded) * 40.14)) + (_i7_x4 * 31.96)) - ((_i7_x2 * _i7_encoded) * 6.868)) + (_i7_x2 * 0.4298)) + (_i7_encoded * 0.1191)) - vec3(0.00232));
  vec3 _i7_gray = vec3(dot(_i7_ret, vec3(0.2126, 0.7152, 0.0722)));
  vec3 _i7_curved = (_i7_outset * (_i7_gray + ((_i7_ret - _i7_gray) * AGX_SATURATION)));
  vec3 _i7_linear = (_i7_toSrgb * pow(max(_i7_curved, _cse0), vec3(2.2)));
  vec3 _i7_a0 = clamp(_i7_linear, _cse0, _cse1);
  vec3 _i7_low = (_i7_a0 * 12.92);
  vec3 _i7_high = ((1.055 * pow(_i7_a0, vec3(0.4166666666666667))) - 0.055);
  vec3 _i7_ret_ = mix(_i7_high, _i7_low, lessThanEqual(_i7_a0, vec3(0.0031308)));
  return _i7_ret_;
}

uint hash32(uint x) {
  uint a = ((x ^ (x >> 16u)) * 2246822519u);
  uint b = ((a ^ (a >> 13u)) * 3266489917u);
  return (b ^ (b >> 16u));
}

float unitOf(uint h) {
  return ((float((h >> 8u)) + 0.5) * 5.960464477539063e-8);
}

uint cellHash(ivec2 p) {
  return hash32(((uint(p.x) * 2654435761u) + hash32(uint(p.y))));
}

vec2 gradient(ivec2 p) {
  float a = (unitOf(cellHash(p)) * TAU);
  return vec2(cos(a), sin(a));
}

float gnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = (p - i);
  vec2 u = (((f * f) * f) * ((f * ((f * 6.0) - 15.0)) + 10.0));
  ivec2 c = _f2i(i);
  float a = dot(gradient(c), f);
  float b = dot(gradient((c + ivec2(1, 0))), (f - vec2(1.0, 0.0)));
  float d = dot(gradient((c + ivec2(0, 1))), (f - vec2(0.0, 1.0)));
  float e = dot(gradient((c + ivec2(1, 1))), (f - vec2(1.0, 1.0)));
  return (mix(mix(a, b, u.x), mix(d, e, u.x), u.y) * 1.41421356);
}

float fbm(vec2 p, int octaves) {
  vec2 _licm0 = vec2(17.3, 9.1);
  float sum = 0.0;
  float amp = 0.5;
  vec2 q = p;
  for (int o = 0; (o < octaves); o = (o + 1)) {
    sum += (amp * gnoise(q));
    q = ((q * 2.0) + _licm0);
    amp *= 0.5;
  }
  return sum;
}

float wnoise(vec2 p) {
  return textureLod(noiseTex, (p * 0.0078125), 0.0).x;
}

float waveFactor(float depth) {
  float _i8_x = (sqrt(clamp((depth / V.shoalDepth), 0.0, 1.0)) * 31.0);
  uint _i8_i = _f2u(min(floor(_i8_x), 30.0));
  float _i8_f = (_i8_x - float(_i8_i));
  uint _lc0 = (_i8_i + 1u);
  vec2 _i8ret = vec2(mix(V.shoal[_i8_i], V.shoal[_lc0], _i8_f), 0.0);
  return _i8ret.x;
}

float surfFactor(float offshore) {
  return clamp((1.0 - (offshore / V.surfWidth)), 0.0, 1.0);
}

float surfPhase(vec2 p, float offshore) {
  return (((V.time + ((1.5 * pow(offshore, 0.6666666666666666)) / sqrt((GRAVITY * V.deanA)))) / (0.5 * V.swashPeriod)) + (0.07 * ((1.7 * sin(((p.x / 47.0) + (1.3 * sin((p.y / 61.0)))))) + (1.1 * sin(((p.y / 38.0) + 0.6))))));
}

float waveSize(int k) {
  float u = unitOf(hash32(((uint(k) * 2654435761u) + 1481765933u)));
  return clamp(sqrt((-log(u))), 0.45, 1.75);
}

vec2 swashState(vec2 p, float offshore) {
  float theta = surfPhase(p, offshore);
  float _gv0 = floor(theta);
  int k = _f2i(_gv0);
  float u = (theta - _gv0);
  float x = mix(((u - UPRUSH) / (1.0 - UPRUSH)), (1.0 - (u / UPRUSH)), (u < UPRUSH));
  float run = (1.0 - (x * x));
  float reach = clamp((1.0 - (offshore / (0.3 * V.surfWidth))), 0.0, 1.0);
  float level = ((V.setup * surfFactor(offshore)) + ((V.swash * ((run * clamp((0.45 + (0.6 * waveSize(k))), 0.65, 1.1)) - 0.5)) * reach));
  return vec2(level, u);
}

float breakerRatio(float height, float depth) {
  float period = (0.5 * V.swashPeriod);
  float ks = clamp(pow((((GRAVITY * period) * period) / (((16.0 * shore_PI) * shore_PI) * depth)), 0.25), 0.9, 1.8);
  return ((height * ks) / (BREAKER_INDEX * depth));
}

Surf surfWaves(vec2 p, vec4 t) {
  float offshore = max((-t.z), 0.0);
  float _cse0 = (-t.x);
  float depth = max((_cse0 + (V.setup * surfFactor(offshore))), 0.05);
  float weight = ((((1.0 - _smoothstep_f32((0.75 * V.surfWidth), (1.3 * V.surfWidth), offshore)) * smoothstep(1.0, 10.0, offshore)) * (1.0 - smoothstep(3.5, 6.0, depth))) * step(0.02, _cse0));
  if ((weight <= 0.0)) {
    vec2 _cse1 = vec2(0.0, 0.0);
    return Surf(0.0, _cse1, 0.0, 0.0, 0.0, 0.0, _cse1, 0.0, 0.0, _cse1, 0.0, _cse1);
  }
  vec2 _cse2 = vec2(6.0, 0.0);
  float gx = (terrainSample((p + _cse2)).z - terrainSample((p - _cse2)).z);
  vec2 _cse3 = vec2(0.0, 6.0);
  float gz = (terrainSample((p + _cse3)).z - terrainSample((p - _cse3)).z);
  vec2 _lc0 = vec2(gx, gz);
  vec2 sea = ((-_lc0) / max(length(_lc0), 0.001));
  float period = (0.5 * V.swashPeriod);
  float theta = ((surfPhase(p, offshore) + (0.04 * wnoise((p / 17.0)))) + (0.025 * wnoise((p / 4.5))));
  float _gv0 = floor((theta + 0.5));
  int k = _f2i(_gv0);
  float u = (theta - _gv0);
  vec2 _i9_seed = vec2((float(_irem(k, 97)) * 5.17), (float(_irem(k, 89)) * 1.93));
  vec2 _cse4 = (p / 29.0);
  float _i9_along = ((1.0 + (0.5 * wnoise((_cse4 + _i9_seed)))) + (0.3 * wnoise(((p / 8.5) + _i9_seed.yx))));
  float _cse5 = (V.hs / 1.41421356);
  float _i9ret = ((_cse5 * waveSize(k)) * _i9_along);
  float ratio = breakerRatio(_i9ret, depth);
  float broken = smoothstep(0.95, 1.15, ratio);
  float amplitude = (min((ratio * BREAKER_INDEX), mix(BREAKER_INDEX, BORE_INDEX, broken)) * depth);
  float steep = smoothstep(0.75, 1.05, ratio);
  float front = mix(0.19, 0.06, steep);
  float back = mix(0.18, 0.24, steep);
  bool _gv1 = (u < 0.0);
  float width = mix(back, front, _gv1);
  float _gv2 = (-(u * u));
  float _gv3 = (width * width);
  float shape = exp((_gv2 / _gv3));
  float level = (amplitude * (shape - (0.886 * (front + back))));
  float _gv4 = (period * sqrt((GRAVITY * max(depth, 0.2))));
  float rise = (((amplitude * shape) * ((-2.0 * u) / _gv3)) / _gv4);
  float dense = ((broken * exp((_gv2 / ((2.6 * front) * front)))) * float(_gv1));
  float trace = dense;
  for (int j = 0; (j < 2); j = (j + 1)) {
    float age = ((u + float(j)) * period);
    if ((age >= 0.0)) {
      float b = broken;
      if ((j > 0)) {
        int _lc1 = (k - j);
        float old = ((_cse5 * waveSize(_lc1)) * (1.0 + (0.5 * wnoise((_cse4 + vec2((float(_irem(_lc1, 97)) * 5.17), (float(_irem(_lc1, 89)) * 1.93)))))));
        b = smoothstep(0.95, 1.15, breakerRatio(old, depth));
      }
      float _gv5 = (-age);
      dense = max(dense, (b * exp((_gv5 / SURF_ACTIVE))));
      trace = max(trace, ((0.8 * b) * exp((_gv5 / SURF_RESIDUAL))));
    }
  }
  float phase = (theta - floor(theta));
  return Surf((level * weight), ((sea * clamp(rise, -0.7, 0.7)) * weight), (dense * weight), (trace * weight), weight, ((shape * weight) * smoothstep(0.15, 0.6, amplitude)), ((sea * ((FOAM_ADVANCE * period) * phase)) * weight), u, (amplitude * weight), vec2(front, back), _gv4, sea);
}

vec2 _flow56_shared(float _flow54_input, float _flow55_input) {
  return max(vec2((_flow54_input * _flow55_input), (_flow54_input * (1.0 - _flow55_input))), vec2(0.00002, 0.00002));
}

SlopeFrame slopeFrame(vec3 normal, float windAngle, float mss, float upwindShare) {
  vec3 wind = vec3(cos(windAngle), 0.0, sin(windAngle));
  vec3 along = normalize((wind - (normal * dot(wind, normal))));
  vec3 across = cross(normal, along);
  vec2 variance = _flow56_shared(mss, upwindShare);
  return SlopeFrame(normal, along, across, variance);
}

float directionVariance(SlopeFrame f, vec3 d) {
  float x = dot(d, f.along);
  float y = dot(d, f.across);
  float _lc0 = (x * x);
  float _lc1 = (y * y);
  return ((((_lc0 * f.variance.x) + (_lc1 * f.variance.y)) + (1e-9 * f.variance.x)) / ((_lc0 + _lc1) + 1e-9));
}

float erfcPositive(float x) {
  return ((2.0 * exp(((-x) * x))) / ((2.319 * x) + sqrt((4.0 + ((1.52 * x) * x)))));
}

float smithLambda(float cosine, float variance) {
  float c = clamp(cosine, 0.001, 0.9999);
  float a = (c / sqrt((((1.0 - (c * c)) * 2.0) * variance)));
  float _cse0 = sqrt(glitter_PI);
  return max(((exp(((-a) * a)) - ((a * _cse0) * erfcPositive(a))) / ((2.0 * a) * _cse0)), 0.0);
}

float _flow61_shared(float _flow57_input, float _flow58_input, float _flow59_input, float _flow60_input) {
  return (exp((-0.5 * (((_flow57_input * _flow57_input) / _flow58_input) + ((_flow59_input * _flow59_input) / _flow60_input)))) / ((2.0 * glitter_PI) * sqrt((_flow58_input * _flow60_input))));
}

float _flow68_shared(float _flow62_input, float _flow63_input, float _flow64_input, float _flow65_input, float _flow66_input, float _flow67_input) {
  return (((_flow62_input * _flow63_input) * step(0.0, _flow64_input)) / ((((((4.0 * _flow65_input) * _flow65_input) * _flow65_input) * _flow65_input) * _flow66_input) * _flow67_input));
}

float sunGlitter(SlopeFrame f, vec3 toEye, vec3 sun, float index) {
  vec3 h = normalize((sun + toEye));
  float hz = max(dot(h, f.normal), 0.05);
  float sx = (dot(h, f.along) / hz);
  float sy = (dot(h, f.across) / hz);
  float density = _flow61_shared(sx, f.variance.x, sy, f.variance.y);
  float cosView = max(dot(toEye, f.normal), 0.01);
  float cosSun = dot(sun, f.normal);
  float masking = ((1.0 + smithLambda(cosView, directionVariance(f, toEye))) + smithLambda(cosSun, directionVariance(f, sun)));
  return _flow68_shared(fresnel(dot(h, toEye), index), density, cosSun, hz, cosView, masking);
}

vec3 meanSky(SlopeFrame f, vec3 toEye) {
  vec3 _licm0 = f.normal;
  vec3 _licm1 = f.along;
  vec3 _licm2 = f.across;
  vec2 deviation = sqrt(f.variance);
  vec3 _cse0 = (-toEye);
  vec3 mirror = reflect(_cse0, _licm0);
  vec3 sum = vec3(0.0, 0.0, 0.0);
  float total = 0.0;
  for (int k = 0; (k < 5); k = (k + 1)) {
    float side = mix(-1.7320508, 1.7320508, ((k & 1) == 1));
    vec2 glitter_slope = (vec2(mix(0.0, side, ((k == 1) || (k == 2))), mix(0.0, side, (k > 2))) * deviation);
    vec3 facet = normalize(((_licm0 + (_licm1 * glitter_slope.x)) + (_licm2 * glitter_slope.y)));
    float seen = (max(dot(facet, toEye), 0.0) / max(dot(facet, _licm0), 0.05));
    float weight = (mix(0.16666666666666666, 0.3333333333333333, (k == 0)) * seen);
    vec3 r = reflect(_cse0, facet);
    sum += (skyRadiance(vec3(r.x, abs(r.y), r.z)) * weight);
    total += weight;
  }
  vec3 fallback = skyRadiance(vec3(mirror.x, abs(mirror.y), mirror.z));
  return mix(fallback, (sum / max(total, 0.000001)), bvec3((total > 0.000001)));
}

float sunShadow(vec3 world, int steps, float growth) {
  vec2 _licm0 = world.xz;
  float _licm1 = world.y;
  vec3 sun = V.sunDir;
  float flat_ = length(sun.xz);
  float _gv0 = max(flat_, 0.0001);
  vec2 dir = (sun.xz / _gv0);
  float rise = (sun.y / _gv0);
  float lit = 1.0;
  float reach = (M.cell * 1.5);
  for (int i = 0; (i < steps); i = (i + 1)) {
    float h = terrainSample((_licm0 + (dir * reach))).x;
    float ray = (_licm1 + (rise * reach));
    lit = min(lit, clamp(((((ray - h) / reach) * 12.0) + 0.5), 0.0, 1.0));
    reach *= growth;
  }
  return lit;
}

vec2 slopeAt(vec2 p, float amplitude, float depth) {
  Cascade[3] _licm0 = V.cascades;
  float _licm1 = (-depth);
  vec2 sum = vec2(0.0, 0.0);
  for (uint c = 0u; (c < 3u); c = (c + 1u)) {
    float _gv0 = _licm0[c].length;
    float sharp = exp((_licm1 / (0.15 * _gv0)));
    sum += (textureLod(slope, vec3((p / _gv0), float(c)), 0.0).xy * sharp);
  }
  return (sum * amplitude);
}

vec2 bedOffset(vec2 surface, float depth, float amplitude) {
  vec2 s = slopeAt(surface, amplitude, depth);
  vec3 r = refract((-V.sunDir), normalize(vec3((-s.x), 1.0, (-s.y))), (1.0 / O.index));
  return (surface + ((r.xz / max((-r.y), 0.05)) * depth));
}

float multipleOf(float tau, float omega, float muS, float muV) {
  float x = ((0.5 + (sqrt(clamp((tau / TAU_MAX), 0.0, 1.0)) * 31.0)) * 0.03125);
  float row = (0.5 + ((1.0 - sqrt((1.0 - clamp((omega / OMEGA_MAX), 0.0, 1.0)))) * 15.0));
  float _cse0 = (1.0 - MU_MIN);
  float s = (clamp(((muS - MU_MIN) / _cse0), 0.0, 1.0) * 3.0);
  float low = min(floor(s), 2.0);
  vec4 a = textureLod(slabLut, vec2(x, (((low * 16.0) + row) * 0.015625)), 0.0);
  vec4 b = textureLod(slabLut, vec2(x, ((((low + 1.0) * 16.0) + row) * 0.015625)), 0.0);
  float v = (clamp(((muV - MU_MIN) / _cse0), 0.0, 1.0) * 3.0);
  vec4 weight = max((vec4(1.0) - abs((vec4(0.0, 1.0, 2.0, 3.0) - vec4(v)))), vec4(0.0));
  return dot(mix(a, b, (s - low)), weight);
}

vec3 slabThrough(float thickness, float muS, float muV, float cosine) {
  vec3 c = (max((O.attenuation - O.backscatter), vec3(0.0001, 0.0001, 0.0001)) + O.scattering);
  vec3 tau = (c * thickness);
  vec3 omega = (O.scattering / c);
  float k = ((1.0 / muS) - (1.0 / muV));
  vec3 inside = mix(((vec3(1.0) - exp(((-k) * tau))) / k), tau, bvec3((abs(k) < 0.001)));
  float _i14_particle = ((TT_ALPHA * henyeyGreenstein(cosine, TT_FORWARD)) + ((1.0 - TT_ALPHA) * henyeyGreenstein(cosine, TT_BACK)));
  vec3 _i14ret = (((O.scattering - O.particleScattering) * waterPhase(cosine)) + (O.particleScattering * _i14_particle));
  vec3 single = ((((_i14ret / c) * exp(((-tau) / muV))) * inside) / (muS * muV));
  vec3 multiple = vec3(multipleOf(tau.x, omega.x, muS, muV), multipleOf(tau.y, omega.y, muS, muV), multipleOf(tau.z, omega.z, muS, muV));
  return (single + multiple);
}

Surf noSurf() {
  vec2 _cse0 = vec2(0.0, 0.0);
  return Surf(0.0, _cse0, 0.0, 0.0, 0.0, 0.0, _cse0, 0.0, 0.0, _cse0, 0.0, _cse0);
}

float keep(uint c, float spacing) {
  float k = (1.0 - _smoothstep_f32((0.5 * V.cascades[c].shortWave), (0.5 * V.cascades[c].longWave), spacing));
  return max(k, V.fadeOff);
}

vec2 cellular(vec2 p) {
  vec2 _licm0 = vec2(0.15, 0.15);
  vec2 base = floor((p - vec2(0.5, 0.5)));
  vec2 f = (p - base);
  float nearest = 8.0;
  float second = 8.0;
  for (int j = 0; (j <= 1); j = (j + 1)) {
    for (int i = 0; (i <= 1); i = (i + 1)) {
      uint h = cellHash((_f2i(base) + ivec2(i, j)));
      vec2 site = ((vec2(float(i), float(j)) + _licm0) + (0.7 * vec2(unitOf(h), unitOf(hash32((h ^ 1757159915u))))));
      float d = distance(site, f);
      second = mix(second, mix(d, nearest, (d < nearest)), (d < second));
      nearest = min(nearest, d);
    }
  }
  return vec2(nearest, second);
}

vec2 foamNoise(vec2 p, float footprint) {
  float sum = 0.0;
  float kept = 0.0;
  float size = 1.6;
  float amplitude = 0.5;
  for (int o = 0; (o < 5); o = (o + 1)) {
    float see = (1.0 - smoothstep(0.25, 0.7, (footprint / size)));
    if ((see > 0.0)) {
      float _lc0 = float(o);
      sum += ((amplitude * see) * wnoise(((p / size) + vec2((_lc0 * 5.3), (_lc0 * 2.9)))));
    }
    kept += (((amplitude * amplitude) * see) * see);
    size *= 0.47;
    amplitude *= 0.68;
  }
  float gain = (9.5 * sqrt((0.461 / max(kept, 0.002))));
  return vec2((1.0 / (1.0 + exp(((-gain) * sum)))), (1.0 - (kept / 0.461)));
}

FoamLayer foamPatch(vec2 p, float share, float footprint, float soft) {
  vec2 n = foamNoise(p, footprint);
  float depth = (n.x - (1.0 - share));
  float inside = (_smoothstep_f32((-soft), soft, depth) * clamp((share / max(soft, 0.001)), 0.0, 1.0));
  float thick = clamp(((depth * 3.0) + 0.2), 0.0, 1.0);
  return FoamLayer(mix(inside, share, n.y), mix(thick, 0.45, n.y));
}

Foam foamLook(vec2 label, float active_1, float residual, float footprint) {
  float raw = clamp(max(active_1, residual), 0.0, 1.0);
  float amount = (raw * _smoothstep_f32((0.5 * FOAM_TRACE), FOAM_TRACE, raw));
  float age = smoothstep(0.2, 0.8, (1.0 - ((1.8 * active_1) / max(residual, 0.001))));
  if ((amount <= 0.0)) {
    return Foam(0.0, 0.0, age, 0.0, 0.0);
  }
  vec2 wind = vec2(cos(V.windAngle), sin(V.windAngle));
  vec2 plain = vec2(dot(label, wind), dot(label, vec2((-wind.y), wind.x)));
  vec2 _lc0 = (plain / 2.7);
  vec2 bend = (0.45 * vec2(wnoise(_lc0), wnoise((_lc0 + vec2(5.3, 1.9)))));
  float seeCurl = (1.0 - smoothstep(0.2, 0.8, (footprint / 0.63)));
  vec2 curl = vec2(0.0, 0.0);
  if ((seeCurl > 0.0)) {
    vec2 _lc1 = (plain / 0.63);
    curl = ((0.14 * seeCurl) * vec2(wnoise((_lc1 + vec2(8.1, 3.3))), wnoise((_lc1 + vec2(1.4, 6.8)))));
  }
  vec2 q = ((plain + bend) + curl);
  float seeBroken = (1.0 - smoothstep(0.2, 0.8, (footprint / 0.8)));
  float broken = 0.0;
  if ((seeBroken > 0.0)) {
    broken = (((0.55 * wnoise(((q / 0.8) + vec2(6.1, 2.2)))) + (0.35 * wnoise(((q / 0.29) + vec2(2.7, 7.4))))) * seeBroken);
  }
  float share = clamp((min(amount, 0.8) + (broken * min(amount, 0.55))), 0.0, 0.9);
  float seeFine = (1.0 - smoothstep(0.2, 0.8, (footprint / 0.11)));
  vec2 fine = vec2(0.5, 1.0);
  if ((seeFine > 0.0)) {
    fine = cellular(((q / 0.11) + vec2(1.7, 5.1)));
  }
  float wall = (1.0 - smoothstep(0.03, 0.4, (fine.y - fine.x)));
  float lace = mix(0.62, (0.25 + (0.75 * wall)), seeFine);
  float freshCover = 0.0;
  float freshThick = 0.0;
  if ((age < 0.99)) {
    FoamLayer young = foamPatch((q * vec2(1.35, 0.8)), share, footprint, 0.09);
    freshCover = (young.cover * mix(lace, 1.0, young.thick));
    freshThick = young.thick;
  }
  float oldCover = 0.0;
  float oldThick = 0.0;
  if ((age > 0.01)) {
    float seeCell = (1.0 - smoothstep(0.2, 0.8, (footprint / 0.34)));
    float holes = 0.6;
    if ((seeCell > 0.0)) {
      vec2 cell = cellular(((q / 0.34) + vec2(7.3, 2.9)));
      float open = smoothstep(-0.35, 0.35, wnoise(((q / 0.9) + vec2(2.2, 7.7))));
      holes = mix(0.6, (1.0 - ((0.45 + (0.65 * open)) * smoothstep(0.05, 0.5, (cell.y - cell.x)))), seeCell);
    }
    FoamLayer worn = foamPatch(((q * vec2(0.7, 1.2)) + vec2(31.7, 11.3)), share, footprint, 0.16);
    float speckle = mix(0.7, (0.3 + (0.9 * wall)), seeFine);
    oldCover = ((worn.cover * holes) * mix(speckle, 1.0, (0.5 * worn.thick)));
    oldThick = (0.65 * worn.thick);
  }
  float cover = mix(freshCover, oldCover, age);
  float thick = mix(freshThick, oldThick, age);
  float cloud = (wnoise(((q / 1.7) + vec2(3.7, 8.2))) + (0.5 * wnoise(((q / 0.8) + vec2(1.1, 4.6)))));
  float under = ((smoothstep(-0.3, 0.4, (((0.8 * cloud) + share) - 0.7)) * clamp((share * 1.6), 0.0, 1.0)) * (1.0 - (0.65 * age)));
  float seeLump = (1.0 - smoothstep(0.2, 0.8, (footprint / 0.31)));
  float lumps = (((1.0 - smoothstep(0.0, 0.9, fine.x)) * 0.02) * seeFine);
  if ((seeLump > 0.0)) {
    lumps += ((0.025 * wnoise((q / 0.31))) * seeLump);
  }
  return Foam(cover, thick, age, under, (((0.09 * thick) + lumps) * clamp((cover * 2.0), 0.0, 1.0)));
}

float bedReach(vec3 from, vec3 dir) {
  float down = max((-dir.y), 0.05);
  float reach = (max((from.y - terrainSample(from.xz).x), 0.0) / down);
  for (int i = 0; (i < 8); i = (i + 1)) {
    vec3 p = (from + (dir * reach));
    float miss = (p.y - terrainSample(p.xz).x);
    if ((abs(miss) < ((0.002 * reach) + 0.005))) {
      break;
    }
    reach = clamp((reach + ((0.6 * miss) / down)), 0.0, 1000.0);
  }
  return reach;
}

float longWaves(vec2 label, float amplitude, float footprint) {
  float height_1 = ((textureLod(disp, vec3((label / V.cascades[0u].length), float(0u)), 0.0).y * amplitude) * keep(0u, footprint));
  float height_2 = (height_1 + ((textureLod(disp, vec3((label / V.cascades[1u].length), float(1u)), 0.0).y * amplitude) * keep(1u, footprint)));
  return height_2;
}

float _flow73_shared(float _flow69_input, float _flow70_input, float _flow71_input, float _flow72_input) {
  return (_flow69_input + ((_flow70_input - _flow69_input) * clamp(((-_flow71_input) / max((_flow72_input - _flow71_input), 0.0001)), 0.0, 1.0)));
}

vec3 seaChord(vec2 label, vec2 along, float amplitude, float footprint) {
  vec2 _licm0 = vec2(0.0, 0.0);
  float _licm1 = V.cascades[0u].length;
  float _licm2 = keep(0u, footprint);
  float _licm3 = V.cascades[1u].length;
  float _licm4 = keep(1u, footprint);
  float level = (longWaves(label, amplitude, footprint) - CHORD_DEPTH);
  float before = 0.0;
  float under = (-CHORD_DEPTH);
  float t = 0.35;
  for (int i = 0; (i < 6); i = (i + 1)) {
    float above = (level - longWaves((label + (along * t)), amplitude, footprint));
    if ((above > 0.0)) {
      float reach = _flow73_shared(before, t, under, above);
      vec2 at = (label + (along * reach));
      vec2 tilt_1 = (_licm0 + ((textureLod(slope, vec3((at / _licm1), float(0u)), 0.0).xy * amplitude) * _licm2));
      vec2 tilt_2 = (tilt_1 + ((textureLod(slope, vec3((at / _licm3), float(1u)), 0.0).xy * amplitude) * _licm4));
      return vec3(reach, tilt_2.x, tilt_2.y);
    }
    before = t;
    under = above;
    t *= 1.85;
  }
  return vec3(-1.0, 0.0, 0.0);
}

vec3 surfChord(Surf surf, vec2 along) {
  float _licm0 = surf.phase;
  float _licm1 = surf.widths.x;
  float _licm2 = surf.widths.y;
  float _licm3 = surf.amplitude;
  vec2 _licm4 = surf.seaward;
  float here = (_licm0 / mix(_licm2, _licm1, (_licm0 < 0.0)));
  float level = ((_licm3 * exp(((-here) * here))) - CHORD_DEPTH);
  float _cse0 = max(surf.run, 0.1);
  float toSea = (dot(along, _licm4) / _cse0);
  float before = 0.0;
  float under = (-CHORD_DEPTH);
  float t = 0.2;
  for (int i = 0; (i < 6); i = (i + 1)) {
    float u = (_licm0 + (toSea * t));
    float width = mix(_licm2, _licm1, (u < 0.0));
    float _gv0 = (width * width);
    float shape = (_licm3 * exp(((-(u * u)) / _gv0)));
    float above = (level - shape);
    if ((above > 0.0)) {
      float reach = _flow73_shared(before, t, under, above);
      float rise = ((shape * ((-2.0 * u) / _gv0)) / _cse0);
      vec2 tilt = (_licm4 * clamp(rise, -1.0, 1.0));
      return vec3(reach, tilt.x, tilt.y);
    }
    before = t;
    under = above;
    t *= 1.85;
  }
  return vec3(-1.0, 0.0, 0.0);
}

vec2 rippleSlope(vec2 ground, vec2 longAxis, float scale, float turn) {
  float _licm0 = V.cascades[2].length;
  float c = cos(turn);
  float s = sin(turn);
  vec2 sum = vec2(0.0, 0.0);
  float _cse0 = float(ANISOTROPY);
  for (int k = 0; (k < ANISOTROPY); k = (k + 1)) {
    vec2 at = (ground + (longAxis * (((float(k) + 0.5) / _cse0) - 0.5)));
    vec2 turned = (vec2(((c * at.x) + (s * at.y)), ((c * at.y) - (s * at.x))) * scale);
    sum += textureLod(slope, vec3((turned / _licm0), float(2)), 0.0).xy;
  }
  sum /= _cse0;
  return vec2(((c * sum.x) - (s * sum.y)), ((s * sum.x) + (c * sum.y)));
}

float _flow27_fused(vec3 _flow0_input, float _flow1_input, float _flow2_input, float _flow3_input, vec3 _flow12_input, vec3 _flow13_input, float _flow14_input) {
  vec3 _flow4_local = vec3(cos(_flow1_input), 0.0, sin(_flow1_input));
  vec3 _flow5_local = normalize((_flow4_local - (_flow0_input * dot(_flow4_local, _flow0_input))));
  vec3 _flow6_local = cross(_flow0_input, _flow5_local);
  vec2 _flow7_local = _flow56_shared(_flow2_input, _flow3_input);
  vec3 _flow15_local = normalize((_flow13_input + _flow12_input));
  float _flow16_local = max(dot(_flow15_local, _flow0_input), 0.05);
  float _flow17_local = (dot(_flow15_local, _flow5_local) / _flow16_local);
  float _flow18_local = (dot(_flow15_local, _flow6_local) / _flow16_local);
  float _flow19_local = _flow61_shared(_flow17_local, _flow7_local.x, _flow18_local, _flow7_local.y);
  float _flow20_local = max(dot(_flow12_input, _flow0_input), 0.01);
  float _flow21_local = dot(_flow13_input, _flow0_input);
  SlopeFrame _lc0 = SlopeFrame(_flow0_input, _flow5_local, _flow6_local, _flow7_local);
  float _flow22_local = ((1.0 + smithLambda(_flow20_local, directionVariance(_lc0, _flow12_input))) + smithLambda(_flow21_local, directionVariance(_lc0, _flow13_input)));
  return _flow68_shared(fresnel(dot(_flow15_local, _flow12_input), _flow14_input), _flow19_local, _flow21_local, _flow16_local, _flow20_local, _flow22_local);
}

float _flow49_fused(vec3 _flow32_input, float _flow33_input, float _flow34_input, float _flow35_input, vec3 _flow44_input) {
  vec3 _flow36_local = vec3(cos(_flow33_input), 0.0, sin(_flow33_input));
  vec3 _flow37_local = normalize((_flow36_local - (_flow32_input * dot(_flow36_local, _flow32_input))));
  vec3 _flow38_local = cross(_flow32_input, _flow37_local);
  vec2 _flow39_local = _flow56_shared(_flow34_input, _flow35_input);
  float _flow45_local = dot(_flow44_input, _flow37_local);
  float _flow46_local = dot(_flow44_input, _flow38_local);
  float _lc0 = (_flow45_local * _flow45_local);
  float _lc1 = (_flow46_local * _flow46_local);
  return ((((_lc0 * _flow39_local.x) + (_lc1 * _flow39_local.y)) + (1e-9 * _flow39_local.x)) / ((_lc0 + _lc1) + 1e-9));
}
in vec2 ground;
in vec3 world;
in float amplitude;
layout(location = 0) out vec4 _ret;

vec4 fs_impl(WaterVarying w) {
  Cascade[3] _licm0 = V.cascades;
  float _licm1 = V.fadeOff;
  vec4 _licm2 = vec4(0.0, 0.0, 0.0, 0.0);
  uint _cse26 = _f2u(V.skip);
  bool _licm3 = ((_cse26 & 1u) != 0u);
  vec2 _licm4 = w.ground;
  float _licm5 = w.amplitude;
  vec2 gx = dFdx(_licm4);
  vec2 gy = dFdy(_licm4);
  float _gv0 = length(gx);
  float _gv1 = length(gy);
  float footprint = max(_gv0, _gv1);
  vec2 longAxis = mix(gy, gx, bvec2((_gv0 > _gv1)));
  float _cse0 = float(ANISOTROPY);
  float narrow = max(min(_gv0, _gv1), (footprint / _cse0));
  vec2 _cse1 = vec2(0.0, 0.0);
  vec2 labelSlope = _cse1;
  vec3 _cse2 = vec3(0.0, 0.0, 0.0);
  vec3 stretch = _cse2;
  bool _cse3 = (V.debug == 23.0);
  float hidden = mix(O.subgridSlope, 0.0, _cse3);
  for (uint c = 0u; (c < 3u); c = (c + 1u)) {
    float _gv19 = _licm0[c].length;
    float texel = (_gv19 * 0.00390625);
    float seen = max((1.0 - smoothstep(0.6, 1.6, (narrow / texel))), _licm1);
    vec4 sl = _licm2;
    float fold = 0.0;
    int _sel2;
    if (_licm3) {
      _sel2 = 1;
    } else {
      _sel2 = _f2i(clamp(ceil(((footprint / narrow) - 0.25)), 1.0, _cse0));
    }
    int taps = _sel2;
    for (int k = 0; (k < taps); k = (k + 1)) {
      vec2 at = (_licm4 + (longAxis * (((float(k) + 0.5) / float(taps)) - 0.5)));
      vec2 uv = (at / _gv19);
      sl += textureLod(slope, vec3(uv, float(c)), 0.0);
      fold += textureLod(disp, vec3(uv, float(c)), 0.0).w;
    }
    float _gv20 = float(taps);
    sl /= _gv20;
    labelSlope += (sl.xy * seen);
    stretch += (vec3(sl.z, sl.w, (fold / _gv20)) * seen);
    hidden += ((((1.0 - seen) * _licm0[c].variance) * _licm5) * _licm5);
  }
  labelSlope *= _licm5;
  stretch *= _licm5;
  vec4 still = terrainSample(_licm4);
  Surf surf = noSurf();
  if ((((_cse26 & 128u) != 0u) == false)) {
    surf = surfWaves(_licm4, still);
  }
  float _cse27 = cos(V.windAngle);
  float _cse28 = sin(V.windAngle);
  vec2 _cse4 = vec2(_cse27, _cse28);
  float _gv34 = dot(_licm4, _cse4);
  vec2 _gv41 = vec2((-_cse28), _cse27);
  float _gv43 = dot(_licm4, _gv41);
  vec2 gustAt = vec2((_gv34 / 37.0), (_gv43 / 13.0));
  float gust = clamp(((1.0 + (1.4 * wnoise((gustAt - vec2((V.time * 0.12), 0.0))))) + (0.7 * wnoise(((gustAt * 3.1) + vec2(4.1, 9.2))))), 0.25, 1.9);
  float rippleTexel = (_licm0[2].length / (256.0 * RIPPLE_SCALE));
  float rippleSeen = ((1.0 - smoothstep(1.0, 3.5, (narrow / rippleTexel))) * mix(1.0, 0.0, _cse3));
  float rippleVariance = (RIPPLE_SHARE * O.subgridSlope);
  float rippleGain = (sqrt((((0.5 * rippleVariance) * gust) / max(_licm0[2].variance, 0.00001))) * rippleSeen);
  if ((((_cse26 & 2u) != 0u) == false)) {
    labelSlope += ((rippleSlope(_licm4, longAxis, RIPPLE_SCALE, 0.45) + rippleSlope((_licm4 + vec2(5.31, 2.77)), longAxis, (RIPPLE_SCALE * 0.47), -0.5)) * rippleGain);
  }
  hidden = max(((hidden + ((gust - 1.0) * rippleVariance)) - (((gust * rippleVariance) * rippleSeen) * rippleSeen)), 0.002);
  float _gv2 = (1.0 + stretch.x);
  float _gv3 = (1.0 + stretch.y);
  float area = max(((_gv2 * _gv3) - (stretch.z * stretch.z)), 0.25);
  vec2 slopes = ((vec2(((_gv3 * labelSlope.x) - (stretch.z * labelSlope.y)), ((_gv2 * labelSlope.y) - (stretch.z * labelSlope.x))) / area) + surf.slope);
  vec2 _cse5 = (_licm4 / 1.9);
  vec2 ragged = (1.2 * vec2(wnoise(_cse5), wnoise((_cse5 + vec2(4.2, 7.9)))));
  vec4 foamAt = texture(foam, ((_licm4 + ragged) / _licm0[0].length));
  vec3 toEye = normalize((V.camera - w.world));
  float range = distance(V.camera, w.world);
  vec3 resolved = normalize(vec3((-slopes.x), 1.0, (-slopes.y)));
  vec3 n = mix(resolved, reflect(resolved, toEye), bvec3((dot(resolved, toEye) < 0.0)));
  SlopeFrame frame = slopeFrame(n, V.windAngle, hidden, O.upwindShare);
  vec2 dx = dFdx(slopes);
  vec2 dy = dFdy(slopes);
  float _lc0 = dot(dx, _cse4);
  float _lc1 = dot(dy, _cse4);
  float _lc2 = dot(dx, _gv41);
  float _lc3 = dot(dy, _gv41);
  vec2 spread = (vec2(((_lc0 * _lc0) + (_lc1 * _lc1)), ((_lc2 * _lc2) + (_lc3 * _lc3))) / 12.0);
  frame.variance += mix(_cse1, min(spread, vec2(0.1, 0.1)), bvec2((V.debug == 28.0)));
  float _i12a0 = dot(n, toEye);
  float _i12a1 = sqrt(directionVariance(frame, toEye));
  float _i12a2 = O.index;
  float _lc4 = ((_i12a2 - 1.0) / (_i12a2 + 1.0));
  float _i12_r0 = (_lc4 * _lc4);
  float _i12_rise = pow(max((1.0 - clamp(_i12a0, 0.0, 1.0)), 0.0001), (5.0 * exp((-2.69 * _i12a1))));
  float _i12ret = (_i12_r0 + (((1.0 - _i12_r0) * _i12_rise) / (1.0 + (22.7 * pow(_i12a1, 1.5)))));
  vec3 sky = _cse2;
  if ((((_cse26 & 64u) != 0u) == false)) {
    sky = meanSky(frame, toEye);
  }
  vec3 sun = V.sunDir;
  float sunOn = mix(1.0, 0.0, (V.debug == 21.0));
  vec3 sparkle = (((V.sunIrradiance * sunGlitter(frame, toEye, sun, O.index)) * step(0.0, sun.y)) * sunOn);
  ivec2 px = _f2i(w.pos.xy);
  vec3 straight = texelFetch(sceneColor, px, int(0u)).rgb;
  float straightDepth = texelFetch(sceneDepth, px, int(0u)).x;
  vec3 straightBed = unproject(px, straightDepth);
  bool straightSky = (straightDepth > 0.99999);
  if ((V.debug == 40.0)) {
    return vec4(w.world, (1.0 + float(((straightSky == false) && (distance(straightBed, V.camera) < range)))));
  }
  if ((V.debug == 41.0)) {
    return vec4(_licm4, _licm5, range);
  }
  if ((V.debug == 42.0)) {
    return vec4(straightBed, straightDepth);
  }
  if ((V.debug == 43.0)) {
    return vec4(gx, gy);
  }
  bool _gv4 = (straightSky == false);
  bool nearer = (_gv4 && (distance(straightBed, V.camera) < range));
  float sheet = 0.0;
  float _cse29 = terrainSample(w.world.xz).x;
  float _cse6 = (w.world.y - _cse29);
  if ((_gv4 && (nearer || (_cse6 < 0.03)))) {
    sheet = max((swashState(straightBed.xz, max((-terrainSample(straightBed.xz).z), 0.0)).x - straightBed.y), 0.0);
  }
  float _gv42 = (-still.z);
  float _gv36 = max(_gv42, 0.0);
  vec2 _gv5 = swashState(_licm4, _gv36);
  float _gv6 = max(_cse6, sheet);
  float _gv7 = (1.0 - smoothstep(12.0, 30.0, _gv42));
  float _gv8 = step(-0.5, still.z);
  float _gv37 = (((1.0 - smoothstep(0.02, 0.16, _gv6)) * _gv7) * _gv8);
  float edgeFoam_h2 = _gv37;
  float _cse7 = smoothstep(-0.35, 0.3, wnoise(((_licm4 / 1.3) + vec2(2.0, 8.0))));
  edgeFoam_h2 = mix(edgeFoam_h2, (edgeFoam_h2 * _cse7), (edgeFoam_h2 > 0.0));
  float _gv38 = (1.0 - smoothstep(0.3, 0.55, _gv5.y));
  float _gv39 = exp(((((-max((_gv5.y - 0.35), 0.0)) * 0.5) * V.swashPeriod) / 3.53));
  float clump_h5 = 1.0;
  bool _cse8 = (((_cse26 & 2048u) != 0u) == false);
  vec2 _cse9 = vec2(3.3, 9.1);
  vec2 _cse10 = vec2(8.4, 2.6);
  bool _gv9 = ((surf.residual > 0.0) && _cse8);
  if (_gv9) {
    vec2 at_1_h6 = (_licm4 + surf.shift);
    clump_h5 = clamp(((1.0 + (1.6 * wnoise(((at_1_h6 / 3.5) + _cse9)))) + (1.1 * wnoise(((at_1_h6 / 9.0) + _cse10)))), 0.0, 1.8);
  }
  float _gv10 = (foamAt.x * V.foamScale);
  float active_h7 = max(_gv10, max((surf.active_ * clump_h5), (edgeFoam_h2 * _gv38)));
  float _gv11 = (foamAt.y * V.foamScale);
  float residual_h8 = max(_gv11, max((surf.residual * clump_h5), ((edgeFoam_h2 * 0.7) * _gv39)));
  float _gv12 = sqrt((footprint * narrow));
  Foam _cse11 = Foam(0.0, 0.0, 0.0, 0.0, 0.0);
  Foam froth_h10 = _cse11;
  bool _cse12 = (((_cse26 & 4u) != 0u) == false);
  if (_cse12) {
    froth_h10 = foamLook((_licm4 + surf.shift), active_h7, residual_h8, _gv12);
  }
  vec3 hoist_d_h11 = dFdx(w.world);
  vec3 hoist_d_h12 = dFdy(w.world);
  float hoist_d_h13 = dFdx(froth_h10.height);
  float hoist_d_h14 = dFdy(froth_h10.height);
  bool _cse13 = (V.debug == 34.0);
  bool _cse14 = (V.debug > 19.5);
  bool _cse15 = (V.debug == 29.0);
  if (((V.waterOff > 0.0) || (nearer && (sheet <= 0.0)))) {
    if (_cse13) {
      return vec4(-1.0, 0.0, 0.0, 1.0);
    }
    float there = mix(distance(straightBed, V.camera), 60000.0, straightSky);
    vec3 _sel3;
    if (_cse14) {
      _sel3 = straight;
    } else {
      _sel3 = display(straight, V.exposure);
    }
    return vec4(_sel3, mix(1.0, there, _cse15));
  }
  float _cse16 = (1.0 / O.index);
  vec3 _gv13 = (-toEye);
  vec3 inWater = refract(_gv13, n, _cse16);
  float reach = 1000.0;
  if ((((_cse26 & 16u) != 0u) == false)) {
    reach = bedReach(w.world, inWater);
  }
  bool open = ((inWater.y > -0.02) || (reach >= 999.0));
  float path = mix(reach, 1000.0, open);
  if ((V.debug == 44.0)) {
    return vec4(path, reach, _cse29, _gv5.x);
  }
  vec3 through = _cse2;
  vec3 _cse19 = vec3(0.0, 1.0, 0.0);
  vec3 _cse20 = (-V.sunDir);
  float _cse21 = (1.0 - fresnel(0.5, O.index));
  vec3 _cse30 = (-O.attenuation);
  if ((((open == false) && (reach < 200.0)) && (((_cse26 & 32u) != 0u) == false))) {
    vec3 hit = (w.world + (inWater * reach));
    vec3 _i17a0 = vec3(hit.x, terrainSample(hit.xz).x, hit.z);
    vec2 _i17_p = _i17a0.xz;
    vec4 _i17_s = terrainSample(_i17_p);
    float _i17_h = _i17a0.y;
    float _i17_a1 = M.cell;
    vec2 _lc5 = vec2(_i17_a1, 0.0);
    float _i17_hx = (terrainSample((_i17_p + _lc5)).x - terrainSample((_i17_p - _lc5)).x);
    vec2 _lc6 = vec2(0.0, _i17_a1);
    float _i17_hz = (terrainSample((_i17_p + _lc6)).x - terrainSample((_i17_p - _lc6)).x);
    vec3 _i17_ret = normalize(vec3((-_i17_hx), (2.0 * _i17_a1), (-_i17_hz)));
    float _i17_tangent = (sqrt(max((1.0 - (_i17_ret.y * _i17_ret.y)), 0.0)) / max(_i17_ret.y, 0.05));
    float _i17_patch = fbm((_i17_p / 23.0), 4);
    float _i17_level = swashState(_i17_p, max((-_i17_s.z), 0.0)).x;
    bool _i17_under = (true || ((_i17_h < _i17_level) && (V.waterOff == 0.0)));
    float _i17_depth = max((_i17_level - _i17_h), 0.0);
    float _gv21 = float(_i17_under);
    float _i17_seen = (1.0 - (_gv21 * smoothstep(DETAIL_FADE, DETAIL_GONE, _i17_depth)));
    float _gv40 = distance(V.camera, _i17a0);
    float _gv22 = (1.0 - smoothstep(60.0, 300.0, _gv40));
    float _i17_seeGrain = (_i17_seen * _gv22);
    float _i17_grain = 0.0;
    if ((_i17_seeGrain > 0.0)) {
      _i17_grain = (fbm((_i17_p / 1.7), 3) * _i17_seeGrain);
    }
    float _i17_rockW = _smoothstep_f32((M.rockSlope * 0.72), M.rockSlope, (_i17_tangent + (0.25 * _i17_patch)));
    float _i17_coastal = (1.0 - smoothstep(4.0, 9.0, (_i17_h + (2.0 * _i17_patch))));
    float _gv23 = (1.0 - _i17_rockW);
    float _i17_sandW = clamp((max((_i17_s.y * _i17_coastal), (1.0 - smoothstep(0.2, 0.8, _i17_h))) * _gv23), 0.0, 1.0);
    float _gv24 = (1.0 - _i17_sandW);
    float _i17_grassW = ((_gv24 * _gv23) * _smoothstep_f32(M.grassLine, (M.grassLine + 3.0), (_i17_h + (3.0 * _i17_patch))));
    float _i17_soilW = max(((_gv24 - _i17_rockW) - _i17_grassW), 0.0);
    float _i17_near = (1.0 - smoothstep(150.0, 600.0, _gv40));
    float _i17_strata = (0.9 + ((0.25 * _i17_near) * gnoise(vec2(((_i17_h * 0.11) + (_i17_patch * 1.5)), 0.5))));
    float _lc7 = (1.0 + (0.3 * _i17_grain));
    vec3 _i17_albedo = (((((M.sand * (1.0 + (0.12 * _i17_grain))) * _i17_sandW) + (((M.rock * _i17_strata) * _lc7) * _i17_rockW)) + ((M.grass * ((1.0 + (0.5 * _i17_patch)) + (0.2 * _i17_grain))) * _i17_grassW)) + ((M.soil * _lc7) * _i17_soilW));
    float _i17_bumpiness = (((((_gv22 * 0.5) * _i17_rockW) + (0.08 * _i17_sandW)) + (0.25 * _i17_grassW)) + (0.2 * _i17_soilW));
    vec2 _i17_bump = _cse1;
    bool _gv25 = (_i17_seen > 0.0);
    if ((_gv25 && (true == false))) {
      vec2 _cse17 = vec2(0.35, 0.0);
      vec2 _cse18 = vec2(0.0, 0.35);
      _i17_bump = (vec2((fbm(((_i17_p + _cse17) / 1.3), 3) - fbm(((_i17_p - _cse17) / 1.3), 3)), (fbm(((_i17_p + _cse18) / 1.3), 3) - fbm(((_i17_p - _cse18) / 1.3), 3))) * _i17_seen);
    }
    vec3 _i17_n = normalize((_i17_ret + ((vec3((-_i17_bump.x), 0.0, (-_i17_bump.y)) * (_i17_bumpiness / 0.7)) * 1.3)));
    vec4 _i17_wet = textureLod(wetTex, ((_i17_p / V.terrainSize) + 0.5), 0.0);
    float _i17_damp = max(smoothstep(-0.02, 0.1, (_i17_wet.x - _i17_h)), _gv21);
    float _i17_film = (((max(smoothstep(0.0, 0.05, (_i17_wet.y - _i17_h)), 0.0) * (1.0 - smoothstep(0.02, 0.3, (_i17_h - _i17_level)))) * float((_i17_under == false))) * _i17_sandW);
    _i17_albedo *= mix(1.0, M.wetFactor, (_i17_damp * (1.0 - _i17_grassW)));
    vec3 _i17_sun = V.sunDir;
    float _i17_shadow = 1.0;
    if (_gv25) {
      int _i17_steps = 12;
      float _i17_growth = 1.55;
      _i17_shadow = mix(1.0, sunShadow(_i17a0, _i17_steps, _i17_growth), _i17_seen);
    }
    float _i17_skyVis = (0.5 + (0.5 * _i17_n.y));
    vec3 _i17_sunLight = ((V.sunIrradiance * clamp(dot(_i17_n, _i17_sun), 0.0, 1.0)) * _i17_shadow);
    float _gv26 = max(_i17_sun.y, 0.0);
    vec3 _i17_ground = ((((V.sunIrradiance * _gv26) + V.skyIrradiance) * 0.2) * (1.0 - _i17_skyVis));
    vec3 _gv27 = (V.skyIrradiance * _i17_skyVis);
    vec3 _i17_skyLight = (_gv27 + _i17_ground);
    if (_i17_under) {
      vec3 _i17_inWater = refract((-_i17_sun), _cse19, _cse16);
      float _i17_down = max((-_i17_inWater.y), 0.05);
      float _i17_enter = (((1.0 - fresnel(_i17_sun.y, O.index)) * _gv26) / _i17_down);
      float _i17_sharp = (_i17_seen * exp(((-_gv40) / 180.0)));
      float _i17_focus = 1.0;
      if ((_i17_sharp > 0.02)) {
        float _i17_a2 = waveFactor((-_i17_s.x));
        vec3 _i17_flat = refract(_cse20, _cse19, _cse16);
        vec2 _i17_surface = (_i17_p - ((_i17_flat.xz / max((-_i17_flat.y), 0.05)) * _i17_depth));
        float _i17_e = max(0.1, (0.04 * _i17_depth));
        vec2 _gv28 = vec2(_i17_e, 0.0);
        vec2 _i17_px = bedOffset((_i17_surface + _gv28), _i17_depth, _i17_a2);
        vec2 _i17_mx = bedOffset((_i17_surface - _gv28), _i17_depth, _i17_a2);
        vec2 _gv29 = vec2(0.0, _i17_e);
        vec2 _i17_pz = bedOffset((_i17_surface + _gv29), _i17_depth, _i17_a2);
        vec2 _i17_mz = bedOffset((_i17_surface - _gv29), _i17_depth, _i17_a2);
        float _gv30 = (2.0 * _i17_e);
        vec2 _i17_dx = ((_i17_px - _i17_mx) / _gv30);
        vec2 _i17_dz = ((_i17_pz - _i17_mz) / _gv30);
        float _i17_area = abs(((_i17_dx.x * _i17_dz.y) - (_i17_dx.y * _i17_dz.x)));
        float _i17_ret_ = min((1.0 / max(_i17_area, 0.15)), 5.0);
        _i17_focus = mix(1.0, _i17_ret_, _i17_sharp);
      }
      _i17_sunLight = (((((V.sunIrradiance * _i17_enter) * clamp(dot(_i17_n, (-_i17_inWater)), 0.0, 1.0)) * _i17_shadow) * _i17_focus) * exp((_cse30 * (_i17_depth / _i17_down))));
      _i17_skyLight = ((_gv27 * _cse21) * exp((_cse30 * _i17_depth)));
    }
    vec3 _i17_radiance = ((_i17_albedo / bed_PI) * (_i17_sunLight + _i17_skyLight));
    if ((_i17_film > 0.0)) {
      vec3 _i17_toEye = normalize((V.camera - _i17a0));
      vec3 _i17_mirror = reflect((-_i17_toEye), _i17_ret);
      float _i17_shine = fresnel(clamp(dot(_i17_ret, _i17_toEye), 0.0, 1.0), O.index);
      vec3 _i17_reflected = skyRadiance(vec3(_i17_mirror.x, abs(_i17_mirror.y), _i17_mirror.z));
      vec3 _i17_glint = (((V.sunIrradiance * _flow27_fused(_i17_ret, V.windAngle, O.subgridSlope, O.upwindShare, _i17_toEye, _i17_sun, O.index)) * step(0.0, _i17_sun.y)) * _i17_shadow);
      _i17_radiance = mix(_i17_radiance, (((_i17_radiance * (1.0 - _i17_shine)) + (_i17_reflected * _i17_shine)) + _i17_glint), _i17_film);
    }
    Ground _i17ret = Ground(_i17_radiance, _i17_sandW, _i17_grassW, _i17_rockW, _i17_damp, _i17_film, _gv21);
    through = (_i17ret.radiance * exp((_cse30 * path)));
  }
  float level = _gv5.x;
  float _gv14 = (w.world.y - level);
  float lift = (_gv14 / max((V.hs * _licm5), 0.3));
  float raised = max(_gv14, 0.0);
  vec3 _cse22 = vec3(1.0, 1.0, 1.0);
  vec3 inCrest = (_cse22 - exp((_cse30 * (2.0 * raised))));
  vec2 toViewer = normalize((toEye.xz + vec2(0.00001, 0.0)));
  vec3 chord = vec3(-1.0, 0.0, 0.0);
  if (((((_cse26 & 512u) != 0u) == false) && (raised > 0.05))) {
    if ((surf.weight > 0.5)) {
      if ((surf.crest > 0.1)) {
        chord = surfChord(surf, (-toViewer));
      }
    } else if (((lift > 0.0) && (_licm5 > 0.03))) {
      chord = seaChord(_licm4, (-toViewer), _licm5, narrow);
    }
  }
  bool crossing = (chord.x > 0.0);
  vec3 sunInWater = refract((-sun), _cse19, _cse16);
  float sunDown = max((-sunInWater.y), 0.05);
  float _gv15 = (1.0 - fresnel(sun.y, O.index));
  float _gv16 = max(sun.y, 0.0);
  vec3 beam = ((V.sunIrradiance * _gv15) * (_gv16 / sunDown));
  vec3 _gv17 = (-inWater);
  float _i4a0 = dot(sunInWater, _gv17);
  float _i4a2 = (-inWater.y);
  vec3 _i4_rate = (O.attenuation * (1.0 + (max(_i4a2, 0.0) / max(sunDown, 0.05))));
  vec3 _i4_molecular = (O.scattering - O.particleScattering);
  vec3 _i4_ret = ((_i4_molecular * waterPhase(_i4a0)) + (O.particleScattering * henyeyGreenstein(_i4a0, O.particleG)));
  vec3 _i4ret = ((_i4_ret * (_cse22 - exp(((-_i4_rate) * path)))) / _i4_rate);
  vec3 sunScatter = (beam * _i4ret);
  vec3 skyEnter = (V.skyIrradiance * _cse21);
  vec3 _cse23 = deepReflectance();
  vec3 _gv18 = (_cse22 - exp((_cse30 * (2.0 * path))));
  vec3 skyScatter = (((skyEnter * _cse23) / PI) * _gv18);
  vec3 wave = _cse2;
  if (crossing) {
    vec3 _i16a0 = normalize(vec3((-chord.y), 1.0, (-chord.z)));
    float _i16a3 = chord.x;
    vec3 _i16_axis = vec3(toViewer.x, 0.0, toViewer.y);
    float _i16_muV = clamp(dot(_gv17, _i16_axis), 0.1, 1.0);
    vec3 _i16_light = ((V.skyIrradiance * 0.465) * slabThrough(_i16a3, 0.6, _i16_muV, dot(_i16_axis, _gv17)));
    float _i16_lit = dot(V.sunDir, _i16a0);
    if (((_i16_lit > 0.0) && (V.sunDir.y > 0.0))) {
      vec3 _i16_into = refract(_cse20, _i16a0, _cse16);
      float _i16_across = dot(_i16_into, _i16_axis);
      if ((_i16_across > 0.0)) {
        float _i16_down = max((-dot(_i16_into, _i16a0)), 0.66);
        vec3 _i16_flux = (V.sunIrradiance * (((_i16_lit * (1.0 - fresnel(_i16_lit, O.index))) * _i16_across) / _i16_down));
        _i16_light += (_i16_flux * slabThrough(_i16a3, clamp(_i16_across, 0.1, 1.0), _i16_muV, dot(_i16_into, _gv17)));
      }
    }
    wave = (_i16_light * inCrest);
  }
  vec3 body = (((through + sunScatter) + skyScatter) + wave);
  float silt = (V.surfSediment * surfFactor(_gv36));
  if ((silt > 0.0)) {
    vec3 _gv31 = (SEDIMENT_ABSORPTION * silt);
    vec3 _gv32 = vec3((SEDIMENT_BACKSCATTER * silt));
    vec3 added = (_gv31 + _gv32);
    vec3 hidden2 = exp(((-2.0 * added) * path));
    vec3 absorbing = ((O.attenuation - O.backscatter) + _gv31);
    vec3 backward = (O.backscatter + _gv32);
    vec3 layer = ((backward * O.reflectanceFactor) / absorbing);
    vec3 filled = (_cse22 - exp(((-2.0 * (absorbing + backward)) * path)));
    vec3 down = ((V.sunIrradiance * (_gv16 * _gv15)) + skyEnter);
    vec3 clear = (_cse23 * _gv18);
    body = ((body * hidden2) + ((down * ((layer * filled) - (clear * hidden2))) / PI));
  }
  float _cse24 = (O.index * O.index);
  vec3 leaving = (body * ((1.0 - _i12ret) / _cse24));
  float heightSpread = ((0.25 * V.hs) * _licm5);
  if (((((_cse26 & 1024u) != 0u) == false) && (heightSpread > 0.01))) {
    vec3 out_ = reflect(_gv13, n);
    vec3 up = vec3(out_.x, abs(out_.y), out_.z);
    float mss = ((((_licm0[0].variance + _licm0[1].variance) + _licm0[2].variance) * _licm5) * _licm5);
    float along = _flow49_fused(_cse19, V.windAngle, mss, O.upwindShare, up);
    float _i10a0 = (_gv14 / heightSpread);
    float _i10a1 = up.y;
    float _i10_tail = (0.5 * erfcPositive((abs(_i10a0) * 0.70710678)));
    float _i10_below = mix(_i10_tail, (1.0 - _i10_tail), (_i10a0 >= 0.0));
    float _i10ret = pow(max(_i10_below, 0.0001), smithLambda(_i10a1, along));
    if ((_i10ret < 0.995)) {
      float _i11a3 = O.index;
      float _i11_flat = max(length(up.xz), 0.0001);
      float _i11_deviation = sqrt(max(along, 0.000001));
      float _gv33 = (up.y / _i11_flat);
      float _i11_least = (_gv33 / _i11_deviation);
      float _i11_steep = ((_i11_deviation * (0.3989423 * exp(((-0.5 * _i11_least) * _i11_least)))) / max((0.5 * erfcPositive((_i11_least * 0.70710678))), 0.000001));
      float _i11_face = atan(max(_i11_steep, _gv33));
      float _i11_rise = atan(_gv33);
      float _i11_again = min(((2.0 * _i11_face) - _i11_rise), 1.5);
      float _i11_reflected = fresnel(clamp(sin((_i11_face - _i11_rise)), 0.02, 1.0), _i11a3);
      vec2 _i11_to = ((up.xz / _i11_flat) * cos(_i11_again));
      vec3 _i11ret = ((skyRadiance(vec3(_i11_to.x, sin(_i11_again), _i11_to.y)) * _i11_reflected) + (body * ((1.0 - _i11_reflected) / (_i11a3 * _i11a3))));
      sky = mix(_i11ret, sky, _i10ret);
    }
  }
  vec3 color = ((leaving + (sky * _i12ret)) + sparkle);
  float edgeFoam = _gv37;
  edgeFoam = mix(edgeFoam, (edgeFoam * _cse7), (edgeFoam > 0.0));
  float clump = 1.0;
  if (_gv9) {
    vec2 at_1 = (_licm4 + surf.shift);
    clump = clamp(((1.0 + (1.6 * wnoise(((at_1 / 3.5) + _cse9)))) + (1.1 * wnoise(((at_1 / 9.0) + _cse10)))), 0.0, 1.8);
  }
  float active_1 = max(_gv10, max((surf.active_ * clump), (edgeFoam * _gv38)));
  float residual = max(_gv11, max((surf.residual * clump), ((edgeFoam * 0.7) * _gv39)));
  Foam froth;
  if (_cse12) {
    froth = foamLook((_licm4 + surf.shift), active_1, residual, _gv12);
  } else {
    froth = _cse11;
  }
  float streak = 0.0;
  if ((((_cse26 & 8u) != 0u) == false)) {
    float _i15ret = 0.0;
    float _i15_strength = smoothstep(8.0, 18.0, V.windSpeed);
    if ((_i15_strength <= 0.0)) {
      _i15ret = 0.0;
    } else {
      vec2 _i15_plain = vec2(_gv34, _gv43);
      float _i15_sway = ((0.9 * wnoise((_i15_plain / 13.0))) + (0.25 * wnoise((_i15_plain / 2.9))));
      vec2 _i15_row = vec2((_gv34 / 24.0), ((_gv43 / 1.5) + _i15_sway));
      float _i15_value = (wnoise(_i15_row) + (0.45 * wnoise(((_i15_row * 2.3) + vec2(7.7, 3.1)))));
      float _i15_broken = smoothstep(-0.1, 0.45, wnoise(((_i15_plain / vec2(2.4, 0.7)) + vec2(2.9, 4.4))));
      float _i15_patchy = smoothstep(-0.15, 0.4, wnoise(((_i15_plain / 47.0) + vec2(9.4, 1.2))));
      float _i15_seeGrain = (1.0 - smoothstep(0.2, 0.8, (_gv12 / 0.16)));
      float _i15_grain = 0.0;
      if ((_i15_seeGrain > 0.0)) {
        _i15_grain = (wnoise(((_i15_plain / vec2(0.34, 0.16)) + vec2(2.4, 9.9))) + (0.5 * wnoise((_i15_plain / 0.07))));
      }
      float _i15_dots = mix(0.5, smoothstep(-0.3, 0.35, _i15_grain), _i15_seeGrain);
      float _i15_line = ((smoothstep(0.45, 0.8, _i15_value) * _i15_broken) * _i15_dots);
      float _i15_see = (1.0 - smoothstep(0.2, 0.9, (_gv12 / 0.75)));
      _i15ret = (((mix(0.03, _i15_line, _i15_see) * _i15_patchy) * _i15_strength) * 0.7);
    }
    streak = _i15ret;
  }
  float foamOn = mix(1.0, mix(0.0, 1.0, ((V.debug == 22.0) || _cse15)), _cse14);
  float opacity = min((froth.cover * mix(0.85, 1.15, froth.thick)), 1.0);
  float cover = (1.0 - ((1.0 - opacity) * (1.0 - streak)));
  vec3 down_1 = ((V.sunIrradiance * _gv16) + V.skyIrradiance);
  vec3 _cse25 = exp((_cse30 * THIN_PATH));
  vec3 bubbleLight = ((down_1 * _cse25) * (BUBBLE_ALBEDO / PI));
  color += (((bubbleLight * (1.0 - _i12ret)) * froth.under) * foamOn);
  vec3 base = normalize((n + _cse19));
  vec3 r1 = cross(hoist_d_h12, base);
  vec3 r2 = cross(base, hoist_d_h11);
  float det = dot(hoist_d_h11, r1);
  vec3 bump = (((r1 * hoist_d_h13) + (r2 * hoist_d_h14)) * sign(det));
  vec3 foamNormal = normalize(((base * max(abs(det), 1e-9)) - bump));
  float albedo = (mix(0.68, FRESH_ALBEDO, froth.thick) * (1.0 - (0.12 * froth.age)));
  vec3 foamLight = ((V.sunIrradiance * max(dot(foamNormal, sun), 0.0)) + (V.skyIrradiance * (0.7 + (0.3 * foamNormal.y))));
  float dense = mix((smoothstep(0.0, 0.36, froth.thick) * (1.0 - (0.2 * froth.age))), 0.7, (streak / ((streak + opacity) + 0.0001)));
  vec3 filtered = mix(_cse25, _cse22, dense);
  color = mix(color, (((foamLight * albedo) * filtered) / PI), (cover * foamOn));
  color = mix(color, through, bvec3((V.debug == 4.0)));
  color = mix(color, sunScatter, bvec3((V.debug == 5.0)));
  color = mix(color, skyScatter, bvec3((V.debug == 6.0)));
  color = mix(color, ((sky * _i12ret) + sparkle), bvec3((V.debug == 7.0)));
  if ((V.debug == 3.0)) {
    color = ((V.sunIrradiance * vec3(foamAt.w, (clamp((1.0 - foamAt.z), 0.0, 1.0) * 0.5), foamAt.y)) * 0.2);
  }
  color = mix(color, ((V.sunIrradiance * vec3(cover, cover, cover)) * 0.2), bvec3((V.debug == 8.0)));
  color = mix(color, (sky * _i12ret), bvec3((V.debug == 24.0)));
  color = mix(color, leaving, bvec3((V.debug == 25.0)));
  if ((V.debug == 27.0)) {
    return vec4(chord.x, mix(0.0, 1.0, crossing), (lift + 1000.0), 1.0);
  }
  color = mix(color, (wave * ((1.0 - _i12ret) / _cse24)), bvec3((V.debug == 26.0)));
  if ((V.debug == 30.0)) {
    return vec4(cover, cover, cover, 1.0);
  }
  if ((V.debug == 31.0)) {
    return vec4((through * ((1.0 - _i12ret) / _cse24)), 1.0);
  }
  if ((V.debug == 32.0)) {
    return vec4((sky * _i12ret), 1.0);
  }
  if ((V.debug == 33.0)) {
    return vec4(sparkle, 1.0);
  }
  if (_cse13) {
    return vec4(path, cover, _cse6, 1.0);
  }
  vec3 _i2_through = exp(((-(A.rayleigh + vec3((A.mieExtinction + A.haze)))) * range));
  vec3 _i2_flat = normalize(vec3(_gv13.x, 0.015, _gv13.z));
  vec3 _i2ret = ((color * _i2_through) + (skyRadiance(_i2_flat) * (_cse22 - _i2_through)));
  color = _i2ret;
  float edge = max(smoothstep(0.0, 0.03, path), smoothstep(0.0, 0.01, sheet));
  color = mix(straight, color, edge);
  vec3 _sel4;
  if (_cse14) {
    _sel4 = color;
  } else {
    _sel4 = display(color, V.exposure);
  }
  return vec4(_sel4, mix(1.0, range, _cse15));
}

void main() {
  WaterVarying w;
  w.pos = gl_FragCoord;
  w.ground = ground;
  w.world = world;
  w.amplitude = amplitude;
  _ret = fs_impl(w);
}
`,blocks:{V:"View",M:"Materials",A:"Atmosphere",O:"Optics"},samplers:{disp:"smp",foam:"smp",sceneColor:null,sceneDepth:null,terrainTex:"clampSmp",wetTex:"clampSmp",slope:"smp",skyTex:"skySmp",noiseTex:"noiseSmp",slabLut:"clampSmp"}}},computes:{surfStep:{entry:"surfStep",layout:{width:2048,layerRows:2048},vertex:`#version 300 es
precision highp float;
precision highp int;
precision highp sampler2DArray;
precision highp usampler2DArray;

struct Cascade {
  float length;
  float shortWave;
  float longWave;
  float variance;
};
const float sky_PI = 3.14159265358979;
const float optics_PI = 3.14159265358979;
const float AGX_SATURATION = 1.2;
const float TAU = 6.28318530717959;
const float shore_PI = 3.14159265358979;
const float GRAVITY = 9.81;
const float BREAKER_INDEX = 0.78;
const float BORE_INDEX = 0.55;
const float SURF_ACTIVE = 0.6;
const float SURF_RESIDUAL = 3.53;
const float FOAM_ADVANCE = 0.6;
const float UPRUSH = 0.35;
const float glitter_PI = 3.14159265358979;
const float bed_PI = 3.14159265358979;
const float DETAIL_FADE = 5.0;
const float DETAIL_GONE = 9.0;
const float TAU_MAX = 24.0;
const float OMEGA_MAX = 0.99;
const float MU_MIN = 0.1;
const float TT_ALPHA = 0.99483;
const float TT_FORWARD = 0.93496;
const float TT_BACK = -0.39491;
const float PI = 3.14159265358979;
const float SURF_ACTIVE_DECAY = 0.6;
const float SURF_RESIDUAL_DECAY = 3.53;
const float SURF_DRIFT = 0.2;
const int ANISOTROPY = 4;
const float RIPPLE_SCALE = 4.3;
const float RIPPLE_SHARE = 0.55;
const float FRESH_ALBEDO = 0.92;
const float FOAM_TRACE = 0.055;
const float BUBBLE_ALBEDO = 0.2;
const float THIN_PATH = 3.0;
const vec3 SEDIMENT_ABSORPTION = vec3(0.0022, 0.011, 0.0426);
const float SEDIMENT_BACKSCATTER = 0.0095;
const float CHORD_DEPTH = 0.25;
const float SURF_TAKEOVER = 0.4;
uint _phx_pc = 0u;
uvec2 _phv0_at = uvec2(0u);
vec2 _phv1_p = vec2(0.0);
vec4 _phv2_t = vec4(0.0);
float _phv3_a = 0.0;
float _phv4_height = 0.0;
vec2 _phv5_labelSlope = vec2(0.0);
float _phv6_level = 0.0;
float _phv7_breaking = 0.0;
vec2 _phv8_heading = vec2(0.0);
vec2 _phv9_drift = vec2(0.0);
vec4 _phv10_prev = vec4(0.0);
float _phv11_active = 0.0;
float _phv12_residual = 0.0;
ivec2 _phv13_c = ivec2(0);
vec4 _phv14_v = vec4(0.0);
uint _phx_t0 = 0u;
uint[16] _phx_la = uint[16](0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u);
uint[16] _phx_lv = uint[16](0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u);
uint _phx_ln = 0u;
uint _phx_wg = 0u;
uniform sampler2DArray _phx_tex0;

uniform sampler2D _phx_tex1;

layout(std140) uniform _PhSize0 {
  uvec4 s;
} _phx_size0;

layout(std140) uniform View {
  mat4 viewProj;
  mat4 invViewProj;
  vec3 camera;
  float time;
  vec3 sunDir;
  float horizon;
  vec3 sunIrradiance;
  float exposure;
  vec3 skyIrradiance;
  float debug;
  vec2 grid;
  vec2 screen;
  vec2 terrainGrid;
  vec2 terrainMesh;
  float terrainSize;
  float dt;
  float setup;
  float swash;
  float swashPeriod;
  float surfWidth;
  float deanA;
  float filmRate;
  float dampRate;
  float waterOff;
  float shoalDepth;
  float hs;
  float fadeOff;
  float windAngle;
  float foamScale;
  float windSpeed;
  Cascade[3] cascades;
  float[32] shoal;
  float[32] breaking;
  vec2 tile;
  float skip;
  float surfSediment;
} V;

uniform sampler2D _phx_tex2;

uniform sampler2DArray _phx_tex3;

layout(std140) uniform _PhCtl {
  uvec4 nwg;
  uvec4 misc;
  uvec4[4] lens;
} _phx_ctl;

uniform usampler2DArray _phx_rec;

uniform usampler2DArray _phx_inv;
uint _udiv(uint a, uint b) {
  return a / max(b, 1u);
}

uint _urem(uint a, uint b) {
  return a % max(b, 1u);
}

int _f2i(float x) {
  return int(mix(clamp(x, -2147483648.0, 2147483520.0), 0.0, isnan(x)));
}

uint _f2u(float x) {
  return uint(mix(clamp(x, 0.0, 4294967040.0), 0.0, isnan(x)));
}

uvec2 _f2u(vec2 x) {
  return uvec2(_f2u(x.x), _f2u(x.y));
}
vec2 table(float depth) {
  float x = (sqrt(clamp((depth / V.shoalDepth), 0.0, 1.0)) * 31.0);
  uint i = _f2u(min(floor(x), 30.0));
  float f = (x - float(i));
  uint _lc0 = (i + 1u);
  return vec2(mix(V.shoal[i], V.shoal[_lc0], f), mix(V.breaking[i], V.breaking[_lc0], f));
}

void _phStore(uint root, uint word, uint bits) {
  switch (root) {
    case 0u: {
      if ((word < (_phx_ctl.lens[0u].x * 4u))) {
        _phx_la[_phx_ln] = word;
        _phx_lv[_phx_ln] = bits;
        _phx_ln = (_phx_ln + 1u);
      }
      break;
    }
    default: {

    }
  }
}

void _phx_run(uvec3 gid) {
  for (int _phx_loop = 0; true; _phx_loop = (_phx_loop + 1)) {
    switch (_phx_pc) {
      case 0u: {
        _phv0_at = (gid.xy + _f2u(V.tile));
        _phv1_p = ((((vec2(float(_phv0_at.x), float(_phv0_at.y)) + 0.5) / V.terrainGrid) - 0.5) * V.terrainSize);
        _phv2_t = texelFetch(_phx_tex2, ivec2(_phv0_at), int(0u));
        _phv3_a = table((-_phv2_t.x)).x;
        _phv4_height = 0.0;
        _phv5_labelSlope = vec2(0.0, 0.0);
        for (uint c = 0u; (c < 3u); c = (c + 1u)) {
          vec2 uv = (_phv1_p / V.cascades[c].length);
          _phv4_height += textureLod(_phx_tex0, vec3(uv, float(c)), 0.0).y;
          _phv5_labelSlope += textureLod(_phx_tex3, vec3(uv, float(c)), 0.0).xy;
        }
        float _i4a1 = max((-_phv2_t.z), 0.0);
        float _i4_theta = (((V.time + ((1.5 * pow(_i4a1, 0.6666666666666666)) / sqrt((GRAVITY * V.deanA)))) / (0.5 * V.swashPeriod)) + (0.07 * ((1.7 * sin(((_phv1_p.x / 47.0) + (1.3 * sin((_phv1_p.y / 61.0)))))) + (1.1 * sin(((_phv1_p.y / 38.0) + 0.6))))));
        int _i4_k = _f2i(floor(_i4_theta));
        float _i4_u = (_i4_theta - floor(_i4_theta));
        float _i4_x = mix(((_i4_u - UPRUSH) / (1.0 - UPRUSH)), (1.0 - (_i4_u / UPRUSH)), (_i4_u < UPRUSH));
        float _i4_run = (1.0 - (_i4_x * _i4_x));
        float _i4_reach = clamp((1.0 - (_i4a1 / (0.3 * V.surfWidth))), 0.0, 1.0);
        uint _i4_a0 = ((uint(_i4_k) * 2654435761u) + 1481765933u);
        uint _i4_a = ((_i4_a0 ^ (_i4_a0 >> 16u)) * 2246822519u);
        uint _i4_b = ((_i4_a ^ (_i4_a >> 13u)) * 3266489917u);
        uint _i4_ret = (_i4_b ^ (_i4_b >> 16u));
        float _i4_u_ = ((float((_i4_ret >> 8u)) + 0.5) * 5.960464477539063e-8);
        float _i4_ret_ = clamp(sqrt((-log(_i4_u_))), 0.45, 1.75);
        float _i4_level = ((V.setup * clamp((1.0 - (_i4a1 / V.surfWidth)), 0.0, 1.0)) + ((V.swash * ((_i4_run * clamp((0.45 + (0.6 * _i4_ret_)), 0.65, 1.1)) - 0.5)) * _i4_reach));
        _phv6_level = _i4_level;
        float _i1a0 = (-_phv2_t.x);
        vec2 _i5a0 = (_phv5_labelSlope * _phv3_a);
        vec2 _i5_heading = vec2(cos(V.windAngle), sin(V.windAngle));
        float _i5ret = smoothstep(0.02, 0.14, (-dot(_i5a0, _i5_heading)));
        _phv7_breaking = (((table(_i1a0).y * step(0.02, _i1a0)) * (smoothstep(0.22, 0.5, ((((_phv4_height * _phv3_a) + _phv6_level) - _phv6_level) / max((V.hs * _phv3_a), 0.3))) * smoothstep(0.03, 0.12, _phv3_a))) * _i5ret);
        _phv8_heading = vec2(cos(V.windAngle), sin(V.windAngle));
        _phv9_drift = (((_phv8_heading * SURF_DRIFT) * sqrt((9.81 * max((-_phv2_t.x), 0.3)))) * V.dt);
        _phv10_prev = textureLod(_phx_tex1, (((_phv1_p - _phv9_drift) / V.terrainSize) + 0.5), 0.0);
        _phv11_active = max((_phv10_prev.x * exp(((-V.dt) / SURF_ACTIVE_DECAY))), _phv7_breaking);
        _phv12_residual = max((_phv10_prev.y * exp(((-V.dt) / SURF_RESIDUAL_DECAY))), _phv7_breaking);
        _phv13_c = ivec2(_phv0_at);
        _phv14_v = vec4(_phv11_active, _phv12_residual, _phv7_breaking, 0.0);
        if ((((_phv13_c.x >= 0) && (_phv13_c.x < int(_phx_size0.s.x))) && ((_phv13_c.y >= 0) && (_phv13_c.y < int(_phx_size0.s.y))))) {
          _phx_pc = 3u;
        } else {
          _phx_pc = 4u;
        }
        break;
      }
      case 1u: {
        _phx_pc = 6u;
        return;
      }
      case 2u: {
        _phx_pc = 1u;
        break;
      }
      case 3u: {
        _phx_t0 = ((uint(_phv13_c.y) * _phx_size0.s.x) + uint(_phv13_c.x));
        _phStore(0u, (_phx_t0 * 4u), floatBitsToUint(_phv14_v.x));
        _phStore(0u, ((_phx_t0 * 4u) + 1u), floatBitsToUint(_phv14_v.y));
        _phStore(0u, ((_phx_t0 * 4u) + 2u), floatBitsToUint(_phv14_v.z));
        _phStore(0u, ((_phx_t0 * 4u) + 3u), floatBitsToUint(_phv14_v.w));
        _phx_pc = 2u;
        break;
      }
      case 4u: {
        _phx_pc = 2u;
        break;
      }
      case 5u: {
        _phx_pc = 6u;
        return;
      }
      default: {
        return;
      }
    }
  }
}
flat out uvec4 _phx_o0;
flat out uvec4 _phx_o1;
flat out uvec4 _phx_o2;
flat out uvec4 _phx_o3;
flat out uvec4 _phx_o4;
flat out uvec4 _phx_o5;
flat out uvec4 _phx_o6;
flat out uvec4 _phx_o7;
flat out uvec4 _phx_o8;
flat out uvec4 _phx_o9;
flat out uvec4 _phx_o10;
flat out uvec4 _phx_o11;
flat out uvec4 _phx_o12;
flat out uvec4 _phx_o13;
flat out uvec4 _phx_o14;
flat out uvec4 _phx_o15;

void main() {
  uint vi = uint(gl_VertexID);
  uint[128] o = uint[128](0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u);
  uint local = (vi - _phx_ctl.misc.z);
  if ((vi < _phx_ctl.misc.y)) {
    uint lidx = (vi % 64u);
    uint wl = (vi / 64u);
    uvec3 wid = uvec3(_urem(wl, _phx_ctl.nwg.x), _urem(_udiv(wl, _phx_ctl.nwg.x), _phx_ctl.nwg.y), _udiv(wl, (_phx_ctl.nwg.x * _phx_ctl.nwg.y)));
    uvec3 lid = uvec3((lidx % 8u), ((lidx / 8u) % 8u), (lidx / 64u));
    _phx_wg = wl;
    _phx_ln = 0u;
    if (((_phx_ctl.misc.w & 1u) != 0u)) {
      _phx_pc = 0u;
      _phv0_at = uvec2(0u, 0u);
      _phv1_p = vec2(uintBitsToFloat(0u), uintBitsToFloat(0u));
      _phv2_t = vec4(uintBitsToFloat(0u), uintBitsToFloat(0u), uintBitsToFloat(0u), uintBitsToFloat(0u));
      _phv3_a = uintBitsToFloat(0u);
      _phv4_height = uintBitsToFloat(0u);
      _phv5_labelSlope = vec2(uintBitsToFloat(0u), uintBitsToFloat(0u));
      _phv6_level = uintBitsToFloat(0u);
      _phv7_breaking = uintBitsToFloat(0u);
      _phv8_heading = vec2(uintBitsToFloat(0u), uintBitsToFloat(0u));
      _phv9_drift = vec2(uintBitsToFloat(0u), uintBitsToFloat(0u));
      _phv10_prev = vec4(uintBitsToFloat(0u), uintBitsToFloat(0u), uintBitsToFloat(0u), uintBitsToFloat(0u));
      _phv11_active = uintBitsToFloat(0u);
      _phv12_residual = uintBitsToFloat(0u);
      _phv13_c = ivec2(0, 0);
      _phv14_v = vec4(uintBitsToFloat(0u), uintBitsToFloat(0u), uintBitsToFloat(0u), uintBitsToFloat(0u));
      _phx_t0 = 0u;
    } else {
      uvec4 _phx_rt0 = texelFetch(_phx_rec, ivec3(ivec2(0, int((local % 2048u))), int(int((local / 2048u)))), int(0));
      uvec4 _phx_rt5 = texelFetch(_phx_rec, ivec3(ivec2(5, int((local % 2048u))), int(int((local / 2048u)))), int(0));
      uvec4 _phx_rt6 = texelFetch(_phx_rec, ivec3(ivec2(6, int((local % 2048u))), int(int((local / 2048u)))), int(0));
      uvec4 _phx_rt7 = texelFetch(_phx_rec, ivec3(ivec2(7, int((local % 2048u))), int(int((local / 2048u)))), int(0));
      uvec4 _phx_rt8 = texelFetch(_phx_rec, ivec3(ivec2(8, int((local % 2048u))), int(int((local / 2048u)))), int(0));
      uvec4 _phx_rt9 = texelFetch(_phx_rec, ivec3(ivec2(9, int((local % 2048u))), int(int((local / 2048u)))), int(0));
      uvec4 _phx_rt10 = texelFetch(_phx_rec, ivec3(ivec2(10, int((local % 2048u))), int(int((local / 2048u)))), int(0));
      uvec4 _phx_rt11 = texelFetch(_phx_rec, ivec3(ivec2(11, int((local % 2048u))), int(int((local / 2048u)))), int(0));
      uvec4 _phx_rt12 = texelFetch(_phx_rec, ivec3(ivec2(12, int((local % 2048u))), int(int((local / 2048u)))), int(0));
      _phx_pc = _phx_rt0.x;
      _phv0_at = uvec2(_phx_rt5.y, _phx_rt5.z);
      _phv1_p = vec2(uintBitsToFloat(_phx_rt5.w), uintBitsToFloat(_phx_rt6.x));
      _phv2_t = vec4(uintBitsToFloat(_phx_rt6.y), uintBitsToFloat(_phx_rt6.z), uintBitsToFloat(_phx_rt6.w), uintBitsToFloat(_phx_rt7.x));
      _phv3_a = uintBitsToFloat(_phx_rt7.y);
      _phv4_height = uintBitsToFloat(_phx_rt7.z);
      _phv5_labelSlope = vec2(uintBitsToFloat(_phx_rt7.w), uintBitsToFloat(_phx_rt8.x));
      _phv6_level = uintBitsToFloat(_phx_rt8.y);
      _phv7_breaking = uintBitsToFloat(_phx_rt8.z);
      _phv8_heading = vec2(uintBitsToFloat(_phx_rt8.w), uintBitsToFloat(_phx_rt9.x));
      _phv9_drift = vec2(uintBitsToFloat(_phx_rt9.y), uintBitsToFloat(_phx_rt9.z));
      _phv10_prev = vec4(uintBitsToFloat(_phx_rt9.w), uintBitsToFloat(_phx_rt10.x), uintBitsToFloat(_phx_rt10.y), uintBitsToFloat(_phx_rt10.z));
      _phv11_active = uintBitsToFloat(_phx_rt10.w);
      _phv12_residual = uintBitsToFloat(_phx_rt11.x);
      _phv13_c = ivec2(int(_phx_rt11.y), int(_phx_rt11.z));
      _phv14_v = vec4(uintBitsToFloat(_phx_rt11.w), uintBitsToFloat(_phx_rt12.x), uintBitsToFloat(_phx_rt12.y), uintBitsToFloat(_phx_rt12.z));
      _phx_t0 = _phx_rt12.w;
    }
    uvec4 _phx_iv = uvec4(1u, 0u, 0u, 0u);
    if (((_phx_ctl.misc.w & 2u) == 0u)) {
      _phx_iv = texelFetch(_phx_inv, ivec3(ivec2(int((vi % 2048u)), int(((vi / 2048u) % 2048u))), int(int(((vi / 2048u) / 2048u)))), int(0));
    }
    if ((_phx_iv.x != 0u)) {
      switch (_phx_pc) {
        default: {

        }
      }
      _phx_run(((wid * uvec3(8u, 8u, 1u)) + lid));
    }
    o[0u] = _phx_pc;
    o[21u] = _phv0_at.x;
    o[22u] = _phv0_at.y;
    o[23u] = floatBitsToUint(_phv1_p.x);
    o[24u] = floatBitsToUint(_phv1_p.y);
    o[25u] = floatBitsToUint(_phv2_t.x);
    o[26u] = floatBitsToUint(_phv2_t.y);
    o[27u] = floatBitsToUint(_phv2_t.z);
    o[28u] = floatBitsToUint(_phv2_t.w);
    o[29u] = floatBitsToUint(_phv3_a);
    o[30u] = floatBitsToUint(_phv4_height);
    o[31u] = floatBitsToUint(_phv5_labelSlope.x);
    o[32u] = floatBitsToUint(_phv5_labelSlope.y);
    o[33u] = floatBitsToUint(_phv6_level);
    o[34u] = floatBitsToUint(_phv7_breaking);
    o[35u] = floatBitsToUint(_phv8_heading.x);
    o[36u] = floatBitsToUint(_phv8_heading.y);
    o[37u] = floatBitsToUint(_phv9_drift.x);
    o[38u] = floatBitsToUint(_phv9_drift.y);
    o[39u] = floatBitsToUint(_phv10_prev.x);
    o[40u] = floatBitsToUint(_phv10_prev.y);
    o[41u] = floatBitsToUint(_phv10_prev.z);
    o[42u] = floatBitsToUint(_phv10_prev.w);
    o[43u] = floatBitsToUint(_phv11_active);
    o[44u] = floatBitsToUint(_phv12_residual);
    o[45u] = uint(_phv13_c.x);
    o[46u] = uint(_phv13_c.y);
    o[47u] = floatBitsToUint(_phv14_v.x);
    o[48u] = floatBitsToUint(_phv14_v.y);
    o[49u] = floatBitsToUint(_phv14_v.z);
    o[50u] = floatBitsToUint(_phv14_v.w);
    o[51u] = _phx_t0;
    o[1u] = _phx_ln;
    o[5u] = _phx_la[0u];
    o[52u] = _phx_lv[0u];
    o[6u] = _phx_la[1u];
    o[53u] = _phx_lv[1u];
    o[7u] = _phx_la[2u];
    o[54u] = _phx_lv[2u];
    o[8u] = _phx_la[3u];
    o[55u] = _phx_lv[3u];
    o[9u] = _phx_la[4u];
    o[56u] = _phx_lv[4u];
    o[10u] = _phx_la[5u];
    o[57u] = _phx_lv[5u];
    o[11u] = _phx_la[6u];
    o[58u] = _phx_lv[6u];
    o[12u] = _phx_la[7u];
    o[59u] = _phx_lv[7u];
    o[13u] = _phx_la[8u];
    o[60u] = _phx_lv[8u];
    o[14u] = _phx_la[9u];
    o[61u] = _phx_lv[9u];
    o[15u] = _phx_la[10u];
    o[62u] = _phx_lv[10u];
    o[16u] = _phx_la[11u];
    o[63u] = _phx_lv[11u];
    o[17u] = _phx_la[12u];
    o[64u] = _phx_lv[12u];
    o[18u] = _phx_la[13u];
    o[65u] = _phx_lv[13u];
    o[19u] = _phx_la[14u];
    o[66u] = _phx_lv[14u];
    o[20u] = _phx_la[15u];
    o[67u] = _phx_lv[15u];
    switch (_phx_pc) {
      default: {

      }
    }
  }
  gl_Position = vec4(0.0, 0.0, 0.0, 1.0);
  _phx_o0 = uvec4(o[(_phx_ctl.misc.x * 64u)], o[((_phx_ctl.misc.x * 64u) + 1u)], o[((_phx_ctl.misc.x * 64u) + 2u)], o[((_phx_ctl.misc.x * 64u) + 3u)]);
  _phx_o1 = uvec4(o[((_phx_ctl.misc.x * 64u) + 4u)], o[((_phx_ctl.misc.x * 64u) + 5u)], o[((_phx_ctl.misc.x * 64u) + 6u)], o[((_phx_ctl.misc.x * 64u) + 7u)]);
  _phx_o2 = uvec4(o[((_phx_ctl.misc.x * 64u) + 8u)], o[((_phx_ctl.misc.x * 64u) + 9u)], o[((_phx_ctl.misc.x * 64u) + 10u)], o[((_phx_ctl.misc.x * 64u) + 11u)]);
  _phx_o3 = uvec4(o[((_phx_ctl.misc.x * 64u) + 12u)], o[((_phx_ctl.misc.x * 64u) + 13u)], o[((_phx_ctl.misc.x * 64u) + 14u)], o[((_phx_ctl.misc.x * 64u) + 15u)]);
  _phx_o4 = uvec4(o[((_phx_ctl.misc.x * 64u) + 16u)], o[((_phx_ctl.misc.x * 64u) + 17u)], o[((_phx_ctl.misc.x * 64u) + 18u)], o[((_phx_ctl.misc.x * 64u) + 19u)]);
  _phx_o5 = uvec4(o[((_phx_ctl.misc.x * 64u) + 20u)], o[((_phx_ctl.misc.x * 64u) + 21u)], o[((_phx_ctl.misc.x * 64u) + 22u)], o[((_phx_ctl.misc.x * 64u) + 23u)]);
  _phx_o6 = uvec4(o[((_phx_ctl.misc.x * 64u) + 24u)], o[((_phx_ctl.misc.x * 64u) + 25u)], o[((_phx_ctl.misc.x * 64u) + 26u)], o[((_phx_ctl.misc.x * 64u) + 27u)]);
  _phx_o7 = uvec4(o[((_phx_ctl.misc.x * 64u) + 28u)], o[((_phx_ctl.misc.x * 64u) + 29u)], o[((_phx_ctl.misc.x * 64u) + 30u)], o[((_phx_ctl.misc.x * 64u) + 31u)]);
  _phx_o8 = uvec4(o[((_phx_ctl.misc.x * 64u) + 32u)], o[((_phx_ctl.misc.x * 64u) + 33u)], o[((_phx_ctl.misc.x * 64u) + 34u)], o[((_phx_ctl.misc.x * 64u) + 35u)]);
  _phx_o9 = uvec4(o[((_phx_ctl.misc.x * 64u) + 36u)], o[((_phx_ctl.misc.x * 64u) + 37u)], o[((_phx_ctl.misc.x * 64u) + 38u)], o[((_phx_ctl.misc.x * 64u) + 39u)]);
  _phx_o10 = uvec4(o[((_phx_ctl.misc.x * 64u) + 40u)], o[((_phx_ctl.misc.x * 64u) + 41u)], o[((_phx_ctl.misc.x * 64u) + 42u)], o[((_phx_ctl.misc.x * 64u) + 43u)]);
  _phx_o11 = uvec4(o[((_phx_ctl.misc.x * 64u) + 44u)], o[((_phx_ctl.misc.x * 64u) + 45u)], o[((_phx_ctl.misc.x * 64u) + 46u)], o[((_phx_ctl.misc.x * 64u) + 47u)]);
  _phx_o12 = uvec4(o[((_phx_ctl.misc.x * 64u) + 48u)], o[((_phx_ctl.misc.x * 64u) + 49u)], o[((_phx_ctl.misc.x * 64u) + 50u)], o[((_phx_ctl.misc.x * 64u) + 51u)]);
  _phx_o13 = uvec4(o[((_phx_ctl.misc.x * 64u) + 52u)], o[((_phx_ctl.misc.x * 64u) + 53u)], o[((_phx_ctl.misc.x * 64u) + 54u)], o[((_phx_ctl.misc.x * 64u) + 55u)]);
  _phx_o14 = uvec4(o[((_phx_ctl.misc.x * 64u) + 56u)], o[((_phx_ctl.misc.x * 64u) + 57u)], o[((_phx_ctl.misc.x * 64u) + 58u)], o[((_phx_ctl.misc.x * 64u) + 59u)]);
  _phx_o15 = uvec4(o[((_phx_ctl.misc.x * 64u) + 60u)], o[((_phx_ctl.misc.x * 64u) + 61u)], o[((_phx_ctl.misc.x * 64u) + 62u)], o[((_phx_ctl.misc.x * 64u) + 63u)]);
}
`,varyings:["_phx_o0","_phx_o1","_phx_o2","_phx_o3","_phx_o4","_phx_o5","_phx_o6","_phx_o7","_phx_o8","_phx_o9","_phx_o10","_phx_o11","_phx_o12","_phx_o13","_phx_o14","_phx_o15"],workgroupSize:[8,8,1],roots:[{name:"surfNext",space:"storage",fixed:0,stride:4}],recordTexels:17,sliceTexels:16,slices:2,pcWord:0,countWord:1,requestAt:2,keysAt:5,valuesAt:52,init:[[0,[0]],[21,[0,0]],[23,[0,0]],[25,[0,0,0,0]],[29,[0]],[30,[0]],[31,[0,0]],[33,[0]],[34,[0]],[35,[0,0]],[37,[0,0]],[39,[0,0,0,0]],[43,[0]],[44,[0]],[45,[0,0]],[47,[0,0,0,0]],[51,[0]]],lengthWords:{},done:6,cuts:{},barriers:{},requests:{},uniforms:[{name:"_phx_size0",block:"_PhSize0",layout:{kind:"struct",size:16,fields:[{name:"s",offset:0,layout:{kind:"vector",size:4,type:"u32"}}]}},{name:"V",block:"View",layout:{kind:"struct",size:1376,fields:[{name:"viewProj",offset:0,layout:{kind:"matrix",columns:4,rows:4,columnStride:16}},{name:"invViewProj",offset:64,layout:{kind:"matrix",columns:4,rows:4,columnStride:16}},{name:"camera",offset:128,layout:{kind:"vector",size:3,type:"f32"}},{name:"time",offset:140,layout:{kind:"scalar",type:"f32"}},{name:"sunDir",offset:144,layout:{kind:"vector",size:3,type:"f32"}},{name:"horizon",offset:156,layout:{kind:"scalar",type:"f32"}},{name:"sunIrradiance",offset:160,layout:{kind:"vector",size:3,type:"f32"}},{name:"exposure",offset:172,layout:{kind:"scalar",type:"f32"}},{name:"skyIrradiance",offset:176,layout:{kind:"vector",size:3,type:"f32"}},{name:"debug",offset:188,layout:{kind:"scalar",type:"f32"}},{name:"grid",offset:192,layout:{kind:"vector",size:2,type:"f32"}},{name:"screen",offset:200,layout:{kind:"vector",size:2,type:"f32"}},{name:"terrainGrid",offset:208,layout:{kind:"vector",size:2,type:"f32"}},{name:"terrainMesh",offset:216,layout:{kind:"vector",size:2,type:"f32"}},{name:"terrainSize",offset:224,layout:{kind:"scalar",type:"f32"}},{name:"dt",offset:228,layout:{kind:"scalar",type:"f32"}},{name:"setup",offset:232,layout:{kind:"scalar",type:"f32"}},{name:"swash",offset:236,layout:{kind:"scalar",type:"f32"}},{name:"swashPeriod",offset:240,layout:{kind:"scalar",type:"f32"}},{name:"surfWidth",offset:244,layout:{kind:"scalar",type:"f32"}},{name:"deanA",offset:248,layout:{kind:"scalar",type:"f32"}},{name:"filmRate",offset:252,layout:{kind:"scalar",type:"f32"}},{name:"dampRate",offset:256,layout:{kind:"scalar",type:"f32"}},{name:"waterOff",offset:260,layout:{kind:"scalar",type:"f32"}},{name:"shoalDepth",offset:264,layout:{kind:"scalar",type:"f32"}},{name:"hs",offset:268,layout:{kind:"scalar",type:"f32"}},{name:"fadeOff",offset:272,layout:{kind:"scalar",type:"f32"}},{name:"windAngle",offset:276,layout:{kind:"scalar",type:"f32"}},{name:"foamScale",offset:280,layout:{kind:"scalar",type:"f32"}},{name:"windSpeed",offset:284,layout:{kind:"scalar",type:"f32"}},{name:"cascades",offset:288,layout:{kind:"array",length:3,stride:16,element:{kind:"struct",size:16,fields:[{name:"length",offset:0,layout:{kind:"scalar",type:"f32"}},{name:"shortWave",offset:4,layout:{kind:"scalar",type:"f32"}},{name:"longWave",offset:8,layout:{kind:"scalar",type:"f32"}},{name:"variance",offset:12,layout:{kind:"scalar",type:"f32"}}]}}},{name:"shoal",offset:336,layout:{kind:"array",length:32,stride:16,element:{kind:"scalar",type:"f32"}}},{name:"breaking",offset:848,layout:{kind:"array",length:32,stride:16,element:{kind:"scalar",type:"f32"}}},{name:"tile",offset:1360,layout:{kind:"vector",size:2,type:"f32"}},{name:"skip",offset:1368,layout:{kind:"scalar",type:"f32"}},{name:"surfSediment",offset:1372,layout:{kind:"scalar",type:"f32"}}]}}],textures:[{name:"disp",sampler:"smp",sample:"float",dim:"2d-array"},{name:"surfPrev",sampler:"smp",sample:"float"},{name:"terrainTex",sampler:null,sample:"float"},{name:"slope",sampler:"smp",sample:"float",dim:"2d-array"}],storageTextures:[{name:"surfNext",format:"rgba16float",access:"write",texel:"float",size:"_phx_size0"}]}}}},Op={schema:4,compiler:"0.1.0",wgsl:`const PI: f32 = 3.14159265358979;
const GRAVITY: f32 = 9.81;
const BREAKER_INDEX: f32 = 0.78;
const BORE_INDEX: f32 = 0.55;
const SURF_ACTIVE: f32 = 0.6;
const SURF_RESIDUAL: f32 = 3.53;
const FOAM_ADVANCE: f32 = 0.6;
const UPRUSH: f32 = 0.35;

struct _Pad16_f32 {
  @size(16) v: f32,
}

struct Cascade {
  length: f32,
  shortWave: f32,
  longWave: f32,
  variance: f32,
}

struct View {
  viewProj: mat4x4<f32>,
  invViewProj: mat4x4<f32>,
  camera: vec3<f32>,
  time: f32,
  sunDir: vec3<f32>,
  horizon: f32,
  sunIrradiance: vec3<f32>,
  exposure: f32,
  skyIrradiance: vec3<f32>,
  debug: f32,
  grid: vec2<f32>,
  screen: vec2<f32>,
  terrainGrid: vec2<f32>,
  terrainMesh: vec2<f32>,
  terrainSize: f32,
  dt: f32,
  setup: f32,
  swash: f32,
  swashPeriod: f32,
  surfWidth: f32,
  deanA: f32,
  filmRate: f32,
  dampRate: f32,
  waterOff: f32,
  shoalDepth: f32,
  hs: f32,
  fadeOff: f32,
  windAngle: f32,
  foamScale: f32,
  windSpeed: f32,
  @align(16) cascades: array<Cascade, 3>,
  @align(16) shoal: array<_Pad16_f32, 32>,
  @align(16) breaking: array<_Pad16_f32, 32>,
  tile: vec2<f32>,
  skip: f32,
  surfSediment: f32,
}

struct Surf {
  height: f32,
  slope: vec2<f32>,
  active_: f32,
  residual: f32,
  weight: f32,
  crest: f32,
  shift: vec2<f32>,
  phase: f32,
  amplitude: f32,
  widths: vec2<f32>,
  run: f32,
  seaward: vec2<f32>,
}

@group(0) @binding(0) var wetPrev: texture_2d<f32>;
@group(0) @binding(1) var wetNext: texture_storage_2d<rgba16float, write>;
@group(0) @binding(2) var<uniform> V: View;
@group(0) @binding(3) var terrainTex: texture_2d<f32>;
@group(0) @binding(4) var clampSmp: sampler;
@group(0) @binding(5) var noiseTex: texture_2d<f32>;
@group(0) @binding(6) var noiseSmp: sampler;

fn _smoothstep_f32(lo: f32, hi: f32, x: f32) -> f32 {
  return select(smoothstep(lo, hi, x), f32((x > lo)), (lo == hi));
}

fn terrainSample(p: vec2<f32>) -> vec4<f32> {
  return textureSampleLevel(terrainTex, clampSmp, ((p / V.terrainSize) + 0.5), 0.0);
}

fn wnoise(p: vec2<f32>) -> f32 {
  return textureSampleLevel(noiseTex, noiseSmp, (p * 0.0078125), 0.0).x;
}

fn table(depth: f32) -> vec2<f32> {
  let x = (sqrt(clamp((depth / V.shoalDepth), 0.0, 1.0)) * 31.0);
  let i = u32(min(floor(x), 30.0));
  let f = (x - f32(i));
  let _lc0 = (i + 1u);
  return vec2<f32>(mix(V.shoal[i].v, V.shoal[_lc0].v, f), mix(V.breaking[i].v, V.breaking[_lc0].v, f));
}

fn waveFactor(depth: f32) -> f32 {
  return table(depth).x;
}

fn surfBreaking(depth: f32) -> f32 {
  return (table(depth).y * step(0.02, depth));
}

fn surfFactor(offshore: f32) -> f32 {
  return clamp((1.0 - (offshore / V.surfWidth)), 0.0, 1.0);
}

fn surfPhase(p: vec2<f32>, offshore: f32) -> f32 {
  return (((V.time + ((1.5 * pow(offshore, 0.6666666666666666)) / sqrt((GRAVITY * V.deanA)))) / (0.5 * V.swashPeriod)) + (0.07 * ((1.7 * sin(((p.x / 47.0) + (1.3 * sin((p.y / 61.0)))))) + (1.1 * sin(((p.y / 38.0) + 0.6))))));
}

fn waveSize(k: i32) -> f32 {
  let _i0a0 = ((u32(k) * 2654435761u) + 1481765933u);
  let _i0_a = ((_i0a0 ^ (_i0a0 >> 16u)) * 2246822519u);
  let _i0_b = ((_i0_a ^ (_i0_a >> 13u)) * 3266489917u);
  let _i0ret = (_i0_b ^ (_i0_b >> 16u));
  let u = ((f32((_i0ret >> 8u)) + 0.5) * 5.960464477539063e-8);
  return clamp(sqrt((-log(u))), 0.45, 1.75);
}

fn breakerRatio(height: f32, depth: f32) -> f32 {
  let period = (0.5 * V.swashPeriod);
  let ks = clamp(pow((((GRAVITY * period) * period) / (((16.0 * PI) * PI) * depth)), 0.25), 0.9, 1.8);
  return ((height * ks) / (BREAKER_INDEX * depth));
}

fn surfWaves(p: vec2<f32>, t: vec4<f32>) -> Surf {
  let offshore = max((-t.z), 0.0);
  let _cse0 = (-t.x);
  let depth = max((_cse0 + (V.setup * surfFactor(offshore))), 0.05);
  let weight = ((((1.0 - _smoothstep_f32((0.75 * V.surfWidth), (1.3 * V.surfWidth), offshore)) * smoothstep(1.0, 10.0, offshore)) * (1.0 - smoothstep(3.5, 6.0, depth))) * step(0.02, _cse0));
  if ((weight <= 0.0)) {
    let _cse1 = vec2<f32>(0.0, 0.0);
    return Surf(0.0, _cse1, 0.0, 0.0, 0.0, 0.0, _cse1, 0.0, 0.0, _cse1, 0.0, _cse1);
  }
  let _cse2 = vec2<f32>(6.0, 0.0);
  let gx = (terrainSample((p + _cse2)).z - terrainSample((p - _cse2)).z);
  let _cse3 = vec2<f32>(0.0, 6.0);
  let gz = (terrainSample((p + _cse3)).z - terrainSample((p - _cse3)).z);
  let _lc0 = vec2<f32>(gx, gz);
  let sea = ((-_lc0) / max(length(_lc0), 0.001));
  let period = (0.5 * V.swashPeriod);
  let theta = ((surfPhase(p, offshore) + (0.04 * wnoise((p / 17.0)))) + (0.025 * wnoise((p / 4.5))));
  let _gv0 = floor((theta + 0.5));
  let k = i32(_gv0);
  let u = (theta - _gv0);
  let _i3_seed = vec2<f32>((f32((k % 97)) * 5.17), (f32((k % 89)) * 1.93));
  let _cse4 = (p / 29.0);
  let _i3_along = ((1.0 + (0.5 * wnoise((_cse4 + _i3_seed)))) + (0.3 * wnoise(((p / 8.5) + _i3_seed.yx))));
  let _cse5 = (V.hs / 1.41421356);
  let _i3ret = ((_cse5 * waveSize(k)) * _i3_along);
  let ratio = breakerRatio(_i3ret, depth);
  let broken = smoothstep(0.95, 1.15, ratio);
  let amplitude = (min((ratio * BREAKER_INDEX), mix(BREAKER_INDEX, BORE_INDEX, broken)) * depth);
  let steep = smoothstep(0.75, 1.05, ratio);
  let front = mix(0.19, 0.06, steep);
  let back = mix(0.18, 0.24, steep);
  let _gv1 = (u < 0.0);
  let width = select(back, front, _gv1);
  let _gv2 = (-(u * u));
  let _gv3 = (width * width);
  let shape = exp((_gv2 / _gv3));
  let level = (amplitude * (shape - (0.886 * (front + back))));
  let _gv4 = (period * sqrt((GRAVITY * max(depth, 0.2))));
  let rise = (((amplitude * shape) * ((-2.0 * u) / _gv3)) / _gv4);
  var dense: f32 = ((broken * exp((_gv2 / ((2.6 * front) * front)))) * f32(_gv1));
  var trace: f32 = dense;
  for (var j: i32 = 0; (j < 2); j = (j + 1)) {
    let age = ((u + f32(j)) * period);
    if ((age >= 0.0)) {
      var b: f32 = broken;
      if ((j > 0)) {
        let _lc1 = (k - j);
        let old = ((_cse5 * waveSize(_lc1)) * (1.0 + (0.5 * wnoise((_cse4 + vec2<f32>((f32((_lc1 % 97)) * 5.17), (f32((_lc1 % 89)) * 1.93)))))));
        b = smoothstep(0.95, 1.15, breakerRatio(old, depth));
      }
      let _gv5 = (-age);
      dense = max(dense, (b * exp((_gv5 / SURF_ACTIVE))));
      trace = max(trace, ((0.8 * b) * exp((_gv5 / SURF_RESIDUAL))));
    }
  }
  let phase = (theta - floor(theta));
  return Surf((level * weight), ((sea * clamp(rise, -0.7, 0.7)) * weight), (dense * weight), (trace * weight), weight, ((shape * weight) * smoothstep(0.15, 0.6, amplitude)), ((sea * ((FOAM_ADVANCE * period) * phase)) * weight), u, (amplitude * weight), vec2<f32>(front, back), _gv4, sea);
}

@compute @workgroup_size(8, 8)
fn wetStep(@builtin(global_invocation_id) gid: vec3<u32>) {
  let at = (gid.xy + vec2<u32>(V.tile));
  let t = textureLoad(terrainTex, at, 0u);
  let p = ((((vec2<f32>(f32(at.x), f32(at.y)) + 0.5) / V.terrainGrid) - 0.5) * V.terrainSize);
  let _i2a1 = max((-t.z), 0.0);
  let _i2_theta = surfPhase(p, _i2a1);
  let _i2_k = i32(floor(_i2_theta));
  let _i2_u = (_i2_theta - floor(_i2_theta));
  let _i2_x = select(((_i2_u - UPRUSH) / (1.0 - UPRUSH)), (1.0 - (_i2_u / UPRUSH)), (_i2_u < UPRUSH));
  let _i2_run = (1.0 - (_i2_x * _i2_x));
  let _i2_reach = clamp((1.0 - (_i2a1 / (0.3 * V.surfWidth))), 0.0, 1.0);
  let _i2_level = ((V.setup * surfFactor(_i2a1)) + ((V.swash * ((_i2_run * clamp((0.45 + (0.6 * waveSize(_i2_k))), 0.65, 1.1)) - 0.5)) * _i2_reach));
  let prev = textureLoad(wetPrev, at, 0u);
  let damp = max(_i2_level, (prev.x - (V.dampRate * V.dt)));
  let film = max(_i2_level, (prev.y - (V.filmRate * V.dt)));
  textureStore(wetNext, at, vec4<f32>(damp, film, _i2_level, 0.0));
}

@compute @workgroup_size(8, 8)
fn wetInit(@builtin(global_invocation_id) gid: vec3<u32>) {
  let top = (V.setup + (0.5 * V.swash));
  textureStore(wetNext, (gid.xy + vec2<u32>(V.tile)), vec4<f32>(top, -10.0, 0.0, 0.0));
}
`,bindings:[{name:"wetPrev",emitted:"wetPrev",emittedGlsl:"wetPrev",space:"uniform",group:0,binding:0,type:"texture_2d<f32>",resource:{resourceKind:"texture",textureDim:"2d",textureElem:"f32",sampleType:"unfilterable-float"},stages:["compute"]},{name:"wetNext",emitted:"wetNext",emittedGlsl:"wetNext",space:"uniform",group:0,binding:1,type:"texture_storage_2d<rgba16float, write>",resource:{resourceKind:"storage-texture",textureDim:"2d",storageFormat:"rgba16float",storageAccess:"write-only"},stages:["compute"]},{name:"V",emitted:"V",emittedGlsl:"V",space:"uniform",group:0,binding:2,type:"struct:View",resource:{resourceKind:"uniform-buffer",structName:"View",structEmitted:"View"},stages:["compute"],rule:"std140",layout:{kind:"struct",size:1376,fields:[{name:"viewProj",offset:0,layout:{kind:"matrix",columns:4,rows:4,columnStride:16}},{name:"invViewProj",offset:64,layout:{kind:"matrix",columns:4,rows:4,columnStride:16}},{name:"camera",offset:128,layout:{kind:"vector",size:3,type:"f32"}},{name:"time",offset:140,layout:{kind:"scalar",type:"f32"}},{name:"sunDir",offset:144,layout:{kind:"vector",size:3,type:"f32"}},{name:"horizon",offset:156,layout:{kind:"scalar",type:"f32"}},{name:"sunIrradiance",offset:160,layout:{kind:"vector",size:3,type:"f32"}},{name:"exposure",offset:172,layout:{kind:"scalar",type:"f32"}},{name:"skyIrradiance",offset:176,layout:{kind:"vector",size:3,type:"f32"}},{name:"debug",offset:188,layout:{kind:"scalar",type:"f32"}},{name:"grid",offset:192,layout:{kind:"vector",size:2,type:"f32"}},{name:"screen",offset:200,layout:{kind:"vector",size:2,type:"f32"}},{name:"terrainGrid",offset:208,layout:{kind:"vector",size:2,type:"f32"}},{name:"terrainMesh",offset:216,layout:{kind:"vector",size:2,type:"f32"}},{name:"terrainSize",offset:224,layout:{kind:"scalar",type:"f32"}},{name:"dt",offset:228,layout:{kind:"scalar",type:"f32"}},{name:"setup",offset:232,layout:{kind:"scalar",type:"f32"}},{name:"swash",offset:236,layout:{kind:"scalar",type:"f32"}},{name:"swashPeriod",offset:240,layout:{kind:"scalar",type:"f32"}},{name:"surfWidth",offset:244,layout:{kind:"scalar",type:"f32"}},{name:"deanA",offset:248,layout:{kind:"scalar",type:"f32"}},{name:"filmRate",offset:252,layout:{kind:"scalar",type:"f32"}},{name:"dampRate",offset:256,layout:{kind:"scalar",type:"f32"}},{name:"waterOff",offset:260,layout:{kind:"scalar",type:"f32"}},{name:"shoalDepth",offset:264,layout:{kind:"scalar",type:"f32"}},{name:"hs",offset:268,layout:{kind:"scalar",type:"f32"}},{name:"fadeOff",offset:272,layout:{kind:"scalar",type:"f32"}},{name:"windAngle",offset:276,layout:{kind:"scalar",type:"f32"}},{name:"foamScale",offset:280,layout:{kind:"scalar",type:"f32"}},{name:"windSpeed",offset:284,layout:{kind:"scalar",type:"f32"}},{name:"cascades",offset:288,layout:{kind:"array",length:3,stride:16,element:{kind:"struct",size:16,fields:[{name:"length",offset:0,layout:{kind:"scalar",type:"f32"}},{name:"shortWave",offset:4,layout:{kind:"scalar",type:"f32"}},{name:"longWave",offset:8,layout:{kind:"scalar",type:"f32"}},{name:"variance",offset:12,layout:{kind:"scalar",type:"f32"}}]}}},{name:"shoal",offset:336,layout:{kind:"array",length:32,stride:16,element:{kind:"scalar",type:"f32"}}},{name:"breaking",offset:848,layout:{kind:"array",length:32,stride:16,element:{kind:"scalar",type:"f32"}}},{name:"tile",offset:1360,layout:{kind:"vector",size:2,type:"f32"}},{name:"skip",offset:1368,layout:{kind:"scalar",type:"f32"}},{name:"surfSediment",offset:1372,layout:{kind:"scalar",type:"f32"}}]}},{name:"terrainTex",emitted:"terrainTex",emittedGlsl:"terrainTex",space:"uniform",group:0,binding:3,type:"texture_2d<f32>",resource:{resourceKind:"texture",textureDim:"2d",textureElem:"f32",sampleType:"unfilterable-float"},stages:["compute"]},{name:"clampSmp",emitted:"clampSmp",space:"uniform",group:0,binding:4,type:"sampler",resource:{resourceKind:"sampler"},stages:[]},{name:"noiseTex",emitted:"noiseTex",emittedGlsl:"noiseTex",space:"uniform",group:0,binding:5,type:"texture_2d<f32>",resource:{resourceKind:"texture",textureDim:"2d",textureElem:"f32",sampleType:"unfilterable-float"},stages:[]},{name:"noiseSmp",emitted:"noiseSmp",space:"uniform",group:0,binding:6,type:"sampler",resource:{resourceKind:"sampler"},stages:[]}],entries:[{name:"wetStep",emitted:"wetStep",stage:"compute",workgroupSize:[8,8,1],inputs:[{name:"gid",emitted:"gid",type:"vec3<u32>",builtin:"global_invocation_id"}],outputs:[],bindings:[{name:"wetPrev",writes:!1},{name:"wetNext",writes:!0},{name:"V",writes:!1},{name:"terrainTex",writes:!1}],line:{file:"/tmp/ts-new/scratch/ocean/src/shore.shade.ts",line:181}},{name:"wetInit",emitted:"wetInit",stage:"compute",workgroupSize:[8,8,1],inputs:[{name:"gid",emitted:"gid",type:"vec3<u32>",builtin:"global_invocation_id"}],outputs:[],bindings:[{name:"wetNext",writes:!0},{name:"V",writes:!1}],line:{file:"/tmp/ts-new/scratch/ocean/src/shore.shade.ts",line:193}}],structs:[{name:"Cascade",emitted:"Cascade",fields:[{name:"length",emitted:"length",type:"f32"},{name:"shortWave",emitted:"shortWave",type:"f32"},{name:"longWave",emitted:"longWave",type:"f32"},{name:"variance",emitted:"variance",type:"f32"}],uniform:{name:"Cascade",emitted:"Cascade",size:16,align:16,fields:[{name:"length",emitted:"length",type:"f32",offset:0,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"shortWave",emitted:"shortWave",type:"f32",offset:4,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"longWave",emitted:"longWave",type:"f32",offset:8,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"variance",emitted:"variance",type:"f32",offset:12,align:4,size:4,shape:{kind:"scalar",type:"f32"}}]},storage:{name:"Cascade",emitted:"Cascade",size:16,align:4,fields:[{name:"length",emitted:"length",type:"f32",offset:0,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"shortWave",emitted:"shortWave",type:"f32",offset:4,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"longWave",emitted:"longWave",type:"f32",offset:8,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"variance",emitted:"variance",type:"f32",offset:12,align:4,size:4,shape:{kind:"scalar",type:"f32"}}]}},{name:"View",emitted:"View",fields:[{name:"viewProj",emitted:"viewProj",type:"mat4x4<f32>"},{name:"invViewProj",emitted:"invViewProj",type:"mat4x4<f32>"},{name:"camera",emitted:"camera",type:"vec3<f32>"},{name:"time",emitted:"time",type:"f32"},{name:"sunDir",emitted:"sunDir",type:"vec3<f32>"},{name:"horizon",emitted:"horizon",type:"f32"},{name:"sunIrradiance",emitted:"sunIrradiance",type:"vec3<f32>"},{name:"exposure",emitted:"exposure",type:"f32"},{name:"skyIrradiance",emitted:"skyIrradiance",type:"vec3<f32>"},{name:"debug",emitted:"debug",type:"f32"},{name:"grid",emitted:"grid",type:"vec2<f32>"},{name:"screen",emitted:"screen",type:"vec2<f32>"},{name:"terrainGrid",emitted:"terrainGrid",type:"vec2<f32>"},{name:"terrainMesh",emitted:"terrainMesh",type:"vec2<f32>"},{name:"terrainSize",emitted:"terrainSize",type:"f32"},{name:"dt",emitted:"dt",type:"f32"},{name:"setup",emitted:"setup",type:"f32"},{name:"swash",emitted:"swash",type:"f32"},{name:"swashPeriod",emitted:"swashPeriod",type:"f32"},{name:"surfWidth",emitted:"surfWidth",type:"f32"},{name:"deanA",emitted:"deanA",type:"f32"},{name:"filmRate",emitted:"filmRate",type:"f32"},{name:"dampRate",emitted:"dampRate",type:"f32"},{name:"waterOff",emitted:"waterOff",type:"f32"},{name:"shoalDepth",emitted:"shoalDepth",type:"f32"},{name:"hs",emitted:"hs",type:"f32"},{name:"fadeOff",emitted:"fadeOff",type:"f32"},{name:"windAngle",emitted:"windAngle",type:"f32"},{name:"foamScale",emitted:"foamScale",type:"f32"},{name:"windSpeed",emitted:"windSpeed",type:"f32"},{name:"cascades",emitted:"cascades",type:"array<struct:Cascade,3>"},{name:"shoal",emitted:"shoal",type:"array<f32,32>"},{name:"breaking",emitted:"breaking",type:"array<f32,32>"},{name:"tile",emitted:"tile",type:"vec2<f32>"},{name:"skip",emitted:"skip",type:"f32"},{name:"surfSediment",emitted:"surfSediment",type:"f32"}],uniform:{name:"View",emitted:"View",size:1376,align:16,fields:[{name:"viewProj",emitted:"viewProj",type:"mat4x4<f32>",offset:0,align:16,size:64,shape:{kind:"matrix",columns:4,rows:4,columnStride:16}},{name:"invViewProj",emitted:"invViewProj",type:"mat4x4<f32>",offset:64,align:16,size:64,shape:{kind:"matrix",columns:4,rows:4,columnStride:16}},{name:"camera",emitted:"camera",type:"vec3<f32>",offset:128,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"time",emitted:"time",type:"f32",offset:140,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"sunDir",emitted:"sunDir",type:"vec3<f32>",offset:144,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"horizon",emitted:"horizon",type:"f32",offset:156,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"sunIrradiance",emitted:"sunIrradiance",type:"vec3<f32>",offset:160,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"exposure",emitted:"exposure",type:"f32",offset:172,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"skyIrradiance",emitted:"skyIrradiance",type:"vec3<f32>",offset:176,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"debug",emitted:"debug",type:"f32",offset:188,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"grid",emitted:"grid",type:"vec2<f32>",offset:192,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"screen",emitted:"screen",type:"vec2<f32>",offset:200,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"terrainGrid",emitted:"terrainGrid",type:"vec2<f32>",offset:208,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"terrainMesh",emitted:"terrainMesh",type:"vec2<f32>",offset:216,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"terrainSize",emitted:"terrainSize",type:"f32",offset:224,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"dt",emitted:"dt",type:"f32",offset:228,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"setup",emitted:"setup",type:"f32",offset:232,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"swash",emitted:"swash",type:"f32",offset:236,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"swashPeriod",emitted:"swashPeriod",type:"f32",offset:240,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"surfWidth",emitted:"surfWidth",type:"f32",offset:244,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"deanA",emitted:"deanA",type:"f32",offset:248,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"filmRate",emitted:"filmRate",type:"f32",offset:252,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"dampRate",emitted:"dampRate",type:"f32",offset:256,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"waterOff",emitted:"waterOff",type:"f32",offset:260,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"shoalDepth",emitted:"shoalDepth",type:"f32",offset:264,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"hs",emitted:"hs",type:"f32",offset:268,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"fadeOff",emitted:"fadeOff",type:"f32",offset:272,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"windAngle",emitted:"windAngle",type:"f32",offset:276,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"foamScale",emitted:"foamScale",type:"f32",offset:280,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"windSpeed",emitted:"windSpeed",type:"f32",offset:284,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"cascades",emitted:"cascades",type:"array<struct:Cascade,3>",offset:288,align:16,size:48,shape:{kind:"array",element:{kind:"struct",name:"Cascade"},length:3,stride:16}},{name:"shoal",emitted:"shoal",type:"array<f32,32>",offset:336,align:16,size:512,shape:{kind:"array",element:{kind:"scalar",type:"f32"},length:32,stride:16}},{name:"breaking",emitted:"breaking",type:"array<f32,32>",offset:848,align:16,size:512,shape:{kind:"array",element:{kind:"scalar",type:"f32"},length:32,stride:16}},{name:"tile",emitted:"tile",type:"vec2<f32>",offset:1360,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"skip",emitted:"skip",type:"f32",offset:1368,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"surfSediment",emitted:"surfSediment",type:"f32",offset:1372,align:4,size:4,shape:{kind:"scalar",type:"f32"}}]},storage:{name:"View",emitted:"View",size:608,align:16,fields:[{name:"viewProj",emitted:"viewProj",type:"mat4x4<f32>",offset:0,align:16,size:64,shape:{kind:"matrix",columns:4,rows:4,columnStride:16}},{name:"invViewProj",emitted:"invViewProj",type:"mat4x4<f32>",offset:64,align:16,size:64,shape:{kind:"matrix",columns:4,rows:4,columnStride:16}},{name:"camera",emitted:"camera",type:"vec3<f32>",offset:128,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"time",emitted:"time",type:"f32",offset:140,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"sunDir",emitted:"sunDir",type:"vec3<f32>",offset:144,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"horizon",emitted:"horizon",type:"f32",offset:156,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"sunIrradiance",emitted:"sunIrradiance",type:"vec3<f32>",offset:160,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"exposure",emitted:"exposure",type:"f32",offset:172,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"skyIrradiance",emitted:"skyIrradiance",type:"vec3<f32>",offset:176,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"debug",emitted:"debug",type:"f32",offset:188,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"grid",emitted:"grid",type:"vec2<f32>",offset:192,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"screen",emitted:"screen",type:"vec2<f32>",offset:200,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"terrainGrid",emitted:"terrainGrid",type:"vec2<f32>",offset:208,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"terrainMesh",emitted:"terrainMesh",type:"vec2<f32>",offset:216,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"terrainSize",emitted:"terrainSize",type:"f32",offset:224,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"dt",emitted:"dt",type:"f32",offset:228,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"setup",emitted:"setup",type:"f32",offset:232,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"swash",emitted:"swash",type:"f32",offset:236,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"swashPeriod",emitted:"swashPeriod",type:"f32",offset:240,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"surfWidth",emitted:"surfWidth",type:"f32",offset:244,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"deanA",emitted:"deanA",type:"f32",offset:248,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"filmRate",emitted:"filmRate",type:"f32",offset:252,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"dampRate",emitted:"dampRate",type:"f32",offset:256,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"waterOff",emitted:"waterOff",type:"f32",offset:260,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"shoalDepth",emitted:"shoalDepth",type:"f32",offset:264,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"hs",emitted:"hs",type:"f32",offset:268,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"fadeOff",emitted:"fadeOff",type:"f32",offset:272,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"windAngle",emitted:"windAngle",type:"f32",offset:276,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"foamScale",emitted:"foamScale",type:"f32",offset:280,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"windSpeed",emitted:"windSpeed",type:"f32",offset:284,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"cascades",emitted:"cascades",type:"array<struct:Cascade,3>",offset:288,align:4,size:48,shape:{kind:"array",element:{kind:"struct",name:"Cascade"},length:3,stride:16}},{name:"shoal",emitted:"shoal",type:"array<f32,32>",offset:336,align:4,size:128,shape:{kind:"array",element:{kind:"scalar",type:"f32"},length:32,stride:4}},{name:"breaking",emitted:"breaking",type:"array<f32,32>",offset:464,align:4,size:128,shape:{kind:"array",element:{kind:"scalar",type:"f32"},length:32,stride:4}},{name:"tile",emitted:"tile",type:"vec2<f32>",offset:592,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"skip",emitted:"skip",type:"f32",offset:600,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"surfSediment",emitted:"surfSediment",type:"f32",offset:604,align:4,size:4,shape:{kind:"scalar",type:"f32"}}]}},{name:"Surf",emitted:"Surf",fields:[{name:"height",emitted:"height",type:"f32"},{name:"slope",emitted:"slope",type:"vec2<f32>"},{name:"active",emitted:"active_",type:"f32"},{name:"residual",emitted:"residual",type:"f32"},{name:"weight",emitted:"weight",type:"f32"},{name:"crest",emitted:"crest",type:"f32"},{name:"shift",emitted:"shift",type:"vec2<f32>"},{name:"phase",emitted:"phase",type:"f32"},{name:"amplitude",emitted:"amplitude",type:"f32"},{name:"widths",emitted:"widths",type:"vec2<f32>"},{name:"run",emitted:"run",type:"f32"},{name:"seaward",emitted:"seaward",type:"vec2<f32>"}],uniform:{name:"Surf",emitted:"Surf",size:80,align:16,fields:[{name:"height",emitted:"height",type:"f32",offset:0,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"slope",emitted:"slope",type:"vec2<f32>",offset:8,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"active",emitted:"active_",type:"f32",offset:16,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"residual",emitted:"residual",type:"f32",offset:20,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"weight",emitted:"weight",type:"f32",offset:24,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"crest",emitted:"crest",type:"f32",offset:28,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"shift",emitted:"shift",type:"vec2<f32>",offset:32,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"phase",emitted:"phase",type:"f32",offset:40,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"amplitude",emitted:"amplitude",type:"f32",offset:44,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"widths",emitted:"widths",type:"vec2<f32>",offset:48,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"run",emitted:"run",type:"f32",offset:56,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"seaward",emitted:"seaward",type:"vec2<f32>",offset:64,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}}]},storage:{name:"Surf",emitted:"Surf",size:72,align:8,fields:[{name:"height",emitted:"height",type:"f32",offset:0,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"slope",emitted:"slope",type:"vec2<f32>",offset:8,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"active",emitted:"active_",type:"f32",offset:16,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"residual",emitted:"residual",type:"f32",offset:20,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"weight",emitted:"weight",type:"f32",offset:24,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"crest",emitted:"crest",type:"f32",offset:28,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"shift",emitted:"shift",type:"vec2<f32>",offset:32,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"phase",emitted:"phase",type:"f32",offset:40,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"amplitude",emitted:"amplitude",type:"f32",offset:44,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"widths",emitted:"widths",type:"vec2<f32>",offset:48,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"run",emitted:"run",type:"f32",offset:56,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"seaward",emitted:"seaward",type:"vec2<f32>",offset:64,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}}]}}],overrides:[],features:[],gl:{computes:{wetStep:{entry:"wetStep",layout:{width:2048,layerRows:2048},vertex:`#version 300 es
precision highp float;
precision highp int;
precision highp usampler2DArray;

struct Cascade {
  float length;
  float shortWave;
  float longWave;
  float variance;
};
const float PI = 3.14159265358979;
const float GRAVITY = 9.81;
const float BREAKER_INDEX = 0.78;
const float BORE_INDEX = 0.55;
const float SURF_ACTIVE = 0.6;
const float SURF_RESIDUAL = 3.53;
const float FOAM_ADVANCE = 0.6;
const float UPRUSH = 0.35;
uint _phx_pc = 0u;
uvec2 _phv0_at = uvec2(0u);
vec4 _phv1_t = vec4(0.0);
vec2 _phv2_p = vec2(0.0);
float _phv3_level = 0.0;
vec4 _phv4_prev = vec4(0.0);
float _phv5_damp = 0.0;
float _phv6_film = 0.0;
ivec2 _phv7_c = ivec2(0);
vec4 _phv8_v = vec4(0.0);
uint _phx_t0 = 0u;
uint[16] _phx_la = uint[16](0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u);
uint[16] _phx_lv = uint[16](0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u);
uint _phx_ln = 0u;
uint _phx_wg = 0u;
uniform sampler2D _phx_tex0;

layout(std140) uniform _PhSize0 {
  uvec4 s;
} _phx_size0;

layout(std140) uniform View {
  mat4 viewProj;
  mat4 invViewProj;
  vec3 camera;
  float time;
  vec3 sunDir;
  float horizon;
  vec3 sunIrradiance;
  float exposure;
  vec3 skyIrradiance;
  float debug;
  vec2 grid;
  vec2 screen;
  vec2 terrainGrid;
  vec2 terrainMesh;
  float terrainSize;
  float dt;
  float setup;
  float swash;
  float swashPeriod;
  float surfWidth;
  float deanA;
  float filmRate;
  float dampRate;
  float waterOff;
  float shoalDepth;
  float hs;
  float fadeOff;
  float windAngle;
  float foamScale;
  float windSpeed;
  Cascade[3] cascades;
  float[32] shoal;
  float[32] breaking;
  vec2 tile;
  float skip;
  float surfSediment;
} V;

uniform sampler2D _phx_tex1;

layout(std140) uniform _PhCtl {
  uvec4 nwg;
  uvec4 misc;
  uvec4[4] lens;
} _phx_ctl;

uniform usampler2DArray _phx_rec;

uniform usampler2DArray _phx_inv;
uint _udiv(uint a, uint b) {
  return a / max(b, 1u);
}

uint _urem(uint a, uint b) {
  return a % max(b, 1u);
}

int _f2i(float x) {
  return int(mix(clamp(x, -2147483648.0, 2147483520.0), 0.0, isnan(x)));
}

uint _f2u(float x) {
  return uint(mix(clamp(x, 0.0, 4294967040.0), 0.0, isnan(x)));
}

uvec2 _f2u(vec2 x) {
  return uvec2(_f2u(x.x), _f2u(x.y));
}
void _phStore(uint root, uint word, uint bits) {
  switch (root) {
    case 0u: {
      if ((word < (_phx_ctl.lens[0u].x * 4u))) {
        _phx_la[_phx_ln] = word;
        _phx_lv[_phx_ln] = bits;
        _phx_ln = (_phx_ln + 1u);
      }
      break;
    }
    default: {

    }
  }
}

void _phx_run(uvec3 gid) {
  for (int _phx_loop = 0; true; _phx_loop = (_phx_loop + 1)) {
    switch (_phx_pc) {
      case 0u: {
        _phv0_at = (gid.xy + _f2u(V.tile));
        _phv1_t = texelFetch(_phx_tex1, ivec2(_phv0_at), int(0u));
        _phv2_p = ((((vec2(float(_phv0_at.x), float(_phv0_at.y)) + 0.5) / V.terrainGrid) - 0.5) * V.terrainSize);
        float _i3a1 = max((-_phv1_t.z), 0.0);
        float _i3_theta = (((V.time + ((1.5 * pow(_i3a1, 0.6666666666666666)) / sqrt((GRAVITY * V.deanA)))) / (0.5 * V.swashPeriod)) + (0.07 * ((1.7 * sin(((_phv2_p.x / 47.0) + (1.3 * sin((_phv2_p.y / 61.0)))))) + (1.1 * sin(((_phv2_p.y / 38.0) + 0.6))))));
        int _i3_k = _f2i(floor(_i3_theta));
        float _i3_u = (_i3_theta - floor(_i3_theta));
        float _i3_x = mix(((_i3_u - UPRUSH) / (1.0 - UPRUSH)), (1.0 - (_i3_u / UPRUSH)), (_i3_u < UPRUSH));
        float _i3_run = (1.0 - (_i3_x * _i3_x));
        float _i3_reach = clamp((1.0 - (_i3a1 / (0.3 * V.surfWidth))), 0.0, 1.0);
        uint _i3_a0 = ((uint(_i3_k) * 2654435761u) + 1481765933u);
        uint _i3_a = ((_i3_a0 ^ (_i3_a0 >> 16u)) * 2246822519u);
        uint _i3_b = ((_i3_a ^ (_i3_a >> 13u)) * 3266489917u);
        uint _i3_ret = (_i3_b ^ (_i3_b >> 16u));
        float _i3_u_ = ((float((_i3_ret >> 8u)) + 0.5) * 5.960464477539063e-8);
        float _i3_ret_ = clamp(sqrt((-log(_i3_u_))), 0.45, 1.75);
        float _i3_level = ((V.setup * clamp((1.0 - (_i3a1 / V.surfWidth)), 0.0, 1.0)) + ((V.swash * ((_i3_run * clamp((0.45 + (0.6 * _i3_ret_)), 0.65, 1.1)) - 0.5)) * _i3_reach));
        _phv3_level = _i3_level;
        _phv4_prev = texelFetch(_phx_tex0, ivec2(_phv0_at), int(0u));
        _phv5_damp = max(_phv3_level, (_phv4_prev.x - (V.dampRate * V.dt)));
        _phv6_film = max(_phv3_level, (_phv4_prev.y - (V.filmRate * V.dt)));
        _phv7_c = ivec2(_phv0_at);
        _phv8_v = vec4(_phv5_damp, _phv6_film, _phv3_level, 0.0);
        if ((((_phv7_c.x >= 0) && (_phv7_c.x < int(_phx_size0.s.x))) && ((_phv7_c.y >= 0) && (_phv7_c.y < int(_phx_size0.s.y))))) {
          _phx_pc = 3u;
        } else {
          _phx_pc = 4u;
        }
        break;
      }
      case 1u: {
        _phx_pc = 6u;
        return;
      }
      case 2u: {
        _phx_pc = 1u;
        break;
      }
      case 3u: {
        _phx_t0 = ((uint(_phv7_c.y) * _phx_size0.s.x) + uint(_phv7_c.x));
        _phStore(0u, (_phx_t0 * 4u), floatBitsToUint(_phv8_v.x));
        _phStore(0u, ((_phx_t0 * 4u) + 1u), floatBitsToUint(_phv8_v.y));
        _phStore(0u, ((_phx_t0 * 4u) + 2u), floatBitsToUint(_phv8_v.z));
        _phStore(0u, ((_phx_t0 * 4u) + 3u), floatBitsToUint(_phv8_v.w));
        _phx_pc = 2u;
        break;
      }
      case 4u: {
        _phx_pc = 2u;
        break;
      }
      case 5u: {
        _phx_pc = 6u;
        return;
      }
      default: {
        return;
      }
    }
  }
}
flat out uvec4 _phx_o0;
flat out uvec4 _phx_o1;
flat out uvec4 _phx_o2;
flat out uvec4 _phx_o3;
flat out uvec4 _phx_o4;
flat out uvec4 _phx_o5;
flat out uvec4 _phx_o6;
flat out uvec4 _phx_o7;
flat out uvec4 _phx_o8;
flat out uvec4 _phx_o9;
flat out uvec4 _phx_o10;
flat out uvec4 _phx_o11;
flat out uvec4 _phx_o12;
flat out uvec4 _phx_o13;
flat out uvec4 _phx_o14;

void main() {
  uint vi = uint(gl_VertexID);
  uint[60] o = uint[60](0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u);
  uint local = (vi - _phx_ctl.misc.z);
  if ((vi < _phx_ctl.misc.y)) {
    uint lidx = (vi % 64u);
    uint wl = (vi / 64u);
    uvec3 wid = uvec3(_urem(wl, _phx_ctl.nwg.x), _urem(_udiv(wl, _phx_ctl.nwg.x), _phx_ctl.nwg.y), _udiv(wl, (_phx_ctl.nwg.x * _phx_ctl.nwg.y)));
    uvec3 lid = uvec3((lidx % 8u), ((lidx / 8u) % 8u), (lidx / 64u));
    _phx_wg = wl;
    _phx_ln = 0u;
    if (((_phx_ctl.misc.w & 1u) != 0u)) {
      _phx_pc = 0u;
      _phv0_at = uvec2(0u, 0u);
      _phv1_t = vec4(uintBitsToFloat(0u), uintBitsToFloat(0u), uintBitsToFloat(0u), uintBitsToFloat(0u));
      _phv2_p = vec2(uintBitsToFloat(0u), uintBitsToFloat(0u));
      _phv3_level = uintBitsToFloat(0u);
      _phv4_prev = vec4(uintBitsToFloat(0u), uintBitsToFloat(0u), uintBitsToFloat(0u), uintBitsToFloat(0u));
      _phv5_damp = uintBitsToFloat(0u);
      _phv6_film = uintBitsToFloat(0u);
      _phv7_c = ivec2(0, 0);
      _phv8_v = vec4(uintBitsToFloat(0u), uintBitsToFloat(0u), uintBitsToFloat(0u), uintBitsToFloat(0u));
      _phx_t0 = 0u;
    } else {
      uvec4 _phx_rt0 = texelFetch(_phx_rec, ivec3(ivec2(0, int((local % 2048u))), int(int((local / 2048u)))), int(0));
      uvec4 _phx_rt5 = texelFetch(_phx_rec, ivec3(ivec2(5, int((local % 2048u))), int(int((local / 2048u)))), int(0));
      uvec4 _phx_rt6 = texelFetch(_phx_rec, ivec3(ivec2(6, int((local % 2048u))), int(int((local / 2048u)))), int(0));
      uvec4 _phx_rt7 = texelFetch(_phx_rec, ivec3(ivec2(7, int((local % 2048u))), int(int((local / 2048u)))), int(0));
      uvec4 _phx_rt8 = texelFetch(_phx_rec, ivec3(ivec2(8, int((local % 2048u))), int(int((local / 2048u)))), int(0));
      uvec4 _phx_rt9 = texelFetch(_phx_rec, ivec3(ivec2(9, int((local % 2048u))), int(int((local / 2048u)))), int(0));
      uvec4 _phx_rt10 = texelFetch(_phx_rec, ivec3(ivec2(10, int((local % 2048u))), int(int((local / 2048u)))), int(0));
      _phx_pc = _phx_rt0.x;
      _phv0_at = uvec2(_phx_rt5.y, _phx_rt5.z);
      _phv1_t = vec4(uintBitsToFloat(_phx_rt5.w), uintBitsToFloat(_phx_rt6.x), uintBitsToFloat(_phx_rt6.y), uintBitsToFloat(_phx_rt6.z));
      _phv2_p = vec2(uintBitsToFloat(_phx_rt6.w), uintBitsToFloat(_phx_rt7.x));
      _phv3_level = uintBitsToFloat(_phx_rt7.y);
      _phv4_prev = vec4(uintBitsToFloat(_phx_rt7.z), uintBitsToFloat(_phx_rt7.w), uintBitsToFloat(_phx_rt8.x), uintBitsToFloat(_phx_rt8.y));
      _phv5_damp = uintBitsToFloat(_phx_rt8.z);
      _phv6_film = uintBitsToFloat(_phx_rt8.w);
      _phv7_c = ivec2(int(_phx_rt9.x), int(_phx_rt9.y));
      _phv8_v = vec4(uintBitsToFloat(_phx_rt9.z), uintBitsToFloat(_phx_rt9.w), uintBitsToFloat(_phx_rt10.x), uintBitsToFloat(_phx_rt10.y));
      _phx_t0 = _phx_rt10.z;
    }
    uvec4 _phx_iv = uvec4(1u, 0u, 0u, 0u);
    if (((_phx_ctl.misc.w & 2u) == 0u)) {
      _phx_iv = texelFetch(_phx_inv, ivec3(ivec2(int((vi % 2048u)), int(((vi / 2048u) % 2048u))), int(int(((vi / 2048u) / 2048u)))), int(0));
    }
    if ((_phx_iv.x != 0u)) {
      switch (_phx_pc) {
        default: {

        }
      }
      _phx_run(((wid * uvec3(8u, 8u, 1u)) + lid));
    }
    o[0u] = _phx_pc;
    o[21u] = _phv0_at.x;
    o[22u] = _phv0_at.y;
    o[23u] = floatBitsToUint(_phv1_t.x);
    o[24u] = floatBitsToUint(_phv1_t.y);
    o[25u] = floatBitsToUint(_phv1_t.z);
    o[26u] = floatBitsToUint(_phv1_t.w);
    o[27u] = floatBitsToUint(_phv2_p.x);
    o[28u] = floatBitsToUint(_phv2_p.y);
    o[29u] = floatBitsToUint(_phv3_level);
    o[30u] = floatBitsToUint(_phv4_prev.x);
    o[31u] = floatBitsToUint(_phv4_prev.y);
    o[32u] = floatBitsToUint(_phv4_prev.z);
    o[33u] = floatBitsToUint(_phv4_prev.w);
    o[34u] = floatBitsToUint(_phv5_damp);
    o[35u] = floatBitsToUint(_phv6_film);
    o[36u] = uint(_phv7_c.x);
    o[37u] = uint(_phv7_c.y);
    o[38u] = floatBitsToUint(_phv8_v.x);
    o[39u] = floatBitsToUint(_phv8_v.y);
    o[40u] = floatBitsToUint(_phv8_v.z);
    o[41u] = floatBitsToUint(_phv8_v.w);
    o[42u] = _phx_t0;
    o[1u] = _phx_ln;
    o[5u] = _phx_la[0u];
    o[43u] = _phx_lv[0u];
    o[6u] = _phx_la[1u];
    o[44u] = _phx_lv[1u];
    o[7u] = _phx_la[2u];
    o[45u] = _phx_lv[2u];
    o[8u] = _phx_la[3u];
    o[46u] = _phx_lv[3u];
    o[9u] = _phx_la[4u];
    o[47u] = _phx_lv[4u];
    o[10u] = _phx_la[5u];
    o[48u] = _phx_lv[5u];
    o[11u] = _phx_la[6u];
    o[49u] = _phx_lv[6u];
    o[12u] = _phx_la[7u];
    o[50u] = _phx_lv[7u];
    o[13u] = _phx_la[8u];
    o[51u] = _phx_lv[8u];
    o[14u] = _phx_la[9u];
    o[52u] = _phx_lv[9u];
    o[15u] = _phx_la[10u];
    o[53u] = _phx_lv[10u];
    o[16u] = _phx_la[11u];
    o[54u] = _phx_lv[11u];
    o[17u] = _phx_la[12u];
    o[55u] = _phx_lv[12u];
    o[18u] = _phx_la[13u];
    o[56u] = _phx_lv[13u];
    o[19u] = _phx_la[14u];
    o[57u] = _phx_lv[14u];
    o[20u] = _phx_la[15u];
    o[58u] = _phx_lv[15u];
    switch (_phx_pc) {
      default: {

      }
    }
  }
  gl_Position = vec4(0.0, 0.0, 0.0, 1.0);
  _phx_o0 = uvec4(o[(_phx_ctl.misc.x * 60u)], o[((_phx_ctl.misc.x * 60u) + 1u)], o[((_phx_ctl.misc.x * 60u) + 2u)], o[((_phx_ctl.misc.x * 60u) + 3u)]);
  _phx_o1 = uvec4(o[((_phx_ctl.misc.x * 60u) + 4u)], o[((_phx_ctl.misc.x * 60u) + 5u)], o[((_phx_ctl.misc.x * 60u) + 6u)], o[((_phx_ctl.misc.x * 60u) + 7u)]);
  _phx_o2 = uvec4(o[((_phx_ctl.misc.x * 60u) + 8u)], o[((_phx_ctl.misc.x * 60u) + 9u)], o[((_phx_ctl.misc.x * 60u) + 10u)], o[((_phx_ctl.misc.x * 60u) + 11u)]);
  _phx_o3 = uvec4(o[((_phx_ctl.misc.x * 60u) + 12u)], o[((_phx_ctl.misc.x * 60u) + 13u)], o[((_phx_ctl.misc.x * 60u) + 14u)], o[((_phx_ctl.misc.x * 60u) + 15u)]);
  _phx_o4 = uvec4(o[((_phx_ctl.misc.x * 60u) + 16u)], o[((_phx_ctl.misc.x * 60u) + 17u)], o[((_phx_ctl.misc.x * 60u) + 18u)], o[((_phx_ctl.misc.x * 60u) + 19u)]);
  _phx_o5 = uvec4(o[((_phx_ctl.misc.x * 60u) + 20u)], o[((_phx_ctl.misc.x * 60u) + 21u)], o[((_phx_ctl.misc.x * 60u) + 22u)], o[((_phx_ctl.misc.x * 60u) + 23u)]);
  _phx_o6 = uvec4(o[((_phx_ctl.misc.x * 60u) + 24u)], o[((_phx_ctl.misc.x * 60u) + 25u)], o[((_phx_ctl.misc.x * 60u) + 26u)], o[((_phx_ctl.misc.x * 60u) + 27u)]);
  _phx_o7 = uvec4(o[((_phx_ctl.misc.x * 60u) + 28u)], o[((_phx_ctl.misc.x * 60u) + 29u)], o[((_phx_ctl.misc.x * 60u) + 30u)], o[((_phx_ctl.misc.x * 60u) + 31u)]);
  _phx_o8 = uvec4(o[((_phx_ctl.misc.x * 60u) + 32u)], o[((_phx_ctl.misc.x * 60u) + 33u)], o[((_phx_ctl.misc.x * 60u) + 34u)], o[((_phx_ctl.misc.x * 60u) + 35u)]);
  _phx_o9 = uvec4(o[((_phx_ctl.misc.x * 60u) + 36u)], o[((_phx_ctl.misc.x * 60u) + 37u)], o[((_phx_ctl.misc.x * 60u) + 38u)], o[((_phx_ctl.misc.x * 60u) + 39u)]);
  _phx_o10 = uvec4(o[((_phx_ctl.misc.x * 60u) + 40u)], o[((_phx_ctl.misc.x * 60u) + 41u)], o[((_phx_ctl.misc.x * 60u) + 42u)], o[((_phx_ctl.misc.x * 60u) + 43u)]);
  _phx_o11 = uvec4(o[((_phx_ctl.misc.x * 60u) + 44u)], o[((_phx_ctl.misc.x * 60u) + 45u)], o[((_phx_ctl.misc.x * 60u) + 46u)], o[((_phx_ctl.misc.x * 60u) + 47u)]);
  _phx_o12 = uvec4(o[((_phx_ctl.misc.x * 60u) + 48u)], o[((_phx_ctl.misc.x * 60u) + 49u)], o[((_phx_ctl.misc.x * 60u) + 50u)], o[((_phx_ctl.misc.x * 60u) + 51u)]);
  _phx_o13 = uvec4(o[((_phx_ctl.misc.x * 60u) + 52u)], o[((_phx_ctl.misc.x * 60u) + 53u)], o[((_phx_ctl.misc.x * 60u) + 54u)], o[((_phx_ctl.misc.x * 60u) + 55u)]);
  _phx_o14 = uvec4(o[((_phx_ctl.misc.x * 60u) + 56u)], o[((_phx_ctl.misc.x * 60u) + 57u)], o[((_phx_ctl.misc.x * 60u) + 58u)], o[((_phx_ctl.misc.x * 60u) + 59u)]);
}
`,varyings:["_phx_o0","_phx_o1","_phx_o2","_phx_o3","_phx_o4","_phx_o5","_phx_o6","_phx_o7","_phx_o8","_phx_o9","_phx_o10","_phx_o11","_phx_o12","_phx_o13","_phx_o14"],workgroupSize:[8,8,1],roots:[{name:"wetNext",space:"storage",fixed:0,stride:4}],recordTexels:15,sliceTexels:15,slices:1,pcWord:0,countWord:1,requestAt:2,keysAt:5,valuesAt:43,init:[[0,[0]],[21,[0,0]],[23,[0,0,0,0]],[27,[0,0]],[29,[0]],[30,[0,0,0,0]],[34,[0]],[35,[0]],[36,[0,0]],[38,[0,0,0,0]],[42,[0]]],lengthWords:{},done:6,cuts:{},barriers:{},requests:{},uniforms:[{name:"_phx_size0",block:"_PhSize0",layout:{kind:"struct",size:16,fields:[{name:"s",offset:0,layout:{kind:"vector",size:4,type:"u32"}}]}},{name:"V",block:"View",layout:{kind:"struct",size:1376,fields:[{name:"viewProj",offset:0,layout:{kind:"matrix",columns:4,rows:4,columnStride:16}},{name:"invViewProj",offset:64,layout:{kind:"matrix",columns:4,rows:4,columnStride:16}},{name:"camera",offset:128,layout:{kind:"vector",size:3,type:"f32"}},{name:"time",offset:140,layout:{kind:"scalar",type:"f32"}},{name:"sunDir",offset:144,layout:{kind:"vector",size:3,type:"f32"}},{name:"horizon",offset:156,layout:{kind:"scalar",type:"f32"}},{name:"sunIrradiance",offset:160,layout:{kind:"vector",size:3,type:"f32"}},{name:"exposure",offset:172,layout:{kind:"scalar",type:"f32"}},{name:"skyIrradiance",offset:176,layout:{kind:"vector",size:3,type:"f32"}},{name:"debug",offset:188,layout:{kind:"scalar",type:"f32"}},{name:"grid",offset:192,layout:{kind:"vector",size:2,type:"f32"}},{name:"screen",offset:200,layout:{kind:"vector",size:2,type:"f32"}},{name:"terrainGrid",offset:208,layout:{kind:"vector",size:2,type:"f32"}},{name:"terrainMesh",offset:216,layout:{kind:"vector",size:2,type:"f32"}},{name:"terrainSize",offset:224,layout:{kind:"scalar",type:"f32"}},{name:"dt",offset:228,layout:{kind:"scalar",type:"f32"}},{name:"setup",offset:232,layout:{kind:"scalar",type:"f32"}},{name:"swash",offset:236,layout:{kind:"scalar",type:"f32"}},{name:"swashPeriod",offset:240,layout:{kind:"scalar",type:"f32"}},{name:"surfWidth",offset:244,layout:{kind:"scalar",type:"f32"}},{name:"deanA",offset:248,layout:{kind:"scalar",type:"f32"}},{name:"filmRate",offset:252,layout:{kind:"scalar",type:"f32"}},{name:"dampRate",offset:256,layout:{kind:"scalar",type:"f32"}},{name:"waterOff",offset:260,layout:{kind:"scalar",type:"f32"}},{name:"shoalDepth",offset:264,layout:{kind:"scalar",type:"f32"}},{name:"hs",offset:268,layout:{kind:"scalar",type:"f32"}},{name:"fadeOff",offset:272,layout:{kind:"scalar",type:"f32"}},{name:"windAngle",offset:276,layout:{kind:"scalar",type:"f32"}},{name:"foamScale",offset:280,layout:{kind:"scalar",type:"f32"}},{name:"windSpeed",offset:284,layout:{kind:"scalar",type:"f32"}},{name:"cascades",offset:288,layout:{kind:"array",length:3,stride:16,element:{kind:"struct",size:16,fields:[{name:"length",offset:0,layout:{kind:"scalar",type:"f32"}},{name:"shortWave",offset:4,layout:{kind:"scalar",type:"f32"}},{name:"longWave",offset:8,layout:{kind:"scalar",type:"f32"}},{name:"variance",offset:12,layout:{kind:"scalar",type:"f32"}}]}}},{name:"shoal",offset:336,layout:{kind:"array",length:32,stride:16,element:{kind:"scalar",type:"f32"}}},{name:"breaking",offset:848,layout:{kind:"array",length:32,stride:16,element:{kind:"scalar",type:"f32"}}},{name:"tile",offset:1360,layout:{kind:"vector",size:2,type:"f32"}},{name:"skip",offset:1368,layout:{kind:"scalar",type:"f32"}},{name:"surfSediment",offset:1372,layout:{kind:"scalar",type:"f32"}}]}}],textures:[{name:"wetPrev",sampler:null,sample:"float"},{name:"terrainTex",sampler:null,sample:"float"}],storageTextures:[{name:"wetNext",format:"rgba16float",access:"write",texel:"float",size:"_phx_size0"}]},wetInit:{entry:"wetInit",layout:{width:2048,layerRows:2048},vertex:`#version 300 es
precision highp float;
precision highp int;
precision highp usampler2DArray;

struct Cascade {
  float length;
  float shortWave;
  float longWave;
  float variance;
};
const float PI = 3.14159265358979;
const float GRAVITY = 9.81;
const float BREAKER_INDEX = 0.78;
const float BORE_INDEX = 0.55;
const float SURF_ACTIVE = 0.6;
const float SURF_RESIDUAL = 3.53;
const float FOAM_ADVANCE = 0.6;
const float UPRUSH = 0.35;
uint _phx_pc = 0u;
float _phv0_top = 0.0;
ivec2 _phv1_c = ivec2(0);
vec4 _phv2_v = vec4(0.0);
uint _phx_t0 = 0u;
uint[16] _phx_la = uint[16](0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u);
uint[16] _phx_lv = uint[16](0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u);
uint _phx_ln = 0u;
uint _phx_wg = 0u;
layout(std140) uniform _PhSize0 {
  uvec4 s;
} _phx_size0;

layout(std140) uniform View {
  mat4 viewProj;
  mat4 invViewProj;
  vec3 camera;
  float time;
  vec3 sunDir;
  float horizon;
  vec3 sunIrradiance;
  float exposure;
  vec3 skyIrradiance;
  float debug;
  vec2 grid;
  vec2 screen;
  vec2 terrainGrid;
  vec2 terrainMesh;
  float terrainSize;
  float dt;
  float setup;
  float swash;
  float swashPeriod;
  float surfWidth;
  float deanA;
  float filmRate;
  float dampRate;
  float waterOff;
  float shoalDepth;
  float hs;
  float fadeOff;
  float windAngle;
  float foamScale;
  float windSpeed;
  Cascade[3] cascades;
  float[32] shoal;
  float[32] breaking;
  vec2 tile;
  float skip;
  float surfSediment;
} V;

layout(std140) uniform _PhCtl {
  uvec4 nwg;
  uvec4 misc;
  uvec4[4] lens;
} _phx_ctl;

uniform usampler2DArray _phx_rec;

uniform usampler2DArray _phx_inv;
uint _udiv(uint a, uint b) {
  return a / max(b, 1u);
}

uint _urem(uint a, uint b) {
  return a % max(b, 1u);
}

uint _f2u(float x) {
  return uint(mix(clamp(x, 0.0, 4294967040.0), 0.0, isnan(x)));
}

uvec2 _f2u(vec2 x) {
  return uvec2(_f2u(x.x), _f2u(x.y));
}
void _phStore(uint root, uint word, uint bits) {
  switch (root) {
    case 0u: {
      if ((word < (_phx_ctl.lens[0u].x * 4u))) {
        _phx_la[_phx_ln] = word;
        _phx_lv[_phx_ln] = bits;
        _phx_ln = (_phx_ln + 1u);
      }
      break;
    }
    default: {

    }
  }
}

void _phx_run(uvec3 gid) {
  for (int _phx_loop = 0; true; _phx_loop = (_phx_loop + 1)) {
    switch (_phx_pc) {
      case 0u: {
        _phv0_top = (V.setup + (0.5 * V.swash));
        _phv1_c = ivec2((gid.xy + _f2u(V.tile)));
        _phv2_v = vec4(_phv0_top, -10.0, 0.0, 0.0);
        if ((((_phv1_c.x >= 0) && (_phv1_c.x < int(_phx_size0.s.x))) && ((_phv1_c.y >= 0) && (_phv1_c.y < int(_phx_size0.s.y))))) {
          _phx_pc = 3u;
        } else {
          _phx_pc = 4u;
        }
        break;
      }
      case 1u: {
        _phx_pc = 6u;
        return;
      }
      case 2u: {
        _phx_pc = 1u;
        break;
      }
      case 3u: {
        _phx_t0 = ((uint(_phv1_c.y) * _phx_size0.s.x) + uint(_phv1_c.x));
        _phStore(0u, (_phx_t0 * 4u), floatBitsToUint(_phv2_v.x));
        _phStore(0u, ((_phx_t0 * 4u) + 1u), floatBitsToUint(_phv2_v.y));
        _phStore(0u, ((_phx_t0 * 4u) + 2u), floatBitsToUint(_phv2_v.z));
        _phStore(0u, ((_phx_t0 * 4u) + 3u), floatBitsToUint(_phv2_v.w));
        _phx_pc = 2u;
        break;
      }
      case 4u: {
        _phx_pc = 2u;
        break;
      }
      case 5u: {
        _phx_pc = 6u;
        return;
      }
      default: {
        return;
      }
    }
  }
}
flat out uvec4 _phx_o0;
flat out uvec4 _phx_o1;
flat out uvec4 _phx_o2;
flat out uvec4 _phx_o3;
flat out uvec4 _phx_o4;
flat out uvec4 _phx_o5;
flat out uvec4 _phx_o6;
flat out uvec4 _phx_o7;
flat out uvec4 _phx_o8;
flat out uvec4 _phx_o9;
flat out uvec4 _phx_o10;
flat out uvec4 _phx_o11;

void main() {
  uint vi = uint(gl_VertexID);
  uint[48] o = uint[48](0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u);
  uint local = (vi - _phx_ctl.misc.z);
  if ((vi < _phx_ctl.misc.y)) {
    uint lidx = (vi % 64u);
    uint wl = (vi / 64u);
    uvec3 wid = uvec3(_urem(wl, _phx_ctl.nwg.x), _urem(_udiv(wl, _phx_ctl.nwg.x), _phx_ctl.nwg.y), _udiv(wl, (_phx_ctl.nwg.x * _phx_ctl.nwg.y)));
    uvec3 lid = uvec3((lidx % 8u), ((lidx / 8u) % 8u), (lidx / 64u));
    _phx_wg = wl;
    _phx_ln = 0u;
    if (((_phx_ctl.misc.w & 1u) != 0u)) {
      _phx_pc = 0u;
      _phv0_top = uintBitsToFloat(0u);
      _phv1_c = ivec2(0, 0);
      _phv2_v = vec4(uintBitsToFloat(0u), uintBitsToFloat(0u), uintBitsToFloat(0u), uintBitsToFloat(0u));
      _phx_t0 = 0u;
    } else {
      uvec4 _phx_rt0 = texelFetch(_phx_rec, ivec3(ivec2(0, int((local % 2048u))), int(int((local / 2048u)))), int(0));
      uvec4 _phx_rt5 = texelFetch(_phx_rec, ivec3(ivec2(5, int((local % 2048u))), int(int((local / 2048u)))), int(0));
      uvec4 _phx_rt6 = texelFetch(_phx_rec, ivec3(ivec2(6, int((local % 2048u))), int(int((local / 2048u)))), int(0));
      uvec4 _phx_rt7 = texelFetch(_phx_rec, ivec3(ivec2(7, int((local % 2048u))), int(int((local / 2048u)))), int(0));
      _phx_pc = _phx_rt0.x;
      _phv0_top = uintBitsToFloat(_phx_rt5.y);
      _phv1_c = ivec2(int(_phx_rt5.z), int(_phx_rt5.w));
      _phv2_v = vec4(uintBitsToFloat(_phx_rt6.x), uintBitsToFloat(_phx_rt6.y), uintBitsToFloat(_phx_rt6.z), uintBitsToFloat(_phx_rt6.w));
      _phx_t0 = _phx_rt7.x;
    }
    uvec4 _phx_iv = uvec4(1u, 0u, 0u, 0u);
    if (((_phx_ctl.misc.w & 2u) == 0u)) {
      _phx_iv = texelFetch(_phx_inv, ivec3(ivec2(int((vi % 2048u)), int(((vi / 2048u) % 2048u))), int(int(((vi / 2048u) / 2048u)))), int(0));
    }
    if ((_phx_iv.x != 0u)) {
      switch (_phx_pc) {
        default: {

        }
      }
      _phx_run(((wid * uvec3(8u, 8u, 1u)) + lid));
    }
    o[0u] = _phx_pc;
    o[21u] = floatBitsToUint(_phv0_top);
    o[22u] = uint(_phv1_c.x);
    o[23u] = uint(_phv1_c.y);
    o[24u] = floatBitsToUint(_phv2_v.x);
    o[25u] = floatBitsToUint(_phv2_v.y);
    o[26u] = floatBitsToUint(_phv2_v.z);
    o[27u] = floatBitsToUint(_phv2_v.w);
    o[28u] = _phx_t0;
    o[1u] = _phx_ln;
    o[5u] = _phx_la[0u];
    o[29u] = _phx_lv[0u];
    o[6u] = _phx_la[1u];
    o[30u] = _phx_lv[1u];
    o[7u] = _phx_la[2u];
    o[31u] = _phx_lv[2u];
    o[8u] = _phx_la[3u];
    o[32u] = _phx_lv[3u];
    o[9u] = _phx_la[4u];
    o[33u] = _phx_lv[4u];
    o[10u] = _phx_la[5u];
    o[34u] = _phx_lv[5u];
    o[11u] = _phx_la[6u];
    o[35u] = _phx_lv[6u];
    o[12u] = _phx_la[7u];
    o[36u] = _phx_lv[7u];
    o[13u] = _phx_la[8u];
    o[37u] = _phx_lv[8u];
    o[14u] = _phx_la[9u];
    o[38u] = _phx_lv[9u];
    o[15u] = _phx_la[10u];
    o[39u] = _phx_lv[10u];
    o[16u] = _phx_la[11u];
    o[40u] = _phx_lv[11u];
    o[17u] = _phx_la[12u];
    o[41u] = _phx_lv[12u];
    o[18u] = _phx_la[13u];
    o[42u] = _phx_lv[13u];
    o[19u] = _phx_la[14u];
    o[43u] = _phx_lv[14u];
    o[20u] = _phx_la[15u];
    o[44u] = _phx_lv[15u];
    switch (_phx_pc) {
      default: {

      }
    }
  }
  gl_Position = vec4(0.0, 0.0, 0.0, 1.0);
  _phx_o0 = uvec4(o[(_phx_ctl.misc.x * 48u)], o[((_phx_ctl.misc.x * 48u) + 1u)], o[((_phx_ctl.misc.x * 48u) + 2u)], o[((_phx_ctl.misc.x * 48u) + 3u)]);
  _phx_o1 = uvec4(o[((_phx_ctl.misc.x * 48u) + 4u)], o[((_phx_ctl.misc.x * 48u) + 5u)], o[((_phx_ctl.misc.x * 48u) + 6u)], o[((_phx_ctl.misc.x * 48u) + 7u)]);
  _phx_o2 = uvec4(o[((_phx_ctl.misc.x * 48u) + 8u)], o[((_phx_ctl.misc.x * 48u) + 9u)], o[((_phx_ctl.misc.x * 48u) + 10u)], o[((_phx_ctl.misc.x * 48u) + 11u)]);
  _phx_o3 = uvec4(o[((_phx_ctl.misc.x * 48u) + 12u)], o[((_phx_ctl.misc.x * 48u) + 13u)], o[((_phx_ctl.misc.x * 48u) + 14u)], o[((_phx_ctl.misc.x * 48u) + 15u)]);
  _phx_o4 = uvec4(o[((_phx_ctl.misc.x * 48u) + 16u)], o[((_phx_ctl.misc.x * 48u) + 17u)], o[((_phx_ctl.misc.x * 48u) + 18u)], o[((_phx_ctl.misc.x * 48u) + 19u)]);
  _phx_o5 = uvec4(o[((_phx_ctl.misc.x * 48u) + 20u)], o[((_phx_ctl.misc.x * 48u) + 21u)], o[((_phx_ctl.misc.x * 48u) + 22u)], o[((_phx_ctl.misc.x * 48u) + 23u)]);
  _phx_o6 = uvec4(o[((_phx_ctl.misc.x * 48u) + 24u)], o[((_phx_ctl.misc.x * 48u) + 25u)], o[((_phx_ctl.misc.x * 48u) + 26u)], o[((_phx_ctl.misc.x * 48u) + 27u)]);
  _phx_o7 = uvec4(o[((_phx_ctl.misc.x * 48u) + 28u)], o[((_phx_ctl.misc.x * 48u) + 29u)], o[((_phx_ctl.misc.x * 48u) + 30u)], o[((_phx_ctl.misc.x * 48u) + 31u)]);
  _phx_o8 = uvec4(o[((_phx_ctl.misc.x * 48u) + 32u)], o[((_phx_ctl.misc.x * 48u) + 33u)], o[((_phx_ctl.misc.x * 48u) + 34u)], o[((_phx_ctl.misc.x * 48u) + 35u)]);
  _phx_o9 = uvec4(o[((_phx_ctl.misc.x * 48u) + 36u)], o[((_phx_ctl.misc.x * 48u) + 37u)], o[((_phx_ctl.misc.x * 48u) + 38u)], o[((_phx_ctl.misc.x * 48u) + 39u)]);
  _phx_o10 = uvec4(o[((_phx_ctl.misc.x * 48u) + 40u)], o[((_phx_ctl.misc.x * 48u) + 41u)], o[((_phx_ctl.misc.x * 48u) + 42u)], o[((_phx_ctl.misc.x * 48u) + 43u)]);
  _phx_o11 = uvec4(o[((_phx_ctl.misc.x * 48u) + 44u)], o[((_phx_ctl.misc.x * 48u) + 45u)], o[((_phx_ctl.misc.x * 48u) + 46u)], o[((_phx_ctl.misc.x * 48u) + 47u)]);
}
`,varyings:["_phx_o0","_phx_o1","_phx_o2","_phx_o3","_phx_o4","_phx_o5","_phx_o6","_phx_o7","_phx_o8","_phx_o9","_phx_o10","_phx_o11"],workgroupSize:[8,8,1],roots:[{name:"wetNext",space:"storage",fixed:0,stride:4}],recordTexels:12,sliceTexels:12,slices:1,pcWord:0,countWord:1,requestAt:2,keysAt:5,valuesAt:29,init:[[0,[0]],[21,[0]],[22,[0,0]],[24,[0,0,0,0]],[28,[0]]],lengthWords:{},done:6,cuts:{},barriers:{},requests:{},uniforms:[{name:"_phx_size0",block:"_PhSize0",layout:{kind:"struct",size:16,fields:[{name:"s",offset:0,layout:{kind:"vector",size:4,type:"u32"}}]}},{name:"V",block:"View",layout:{kind:"struct",size:1376,fields:[{name:"viewProj",offset:0,layout:{kind:"matrix",columns:4,rows:4,columnStride:16}},{name:"invViewProj",offset:64,layout:{kind:"matrix",columns:4,rows:4,columnStride:16}},{name:"camera",offset:128,layout:{kind:"vector",size:3,type:"f32"}},{name:"time",offset:140,layout:{kind:"scalar",type:"f32"}},{name:"sunDir",offset:144,layout:{kind:"vector",size:3,type:"f32"}},{name:"horizon",offset:156,layout:{kind:"scalar",type:"f32"}},{name:"sunIrradiance",offset:160,layout:{kind:"vector",size:3,type:"f32"}},{name:"exposure",offset:172,layout:{kind:"scalar",type:"f32"}},{name:"skyIrradiance",offset:176,layout:{kind:"vector",size:3,type:"f32"}},{name:"debug",offset:188,layout:{kind:"scalar",type:"f32"}},{name:"grid",offset:192,layout:{kind:"vector",size:2,type:"f32"}},{name:"screen",offset:200,layout:{kind:"vector",size:2,type:"f32"}},{name:"terrainGrid",offset:208,layout:{kind:"vector",size:2,type:"f32"}},{name:"terrainMesh",offset:216,layout:{kind:"vector",size:2,type:"f32"}},{name:"terrainSize",offset:224,layout:{kind:"scalar",type:"f32"}},{name:"dt",offset:228,layout:{kind:"scalar",type:"f32"}},{name:"setup",offset:232,layout:{kind:"scalar",type:"f32"}},{name:"swash",offset:236,layout:{kind:"scalar",type:"f32"}},{name:"swashPeriod",offset:240,layout:{kind:"scalar",type:"f32"}},{name:"surfWidth",offset:244,layout:{kind:"scalar",type:"f32"}},{name:"deanA",offset:248,layout:{kind:"scalar",type:"f32"}},{name:"filmRate",offset:252,layout:{kind:"scalar",type:"f32"}},{name:"dampRate",offset:256,layout:{kind:"scalar",type:"f32"}},{name:"waterOff",offset:260,layout:{kind:"scalar",type:"f32"}},{name:"shoalDepth",offset:264,layout:{kind:"scalar",type:"f32"}},{name:"hs",offset:268,layout:{kind:"scalar",type:"f32"}},{name:"fadeOff",offset:272,layout:{kind:"scalar",type:"f32"}},{name:"windAngle",offset:276,layout:{kind:"scalar",type:"f32"}},{name:"foamScale",offset:280,layout:{kind:"scalar",type:"f32"}},{name:"windSpeed",offset:284,layout:{kind:"scalar",type:"f32"}},{name:"cascades",offset:288,layout:{kind:"array",length:3,stride:16,element:{kind:"struct",size:16,fields:[{name:"length",offset:0,layout:{kind:"scalar",type:"f32"}},{name:"shortWave",offset:4,layout:{kind:"scalar",type:"f32"}},{name:"longWave",offset:8,layout:{kind:"scalar",type:"f32"}},{name:"variance",offset:12,layout:{kind:"scalar",type:"f32"}}]}}},{name:"shoal",offset:336,layout:{kind:"array",length:32,stride:16,element:{kind:"scalar",type:"f32"}}},{name:"breaking",offset:848,layout:{kind:"array",length:32,stride:16,element:{kind:"scalar",type:"f32"}}},{name:"tile",offset:1360,layout:{kind:"vector",size:2,type:"f32"}},{name:"skip",offset:1368,layout:{kind:"scalar",type:"f32"}},{name:"surfSediment",offset:1372,layout:{kind:"scalar",type:"f32"}}]}}],storageTextures:[{name:"wetNext",format:"rgba16float",access:"write",texel:"float",size:"_phx_size0"}]}}}},Rp=(function(t){return t.bindings.P={invViewProj:new Array(16).fill(0),viewProj0:new Array(16).fill(0),prevViewProj0:new Array(16).fill(0),camera:new Array(3).fill(0),mode:0,screen:new Array(2).fill(0),blend:0,exposure:0},t.bindings.O={attenuation:new Array(3).fill(0),index:0,scattering:new Array(3).fill(0),particleG:0,backscatter:new Array(3).fill(0),subgridSlope:0,particleScattering:new Array(3).fill(0),foamAlbedo:0,white:new Array(3).fill(0),reflectanceFactor:0,upwindShare:0},t.F={},{F:t.F,C:{},$:t}})(Nc({consoleSink:Kc})),Dp={schema:4,compiler:"0.1.0",wgsl:`const AGX_SATURATION: f32 = 1.2;

struct Optics {
  attenuation: vec3<f32>,
  index: f32,
  scattering: vec3<f32>,
  particleG: f32,
  backscatter: vec3<f32>,
  subgridSlope: f32,
  particleScattering: vec3<f32>,
  foamAlbedo: f32,
  white: vec3<f32>,
  reflectanceFactor: f32,
  upwindShare: f32,
}

struct Post {
  invViewProj: mat4x4<f32>,
  viewProj0: mat4x4<f32>,
  prevViewProj0: mat4x4<f32>,
  camera: vec3<f32>,
  mode: f32,
  screen: vec2<f32>,
  blend: f32,
  exposure: f32,
}

struct PostOut {
  @location(0) screen: vec4<f32>,
  @location(1) history: vec4<f32>,
}

@group(0) @binding(0) var<uniform> P: Post;
@group(0) @binding(1) var current: texture_2d<f32>;
@group(0) @binding(2) var history: texture_2d<f32>;
@group(0) @binding(3) var linearSmp: sampler;
@group(0) @binding(4) var<uniform> O: Optics;

fn display(radiance: vec3<f32>, exposure: f32) -> vec3<f32> {
  let _i2a0 = ((radiance / O.white) * exposure);
  let _i2_toRec2020 = mat3x3<f32>(vec3<f32>(0.6274, 0.0691, 0.0164), vec3<f32>(0.3293, 0.9195, 0.088), vec3<f32>(0.0433, 0.0113, 0.8956));
  let _i2_toSrgb = mat3x3<f32>(vec3<f32>(1.6605, -0.1246, -0.0182), vec3<f32>(-0.5876, 1.1329, -0.1006), vec3<f32>(-0.0728, -0.0083, 1.1187));
  let _i2_inset = mat3x3<f32>(vec3<f32>(0.856627153315983, 0.137318972929847, 0.11189821299995), vec3<f32>(0.0951212405381588, 0.761241990602591, 0.0767994186031903), vec3<f32>(0.0482516061458583, 0.101439036467562, 0.811302368396859));
  let _i2_outset = mat3x3<f32>(vec3<f32>(1.1271005818144368, -0.1413297634984383, -0.14132976349843826), vec3<f32>(-0.11060664309660323, 1.157823702216272, -0.11060664309660294), vec3<f32>(-0.016493938717834573, -0.016493938717834257, 1.2519364065950405));
  let _i2_scene = (_i2_inset * (_i2_toRec2020 * _i2a0));
  let _cse0 = vec3<f32>(0.0);
  let _cse1 = vec3<f32>(1.0);
  let _i2_encoded = clamp(((log2(max(_i2_scene, vec3<f32>(1e-10))) - vec3<f32>(-12.47393)) / 16.499999), _cse0, _cse1);
  let _i2_x2 = (_i2_encoded * _i2_encoded);
  let _i2_x4 = (_i2_x2 * _i2_x2);
  let _i2_ret = ((((((((_i2_x4 * _i2_x2) * 15.5) - ((_i2_x4 * _i2_encoded) * 40.14)) + (_i2_x4 * 31.96)) - ((_i2_x2 * _i2_encoded) * 6.868)) + (_i2_x2 * 0.4298)) + (_i2_encoded * 0.1191)) - vec3<f32>(0.00232));
  let _i2_optics_gray = vec3<f32>(dot(_i2_ret, vec3<f32>(0.2126, 0.7152, 0.0722)));
  let _i2_curved = (_i2_outset * (_i2_optics_gray + ((_i2_ret - _i2_optics_gray) * AGX_SATURATION)));
  let _i2_linear = (_i2_toSrgb * pow(max(_i2_curved, _cse0), vec3<f32>(2.2)));
  let _i2_a0 = clamp(_i2_linear, _cse0, _cse1);
  let _i2_low = (_i2_a0 * 12.92);
  let _i2_high = ((1.055 * pow(_i2_a0, vec3<f32>(0.4166666666666667))) - 0.055);
  let _i2_ret_ = select(_i2_high, _i2_low, (_i2_a0 <= vec3<f32>(0.0031308)));
  return _i2_ret_;
}

@vertex
fn postVs(@builtin(vertex_index) vi: u32) -> @builtin(position) vec4<f32> {
  return vec4<f32>(((f32((vi & 1u)) * 4.0) - 1.0), ((f32((vi >> 1u)) * 4.0) - 1.0), 0.0, 1.0);
}

fn compress(radiance: vec3<f32>) -> vec3<f32> {
  let x = ((radiance / O.white) * P.exposure);
  return (x / (1.0 + dot(x, vec3<f32>(0.2126, 0.7152, 0.0722))));
}

fn toYCoCg(c: vec3<f32>) -> vec3<f32> {
  let _cse0 = (0.5 * c.y);
  let _cse1 = (0.25 * c.z);
  return vec3<f32>((((0.25 * c.x) + _cse0) + _cse1), ((0.5 * c.x) - (0.5 * c.z)), (((-0.25 * c.x) + _cse0) - _cse1));
}

fn shown(uv: vec2<f32>) -> vec3<f32> {
  return display(textureSampleLevel(current, linearSmp, uv, 0.0).rgb, P.exposure);
}

fn temporal(px: vec2<i32>, uv: vec2<f32>) -> vec3<f32> {
  let _licm0 = vec2<i32>(0, 0);
  let limit = (vec2<i32>(P.screen) - vec2<i32>(1, 1));
  var low: vec3<f32> = vec3<f32>(1000000000.0, 1000000000.0, 1000000000.0);
  var high: vec3<f32> = vec3<f32>(-1000000000.0, -1000000000.0, -1000000000.0);
  var nearest: f32 = 1000000000.0;
  let _cse0 = vec3<f32>(0.0, 0.0, 0.0);
  var sum: vec3<f32> = _cse0;
  var squares: vec3<f32> = _cse0;
  for (var j: i32 = -1; (j <= 1); j = (j + 1)) {
    for (var i: i32 = -1; (i <= 1); i = (i + 1)) {
      let t = textureLoad(current, clamp((px + vec2<i32>(i, j)), _licm0, limit), 0u);
      let c = toYCoCg(compress(t.rgb));
      low = min(low, c);
      high = max(high, c);
      sum += c;
      squares += (c * c);
      nearest = min(nearest, t.a);
    }
  }
  let here = textureLoad(current, px, 0u).rgb;
  let _cse1 = ((uv.x * 2.0) - 1.0);
  let _cse2 = (1.0 - (uv.y * 2.0));
  let a = (P.invViewProj * vec4<f32>(_cse1, _cse2, 0.0, 1.0));
  let b = (P.invViewProj * vec4<f32>(_cse1, _cse2, 1.0, 1.0));
  let world = (P.camera + (normalize(((b.xyz / b.w) - (a.xyz / a.w))) * nearest));
  let _gv0 = vec4<f32>(world, 1.0);
  let now = (P.viewProj0 * _gv0);
  let before = (P.prevViewProj0 * _gv0);
  let move_ = (((before.xy / before.w) - (now.xy / now.w)) * vec2<f32>(0.5, -0.5));
  let past = (uv + move_);
  let old = toYCoCg(compress(textureSampleLevel(history, linearSmp, past, 0.0).rgb));
  let mean = (sum / 9.0);
  let spread = sqrt(max(((squares / 9.0) - (mean * mean)), _cse0));
  let kept = clamp(old, max(low, (mean - spread)), min(high, (mean + spread)));
  let outside = (((((past.x < 0.0) || (past.x > 1.0)) || (past.y < 0.0)) || (past.y > 1.0)) || (before.w <= 0.0));
  let moving = mix(0.5, P.blend, smoothstep(20.0, 400.0, nearest));
  let weight = select(max(P.blend, moving), 1.0, outside);
  let _i4a0 = mix(kept, toYCoCg(compress(here)), weight);
  let _i3a0 = vec3<f32>(((_i4a0.x + _i4a0.y) - _i4a0.z), (_i4a0.x + _i4a0.z), ((_i4a0.x - _i4a0.y) - _i4a0.z));
  let _i3_x = (_i3a0 / max((1.0 - dot(_i3a0, vec3<f32>(0.2126, 0.7152, 0.0722))), 0.0001));
  let _i3ret = ((_i3_x * O.white) / P.exposure);
  return _i3ret;
}

@fragment
fn postFs(@builtin(position) p: vec4<f32>) -> PostOut {
  let px = vec2<i32>(p.xy);
  let uv = (p.xy / P.screen);
  var linear: vec3<f32> = textureLoad(current, px, 0u).rgb;
  if ((P.mode == 2.0)) {
    linear = temporal(px, uv);
  }
  if ((P.mode == 3.0)) {
    linear = mix(textureLoad(history, px, 0u).rgb, linear, P.blend);
  }
  var screen: vec3<f32> = display(linear, P.exposure);
  if ((P.mode == 1.0)) {
    let _i5_texel = (vec2<f32>(1.0, 1.0) / P.screen);
    let _i5_middle = shown(uv);
    let _cse0 = vec3<f32>(0.299, 0.587, 0.114);
    let _gv0 = (-_i5_texel.x);
    let _gv1 = (-_i5_texel.y);
    let _i5_nw = dot(shown((uv + vec2<f32>(_gv0, _gv1))), _cse0);
    let _i5_ne = dot(shown((uv + vec2<f32>(_i5_texel.x, _gv1))), _cse0);
    let _i5_sw = dot(shown((uv + vec2<f32>(_gv0, _i5_texel.y))), _cse0);
    let _i5_se = dot(shown((uv + vec2<f32>(_i5_texel.x, _i5_texel.y))), _cse0);
    let _i5_m = dot(_i5_middle, _cse0);
    let _i5_low = min(_i5_m, min(min(_i5_nw, _i5_ne), min(_i5_sw, _i5_se)));
    let _i5_high = max(_i5_m, max(max(_i5_nw, _i5_ne), max(_i5_sw, _i5_se)));
    let _gv4 = (_i5_nw + _i5_ne);
    let _gv2 = (-(_gv4 - (_i5_sw + _i5_se)));
    let _gv3 = ((_i5_nw + _i5_sw) - (_i5_ne + _i5_se));
    let _i5_edge = vec2<f32>(_gv2, _gv3);
    let _i5_reduce = max((((_gv4 + _i5_sw) + _i5_se) * 0.03125), 0.0078125);
    let _i5_scale = (1.0 / (min(abs(_gv2), abs(_gv3)) + _i5_reduce));
    let _i5_dir = (clamp((_i5_edge * _i5_scale), vec2<f32>(-8.0, -8.0), vec2<f32>(8.0, 8.0)) * _i5_texel);
    let _i5_inner = ((shown((uv + (_i5_dir * -0.16666666666666669))) + shown((uv + (_i5_dir * 0.16666666666666663)))) * 0.5);
    let _lc0 = (_i5_dir * 0.5);
    let _i5_outer = ((_i5_inner * 0.5) + ((shown((uv - _lc0)) + shown((uv + _lc0))) * 0.25));
    let _i5_l = dot(_i5_outer, _cse0);
    let _i5ret = select(_i5_outer, _i5_inner, ((_i5_l < _i5_low) || (_i5_l > _i5_high)));
    screen = _i5ret;
  }
  return PostOut(vec4<f32>(screen, 1.0), vec4<f32>(linear, 1.0));
}
`,glsl:{vertex:`#version 300 es
precision highp float;
precision highp int;

const float AGX_SATURATION = 1.2;

void main() {
  uint vi = uint(gl_VertexID);
  gl_Position = vec4(((float((vi & 1u)) * 4.0) - 1.0), ((float((vi >> 1u)) * 4.0) - 1.0), 0.0, 1.0);
}
`,fragment:`#version 300 es
precision highp float;
precision highp int;

struct PostOut {
  vec4 screen;
  vec4 history_;
};
const float AGX_SATURATION = 1.2;
layout(std140) uniform Post {
  mat4 invViewProj;
  mat4 viewProj0;
  mat4 prevViewProj0;
  vec3 camera;
  float mode;
  vec2 screen;
  float blend;
  float exposure;
} P;

uniform sampler2D current;

uniform sampler2D history;

layout(std140) uniform Optics {
  vec3 attenuation;
  float index;
  vec3 scattering;
  float particleG;
  vec3 backscatter;
  float subgridSlope;
  vec3 particleScattering;
  float foamAlbedo;
  vec3 white;
  float reflectanceFactor;
  float upwindShare;
} O;
int _f2i(float x) {
  return int(mix(clamp(x, -2147483648.0, 2147483520.0), 0.0, isnan(x)));
}

ivec2 _f2i(vec2 x) {
  return ivec2(_f2i(x.x), _f2i(x.y));
}
vec3 display(vec3 radiance, float exposure) {
  vec3 _i2a0 = ((radiance / O.white) * exposure);
  mat3 _i2_toRec2020 = mat3(vec3(0.6274, 0.0691, 0.0164), vec3(0.3293, 0.9195, 0.088), vec3(0.0433, 0.0113, 0.8956));
  mat3 _i2_toSrgb = mat3(vec3(1.6605, -0.1246, -0.0182), vec3(-0.5876, 1.1329, -0.1006), vec3(-0.0728, -0.0083, 1.1187));
  mat3 _i2_inset = mat3(vec3(0.856627153315983, 0.137318972929847, 0.11189821299995), vec3(0.0951212405381588, 0.761241990602591, 0.0767994186031903), vec3(0.0482516061458583, 0.101439036467562, 0.811302368396859));
  mat3 _i2_outset = mat3(vec3(1.1271005818144368, -0.1413297634984383, -0.14132976349843826), vec3(-0.11060664309660323, 1.157823702216272, -0.11060664309660294), vec3(-0.016493938717834573, -0.016493938717834257, 1.2519364065950405));
  vec3 _i2_scene = (_i2_inset * (_i2_toRec2020 * _i2a0));
  vec3 _cse0 = vec3(0.0);
  vec3 _cse1 = vec3(1.0);
  vec3 _i2_encoded = clamp(((log2(max(_i2_scene, vec3(1e-10))) - vec3(-12.47393)) / 16.499999), _cse0, _cse1);
  vec3 _i2_x2 = (_i2_encoded * _i2_encoded);
  vec3 _i2_x4 = (_i2_x2 * _i2_x2);
  vec3 _i2_ret = ((((((((_i2_x4 * _i2_x2) * 15.5) - ((_i2_x4 * _i2_encoded) * 40.14)) + (_i2_x4 * 31.96)) - ((_i2_x2 * _i2_encoded) * 6.868)) + (_i2_x2 * 0.4298)) + (_i2_encoded * 0.1191)) - vec3(0.00232));
  vec3 _i2_optics_gray = vec3(dot(_i2_ret, vec3(0.2126, 0.7152, 0.0722)));
  vec3 _i2_curved = (_i2_outset * (_i2_optics_gray + ((_i2_ret - _i2_optics_gray) * AGX_SATURATION)));
  vec3 _i2_linear = (_i2_toSrgb * pow(max(_i2_curved, _cse0), vec3(2.2)));
  vec3 _i2_a0 = clamp(_i2_linear, _cse0, _cse1);
  vec3 _i2_low = (_i2_a0 * 12.92);
  vec3 _i2_high = ((1.055 * pow(_i2_a0, vec3(0.4166666666666667))) - 0.055);
  vec3 _i2_ret_ = mix(_i2_high, _i2_low, lessThanEqual(_i2_a0, vec3(0.0031308)));
  return _i2_ret_;
}

vec3 compress(vec3 radiance) {
  vec3 x = ((radiance / O.white) * P.exposure);
  return (x / (1.0 + dot(x, vec3(0.2126, 0.7152, 0.0722))));
}

vec3 toYCoCg(vec3 c) {
  float _cse0 = (0.5 * c.y);
  float _cse1 = (0.25 * c.z);
  return vec3((((0.25 * c.x) + _cse0) + _cse1), ((0.5 * c.x) - (0.5 * c.z)), (((-0.25 * c.x) + _cse0) - _cse1));
}

vec3 shown(vec2 uv) {
  return display(textureLod(current, uv, 0.0).rgb, P.exposure);
}

vec3 temporal(ivec2 px, vec2 uv) {
  ivec2 _licm0 = ivec2(0, 0);
  ivec2 limit = (_f2i(P.screen) - ivec2(1, 1));
  vec3 low = vec3(1000000000.0, 1000000000.0, 1000000000.0);
  vec3 high = vec3(-1000000000.0, -1000000000.0, -1000000000.0);
  float nearest = 1000000000.0;
  vec3 _cse0 = vec3(0.0, 0.0, 0.0);
  vec3 sum = _cse0;
  vec3 squares = _cse0;
  for (int j = -1; (j <= 1); j = (j + 1)) {
    for (int i = -1; (i <= 1); i = (i + 1)) {
      vec4 t = texelFetch(current, clamp((px + ivec2(i, j)), _licm0, limit), int(0u));
      vec3 c = toYCoCg(compress(t.rgb));
      low = min(low, c);
      high = max(high, c);
      sum += c;
      squares += (c * c);
      nearest = min(nearest, t.a);
    }
  }
  vec3 here = texelFetch(current, px, int(0u)).rgb;
  float _cse1 = ((uv.x * 2.0) - 1.0);
  float _cse2 = (1.0 - (uv.y * 2.0));
  vec4 a = (P.invViewProj * vec4(_cse1, _cse2, 0.0, 1.0));
  vec4 b = (P.invViewProj * vec4(_cse1, _cse2, 1.0, 1.0));
  vec3 world = (P.camera + (normalize(((b.xyz / b.w) - (a.xyz / a.w))) * nearest));
  vec4 _gv0 = vec4(world, 1.0);
  vec4 now = (P.viewProj0 * _gv0);
  vec4 before = (P.prevViewProj0 * _gv0);
  vec2 move = (((before.xy / before.w) - (now.xy / now.w)) * vec2(0.5, -0.5));
  vec2 past = (uv + move);
  vec3 old = toYCoCg(compress(textureLod(history, past, 0.0).rgb));
  vec3 mean = (sum / 9.0);
  vec3 spread = sqrt(max(((squares / 9.0) - (mean * mean)), _cse0));
  vec3 kept = clamp(old, max(low, (mean - spread)), min(high, (mean + spread)));
  bool outside = (((((past.x < 0.0) || (past.x > 1.0)) || (past.y < 0.0)) || (past.y > 1.0)) || (before.w <= 0.0));
  float moving = mix(0.5, P.blend, smoothstep(20.0, 400.0, nearest));
  float weight = mix(max(P.blend, moving), 1.0, outside);
  vec3 _i4a0 = mix(kept, toYCoCg(compress(here)), weight);
  vec3 _i3a0 = vec3(((_i4a0.x + _i4a0.y) - _i4a0.z), (_i4a0.x + _i4a0.z), ((_i4a0.x - _i4a0.y) - _i4a0.z));
  vec3 _i3_x = (_i3a0 / max((1.0 - dot(_i3a0, vec3(0.2126, 0.7152, 0.0722))), 0.0001));
  vec3 _i3ret = ((_i3_x * O.white) / P.exposure);
  return _i3ret;
}
layout(location = 0) out vec4 screen;
layout(location = 1) out vec4 history_;

PostOut postFs_impl(vec4 p) {
  ivec2 px = _f2i(p.xy);
  vec2 uv = (p.xy / P.screen);
  vec3 linear = texelFetch(current, px, int(0u)).rgb;
  if ((P.mode == 2.0)) {
    linear = temporal(px, uv);
  }
  if ((P.mode == 3.0)) {
    linear = mix(texelFetch(history, px, int(0u)).rgb, linear, P.blend);
  }
  vec3 screen = display(linear, P.exposure);
  if ((P.mode == 1.0)) {
    vec2 _i5_texel = (vec2(1.0, 1.0) / P.screen);
    vec3 _i5_middle = shown(uv);
    vec3 _cse0 = vec3(0.299, 0.587, 0.114);
    float _gv0 = (-_i5_texel.x);
    float _gv1 = (-_i5_texel.y);
    float _i5_nw = dot(shown((uv + vec2(_gv0, _gv1))), _cse0);
    float _i5_ne = dot(shown((uv + vec2(_i5_texel.x, _gv1))), _cse0);
    float _i5_sw = dot(shown((uv + vec2(_gv0, _i5_texel.y))), _cse0);
    float _i5_se = dot(shown((uv + vec2(_i5_texel.x, _i5_texel.y))), _cse0);
    float _i5_m = dot(_i5_middle, _cse0);
    float _i5_low = min(_i5_m, min(min(_i5_nw, _i5_ne), min(_i5_sw, _i5_se)));
    float _i5_high = max(_i5_m, max(max(_i5_nw, _i5_ne), max(_i5_sw, _i5_se)));
    float _gv4 = (_i5_nw + _i5_ne);
    float _gv2 = (-(_gv4 - (_i5_sw + _i5_se)));
    float _gv3 = ((_i5_nw + _i5_sw) - (_i5_ne + _i5_se));
    vec2 _i5_edge = vec2(_gv2, _gv3);
    float _i5_reduce = max((((_gv4 + _i5_sw) + _i5_se) * 0.03125), 0.0078125);
    float _i5_scale = (1.0 / (min(abs(_gv2), abs(_gv3)) + _i5_reduce));
    vec2 _i5_dir = (clamp((_i5_edge * _i5_scale), vec2(-8.0, -8.0), vec2(8.0, 8.0)) * _i5_texel);
    vec3 _i5_inner = ((shown((uv + (_i5_dir * -0.16666666666666669))) + shown((uv + (_i5_dir * 0.16666666666666663)))) * 0.5);
    vec2 _lc0 = (_i5_dir * 0.5);
    vec3 _i5_outer = ((_i5_inner * 0.5) + ((shown((uv - _lc0)) + shown((uv + _lc0))) * 0.25));
    float _i5_l = dot(_i5_outer, _cse0);
    vec3 _i5ret = mix(_i5_outer, _i5_inner, bvec3(((_i5_l < _i5_low) || (_i5_l > _i5_high))));
    screen = _i5ret;
  }
  return PostOut(vec4(screen, 1.0), vec4(linear, 1.0));
}

void main() {
  PostOut _out = postFs_impl(gl_FragCoord);
  screen = _out.screen;
  history_ = _out.history_;
}
`},bindings:[{name:"P",emitted:"P",emittedGlsl:"P",space:"uniform",group:0,binding:0,type:"struct:Post",resource:{resourceKind:"uniform-buffer",structName:"Post",structEmitted:"Post"},stages:["fragment"],rule:"std140",layout:{kind:"struct",size:224,fields:[{name:"invViewProj",offset:0,layout:{kind:"matrix",columns:4,rows:4,columnStride:16}},{name:"viewProj0",offset:64,layout:{kind:"matrix",columns:4,rows:4,columnStride:16}},{name:"prevViewProj0",offset:128,layout:{kind:"matrix",columns:4,rows:4,columnStride:16}},{name:"camera",offset:192,layout:{kind:"vector",size:3,type:"f32"}},{name:"mode",offset:204,layout:{kind:"scalar",type:"f32"}},{name:"screen",offset:208,layout:{kind:"vector",size:2,type:"f32"}},{name:"blend",offset:216,layout:{kind:"scalar",type:"f32"}},{name:"exposure",offset:220,layout:{kind:"scalar",type:"f32"}}]}},{name:"current",emitted:"current",emittedGlsl:"current",space:"uniform",group:0,binding:1,type:"texture_2d<f32>",resource:{resourceKind:"texture",textureDim:"2d",textureElem:"f32",sampleType:"float"},stages:["fragment"]},{name:"history",emitted:"history",emittedGlsl:"history",space:"uniform",group:0,binding:2,type:"texture_2d<f32>",resource:{resourceKind:"texture",textureDim:"2d",textureElem:"f32",sampleType:"float"},stages:["fragment"]},{name:"linearSmp",emitted:"linearSmp",space:"uniform",group:0,binding:3,type:"sampler",resource:{resourceKind:"sampler"},stages:["fragment"]},{name:"O",emitted:"O",emittedGlsl:"O",space:"uniform",group:0,binding:4,type:"struct:Optics",resource:{resourceKind:"uniform-buffer",structName:"Optics",structEmitted:"Optics"},stages:["fragment"],rule:"std140",layout:{kind:"struct",size:96,fields:[{name:"attenuation",offset:0,layout:{kind:"vector",size:3,type:"f32"}},{name:"index",offset:12,layout:{kind:"scalar",type:"f32"}},{name:"scattering",offset:16,layout:{kind:"vector",size:3,type:"f32"}},{name:"particleG",offset:28,layout:{kind:"scalar",type:"f32"}},{name:"backscatter",offset:32,layout:{kind:"vector",size:3,type:"f32"}},{name:"subgridSlope",offset:44,layout:{kind:"scalar",type:"f32"}},{name:"particleScattering",offset:48,layout:{kind:"vector",size:3,type:"f32"}},{name:"foamAlbedo",offset:60,layout:{kind:"scalar",type:"f32"}},{name:"white",offset:64,layout:{kind:"vector",size:3,type:"f32"}},{name:"reflectanceFactor",offset:76,layout:{kind:"scalar",type:"f32"}},{name:"upwindShare",offset:80,layout:{kind:"scalar",type:"f32"}}]}}],entries:[{name:"postVs",emitted:"postVs",stage:"vertex",inputs:[{name:"vi",emitted:"vi",type:"u32",builtin:"vertex_index"}],outputs:[{name:"_ret",emitted:"_ret",type:"vec4<f32>",builtin:"position"}],bindings:[],line:{file:"/tmp/ts-new/scratch/ocean/src/post.shade.ts",line:37}},{name:"postFs",emitted:"postFs",stage:"fragment",inputs:[{name:"p",emitted:"p",type:"vec4<f32>",builtin:"position"}],outputs:[{name:"screen",emitted:"screen",type:"vec4<f32>",location:0},{name:"history",emitted:"history",type:"vec4<f32>",location:1}],bindings:[{name:"P",writes:!1},{name:"current",writes:!1},{name:"history",writes:!1},{name:"linearSmp",writes:!1},{name:"O",writes:!1}],line:{file:"/tmp/ts-new/scratch/ocean/src/post.shade.ts",line:133}}],structs:[{name:"Optics",emitted:"Optics",fields:[{name:"attenuation",emitted:"attenuation",type:"vec3<f32>"},{name:"index",emitted:"index",type:"f32"},{name:"scattering",emitted:"scattering",type:"vec3<f32>"},{name:"particleG",emitted:"particleG",type:"f32"},{name:"backscatter",emitted:"backscatter",type:"vec3<f32>"},{name:"subgridSlope",emitted:"subgridSlope",type:"f32"},{name:"particleScattering",emitted:"particleScattering",type:"vec3<f32>"},{name:"foamAlbedo",emitted:"foamAlbedo",type:"f32"},{name:"white",emitted:"white",type:"vec3<f32>"},{name:"reflectanceFactor",emitted:"reflectanceFactor",type:"f32"},{name:"upwindShare",emitted:"upwindShare",type:"f32"}],uniform:{name:"Optics",emitted:"Optics",size:96,align:16,fields:[{name:"attenuation",emitted:"attenuation",type:"vec3<f32>",offset:0,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"index",emitted:"index",type:"f32",offset:12,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"scattering",emitted:"scattering",type:"vec3<f32>",offset:16,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"particleG",emitted:"particleG",type:"f32",offset:28,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"backscatter",emitted:"backscatter",type:"vec3<f32>",offset:32,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"subgridSlope",emitted:"subgridSlope",type:"f32",offset:44,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"particleScattering",emitted:"particleScattering",type:"vec3<f32>",offset:48,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"foamAlbedo",emitted:"foamAlbedo",type:"f32",offset:60,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"white",emitted:"white",type:"vec3<f32>",offset:64,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"reflectanceFactor",emitted:"reflectanceFactor",type:"f32",offset:76,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"upwindShare",emitted:"upwindShare",type:"f32",offset:80,align:4,size:4,shape:{kind:"scalar",type:"f32"}}]},storage:{name:"Optics",emitted:"Optics",size:96,align:16,fields:[{name:"attenuation",emitted:"attenuation",type:"vec3<f32>",offset:0,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"index",emitted:"index",type:"f32",offset:12,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"scattering",emitted:"scattering",type:"vec3<f32>",offset:16,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"particleG",emitted:"particleG",type:"f32",offset:28,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"backscatter",emitted:"backscatter",type:"vec3<f32>",offset:32,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"subgridSlope",emitted:"subgridSlope",type:"f32",offset:44,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"particleScattering",emitted:"particleScattering",type:"vec3<f32>",offset:48,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"foamAlbedo",emitted:"foamAlbedo",type:"f32",offset:60,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"white",emitted:"white",type:"vec3<f32>",offset:64,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"reflectanceFactor",emitted:"reflectanceFactor",type:"f32",offset:76,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"upwindShare",emitted:"upwindShare",type:"f32",offset:80,align:4,size:4,shape:{kind:"scalar",type:"f32"}}]}},{name:"Post",emitted:"Post",fields:[{name:"invViewProj",emitted:"invViewProj",type:"mat4x4<f32>"},{name:"viewProj0",emitted:"viewProj0",type:"mat4x4<f32>"},{name:"prevViewProj0",emitted:"prevViewProj0",type:"mat4x4<f32>"},{name:"camera",emitted:"camera",type:"vec3<f32>"},{name:"mode",emitted:"mode",type:"f32"},{name:"screen",emitted:"screen",type:"vec2<f32>"},{name:"blend",emitted:"blend",type:"f32"},{name:"exposure",emitted:"exposure",type:"f32"}],uniform:{name:"Post",emitted:"Post",size:224,align:16,fields:[{name:"invViewProj",emitted:"invViewProj",type:"mat4x4<f32>",offset:0,align:16,size:64,shape:{kind:"matrix",columns:4,rows:4,columnStride:16}},{name:"viewProj0",emitted:"viewProj0",type:"mat4x4<f32>",offset:64,align:16,size:64,shape:{kind:"matrix",columns:4,rows:4,columnStride:16}},{name:"prevViewProj0",emitted:"prevViewProj0",type:"mat4x4<f32>",offset:128,align:16,size:64,shape:{kind:"matrix",columns:4,rows:4,columnStride:16}},{name:"camera",emitted:"camera",type:"vec3<f32>",offset:192,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"mode",emitted:"mode",type:"f32",offset:204,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"screen",emitted:"screen",type:"vec2<f32>",offset:208,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"blend",emitted:"blend",type:"f32",offset:216,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"exposure",emitted:"exposure",type:"f32",offset:220,align:4,size:4,shape:{kind:"scalar",type:"f32"}}]},storage:{name:"Post",emitted:"Post",size:224,align:16,fields:[{name:"invViewProj",emitted:"invViewProj",type:"mat4x4<f32>",offset:0,align:16,size:64,shape:{kind:"matrix",columns:4,rows:4,columnStride:16}},{name:"viewProj0",emitted:"viewProj0",type:"mat4x4<f32>",offset:64,align:16,size:64,shape:{kind:"matrix",columns:4,rows:4,columnStride:16}},{name:"prevViewProj0",emitted:"prevViewProj0",type:"mat4x4<f32>",offset:128,align:16,size:64,shape:{kind:"matrix",columns:4,rows:4,columnStride:16}},{name:"camera",emitted:"camera",type:"vec3<f32>",offset:192,align:16,size:12,shape:{kind:"vector",type:"f32",size:3}},{name:"mode",emitted:"mode",type:"f32",offset:204,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"screen",emitted:"screen",type:"vec2<f32>",offset:208,align:8,size:8,shape:{kind:"vector",type:"f32",size:2}},{name:"blend",emitted:"blend",type:"f32",offset:216,align:4,size:4,shape:{kind:"scalar",type:"f32"}},{name:"exposure",emitted:"exposure",type:"f32",offset:220,align:4,size:4,shape:{kind:"scalar",type:"f32"}}]}},{name:"PostOut",emitted:"PostOut",fields:[{name:"screen",emitted:"screen",type:"vec4<f32>"},{name:"history",emitted:"history",type:"vec4<f32>"}]}],overrides:[],features:[],gl:{vertices:{postVs:{vertex:`#version 300 es
precision highp float;
precision highp int;

const float AGX_SATURATION = 1.2;

void main() {
  uint vi = uint(gl_VertexID);
  gl_Position = vec4(((float((vi & 1u)) * 4.0) - 1.0), ((float((vi >> 1u)) * 4.0) - 1.0), 0.0, 1.0);
}
`,blocks:{},samplers:{}}},draws:{postFs:{fragment:`#version 300 es
precision highp float;
precision highp int;

struct PostOut {
  vec4 screen;
  vec4 history_;
};
const float AGX_SATURATION = 1.2;
layout(std140) uniform Post {
  mat4 invViewProj;
  mat4 viewProj0;
  mat4 prevViewProj0;
  vec3 camera;
  float mode;
  vec2 screen;
  float blend;
  float exposure;
} P;

uniform sampler2D current;

uniform sampler2D history;

layout(std140) uniform Optics {
  vec3 attenuation;
  float index;
  vec3 scattering;
  float particleG;
  vec3 backscatter;
  float subgridSlope;
  vec3 particleScattering;
  float foamAlbedo;
  vec3 white;
  float reflectanceFactor;
  float upwindShare;
} O;
int _f2i(float x) {
  return int(mix(clamp(x, -2147483648.0, 2147483520.0), 0.0, isnan(x)));
}

ivec2 _f2i(vec2 x) {
  return ivec2(_f2i(x.x), _f2i(x.y));
}
vec3 display(vec3 radiance, float exposure) {
  vec3 _i2a0 = ((radiance / O.white) * exposure);
  mat3 _i2_toRec2020 = mat3(vec3(0.6274, 0.0691, 0.0164), vec3(0.3293, 0.9195, 0.088), vec3(0.0433, 0.0113, 0.8956));
  mat3 _i2_toSrgb = mat3(vec3(1.6605, -0.1246, -0.0182), vec3(-0.5876, 1.1329, -0.1006), vec3(-0.0728, -0.0083, 1.1187));
  mat3 _i2_inset = mat3(vec3(0.856627153315983, 0.137318972929847, 0.11189821299995), vec3(0.0951212405381588, 0.761241990602591, 0.0767994186031903), vec3(0.0482516061458583, 0.101439036467562, 0.811302368396859));
  mat3 _i2_outset = mat3(vec3(1.1271005818144368, -0.1413297634984383, -0.14132976349843826), vec3(-0.11060664309660323, 1.157823702216272, -0.11060664309660294), vec3(-0.016493938717834573, -0.016493938717834257, 1.2519364065950405));
  vec3 _i2_scene = (_i2_inset * (_i2_toRec2020 * _i2a0));
  vec3 _cse0 = vec3(0.0);
  vec3 _cse1 = vec3(1.0);
  vec3 _i2_encoded = clamp(((log2(max(_i2_scene, vec3(1e-10))) - vec3(-12.47393)) / 16.499999), _cse0, _cse1);
  vec3 _i2_x2 = (_i2_encoded * _i2_encoded);
  vec3 _i2_x4 = (_i2_x2 * _i2_x2);
  vec3 _i2_ret = ((((((((_i2_x4 * _i2_x2) * 15.5) - ((_i2_x4 * _i2_encoded) * 40.14)) + (_i2_x4 * 31.96)) - ((_i2_x2 * _i2_encoded) * 6.868)) + (_i2_x2 * 0.4298)) + (_i2_encoded * 0.1191)) - vec3(0.00232));
  vec3 _i2_optics_gray = vec3(dot(_i2_ret, vec3(0.2126, 0.7152, 0.0722)));
  vec3 _i2_curved = (_i2_outset * (_i2_optics_gray + ((_i2_ret - _i2_optics_gray) * AGX_SATURATION)));
  vec3 _i2_linear = (_i2_toSrgb * pow(max(_i2_curved, _cse0), vec3(2.2)));
  vec3 _i2_a0 = clamp(_i2_linear, _cse0, _cse1);
  vec3 _i2_low = (_i2_a0 * 12.92);
  vec3 _i2_high = ((1.055 * pow(_i2_a0, vec3(0.4166666666666667))) - 0.055);
  vec3 _i2_ret_ = mix(_i2_high, _i2_low, lessThanEqual(_i2_a0, vec3(0.0031308)));
  return _i2_ret_;
}

vec3 compress(vec3 radiance) {
  vec3 x = ((radiance / O.white) * P.exposure);
  return (x / (1.0 + dot(x, vec3(0.2126, 0.7152, 0.0722))));
}

vec3 toYCoCg(vec3 c) {
  float _cse0 = (0.5 * c.y);
  float _cse1 = (0.25 * c.z);
  return vec3((((0.25 * c.x) + _cse0) + _cse1), ((0.5 * c.x) - (0.5 * c.z)), (((-0.25 * c.x) + _cse0) - _cse1));
}

vec3 shown(vec2 uv) {
  return display(textureLod(current, uv, 0.0).rgb, P.exposure);
}

vec3 temporal(ivec2 px, vec2 uv) {
  ivec2 _licm0 = ivec2(0, 0);
  ivec2 limit = (_f2i(P.screen) - ivec2(1, 1));
  vec3 low = vec3(1000000000.0, 1000000000.0, 1000000000.0);
  vec3 high = vec3(-1000000000.0, -1000000000.0, -1000000000.0);
  float nearest = 1000000000.0;
  vec3 _cse0 = vec3(0.0, 0.0, 0.0);
  vec3 sum = _cse0;
  vec3 squares = _cse0;
  for (int j = -1; (j <= 1); j = (j + 1)) {
    for (int i = -1; (i <= 1); i = (i + 1)) {
      vec4 t = texelFetch(current, clamp((px + ivec2(i, j)), _licm0, limit), int(0u));
      vec3 c = toYCoCg(compress(t.rgb));
      low = min(low, c);
      high = max(high, c);
      sum += c;
      squares += (c * c);
      nearest = min(nearest, t.a);
    }
  }
  vec3 here = texelFetch(current, px, int(0u)).rgb;
  float _cse1 = ((uv.x * 2.0) - 1.0);
  float _cse2 = (1.0 - (uv.y * 2.0));
  vec4 a = (P.invViewProj * vec4(_cse1, _cse2, 0.0, 1.0));
  vec4 b = (P.invViewProj * vec4(_cse1, _cse2, 1.0, 1.0));
  vec3 world = (P.camera + (normalize(((b.xyz / b.w) - (a.xyz / a.w))) * nearest));
  vec4 _gv0 = vec4(world, 1.0);
  vec4 now = (P.viewProj0 * _gv0);
  vec4 before = (P.prevViewProj0 * _gv0);
  vec2 move = (((before.xy / before.w) - (now.xy / now.w)) * vec2(0.5, -0.5));
  vec2 past = (uv + move);
  vec3 old = toYCoCg(compress(textureLod(history, past, 0.0).rgb));
  vec3 mean = (sum / 9.0);
  vec3 spread = sqrt(max(((squares / 9.0) - (mean * mean)), _cse0));
  vec3 kept = clamp(old, max(low, (mean - spread)), min(high, (mean + spread)));
  bool outside = (((((past.x < 0.0) || (past.x > 1.0)) || (past.y < 0.0)) || (past.y > 1.0)) || (before.w <= 0.0));
  float moving = mix(0.5, P.blend, smoothstep(20.0, 400.0, nearest));
  float weight = mix(max(P.blend, moving), 1.0, outside);
  vec3 _i4a0 = mix(kept, toYCoCg(compress(here)), weight);
  vec3 _i3a0 = vec3(((_i4a0.x + _i4a0.y) - _i4a0.z), (_i4a0.x + _i4a0.z), ((_i4a0.x - _i4a0.y) - _i4a0.z));
  vec3 _i3_x = (_i3a0 / max((1.0 - dot(_i3a0, vec3(0.2126, 0.7152, 0.0722))), 0.0001));
  vec3 _i3ret = ((_i3_x * O.white) / P.exposure);
  return _i3ret;
}
layout(location = 0) out vec4 screen;
layout(location = 1) out vec4 history_;

PostOut postFs_impl(vec4 p) {
  ivec2 px = _f2i(p.xy);
  vec2 uv = (p.xy / P.screen);
  vec3 linear = texelFetch(current, px, int(0u)).rgb;
  if ((P.mode == 2.0)) {
    linear = temporal(px, uv);
  }
  if ((P.mode == 3.0)) {
    linear = mix(texelFetch(history, px, int(0u)).rgb, linear, P.blend);
  }
  vec3 screen = display(linear, P.exposure);
  if ((P.mode == 1.0)) {
    vec2 _i5_texel = (vec2(1.0, 1.0) / P.screen);
    vec3 _i5_middle = shown(uv);
    vec3 _cse0 = vec3(0.299, 0.587, 0.114);
    float _gv0 = (-_i5_texel.x);
    float _gv1 = (-_i5_texel.y);
    float _i5_nw = dot(shown((uv + vec2(_gv0, _gv1))), _cse0);
    float _i5_ne = dot(shown((uv + vec2(_i5_texel.x, _gv1))), _cse0);
    float _i5_sw = dot(shown((uv + vec2(_gv0, _i5_texel.y))), _cse0);
    float _i5_se = dot(shown((uv + vec2(_i5_texel.x, _i5_texel.y))), _cse0);
    float _i5_m = dot(_i5_middle, _cse0);
    float _i5_low = min(_i5_m, min(min(_i5_nw, _i5_ne), min(_i5_sw, _i5_se)));
    float _i5_high = max(_i5_m, max(max(_i5_nw, _i5_ne), max(_i5_sw, _i5_se)));
    float _gv4 = (_i5_nw + _i5_ne);
    float _gv2 = (-(_gv4 - (_i5_sw + _i5_se)));
    float _gv3 = ((_i5_nw + _i5_sw) - (_i5_ne + _i5_se));
    vec2 _i5_edge = vec2(_gv2, _gv3);
    float _i5_reduce = max((((_gv4 + _i5_sw) + _i5_se) * 0.03125), 0.0078125);
    float _i5_scale = (1.0 / (min(abs(_gv2), abs(_gv3)) + _i5_reduce));
    vec2 _i5_dir = (clamp((_i5_edge * _i5_scale), vec2(-8.0, -8.0), vec2(8.0, 8.0)) * _i5_texel);
    vec3 _i5_inner = ((shown((uv + (_i5_dir * -0.16666666666666669))) + shown((uv + (_i5_dir * 0.16666666666666663)))) * 0.5);
    vec2 _lc0 = (_i5_dir * 0.5);
    vec3 _i5_outer = ((_i5_inner * 0.5) + ((shown((uv - _lc0)) + shown((uv + _lc0))) * 0.25));
    float _i5_l = dot(_i5_outer, _cse0);
    vec3 _i5ret = mix(_i5_outer, _i5_inner, bvec3(((_i5_l < _i5_low) || (_i5_l > _i5_high))));
    screen = _i5ret;
  }
  return PostOut(vec4(screen, 1.0), vec4(linear, 1.0));
}

void main() {
  PostOut _out = postFs_impl(gl_FragCoord);
  screen = _out.screen;
  history_ = _out.history_;
}
`,blocks:{P:"Post",O:"Optics"},samplers:{current:"linearSmp",history:"linearSmp"}}}}},Vp={k:"struct",f:[["invViewProj",{k:"mat",c:4,r:4,e:"f32",s:"mat4x4"}],["viewProj0",{k:"mat",c:4,r:4,e:"f32",s:"mat4x4"}],["prevViewProj0",{k:"mat",c:4,r:4,e:"f32",s:"mat4x4"}],["camera",{k:"vec",n:3,e:"f32",s:"vec3"}],["mode",{k:"num",t:"f32",s:"f32"}],["screen",{k:"vec",n:2,e:"f32",s:"vec2"}],["blend",{k:"num",t:"f32",s:"f32"}],["exposure",{k:"num",t:"f32",s:"f32"}]],s:"Post"},$p={n:"new Post",p:[],o:Vp,c:1,z:{invViewProj:[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],viewProj0:[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],prevViewProj0:[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],camera:[0,0,0],mode:0,screen:[0,0],blend:0,exposure:0}},Zc={Post:class{constructor(){Hc(Rp,Lp,$p,this,arguments)}static[Symbol.for("typeshade.layout")]={u:{k:"o",f:[["invViewProj",0,{k:"m",c:4,r:4,cs:16}],["viewProj0",64,{k:"m",c:4,r:4,cs:16}],["prevViewProj0",128,{k:"m",c:4,r:4,cs:16}],["camera",192,{k:"v",n:3,t:"f32"}],["mode",204,{k:"s",t:"f32"}],["screen",208,{k:"v",n:2,t:"f32"}],["blend",216,{k:"s",t:"f32"}],["exposure",220,{k:"s",t:"f32"}]],sz:224},s:{k:"a",n:null,st:224,e:{k:"o",f:[["invViewProj",0,{k:"m",c:4,r:4,cs:16}],["viewProj0",64,{k:"m",c:4,r:4,cs:16}],["prevViewProj0",128,{k:"m",c:4,r:4,cs:16}],["camera",192,{k:"v",n:3,t:"f32"}],["mode",204,{k:"s",t:"f32"}],["screen",208,{k:"v",n:2,t:"f32"}],["blend",216,{k:"s",t:"f32"}],["exposure",220,{k:"s",t:"f32"}]],sz:224}}}}}.Post,Lp=new Map([["Post",Zc.prototype]]);uc("P","post.shade.ts",Zc);const Ft=128,It=1024;function Up(t){const e=Math.imul(t^t>>>16,2246822519)>>>0,n=Math.imul(e^e>>>13,3266489917)>>>0;return(n^n>>>16)>>>0}function Gp(){const t=new Float64Array(Ft*Ft*2);for(let a=0;a<Ft;a++)for(let r=0;r<Ft;r++){const o=Up(Math.imul(r,2654435761)+Math.imul(a,2135587861)>>>0);t[(a*Ft+r)*2]=(o&65535)*(2.4494897/65535)-1.2247449,t[(a*Ft+r)*2+1]=(o>>>16)*(2.4494897/65535)-1.2247449}const e=(a,r,o,c)=>{const l=(r%Ft*Ft+a%Ft)*2;return t[l]*o+t[l+1]*c},n=a=>a*a*a*(a*(a*6-15)+10),i=new Float32Array(It*It),s=It/Ft;for(let a=0;a<It;a++)for(let r=0;r<It;r++){const o=(r+.5)/s,c=(a+.5)/s,l=Math.floor(o),f=Math.floor(c),u=o-l,p=c-f,_=e(l,f,u,p),d=e(l+1,f,u-1,p),x=e(l,f+1,u,p-1),b=e(l+1,f+1,u-1,p-1),h=n(u),w=n(p),k=_+(d-_)*h,M=x+(b-x)*h;i[a*It+r]=(k+(M-k)*w)*1.41421356}return i}const ys=[32,64],Np="AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAtBflAoMAMQCCIhIP4QXIAZkk+xOiCe4D6CDEFaMLbQaHGgUVgAsTB3gSBxPRCgIHIwifEPIIxgUdAbcMmAa6BCUAAgcvBIEDCgBQApgCRAIEAKgAUgFkAQQALwCwALsBAgAWAHsAWAEBAAUAMQC7AAEAAgATAF8AAAABAAcALAAAAAAAAgAVAAAAAAABAAoAAAAAAAAABAAAAAAAAAADAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADMg5An7AbkA2im/FmwO/AVgLFkbgBMbCyApSB2+FBoNcyLeHIIUzg2EGQUc5RNDDZwODhkSEg0N4QYtFU0QewxbBFMR0g3wCtgAZQylCtwIQgDhBgQI8wYjAMwBHAT3BAkAkQDbAf8CBQApADUBngECADcAcgDGAQIACwBSAOwAAAACAB8AkQAAAAAACQA9AAAAAAADABkAAAAAAAEACQAAAAAAAAADAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACIJSoO+QSdAcQv4RuYESUOUTGBIagWPhH4LdsixRi1En4otiIeGUITFSE1IaAY1xICF6ceEBhmErMPsBt3FiURhQhsFyQVYRBCBP0SaBO5DoYBpw2/EEkNOAHMCQQN/AsqAMkCcwolCSAA/gBrBqQGCwBBAKMC3gMCAC8AKQEEAgEACgBzACYBAAACACMAfQABAAEADgA0AAAAAAADABQAAAAAAAEACQAAAAEAAgAEAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAYiWZEAYHqwL6MfUeHBXPDfQzjSQwGkAURzEzJpwc9xboKwom3hxVGAYjvSTYHIgYqhzVIecbtxdyFaAedxqQF0IRDByGGVsWwQjpF/kXExXOBCATHhUEFMUBoA26EdQR7AAhCawOgRBnAPECwgvvDR0A/wF7B+QLJQCsABIFKAgQAFwAAQMzBtQAMwDKAYUFDAAhAHQB4gIBAAYAZQAmAQAAAwBWAGsAAAABABQAKQAAAAAABAAPAAAAAAABAAQAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAcpiBIeCesDgTT2IM4WdBBvNiUmLxxlFak0ayjxHlUZFy+JKMkftxn5JwEoiCDrGRkh7CUKIPEZnhqYI6MezxhFFywg+hzMGL8QchyfG64YFA4QGUQZhhe9DLoUzBcEFjQH0xEaFRwUiAQYDAASkxHHAIAIvg6rD2oAoAJwDIQNWwAXAb4HjgtdAcIBjQOTCgsAUACnAREICwAyAEYClAQFAB0AwgAmAwEACgA0ADcBBAAFABMAeAAAAAEABQAnAAAAAQAFAA8AAAAAAAEABAAAAAAAAAABAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAArLTMViguCBV03SyK2GfQRPjlWKBkejRewNnMqWSBoGpgx/SrTIXccmCtlKnciqhxFJQQpeCLOHFYgFScKIoccCBljJKcgJxwEGJchVh9IGzITdB0kHWsZ+w2SGKAbHxkXCBwVUhmNGA4LEBGBFu8XHQlRDiQVYBUNAhkKhRLqFNcB7gfUD4URiwBBA/wK8w80AIMC0QieDSoASAHNCcELDADSAB8G6ggKAC4AIQTBBwYADgD1AMUDBAAGAI0AegIDAAcAJwAJAQIABAAOAHIAAwAPAOsAdgAAAAAAIQAeAAAAAAAFAAgAAAAAAAEAAgAAAAAAAAAAAAAAAAAAAAAAuil5FT4M2AYlNwskURmEE6s56inUHo0bSjidLIUhEB05NJUtZyMWHg4uDy1NJFceXynuK5kk7x4cJIgpdyRwHgwgNifZI0Qeax1pJG8iEh2TFkIhJyHfHGoX6B55H3UcSRFMG6cdARxdDs0XIxv3GRURtRRAGXoZbwlKESQXrhdUCHgPphTzFQEENwwaERsVeQWKC24OuROvAbwF/AzLEWUAOwLPCToPXQJxAUwEBQxKANIABQPfCzEAvgCFARwMCgAgAMEAFgkMAF4ARQDVAwIABwATAFECAAAGAGIA4wABAAMAYQBbAAAAAQAOABkAAQABAAIABgAAAAAAAAAAAP4qmxZYDSsIYTgCJX4a4hTUOxsriyJvGr05oC0yJSgedzVkLkEm5R9bMNguWCaRIBQsZC1oJpQgLygBLMYl5CDTI8kpviWwIKogSCfRJEwgdh2DJBMkbSCnGh8ioyIFII8afx8CIeceJxiYHWcfPx7sEfAbsh2yHL0ScRZeHCEcOA3XFG8Z0RrKDVwTFBdIGcQITw4gFT0YNgXWDXAU+BXYAtcM8BGlFHMBEAkKEDYUsAJ3CMQKeBF6ANwC3gr2DoIAowIRCE4LZADcAa0DHwgtAL0C7ALUCAgANACHASIHAwARAGsAOgIBABgAKQBPAQMACQBGADoBAAAAAAAAAABILzUaug/fCCo5LCYNHB8WZzylLB8j7RsOO30vbCUVH3o3aTDcJgEhzjMxMAEojiGuLQYveigpI/Iqpi0BKAUjFyhoLCgo8yKOIzQqtCcaJG0htSgiJ4ojkh78JS4m+SIRHF0k0iRjIoobWSGFI48hFBdhH9YhDCFOGEwdnCDcH5IU5Bl8HqIfUBGBGPwc3B3LD84VpRvRHLcQYxSrGY0a9AlsEoQYPhn7CkkRvBXNF2UFdA+aE4IWsgerCpkRbRRYBPEO5w3gEgAFsQajDXYQ2gD5BsEMcBA1Ae0CegnSDrUAiAE5BMALIgDFAB4E7QgRAHAABwIGCAAAAAAAAAAAeC0eGRoPiwkzOpUoTR6gFqg9Ci6WI+gcUjyKMJ0mjiAtOVExYyjvIqY0azE4KUMkVDCzMFcpgSTLLAIwnyk9JcUpny6TKcAlUif5LOIpYSWhJN4qnyk8JacjbylyKHUlTiB9J9wnYiVhIBcloSa6JLUchCK7JZgktxtWI38kNyRMGwIhFyOUIgYW6x1kISQiQRgTHGcgFyF0Fs4Zwx76HxsUWBmMHaEeNBBpGCUcaB11EvIWiBtuHaINVRZxGVUbmhDlE6cX7xnuClYQmxZ1GK4KVRDgE6MWhgiWCyoTuhQyAjoNQw8MFGQKtQgHD+4RaQFxBAoQJxIAAAAAAAAAAA0vQRoBEDkLxztVKH8dFhgUPhEuuSREH/M8zjC0J/ohJjkUMmApBiSXNUEytiqlJPoxKTL/KnEl3y+kMY4rNiYGLZYwbCtbJ2Qpey4LK+Qm3CkyLbUqFycdJwksZCpuJ0AlJyoDKvUmwyNsKBwpNifjIvonLijNJs0gnCWXJ+cmBh+AJHsmnSbFHKkjbSXOJZcdgyHdIyYlJxykIHwj+CRUHQMgHiJqJCAY5h47IZcjFxjmHL0g9CFPFL4a6B1bIY8TDBrpHHogoxFzGM0chx4YEvgWyRkSHhUQaBaeGI4czRAqFEsYBBsWCiUSJRjEGG4HlRLRFIMXAAAAAAAAAACeL/caUxFyCtk7WCdmHfQYdT4JLmAkbB95Pe8wJyjIISY68zL/KTMkCzeDM98qhCVbM54zDSwUJo4wfjJsLOMmSC+BMeosFSinLVswBS2LKA8shi/4LMUo6ChDLqAsWilOKegsoCxWKbQnditTLDopeCNIKTcrjSk+Jeoo1ioRKb4h8ye0Ka4oeiFFJpcoeSgaI4UmAyg/KGcg3STnJu0ndB59I+YlUicpHFYkHSX/JV8gMCEmJKklax9kIUYk/CT+HJkfXiOFJMQaIB7DIUEkMB0aH2Yg8CMTGkocGCDQIrAWARwjHxwiqxLtGc8cLSAvEsAZZhxgHwAAAAAAAAAAbS8YGnUQ4QoyO8Yo5x2kGOQ+QC8MJMoeaj5aMnooqSEyOyw0dSo8JIM4mTQ1LOgkuTS7NKwsriVOMlg0Si1VJu4wlDNNLXAnmC63MVMtJCgDLMEwaC3UKKsrQC+2LUUpFikALvQs4iliKRkt5SzFKtgnqCzfLOAqnCghLFksGSu1JR4rjStZK3wn6SmvK2oqTSWtKRAq5Sl5JJcoLCr5KXEkACdRKekpwyAJKPYowCkcIaYlXihgKaMimCXQJ8cohR8dJYkmnihGIMkkkSV8J3IdXCJXJY4mkSBEIi4kiCVPGpAiKyPfJQAcLCHRIhglXR0IIOohwyQAAAAAAAAAABgv0xzSEAgL0zuLKNUdxBi3P04vCCWOHko+fTIZKaUhbzslNDQr+yNEOOU0ZSyRJUc1iDQhLRcoAzRFNPQteyisML0z7i7DKJYusTKUL/sppi2WMeAuyCkwLYYwti6VKi8rNzAaLlYrwyrELjgu9yu4KhMtlS2MKy8nNy3lLcMrmilZLPksqyt9JmwsQC0HLHooNypxLBYsTCjcKS0rMCyVJV4pMysYLK4nmCjLKnQrOSS+KKQq4CqnJPInnCnNKh8loSbvKfopSyXBJkwpByp2IcUk4SgIKqciKCZiKAoqCSHmJGMnUCmbH1Ql5iZYKQIflSJKJmgoAAAAAAAAAAB+Lrsa+hDMCtI7iyjcHjcYLj97L7wk7h8DPkoy+SjDIhw8XTS7KuIkGTgQNRssFiYdNQQ1Qi0mKCM0mTQ3LukoOzF7NLAusim8L8Iz1y4/KmYwuzL6Lj4qei2KMc0vjSoQLk8woS6zKzQs8C/oLgMsuymyLqYuPCxtKbgt7S1wLP8oyixNLY4sWSg2LFstwSxeJwYs8yx9LDUo0St9LFwsKSa7KaAsuSzxJn0piSwwLEIlRCk0KzYsrCQuKcAqvyt7JlonYCqDK9YkPCfrKb4qpyL2JfQo9ymiIPwmaCk8Kp0jSifeKLspHyNfJw8oPSozIUEmTCdvKQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMIAPwETAAsA2A6lDGUBWQC+EoQWNQhvAeoUBxtPDF4DuRMWHXMOWwY4EmYdnRBUCNMQgBySEHUIJw5gGugPWQgMBtMWlA3pBswBShJeC/0ECAElDbAJTQNQAAwH9gXUAh8AFwIpA54BAwB7AG8B6QACABsA2AB+AAAABgBSAD4AAAABACoAHAAAAAEAGgAMAAAAAAAHAAUAAAAAAAIAAgAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMB5sJcQASAMgYPhklCkUBHx7sHh0Q5ATkHYAiaRVsCmQdoyQnGGkNLxvcJCEZoA9ZGVIk/RhKETITziGkGA8RVBCkHpoWLxBxDBwbeBR4DrcE3xaXEUYNbgF7EJAOqwp0AGEMegs4CEAAHAf+BocFHQDZAeUFZgQCAEsAQQIyAgEAEACfAQYBAAADAHoAdwAAAAEAIQBJAAAAAAAIAB0AAAAAAAIADAAAAAAAAAAEAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAyA3uD5oAKACIG9QbcAx5Ag4haSQLFdEKRSEuJ5gZnA/5IRIpqRzjERogcSluHU0U1BzhKNIdOhVwGmMnxh0sFUwVzSTgHKkUEBO5IKIbQBTPDWkcNxkTFFAH4hZZFqQR0wP0EPEScg/1AC8MchD5DHEAmAVnDMIJKwBYAQwIwQYIAE8AQQMUBAcAFwAMAdICAQAGAFAAkgEBAAIAFgAFAQAAAQAJAJAAAAABAAMAMQAAAAAAAQAUAAAAAAAAAAYAAAAAAAAAAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAM4NbwfhAEEAqx6LHV8MGAUlJYol2heVDBUmcClDHOISJiVJLO4emha8JCotzSCYGGoilSyeIV8Zbh+KKnkhbBkyGnsnaiAOGo4YviSlHtQZPhNRIN4cjRgFD54bXhtlF8AHLxZXGFEVOwZhEUMVUxMTA60LcxKYEKwAMAcfDrANZAApAqQKngwlANYAjAaJCTwAHAIrA+cFBQBCAEMBugMEAA0AZQBbAgUACgA8AGMBAwAJAA0BFwEAAAEAMwByAAAAAAAJAC0AAAAAAAIAEgAAAAAAAAAFAAAAAAAAABMAAAAAAAAABQAAAAAAAAATAAAAAAAAAAQAAAAAAAAAAAD1EZIIAwJ0ACkhjh8sD3IG9ihFKJYXkA9lKH0snR28FMco2S5iISsYTSf2LzIjBRqoJnUvdyRCG6cjpS29JP8bMSBZKxgkuxt9HGkoqiIEHHUXOSTDIP0aoBQeILwe6RnCDhQcmhzSGJQMrRdiGpIX2wWSFYUXWhV9AvoPShObE+8BqwlMEAgRuACBBLMLwA01ABECNgixC1cA9QH7BF8HHAB6AAcCTgQOADgAEgEDAscAMgDBAB0BAQAFAEwAagAAAAUAlAArAAAAAQAYABQAAAABAAcADgAAAAAAAQAFAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAYBBXEqkCoAA7IwAi4BQ2C48ofSlOG5kTtiv8LUsgUxd/KoIwYSOdGlcqcTFyJWocpSgkMb8moB5GJp4v5iagH/YiUi33JmYfECGyKsQlUR/4HOsnryRbHjEZpSSPIiYerRXYIA8hvxxPEY4cph+uG+YOJRghHfoZFw5SE/QZiBhmB1AQpBblFckC/ws1FGQUOwPmDCYQUxKlAMgGogyaEBcBggFcCC8OLgDgAOAF1AkXAAUBPwMpBigA2wABAiQDEwDpAKcAyQEDABoASQDWAAIABQAQAMkAAgADAA0ARgABAAEAAwAyAAAAAAABABEAAAAAAAAABAAAAAAAAAAAAE0cpxWLAwcBpyJVIcITbg0KKjQqthsDFs8sVC+uIbUZ2S0OMqUldxxpLYMziycBH0YsBTNDKJsgGymkMeooWSEwKB4w2Si7IWokry1YKJ0hKSF0Kkon0CGJIMAn9iVKId8aRiR4JIwg8xiyIOgidB+NE9EcfCC1HdsRThoUHjocyAyqFucbkRqtCuoT3hjVGKQKYhBFFv4X5QKuDSYUyxWqAYoIPw+KFGIBFgtGDTsS/gAzAy8KEA9DAHgB4wY7DHgAUAKpBQYLqgCsAL8BCAgLADQA9wGYBQoAGQCUAD4CSQBGAA8BNgMDABIALgDyADAAlgATAEYAAAAAAAAAAACuDnoaogP5AH8hbyOLFfkJ4ytpLC0gKBSqLNswQCQqGZQuUjNEJ/kcUC+ANPAo4B9WLVU0gyloId8sYzNxKqkjlSmhMb4qpiQOJy0wVyrDJGkkYS2SKZEkBiMEKpQoCCTqIE0nTid3I00ekCSRJaEiJBqYIV0kECK/GPgdfiH5IMkWHBwHIA0g/hQzGW4d/B6qDsQUXhswHaMLlhOwGbwbxAvPEB4Wvhm2BE4O3xRGGLkGXwpBEnoVGgmXCPYOdBQ9AscEOwylEZQAdQI0CQURfQDbBAgHuwx4ANsByQVIC7cAKwJlA7sLEAB1ADEBgQcIABYAVACxAwAAAAAAAAAAPhrgDGAC1ACUJq8k/hO0C68t7itrHycXMzDxMfsj1xpQMFM0hCeVHjMwfjX6KckgDjDsNZgrliKFLvs0PCxmJKgspTM6LBQlECo/MV8suCWiKAAvNyzRJdEmJy1FK9UlwCOyKnMqdSWXIDgo7CiVJTEfgCUFKFkkShpVI5MlOSNYHPkgZyRxIsMZKR8rIrYhCRbQHJwgDCF1FQkawx2NIE8TsxieHEAfvRPVFhEbOx0IEFsVIBnAG2INgBGxFmEZJQZYDUEUVBcdBaoNzBA8FQgEQAsKEc8TKQJuCkQNyhBMARoGfwzoDuMAhAQ7DAoOXwHQAQIFOQoAAAAAAAAAAFUURBtvDBgBpCVUJqsW1wv1LOctrR1LFigwrDIEJBkcADE+NeInQyBnMQc2pSpCIpIwxjZdLDIkAjHyNTYtvyUUL7U0qi2eJnAt/TKfLTcnGitlMdAtlSeSKJsvWi1rKBAoUi3GLEUoeyX7KvIr7icnJq0p5SonKGwi3CaLKbYnayA7Jawn4CZIHk4isiZTJkQbKyHYJKIlhBpvILsjqiTmFuMd3yFvIycWxhyXINYiyBfEG8oejSHjEtIYzB1oIMoSchilG/Ae9RPCFf8ZTR3mDiEVqRbNGxkKFxGMFcgZ/QyEEaETrBjsBeoPXRLWFzIEGAy/EDUVAAAAAAAAAACkFE4cWwlVAfIosSbGFsAMHi0TLskfIRYGMc0yHiWJHB4y1zUzKUogejIEN8krViL1MbE3Ki0XJMMxKDdbLnYlSjBxNWovAidQL080uC9gKN8syTLKLwQpjSzAMCsvICkxKgUwNS5kKXwoxC1cLWYpNikaLKwsTCmbJmIqUyz5KO4j5CggKwIpOiQAKC0qFylrIcol3CigKBIhqCTVJ/knHSAiI6kmjieJHbwibSW1JlcediDPIyQlBxgHIKIiYCQtG1MdGiEpJEgYSxwfIHEivRjOG6gecSEkFGwZLh1EIPsQqhgaHKUfKRNBGPwZsB0KDwEVLRpfHAAAAAAAAAAAYRFoFJkF8gBoKOMn9xeoDOku/i94IHwVUDLPMwUljhx+Mpg2JCm9ICo0wzfPKwokNDMKOEYuWCapM8M3My/1Jx0yoTYuMNwouDE9NXYweCmmLzg0UDAMKoAuyTIuMM0qmC1qMc4viStUKyEwyi8MLMoprS4LL2AsjyiRLUouqSwlKHUsqi2RLBwmACvhLEEsAyZCKggsSixwJUgpzyqxK9kh8ScVKuoqGSOTJvUoPCoMII4lnyiyKQwh6iRYJzApLCDzI2wnZSgZHQsjWiV9J5cf9yA8JOYmJhtcIGMjeSUzHC4gqCKxJFkZ5B64ITkkdReiHWMgViMAAAAAAAAAAKQSsxz1BUkB4CQZJ1AZSRBmMBcw0yC+FrIxiTTuJusbyDOCNnQprB85NUs4nCwIJEY0dDiYLjomfDMsONYvAShrMuk3mjAuKYUxmzY0MRkqKzEYNWQxkSvtLmw0oDE8LK8tAjMAMeEsWy0qMdcwAC15LWQwxzDQLLwrAS9uMFYtgyp/LvkvGy2JKbQtIC8bLUEpZSwYLk0tJyoLLJUtki3MKAgrziwkLUwpEioYLNMs0SRzKWMr4SyIJcko9ioxLC8lfCeeKiMr5CIvKI4pxypbI/4mxijiKYYhnyfVJ+UpOSIhJJImeimbHiUkUyWuKFEiLyTcJPwnAAAAAAAAAACNGG0VmwZVAbAlWiVkFu4NXy0rL70eoRdIMSM00ybPHAQ0DDd4KlAhxjRrOB8toCRqNLM40S4xJiA0qTgoMD0otzPkNwIxCylLMsI2jDGbKoEx1DXtMV4rvDC1NM8x1iyyLw40/DFfLREueDKYMdEtwy3EMXgx7S14LO8wMjGxLf4sFDCeMIsu6SulL14wpC4TKi4uKDCaLuQpHi6RL24uKSs0LQMvqC7OKGUs8i1cLsko1Cu/LSEuWSjJK3At+i2/JnkqtyzFLcQmMyoZLCwtSycRKWErySx5JxopIyuCLCcniSloKmgsYiQMKLkpByxvJJsnMyltKwAAAAAAAAAArRtoCw4EhQFbK5UjFhVjFS8wFi2nIPsbyzJQMwAmFCF6NIY2iCkMJBM1NjjDLBsmvDT4OKwu3yj/M8c4YzDYKYQzczjRMD0rdTNwN4Yx5ituMQM20jGXLJkwzjQMMjotzTAyNAcySy0nLlYzOzIqLmUvFzIMMhwu3S22MbYxfy79LUowMjHMLpstby/kMJUvkCx/L3Ewky+NKeguYDCCLwUqMy4YMPIuzylCLr0upC6zKP4sii7dLmEoKi1gLtou7ygzLOotJS6iJkUrVC0MLuYl/irELN0tmCdUKnsseS3JJl4pPyw3LXEo0ClTK4EsASXHKMkqbywAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAtBmUASwEGAMcHjQOKCGAAmw6FCDkQWAEzC6kLRRUYBKYR7A2DGKEHBgxwEIAaygkPCWoQmxsxC2IGRBAUHCUM0wO7DiIb8QtGA90LLRk5C5cBOgh/F9MJ3wCMBFMVrwhXAPsB8BGLBjsAWQEdDkAEEQB0AIMJTgIIACIAvgQ9AQUAGwAMApQAAAAGAKcASAAAAAEAMAAhAAAAAAANAA0AAAAAAAMABQAAAAAAAQACAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAmAATAA4ACwB5D+8K3gjGARQUVxCWFyMFpRMgF00d/Ao0FG0YuCCDEKsSuhgdI4EScRL1GdEjUhRcEDMZ/yPBFCUO1hcsIy0VGgzxFGohnBSlC8ISLSBgEywFyg4rHcgRfwJ5DPIZCxAsAcgI9xZKDZ4AqAO5EpoKZADUAckOVgchAJgAhwqqBFkAeABpBTICBQAXAMwBDAEEAA4AjQBvAAEAAgAjADYAAAABAAkAEwAAAAAAAgAGAAAAAAAAAAIAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADgBVQAaARsAIRVCDa0SvQIfGF4UqBp3Cb0XkxhnIGkSohouHH4kFxUSGGEduCaJF40YQh3hJ+YYRhdFHR8oQhmLFGwdlie2Gf0RLBtBJk8Zfw8EGfAkzRhJDdsVxSIRGKgInhIuICEWsAchEPUcfxSxArgKXxk2EvUAGAY4FWQQeAC4AmUQkg0lAAEBdAzECTQAMQEcB4gFBQApAA0CgAIFAAoAmwCpAQEAAwApAOoAAAAAAAkAVwAAAAAAAgAnAAAAAAAAAAsAAAAAAAAAAwAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABwACcAIQApAMARCw3jFp8DChngFrUfiQxFGvgbwSMHEoocTR5FJwUWHBxBIEIpEhlrHAwh2So/HEoa6yAaKycd1Ri4IOEqXB3AHC8fYymRHRQU4RwxKAMdnxJ7G88lNRx/DogYNSNpG5cL/hUNIeIZpQ0dEsMeDBiIBDEPqRqfFTACsAnPFfYSEwHhA6oRjxBlAOgDTQ9HDSwA/AAdCsEJGQBLALYEggcHAB0BPAHyAwEAFgBaAKUBAQACABQAjwAAAAAABQBAAAAAAAABABIAAQACAAQAEAAAAAAAAQAEAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIQQ2AeIJRwBxHfcP9Bg6Bg0dmRaQHoMQhCCPHZYlChbfIv4hbCkMGXUgkiPQKzocMR+oI+Is+R3QH3YkJC0cHw8gfyQuLR4gHxuZI5EsPiDLGlYhJSspIDoWbB8oKXof6xTmHPImmB7VEWMaliRuHc0M8RZuIT0cbArkE5MdRBoCBnQQvRobGJkKzAyCF1MWrgGLCBMTVxRfAXUG0w9EEd4AAwXbCzMPgwA5AWIH+AoUAEUAgQKmBh4ARgBcAiEDBgAUAKcBZgICAAsAswBSAQQABQAnAH4AAQABAAgAOgAAAAAAAQASAAAAAAAAAAQAAAAAAAAAAQAAAAAAAAAAALACugGgD2YAHBMGDxMXXAViHMEbAiImD3ogyiA1KEQYeyFLJIYrEhxmJPQkoi0LHgskUidrL2ogNiJxJjEw3SG8IK8mBDBwIisfvyXqLisjoRzHJIstvCK/HLQiGCxEIjoZ8yDgKcYhLhg+H68n1iAAFCwcziQ5IEMR9xiwIcMebw0xFlse/RwVCkYUahvSG4gH8hDHGJIZVQMTDnsUUxfzB0MILxH1FKoAIwPEDbsRMQFOAQwKSg5DAD0BMAUeDB4AQwAqAvkICwAfANoAbQQGABAAYgAYBAMACwB5AAQCAQADAF8AoAACAAMAFABxAAAAAQAEABwAAAAAAAAAAAAGBLUD+QOyAI4VTBZlGPwHPSGLG+0ichKsIz4h6CjxGDEmmiSkLIAc3iL9Joovth8sJE4oajDPIUQmRyjrMAEk9CLGKO8wEiXLIjkomzCQJe0f2ybqL4UlsyAZJlYubCWHHNQkoywvJV8bNyKBKogkPhqjH3cogSN3FQ8dkSUyIrYU6Br7IgQhIBV3GJAgpB8zDiAVix3wHXcKNhKqGlMc5gYFEAAYvBlRBPgNfRQVGPkMLws7EekVHwEZBfMNGxRjADoDaAkiEVgA2gHCBqsNMgbLAAcEHQoOADkAQwGaBw4AIQBNAZUIBQAcAKMBSQMIABEA4QBSAgAAAAAAAAAAbg2YBZgM/wDyGWcb8hqzCXcgQyAOJ00YxCTwI4YrABwHJlkndS4rH4wmfSjAMG0hOiX7KasxQyTIJqgqZDLiJcQlMCpWMm8mkyVtKvoxoSYXJWUpIjGMJ0AiTygvMIYn8SK/J6QuESjyH60l2iwDJ2McGyTpKlEmqxsrIsoogiXzGZoggiaiJFQXzh2JJCUkHRV/G9AhyCIbE8kZvh8pId0RtRdaHZMfKhBVFH0auR15CwAS/xggHDgMNg8oFkgaXQaJDf8Rchd7A4oJ5RBVFcsCmQa9Du4SSgFFBcMLvxD4AHkE8QeqDWEB/gO6BRkNFgDpAfgC7gYAAAAAAAAAALQDHwGzAYsAtBy9E64e7wkrIe4djyZlFJUkNCQlK4waYid9J3Au8x6lJ0cqBTGyIWkpBCyUMtYkeSiTLAY0rSbTKW4sIjRCKA4ndiwINLEoOCgXLLgyQilzJQsr1zF0KQsk6ilRMIQpzyPcKLAueCnRIUIncS1cKQAirCXrK6sosR5lJJwppieXHJoigifqJvodqCCrJRomRxrKH0Ek2iSMFd8d3SF6I1QXixuBIAEiEBFxGFceAiHsEC8XExyUH98RQRSEGX0dlQjYESYYjhwCBg4PvxTvGRcMHgz8Eg4Yxgc1DXwQGRYdA/wHKw14FOoBQwYdCo0QAAAAAAAAAAAuEAsE0gUxARwcEBfRH8cKWySjH1AooBUoJ00kYyyQG+8nFycZMK8g+yjiKSYyiCObKS4sBDS/JQwq6CxrNPQnXyn7LbE07ygbKXQtgzR+Kbgq1C0WND0q6igOLecy9ypRKUcsdTEdK8cnDyyBMO4qiyV9KkYvKiv2JDgpzS3cKgcjrSiCLGIq3iDsJugq+ykDIKglCSksKVcgDyS0J2wooBr+IcclvSeCGlMg4CSpJq0acB49I0Ul2hhrHTYisyQAFj8cBCBaI58VFRkKHm4hcxUVFiMc2R9fE2gVWhpRHgILJBQHGGccWgpIEtAVBxqHEx4RShQrGAAAAAAAAAAAIxFpBmUIxgA3ISIU+hgzC/chWR4QJ48U3yhlJXUsUBvtKMIpZTB9IDoqACyEMsEj1CnNLTM0aCbULLoudjWaKCssMC+jNc0pGSy2Lj01HisnKxcvDDUPLDMqSS9XNLcstyqtLvEy/Sy6KLwtHjL6LIUonizmMMUsPygaLFAwqyx9J3cr1y6OLOwj8ynLLXEsECO6KGosYCxmIQ8oLSsXLHkhjiZqKQwr8R/OJGQoCSpiIEQkFifjKDMeGCJKJlIo/xzMIeckYCfVHUEgISQeJvwaFh9EIdYkQxp5HJAg7yOHGGkcaB/dITwY6xgVHt0gGRPjGB0c2x8AAAAAAAAAAKIGBQV1FMgBfhltHb8diwwEIgMh1CXNFp0pAiYqLEscEyqjKcwvnSBXKiwsHzO/IxstPS6qNLsm0yxtL6A1GClVLGEw3TU2Kl4tTTD7Nfsr/CylMDs1sCyQK68w4zRJLesrEjAjNPstVyzgL0AzeC59Ky0v2TFeLlkrdS5QMVgupSnkLWAwWi5XKCwtvC9VLk0mLyzbLuotECa1KtstkS33JHopBy0TLbMj+ijtK7ss6yRdKD0rOiwKI3MniikkLGYkpSY9KYkrvx85Jf4nHCrqIN0koyZXKcMeuSMaJs8o1RyAIhIl3yfVHr8hSyRoJiscQR9nIgolAAAAAAAAAAB1FgMJCgstAdogmxOcHbIPPybvHYkohBYIKMklLS0zHGAs2ihCMIIgWCtALJgyPiTTLGUu1zQrJwsuQjAdNicpAi2oMIU2CiqfLjcxgTYJLNMs5TEVNnMtmC3dMXA14i3kLMQx8TSrLowsQTF1NB4vQy3HMKczeS+oLIMv7TL+L+orVS/QMQ4wPizOLkMxCDDXK4AuuTDbL68qNi05MLovfCkLLV8vsi9GKSItOC4ML6AowSvkLfsucCiZKk4tRS5BJKMqnCy9LRMppClRLNotWiQLKckqAS1SJVEoWypGLNkjRSfaKS0rgyKuJc4oAiu6IjglcCjvKQAAAAAAAAAABAS+AmkC3wDVIa8eViBdD1ojXiMlKOsWwSlxJlgtTR4SKmEpIjH3Imgqtyw3NP8mtywcL4g1zigtLCEwLTZ2Kvov2DChNiAsvC5rMVk2Ay2jLUMxATblLS8vEDJuNY8uhi+VMT41AzAvLnMx0zQYME4tyDE2NF4w7iu8MIozpDBpLegwBTPLMMksNjB2MkQx3iznL8gxLTE/La8vUTEMMW4rwy6tMIYwQCukLmcwhTDwKCQuEzCqMHEoIy09L1EwTikZLKgury9XKDUsBC6xL84oeiyXLZ8voCeTKjUtBC+FJ2MrAS1/LQ4maSoOLG8tAiSXKTgrQC0AAAAAAAAAAJAHYwMyFcUAwh6vFO0eTwzyIGoesyY2GhQqESW+LGMdIytgKbww/CBILGYsazNsJW8tcS7ONOInjS5bMM01TCoFLQExETZdLAovsjFCNnwtDC86Mgs2+y36LZwyuzUJL18tUTIzNc8vtS6eMec0PTDkLFUxhzSqMCAuZjEwNCUxzywRMTgzRTFCLNswmzLVMW0tOTAOMoUxBSwMMPExQDE7LGEvszEVMaotxC6FMBUxpivfLaAwZzG8LBIuqTDsMMIpMy6cL6swOSxbLRYvgjDJKpssyS75L0orAy08Lh4v3SY5LLUtCi/NKLkreCyALlEmGiu1LKctAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQACAAMAQwXdCGQAPwCkEcUI4QJXAWoZewRNA/sCJyBjBB0E6Qf+Iw4FYAYcCn4mngWjBhAMSCgmBvAFZAwQKQcD3wYqDVgpGwJnBY0MKilLAsoEswp9KBoBvQISCTMnigCvAUkGZyVyAIABRQRxIz0AkAAyAtsgFwBDAEEBux0OACMAAQGEGgUADgBnAN0WBAALAC0ADBMBAAMAEQBiDgEAAQAIAL4JAAAAAAIARQQAAAAAAQCsAQAAAAAAAIQAAAAAAAAAJwAAAAAAAAALAAAAAAAAAAMAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABMACgARALUE/g60AIABXBeNDJgC+gM/IQAMTgciCwEoUwz8DSIPqyuBDPMPehHsLW0NERBtExIwzQtAD2UUyDB/DCIOIBUOMXsNqg2iFNkw5wf/DnUTSjDIBIkMlBH2LtECbQiPD2UtTgJ6BmMNmisWAWsDfAwAKZUBtAT6CDYmXgBHASsGaiMuAH4AwQIMICMASwCpAVwcBgAZAKwAORgBAAgAOQCzEgIABQAYAJkNAAABAAgAPwgAAAEABAC/AwAAAAABAD4BAAAAAAAAWQAAAAAAAAAYAAAAAAAAAAYAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAYACAAKALAC9wBcAWoc4AhsDIcIiCU9DZQNjA4GLGsTqBFlFNEvMhNiFA0XNjJOERcU0BcvNEgRUBbTGRk1GhPAFtAZnDVfD90U5xqKNQYNxhJUGd80xQoXEUYYBTQ6CkwRDBcuMn4I6A2VFHMwxgMdCVwRKS6HAuEGjA+hK2IB0AqvDIMoswDpAmQIASVlANQBlQWuITUAtgAgA3cdGAA8AJoBoRkIABsAyADiFAcADQCRAM8PAQAFACcApAkBAAIACwAaBQEAAQAFAH8BAQABAAMAmwAAAAAAAAAnAAAAAAAAAAkAAAAAAAAAAgAAAAAAAAAAAAAAAAAAAAAAbwBEAD0BYhO2DFME9AOhIJsOowrkC5Yo4BM6E7MRii6IFg4Wsha3Mp0ZbBgMGlU1WRgNGYscMjdQFSEZWx1aOCkTeBlNHa84cBVGGXEdszjUE3MYYx05ODYQORiAHCM3Pg+PFWMbkjWsENQSEBoKNJ0N0xBwGKsxLgctDZsVQC/YBTMQIRN6LE4FlQg3EQ0p9gGvBvsMpiVAAWsFVgqoIYoAsAEABpYdUgCrALUCEhkcAHkAYAE5FAcAIwD+AYIQBAAiAHAAsQsFAAoAKAAsCAIACQCBAHUCAAABABcAXAEBAAEABAAWAgEAAQABAIgAAAAAAAEAIwAAAAAAAAAAAHMAMgBKABUYDAdAA5IE6yNPEq8LkhFZK84cGREAFqkwZBikGj4aljS6GOEanByKN/0ZSBx8Hmw5fxqeHO8fmDoWGSQcwSA/Ox4XRh2BIBk7BRYLG0kgcDqMFGsaCyBhOfsVgRjQHjU45xBzFqkdMTY8EFMUoxxeNHYOIBMBG7MxXgoQEcgYbC9ACD4QnxZbLFIFUAu/FBcpLARXC78RmSUKAhkFyA/dIegAbQTGC/MdYQBjAjMIbBpEAPwAAgW5FhoAagGUAVsSEwA5AD4BrQ0HACoA3wBECAIAFwBDAJsCAwAGAC4AxwACAAQAKgDtAAAAAQASADwAAAAAAAAAAABbFeMAZAAJGF8cWQZtCM0k3hjbDvYQIi0fG+kWFRmJMlQachksHbs2qx3lHKgfaDlOHVQeiiBAOzwbrh5BImQ8mxztHRMj1zyRGngeLiPTPMQYWh7rIm881Bo+HVIjoTupGZIcUyIrOg0XVBvDIbA48hYQGo0gxTYbEzAZoh6BNFcRBBg+HeoxlA1UFWobdC8CCrwRUxlhLPARLhEjFwcpGwxZDZYUbCVQCGUJJBExIn0Ehgo4DusexgZvBBgMcRuVALEBMwjzF9sFXAEvBQ4VKABiAC4EzBANACMA2gD4ChAATwDbANMHBAAHAC4AjgIAAAEABwABAQAAAAAAAAAAlwRMCuAAKhkYDaENDQcnJvgeOBc7EPUtTxyuGh8ZNjQMHhQcmh0hOCEiIR6VIHo6wR1JIGUiqjyLHtUg3iPAPX8eqCDHJF4+Gh66IcgkXD7/HKsgdSXxPbYeeSEZJTE90xy2ILwkLTx8G2AfQSRrOrEanR0DJL84Oxe3HFkjqjYxGMAbESFlNCMUfRlCIHQxtBNBGB4e+S7hEvcW3BxgLOoNdRTlGmQpUQyIEm0YWybiChsQUhYwJH0DCg08FYkgZwQhCuERMx2eBYcFSA2tGUYEYAQ6DOAWdAB4ASgIjhI+ANEACQcCEC8ACgL8AiwMEADPAFYBjwcAAAAAAAAAAGsD8AB2AIUYLxjOCbYR4ya9Gi8S3hTQL7ocdxjfGBE1Hx9KHlgeDTktH0QhzCEFPGAeSCG1I589ayEYIpAl/j6VIMgjNSa8P5YgGyTgJto//h4oJAcobz9DImokHCiPPvceVyMMKF89PR6lIiAnMzzAHWYhwiZbOvUZYyD+JWs4sxibH60kBjYxGNAdCSQQNMsZgxzgIogxLxhFHHEhxC4EFooZlR96LBEQoBbqHbApTRHzFjIcEyfGDvYT3xlFJLIM3BE4GFohyQZkEJkVih6SCEsPDRTqG2wDoAjCEN0YiAH0B54ObRURAdMEhwzPEToAEAFgB1IOAAAAAAAAAAALAWsAmgC+GkUZzwiFCdMkKRvJEK0Sjy+1HPAWJRwXNQcf8RttH4o5cSF0IMAiijwoJGMh4iRkPiEkkSOYJv4/2iLnJCIoi0CoIncltiiqQJ0gSCX6KG1AQyIWJS0p2D8PIRklAimHPnIhgiQXKS09zyGfI6IouDtAHwEkiijDOeQdUCSFJx84zB3ZItkmxDXoHS0h5iXnMwkcJyDOJHkx5hm5HjEkSi8jGmkcISI5LQMXVxtJIM8qohWFGlUfqCgzGk4ZhB01Jp4UvhbdG68jgRFWFfIZ1CDIDIASEhgRHpwGkhB5Ff0bVgcJDv4T5BlmBVkKTBA6FwAAAAAAAAAARQcqAT4BiBjMFvAIGgqjKE4h3BTjE1wxLh/CHAwbvzZOICkgix6uOo0kUSJlIm09fyL+IlgldD/KJMEk3SaSQH4kXSW4KARBeyTVJ9YpLUE8JJon2SrpQKskDShWK3lAtyQMKI4rfz8SJXAnOisqPvIjMCdMK9k8kiQfJ/ErETvqIbwm0CpKOaIiYSU/Knk3BiIEJSMpUTU6IY8kaCjfMwkfnSOaJ6AxoxynIpEm5y+5HOAgoiV0LVcaCCBeJEAs1hg5HlYiGioCGLgdESFwKCMZ7hqmH1cm/hOpGQ4egCSUEyoYJB0JInsSIhfUGo8ggQ0mFd0YMB4AAAAAAAAAAN0DzQCfAOIbRBH1CNQJdChCFWIUZxu+MOof7xoFHYo24R83HRkh9DozH1UgfSXOPbgkFCSJJhNASCXhJlcoCkHTJfUnZimwQSMmJSiDKuJBiiclKHwrsUG2JggpVSwiQQImRioKLYVAhCcZKlstcD8KJW0pgS3jPQIlLykGLXo8jiW4KMAssjqXJcgouSzqOEklDilYLF03viU0KM4raDURJaEn6SoNND8h+iXeKSIyEiA9JTQplTDOIaklsSgcL58hQiQPKEQtZh1oI/Ulhiu6HUEhOyWpKaod1yBCJIcoKxzaHhAjpiYqGWYeZiF3JQoZ1BvNHxokAAAAAAAAAADlAFQAagC5Gh8OGQw0CkYpBhltGDIVSDGhH88dmhofNzMkFiIqIls7KCQOI3glLT7XIQ4lYydjQIgkRiarKX9BMCWBKD0rM0LPKAIpgSxmQvwpaSq3LD5CwyiUK04tp0GAKckrMy7yQFMmhCvJLiNAkSj9KosujT5SKVQseS4GPQApsCs0Ltg7nSiFK0cu8zkoKAAs5i2DOK0oWCvjLZY2AydQKpctPjUZJS0q7SwDNPcldClQLHMyeSMkKOwr9DBfJgMooir3L8AlhCfWKTAuRSEQJn8pXi08IhMmtygiLEEisyQhJxMr3B4OJI8mHyqrHggjPyXGKAAAAAAAAAAAWwISAbwB4xhxIBwOugzCKbcdBhhQFT4ymx+1HcAb3jcLIbchbyAKPGIo3iJ4JaU+DiVpJIInqUDSJ0woainoQT0oWylpK6BCbCmSKlMszULwJ/kq+yytQsQpvis8Lh5CYSogLP4uW0HpKXwsKC9yQFQr3ixvLyw/RyoBLdgvlj0CK/otJTBdPEQpCC0xMNY6mir+LBMwXDlxKzstwC88OOQoGi1cL502rieXLH8vOzXFKJssLS96NMUoHCyYLm8znCZyKqYuIjL7JlwrHy3tMHInlCrfLGAwGSSIKWIsKS9JJY8ofCsrLuUksCjSKqctTSLKJxkqbywAAAAAAAAAAC8OcQEgAXUcUhmmGB8M/SlcH40Z9hiwMRci/x/mHx04ryCJIZkiHjxdJlAlwSXRPpomCSYJKMRAhSctKacp+UEyKfcoNiviQhgrWCsXLT9DtShVLFAt4EISKpctMy5QQj0sqC3HL4JBhSqMLeMvjEChK5ItajB8P6UsEC7fMMs9/St9LvAwtTwtLCgvJzExO6wqMy8KMZ85LixgLvAwiDjBKuYuxTAhN2Es3S6TMLg1HyoKLjMw6DRfK/EtKjBiNN0omC0JMK4zpyo9LfQunjLIKQgtmi95MXIp5SzYLkQxSyqMLPYtajCLJy4r1y2vL7ooOirPLEQuAAAAAAAAAAAxAtQA6ABnFnsVfxNuC6AoMBwQGBYYaTHVIWQf7h/rN5Ak8SHrIRQ8giV6I0YltD4fKBgn9Ce0QIYlkCcbKulBJin8KGArvELJKNkq0iwNQ5EsRixlLfRCtCoSLY8uWUKAKXAtlS9+QZUpES5PMKZAbCtALsAwZD+XLHou8TDgPV8r2S46MbM8PC5FL48xgzvPK/EvVTHLORwsAC/5MM04lCx7Lnox9zczLUcvljGDNmkrxS5FMZU1Gy6/LuUw2TSLKgcugjA5NLcp5S2wMEQziyvOLQgwvzIOKDMt1S+SMfooiS2zLgwxiikKLQouWDB2KfoqFC4VMA==",Wp=(t,e)=>[t[0]-e[0],t[1]-e[1],t[2]-e[2]],Jr=(t,e)=>[t[1]*e[2]-t[2]*e[1],t[2]*e[0]-t[0]*e[2],t[0]*e[1]-t[1]*e[0]],Xr=t=>{const e=Math.hypot(t[0],t[1],t[2]);return[t[0]/e,t[1]/e,t[2]/e]};function jp(t,e,n,i){const s=1/Math.tan(t/2);return[s/e,0,0,0,0,s,0,0,0,0,i/(n-i),-1,0,0,i*n/(n-i),0]}function Hp(t,e,n=[0,1,0]){const i=Xr(Wp(t,e)),s=Xr(Jr(n,i)),a=Jr(i,s);return[s[0],a[0],i[0],0,s[1],a[1],i[1],0,s[2],a[2],i[2],0,-(s[0]*t[0]+s[1]*t[1]+s[2]*t[2]),-(a[0]*t[0]+a[1]*t[1]+a[2]*t[2]),-(i[0]*t[0]+i[1]*t[1]+i[2]*t[2]),1]}function Kp(t,e){const n=new Array(16).fill(0);for(let i=0;i<4;i++)for(let s=0;s<4;s++)for(let a=0;a<4;a++)n[i*4+s]+=t[a*4+s]*e[i*4+a];return n}function Qp(t){const e=new Array(16);e[0]=t[5]*t[10]*t[15]-t[5]*t[11]*t[14]-t[9]*t[6]*t[15]+t[9]*t[7]*t[14]+t[13]*t[6]*t[11]-t[13]*t[7]*t[10],e[4]=-t[4]*t[10]*t[15]+t[4]*t[11]*t[14]+t[8]*t[6]*t[15]-t[8]*t[7]*t[14]-t[12]*t[6]*t[11]+t[12]*t[7]*t[10],e[8]=t[4]*t[9]*t[15]-t[4]*t[11]*t[13]-t[8]*t[5]*t[15]+t[8]*t[7]*t[13]+t[12]*t[5]*t[11]-t[12]*t[7]*t[9],e[12]=-t[4]*t[9]*t[14]+t[4]*t[10]*t[13]+t[8]*t[5]*t[14]-t[8]*t[6]*t[13]-t[12]*t[5]*t[10]+t[12]*t[6]*t[9],e[1]=-t[1]*t[10]*t[15]+t[1]*t[11]*t[14]+t[9]*t[2]*t[15]-t[9]*t[3]*t[14]-t[13]*t[2]*t[11]+t[13]*t[3]*t[10],e[5]=t[0]*t[10]*t[15]-t[0]*t[11]*t[14]-t[8]*t[2]*t[15]+t[8]*t[3]*t[14]+t[12]*t[2]*t[11]-t[12]*t[3]*t[10],e[9]=-t[0]*t[9]*t[15]+t[0]*t[11]*t[13]+t[8]*t[1]*t[15]-t[8]*t[3]*t[13]-t[12]*t[1]*t[11]+t[12]*t[3]*t[9],e[13]=t[0]*t[9]*t[14]-t[0]*t[10]*t[13]-t[8]*t[1]*t[14]+t[8]*t[2]*t[13]+t[12]*t[1]*t[10]-t[12]*t[2]*t[9],e[2]=t[1]*t[6]*t[15]-t[1]*t[7]*t[14]-t[5]*t[2]*t[15]+t[5]*t[3]*t[14]+t[13]*t[2]*t[7]-t[13]*t[3]*t[6],e[6]=-t[0]*t[6]*t[15]+t[0]*t[7]*t[14]+t[4]*t[2]*t[15]-t[4]*t[3]*t[14]-t[12]*t[2]*t[7]+t[12]*t[3]*t[6],e[10]=t[0]*t[5]*t[15]-t[0]*t[7]*t[13]-t[4]*t[1]*t[15]+t[4]*t[3]*t[13]+t[12]*t[1]*t[7]-t[12]*t[3]*t[5],e[14]=-t[0]*t[5]*t[14]+t[0]*t[6]*t[13]+t[4]*t[1]*t[14]-t[4]*t[2]*t[13]-t[12]*t[1]*t[6]+t[12]*t[2]*t[5],e[3]=-t[1]*t[6]*t[11]+t[1]*t[7]*t[10]+t[5]*t[2]*t[11]-t[5]*t[3]*t[10]-t[9]*t[2]*t[7]+t[9]*t[3]*t[6],e[7]=t[0]*t[6]*t[11]-t[0]*t[7]*t[10]-t[4]*t[2]*t[11]+t[4]*t[3]*t[10]+t[8]*t[2]*t[7]-t[8]*t[3]*t[6],e[11]=-t[0]*t[5]*t[11]+t[0]*t[7]*t[9]+t[4]*t[1]*t[11]-t[4]*t[3]*t[9]-t[8]*t[1]*t[7]+t[8]*t[3]*t[5],e[15]=t[0]*t[5]*t[10]-t[0]*t[6]*t[9]-t[4]*t[1]*t[10]+t[4]*t[2]*t[9]+t[8]*t[1]*t[6]-t[8]*t[2]*t[5];const n=t[0]*e[0]+t[1]*e[4]+t[2]*e[8]+t[3]*e[12];return e.map(i=>i/n)}const zn=new URLSearchParams(location.search),jt=[Number(zn.get("gx")??320),Number(zn.get("gy")??180)],Yp=12e3,xs=[Number(zn.get("tg")??384),Number(zn.get("tg")??384)],qp={none:0,fxaa:1,taa:2,accum:3},Jp=8,Xp={2:[.42,.58],3:[.26,.37,.37],4:[.17,.25,.29,.29]}[Number(zn.get("bands")??2)];function el(t){const e=Math.max(0,Math.floor(jt[1]*1.1500000000000001/(t+2.2)));let n=0;const i=[0,...Xp.map(s=>(n+=s,Math.min(jt[1],Math.round(e+(jt[1]-e)*n))))];return i[i.length-1]=jt[1],i.slice(0,-1).map((s,a)=>({waterFirst:6*jt[0]*s,waterCount:6*jt[0]*(i[a+1]-s),keep:a>0,blit:a===0}))}const Zp=t=>el(t).map((e,n,i)=>({...e,scenePass:n===0,postPass:n===i.length-1})),ed=.1,Zr=(t,e)=>{let n=1,i=0;for(let s=t;s>0;s=Math.floor(s/e))n/=e,i+=n*(s%e);return i};function td(t,e){if(t!=="taa"&&t!=="accum")return[0,0];const n=(t==="taa"?e%Jp:e)+1;return[Zr(n,2)-.5,Zr(n,3)-.5]}async function nd(t,e,n,i,s,a,r){const o=t.load(Bp),c=t.load(Fp),l=t.load(Op),f=t.load(mp),[u,p]=await Promise.all([f.compute("skyBake"),f.compute("sunProbe")]),_=[256,128],d=t.texture({size:_,format:"rgba16float",storage:!0}),x=Ls(4,"f32"),b=t.sampler({filter:"linear",address:"repeat"});let h={key:"",sun:[0,0,0],sky:[0,0,0],transmittance:[0,0,0]};const w="rgba16float",k=[w,"r32float"],[M,E,D,N,Z,q,de]=await Promise.all([o.render({vertex:"skyVs",fragment:"skyFs",targets:k,depth:{format:"depth24plus",compare:"always",write:!1}}),o.render({vertex:"terrainVs",fragment:"terrainFs",targets:k,depth:{format:"depth24plus",compare:"less"}}),c.render({vertex:"screenVs",fragment:"blitFs",targets:[s],depth:{format:"depth24plus",compare:"always",write:!1}}),c.render({vertex:"vs",fragment:"fs",targets:[s],depth:{format:"depth24plus",compare:"less"}}),l.compute("wetStep"),l.compute("wetInit"),c.compute("surfStep")]),Ae=t.texture({size:[n,i],format:w}),xe=t.texture({size:[n,i],format:"r32float"}),Be=t.texture({size:[n,i],format:"depth24plus"}),Qe=t.texture({size:[n,i],format:"depth24plus"}),Re=t.texture({size:[n,i],format:s}),Ce=t.load(Dp),[K,Ie,Ue]=await Promise.all([c.render({vertex:"screenVs",fragment:"blitFs",targets:[w],depth:{format:"depth24plus",compare:"always",write:!1}}),c.render({vertex:"vs",fragment:"fs",targets:[w],depth:{format:"depth24plus",compare:"less"}}),Ce.render({vertex:"postVs",fragment:"postFs",targets:[s,w]})]),Pe=t.texture({size:[n,i],format:w}),Ye=[0,1].map(()=>t.texture({size:[n,i],format:w}));let Ze=0,rt;const ot=t.sampler({filter:"linear",address:"repeat"}),Ge=t.texture({size:[It,It],format:"r16float"});t.native.queue.writeTexture({texture:Ge.texture},new globalThis.Float16Array(Gp()),{bytesPerRow:It*2},[It,It]);const yt=t.sampler({filter:"linear",address:"clamp"}),Fe=t.texture({size:ys,format:"rgba16float"});t.native.queue.writeTexture({texture:Fe.texture},Uint8Array.from(atob(Np),z=>z.charCodeAt(0)),{bytesPerRow:ys[0]*8},ys);const et=[0,1].map(()=>t.texture({size:[ut,ut],format:"rgba16float",storage:!0}));let Ne=0;const ct=[0,1].map(()=>t.texture({size:[ut,ut],format:"rgba16float",storage:!0}));let Me=0;const dt={...Qc((z,C)=>Number(zn.get(z)??C)),maxSeconds:1e9},ht=new Ks(ut,ut,dt),A=new Ks(_[0],_[1],dt),L={...fp,cell:Yn.cell};let ne="",be;function Ee(z){const C=JSON.stringify(z);C!==ne&&(ne=C,be=Pp(z));const{shoal:I,breaking:Q,shoalDepth:j,hs:G}=be;return{shoal:I,breaking:Q,shoalDepth:j,hs:G}}const ce=z=>{let C="",I;return Q=>{const j=JSON.stringify(Q);return j!==C&&(C=j,I=z(Q)),I}},se=ce(up),R=ce(Mp),W=ce(([z,C,I])=>Cp(z,C,I)),P=z=>[Math.cos(z.sunElevation)*Math.sin(z.sunAzimuth),Math.sin(z.sunElevation),Math.cos(z.sunElevation)*Math.cos(z.sunAzimuth)];async function S(z){const C=`${z.sunElevation},${z.sunAzimuth}`;if(h.key===C)return h;const I=Yr(P(z));await A.pass(le=>{const he=t.frame();return he.dispatch(u,{A:{...I,tile:[le.x,le.y]},skyOut:d},[le.groupsX,le.groupsY,1]),he});const Q=t.frame();Q.dispatch(p,{A:I,sunOut:x},[1,1,1]),await A.submitTimed(Q);const j=await x.read(),G=await d.readFloats(),we=[0,0,0];for(let le=0;le<_[1];le++){const he=le/(_[1]-1),fe=.5*Math.PI*he*he,ge=Math.sin(fe)*Math.cos(fe)*(Math.PI*he/(_[1]-1))*(2*Math.PI/_[0])*(le===0||le===_[1]-1?.5:1);for(let Se=0;Se<_[0];Se++)for(let ke=0;ke<3;ke++)we[ke]+=G[(le*_[0]+Se)*4+ke]*ge}return h={key:C,sun:I.solar.map((le,he)=>le*j[he]),sky:we,transmittance:[j[0],j[1],j[2]]},h}function B(z,C,I,Q,j,G=[0,0]){const we=z.tx??0,le=z.tz??0,he=[we+Math.sin(z.azimuth)*Math.cos(z.elevation)*z.radius,z.height+Math.sin(z.elevation)*z.radius,le+Math.cos(z.azimuth)*Math.cos(z.elevation)*z.radius],fe=[we,z.height*.4,le],ge=z.fov??.9,Se=jp(ge,n/i,.5,Yp);Se[8]=2*G[0]/n,Se[9]=-2*G[1]/i;const ke=Kp(Se,Hp(he,fe)),m=[fe[0]-he[0],fe[1]-he[1],fe[2]-he[2]],y=Math.asin(m[1]/Math.hypot(...m)),g=Math.tan(-y)/Math.tan(ge/2);return{viewProj:ke,invViewProj:Qp(ke),camera:he,time:Q,sunDir:P(C),horizon:Math.min(1,g+.02),sunIrradiance:h.sun,exposure:C.exposure,skyIrradiance:h.sky,debug:C.debug??0,grid:jt,screen:[n,i],terrainGrid:[ut,ut],terrainMesh:xs,terrainSize:ut*Yn.cell,dt:j,...se(I),waterOff:C.waterOff??0,fadeOff:C.fadeOff??0,windAngle:I.windAngle,foamScale:C.foamScale??1,windSpeed:I.wind,cascades:R(I),...Ee(I),tile:[0,0],skip:C.skip??0,surfSediment:C.surfSediment??0}}const J={azimuth:0,elevation:.3,radius:10,height:1},ae={sunElevation:1,sunAzimuth:0,exposure:1};return{read:()=>Re.read(),readColorFloats:()=>Re.readFloats(),readHdr:()=>Ae.readFloats(),view:B,horizonOf:(z,C,I)=>B(z,C,I,0,0).horizon,skyTex:d,skySmp:b,clampSmp:yt,smp:ot,M:L,sunOf:P,readSceneDepth:()=>xe.readFloats(),async wetInit(z){const C=B(J,ae,z,0,0);await ht.pass(I=>{const Q=t.frame();return Q.dispatch(q,{V:{...C,tile:[I.x,I.y]},wetNext:et[Ne]},[I.groupsX,I.groupsY,1]),Q})},async wetStep(z,C,I){const Q=B(J,ae,z,C,I);await ht.pass(j=>{const G=t.frame();return G.dispatch(Z,{V:{...Q,tile:[j.x,j.y]},terrainTex:a,wetPrev:et[Ne],wetNext:et[1-Ne]},[j.groupsX,j.groupsY,1]),G}),Ne=1-Ne},async surfStep(z,C,I,Q){const j=B(J,ae,z,C,I);await ht.pass(G=>{const we=t.frame();return we.dispatch(de,{V:{...j,tile:[G.x,G.y]},terrainTex:a,smp:ot,disp:Q.disp,slope:Q.slope,surfPrev:ct[Me],surfNext:ct[1-Me]},[G.groupsX,G.groupsY,1]),we}),Me=1-Me},tileStats:()=>({terrainTiles:ht.stats(),sky:A.stats()}),surfTexture:()=>ct[Me],wetTexture:()=>et[Ne],restoreLight(z,C){h={key:`${z.sunElevation},${z.sunAzimuth}`,sun:C.sun,sky:C.sky,transmittance:C.transmittance}},lightFor:S,readSky:()=>d.readFloats(),draw(z,C,I,Q,j){return this.frameParts(z,C,I,Q,j,{}).then(G=>G.submit())},endFrame(z,C,I){rt=B(z,C,I,0,0).viewProj,Ze=1-Ze},resetHistory(){rt=void 0},async frameParts(z,C,I,Q,j,G,we){const le=G.timings;let he=performance.now();const fe=O=>{const V=performance.now();le&&(le[O]=(le[O]??0)+V-he),he=V};await S(C),fe("lightFor");const ge=G.post,Se=G.index??0,ke=B(z,ge?{...C,debug:29}:C,I,Q,0,ge?td(ge,Se):[0,0]);fe("view");const m={...Yr(P(C)),haze:C.haze??0};fe("atmosphereFor");const y=we??W([C.chlorophyll??.2,I,C.sediment??0]);fe("opticsFor");const g={V:ke,A:m,O:y,skyTex:d,skySmp:b,terrainTex:a,clampSmp:yt,smp:ot},v=t.frame();fe("device.frame"),(G.scenePass??!0)&&v.pass({color:[{target:Ae,clear:[0,0,0,1]},{target:xe,clear:[1,0,0,0]}],depth:{target:Be,clear:1}},O=>{(G.sky??!0)&&(O.draw(M,{V:ke,A:m,skyTex:d,skySmp:b},{count:3}),fe("draw.sky")),(G.terrain??!0)&&O.draw(E,{...g,M:L,wetTex:et[Ne],slope:j.slope},{count:G.terrainCount??xs[0]*xs[1]*6}),fe("draw.terrain")});const T=e??Re,F=G.keep?"load":"clear";if((G.screenPass??!0)&&v.pass({color:[{target:ge?Pe:T,clear:ge?[0,0,0,6e4]:[0,0,0,1],load:F}],depth:{target:Qe,clear:1,load:F}},O=>{(G.blit??!0)&&(O.draw(ge?K:D,{V:ke,O:y,sceneColor:Ae,sceneDepth:xe},{count:3}),fe("draw.blit")),(G.water??!0)&&O.draw(ge?Ie:N,{...g,V:{...ke,tile:[G.waterFirst??0,0]},...j,M:L,wetTex:et[Ne],sceneColor:Ae,sceneDepth:xe,noiseTex:Ge,noiseSmp:ot,slabLut:Fe},{count:G.waterCount??jt[0]*jt[1]*6}),fe("draw.water")}),ge&&(G.postPass??!0)){const O=B(z,C,I,Q,0),U=ge==="accum"?1/(Se+1):rt===void 0?1:G.blend??ed,$={invViewProj:ke.invViewProj,viewProj0:O.viewProj,prevViewProj0:rt??O.viewProj,camera:ke.camera,mode:qp[ge],screen:[n,i],blend:U,exposure:C.exposure};v.pass({color:[{target:T,clear:[0,0,0,1]},{target:Ye[1-Ze],clear:[0,0,0,1]}]},ie=>{ie.draw(Ue,{P:$,O:y,current:Pe,history:Ye[Ze],linearSmp:yt},{count:3})}),fe("draw.post")}return fe("pass.end"),v}}}const id=50;function ws(t){const e=Math.min(Math.max((t-.08)/.42,0),1);return 6+8*e*e*(3-2*e)}function vi(t){const[e,n]=t<12?[[8,.75],[12,.84]]:[[12,.84],[18,1.47]],i=(Math.min(Math.max(t,8),18)-e[0])/(n[0]-e[0]);return e[1]+i*(n[1]-e[1])}const sd=t=>3.912/(t*1e3),ad={tx:-484.54,tz:404.84,azimuth:.9727,elevation:.02,radius:20,height:3,fov:.9},ks={tx:-900,tz:-900,azimuth:4.114,elevation:.05,radius:20,height:3,fov:.9},bs={A:{wind:12,sunElevation:.5,sunAzimuth:2.9,cam:ad,shore:!0},B:{wind:12,sunElevation:.5,sunAzimuth:2.9,cam:ks,shore:!1},C:{wind:18,sunElevation:1,sunAzimuth:2.9,cam:ks,shore:!1},D:{wind:8,sunElevation:.08,sunAzimuth:-2.169,cam:{...ks,elevation:0,height:2},shore:!1}},Gi=document.getElementById("ocean-demo"),Ct=t=>Gi.querySelector(t),it=JSON.parse(Gi.dataset.messages??"{}"),gn=(t,e)=>t.replace(/\{(\w+)\}/g,(n,i)=>String(e[i]??"")),Ss=new URLSearchParams(location.search),eo=t=>new Promise(e=>setTimeout(e,t)),rd=()=>new Promise(t=>requestAnimationFrame(t)),qn=Ct("[data-stage]"),An=Ct("[data-status]");function od(t){qn.classList.add("is-fallback"),Ct("[data-fallback-reason]").textContent=t,console.warn(t)}function tl(t){const e=Ct("[data-notice]");e.hidden=!1,e.textContent=t,qn.classList.add("is-failed")}class Ln extends Error{}async function cd(){if(!("gpu"in navigator))throw new Ln(it.noGpu);if(!await navigator.gpu.requestAdapter())throw new Ln(it.noAdapter);const e=Ct("[data-canvas]"),n=e.getContext("webgpu");if(!n)throw new Ln(it.noAdapter);An.textContent=it.starting;let i;try{i=await b_({prefer:["webgpu"]})}catch(A){throw new Ln(gn(it.noDevice,{reason:A.message}))}const s=i.native;s.addEventListener("uncapturederror",A=>console.error(`WebGPU: ${A.error.message}`)),s.lost.then(A=>tl(gn(it.lost,{reason:A.message||A.reason})));const a=navigator.gpu.getPreferredCanvasFormat(),r=matchMedia("(pointer: coarse)").matches||innerWidth<600,o=Number(Ss.get("w")??(r?960:1280)),c=Number(Ss.get("h")??(r?540:720));e.width=o,e.height=c,n.configure({device:s,format:a,alphaMode:"opaque"}),An.textContent=it.terrain;const l=await fetch(new URL("terrain.bin",import.meta.url));if(!l.ok)throw new Error(`terrain.bin: HTTP ${l.status}`);const f=new Uint16Array(await l.arrayBuffer()),u=i.texture({size:[ut,ut],format:"rgba16float",storage:!0});s.queue.writeTexture({texture:u.texture},f,{bytesPerRow:ut*8},[ut,ut]);const p=await dp(i),_=await nd(i,n,o,c,a,u);let d={...rp,wind:bs.A.wind},x={...bs.A.cam};const b={sunElevation:.5,sunAzimuth:2.9,exposure:ws(.5),chlorophyll:.2,haze:sd(id),foamScale:vi(d.wind)};let h=!0,w=0,k=0;const M=()=>({disp:p.disp,slope:p.slope,foam:p.foamTexture}),E=()=>s.queue.onSubmittedWorkDone();An.textContent=gn(it.warming,{done:0,total:1}),await p.bake(d);const D=Number(Ss.get("warm")??32),N=.25;for(let A=0;A<D;A++)w+=N,await p.step(d,w,N),await _.surfStep(d,w,N,{disp:p.disp,slope:p.slope}),An.textContent=gn(it.warming,{done:A+1,total:D});await _.wetInit(d);for(let A=D;A>=1;A--)await _.wetStep(d,w-(A-1)*N,N);An.textContent=it.compiling;const Z=A=>_.frameParts(x,b,d,w,M(),{post:"taa",...A}),q=()=>_.horizonOf(x,b,d),de=[{sky:!1,terrain:!1,blit:!1,water:!1},{terrain:!1,water:!1,blit:!1},{water:!1,blit:!1},{scenePass:!1,water:!1},{scenePass:!1,waterCount:6*320},{scenePass:!1,waterCount:6*320*60},...el(q()).map(A=>({scenePass:!1,...A}))];for(const A of de)await(await Z({...A,postPass:!1})).submit(),await E(),await eo(30);await(await Z({scenePass:!1,screenPass:!1})).submit(),await E(),_.resetHistory();const Ae=()=>{Ct("[data-wind-out]").textContent=`${d.wind.toFixed(0)} m/s`,Ct("[data-sun-out]").textContent=`${(b.sunElevation*180/Math.PI).toFixed(0)}°`},xe=Ct("[data-wind]"),Be=Ct("[data-sun]");let Qe=0;const Re=()=>{clearTimeout(Qe),Qe=window.setTimeout(()=>{p.bake(d)},150)},Ce=A=>{const L=bs[A];d={...d,wind:L.wind},b.sunElevation=L.sunElevation,b.sunAzimuth=L.sunAzimuth,b.exposure=ws(L.sunElevation),b.foamScale=vi(L.wind),x={...L.cam},h=L.shore,xe.value=String(L.wind),Be.value=String(L.sunElevation),Ae(),Gi.querySelectorAll("[data-preset]").forEach(ne=>ne.setAttribute("aria-pressed",String(ne.dataset.preset===A))),p.bake(d),_.resetHistory()};Gi.querySelectorAll("[data-preset]").forEach(A=>A.addEventListener("click",()=>Ce(A.dataset.preset))),xe.addEventListener("input",()=>{d={...d,wind:Number(xe.value)},b.foamScale=vi(d.wind),Ae(),Re()}),Be.addEventListener("input",()=>{b.sunElevation=Math.round(Number(Be.value)*50)/50,b.exposure=ws(b.sunElevation),Ae()});let K=matchMedia("(prefers-reduced-motion: reduce)").matches;const Ie=Ct("[data-pause]"),Ue=()=>{Ie.textContent=K?it.play:it.pause,Ie.setAttribute("aria-pressed",String(K))};Ie.addEventListener("click",()=>{K=!K,Ue()}),Ue();let Pe=!1,Ye=0,Ze=0;e.addEventListener("pointerdown",A=>{Pe=!0,Ye=A.clientX,Ze=A.clientY,e.setPointerCapture(A.pointerId),qn.classList.add("has-moved")});const rt=()=>Pe=!1;e.addEventListener("pointerup",rt),e.addEventListener("pointercancel",rt),e.addEventListener("pointermove",A=>{Pe&&(x.azimuth-=(A.clientX-Ye)*.006,A.pointerType!=="touch"&&(x.elevation=Math.max(-.02,Math.min(.9,x.elevation+(A.clientY-Ze)*.004))),Ye=A.clientX,Ze=A.clientY,_.resetHistory())}),e.addEventListener("wheel",A=>{A.preventDefault(),x.radius=Math.max(8,Math.min(60,x.radius*(1+A.deltaY*.001))),_.resetHistory()},{passive:!1}),e.addEventListener("keydown",A=>{const L=A.shiftKey?.2:.06;if(A.key==="ArrowLeft")x.azimuth+=L;else if(A.key==="ArrowRight")x.azimuth-=L;else if(A.key==="ArrowUp")x.elevation=Math.max(-.02,x.elevation-L/2);else if(A.key==="ArrowDown")x.elevation=Math.min(.9,x.elevation+L/2);else return;A.preventDefault(),_.resetHistory()}),Ce("A"),qn.classList.add("is-ready"),An.textContent="",await eo(0);let ot=!0;new IntersectionObserver(A=>{ot=A.some(L=>L.isIntersecting)}).observe(qn);const Ge=s.adapterInfo,yt=Ge?[Ge.vendor,Ge.architecture,Ge.device||Ge.description].filter(Boolean).join(" "):"",Fe=[],et=A=>[...A].sort((L,ne)=>L-ne)[Math.floor(A.length/2)]??0;window.__ocean={get frames(){return k},get times(){return Fe},size:[o,c]};let Ne=performance.now(),ct=0,Me=w,dt=!1;const ht=Ct("[data-readout]");for(;;){const A=await rd();if(document.hidden||!ot){Ne=A;continue}const L=Math.min(.05,(A-Ne)/1e3);Ne=A,K||(w+=L,await p.step(d,w,L),b.foamScale=vi(d.wind),h&&!dt&&w-Me>=N&&(dt=!0,Me=w,_.surfStep(d,w,N,{disp:p.disp,slope:p.slope}).then(()=>_.wetStep(d,w,N)).finally(()=>dt=!1)));const ne=performance.now();for(const be of Zp(q()))await(await Z({...be,index:k})).submit();_.endFrame(x,b,d),k++,Fe.push(performance.now()-ne),Fe.length>90&&Fe.shift(),A-ct>500&&(ct=A,ht.textContent=gn(it.readout,{ms:et(Fe).toFixed(1),w:o,h:c,gpu:yt||it.noAdapterName}))}}cd().catch(t=>{t instanceof Ln?od(t.message):(console.error(t),tl(gn(it.error,{reason:t.message})))});export{pd as $,ld as A,Ba as B,Yo as C,Gl as D,Fa as E,js as F,Oi as G,oi as H,dd as I,hd as J,Vt as K,Oa as L,gt as M,ui as N,_i as O,zd as P,vr as Q,na as R,mr as S,ln as T,wd as U,po as V,kd as W,Wi as X,v0 as Y,gr as Z,Ms as _,ud as a,c_ as a0,Dr as a1,o_ as a2,cu as a3,d_ as a4,Xe as a5,pu as a6,ou as a7,ku as a8,bf as a9,Sf as aa,zf as ab,Su as ac,Eu as ad,Ru as ae,Ef as af,Jn as ag,Ke as ah,vd as ai,wn as aj,Po as ak,Ii as al,Df as am,bu as an,li as ao,wu as ap,md as aq,Qa as ar,Io as as,xf as at,H0 as au,Sd as av,Zs as aw,nl as ax,mu as ay,fa as b,d0 as c,oe as d,Hr as e,xd as f,yd as g,Ad as h,ju as i,_f as j,bd as k,dc as l,ti as m,yn as n,tc as o,Eo as p,go as q,pt as r,nn as s,Ed as t,_d as u,Ll as v,Ti as w,bi as x,gd as y,bo as z};

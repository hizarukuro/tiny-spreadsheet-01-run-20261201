// tiny-spreadsheet: make.fun formula subset evaluator (the kit's SPEC.md).
import*as fs from'node:fs';
const{MAKEFUN_INPUT_DIR:I='/input',MAKEFUN_OUTPUT_DIR:O='/output'}=process.env;
// Values: number, string, boolean, null (blank), or [error]. A reference or range
// inside a formula is a marker ['r',...] or ['g',...] instead.
const isA=Array.isArray,E=(c)=>[c],e=(v)=>isA(v)&&v[0][0]==='#',isN=(v)=>typeof v==='number';
const[V,U0,A,R,D,NM,C]='#VALUE! #NUM! #N/A #REF! #DIV/0! #NAME? #CIRC!'.split(' ').map(E);
const fin=(v)=>Number.isFinite(v)?v:U0,rk=(v)=>isN(v)?0:typeof v==='string'?1:2;
const NR=/^\s*([+-]?\d+)\s*(%?)\s*$/;
let M,L,m,u,p,q,x;
const N=(v)=>isN(v)?v:v===null?0:e(v)?v:typeof v==='boolean'?(v?1:0):!(m=NR.exec(v))?V:m[2]==='%'?+m[1]/100:+m[1];
const S=(v)=>typeof v==='string'?v:v===null?'':e(v)?v:typeof v==='boolean'?(v?'TRUE':'FALSE'):v===0?'0':String(+v.toPrecision(15));
const B=(v)=>typeof v==='boolean'?v:e(v)?v:v===null?false:isN(v)?v!==0:(u=v.toUpperCase())==='TRUE'||u==='FALSE'?u==='TRUE':V;
const dz=(v)=>isN(v)?0:typeof v==='string'?'':false;
const od=(a,b)=>(x=rk(a))!==(q=rk(b))?x<q?-1:1:((x===1?(p=a.toLowerCase(),q=b.toLowerCase()):(p=+a,q=+b)),p<q?-1:p>q?1:0);
const U=(v)=>!isA(v)||e(v)?v:v[0]==='r'?cv(v[1],v[2]):V;
const th=(v)=>{if(e(v))throw v;return v};
const bn=(op,a,b)=>{a=U(a);b=U(b);if(op==='&'){const s=S(a),t=e(s)?s:S(b);return e(t)?t:s+t}if('+-*/^'.includes(op)){const X=N(a),Y=e(X)?X:N(b);if(e(Y))return Y;if(op==='^'){p=Math.pow(X,Y);return X===0&&Y===0?U0:X===0&&Y<0?D:Number.isNaN(p)?U0:fin(p)}if(op==='/')return Y===0?D:fin(X/Y);return fin(op==='+'?X+Y:op==='-'?X-Y:X*Y)}if(e(a))return a;if(e(b))return b;const o=od(a===null?dz(b):a,b===null?dz(a):b);return{'=':o===0,'<>':o!==0,'<':o<0,'>':o>0,'<=':o<=0,'>=':o>=0}[op]};
const TR=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![A-Za-z0-9_.(])|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const cl=(s)=>[s.charCodeAt(0)-64,+s.slice(1)];
const parse=(src)=>{const ts=[];let z;while((z=TR.exec(src))!==null)ts.push(z);
let i=0;const op=(v)=>ts[i]!==undefined&&ts[i][5]===v;
const bin=(nx,os)=>()=>{let a=nx();while(ts[i]&&ts[i][5]&&os.includes(ts[i][5]))a=bn(ts[i++][5],a,nx());return a};
const prim=()=>{const t=ts[i++];if(t[1]!=null)return +t[1];if(t[5]==='('){const X=cmp();i++;return X}if(t[2]!=null)return t[2].slice(1,-1);if(t[3]!=null){const[s,qq]=t[3].replaceAll('$','').split(':'),a=cl(s);if(qq==null)return['r',a[0],a[1],a[0],a[1]];const b=cl(qq);return['g',Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])]}const w=t[4].toUpperCase();if(op('(')){i++;const as=[];while(!op(')')){as.push(cmp());if(op(','))i++;else break}i++;const f=T[w];if(f===undefined)return NM;try{return f(as)}catch(y){return y}}return w==='TRUE'?true:w==='FALSE'?false:NM};
const un=(o,v,X)=>op('-')||op('+')?(o=ts[i++][5],v=un(),v=U(v),o==='+'?v:(X=N(v),e(X)?X:X===0?0:-X)):prim();
const pct=()=>{let a=un();while(op('%')){i++;const X=N(U(a));a=e(X)?X:X/100}return a};
const cmp=bin(bin(bin(bin(bin(pct,['^']),['*','/']),['+','-']),['&']),['=','<>','<','>','<=','>=']);
return cmp()};
// A cell being evaluated is flagged; a read of it in that state is a cycle (#CIRC!).
const cv=(c,r)=>{const X=M.get(r*32+c);if(!X)return null;if(X.f!==1)return X.v;if(X.v!=null)return X.v;if(X.g){X.h=1;return C}X.g=1;let w;try{w=U(parse(X.s))}catch(z){w=z}X.g=0;X.v=X.h?C:w===null?0:w;return X.v};
const rect=(n)=>isA(n)&&(n[0]==='g'||n[0]==='r')?[n[1],n[2],n[3]-n[1]+1,n[4]-n[2]+1]:null;
const cells=(qq)=>{const o=[];for(let r=qq[1];r<qq[1]+qq[3];r++)for(let c=qq[0];c<qq[0]+qq[2];c++)o.push(cv(c,r));return o};
const W=(v)=>th(e(v=N(U(v)))?v:Math.trunc(v));
const nums=(as)=>{const o=[];for(const a of as){const qq=rect(a);if(qq!==null){for(const v of cells(qq))if(isN(th(v)))o.push(v)}else o.push(th(N(a)))}return o};
const agg=(a,f)=>f(nums(a));
const look=(v,list,t)=>{let f=-1;for(let k=0;k<list.length;k++){const X=list[k];if(X===null||e(X)||rk(X)!==rk(v))continue;const o=od(X,v);if(t===0){if(o===0)return k}else if(o<=0)f=k;else break}return f};
const ct=(a,lo,hi)=>a.length>=lo&&a.length<=hi;
const lk=(a)=>{const v=th(U(a[0]));if(v===null)throw A;const qq=rect(a[1]);if(qq===null)throw V;return{v,q:qq}};
const side=(a,l)=>{if(!ct(a,1,2))return V;const t=th(S(U(a[0]))),n=a.length===2?W(a[1]):1;return n<0?V:l?t.slice(0,n):n===0?'':t.slice(-n)};
const part=(a,k)=>{if(!ct(a,1,1))return V;const n=Math.floor(th(N(U(a[0]))));if(n<61||n>2958465)return U0;const d=new Date((n-25569)*864e5);return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k]};
const T={SUM:(a)=>agg(a,(X)=>fin(X.reduce((s,y)=>s+y,0))),
AVERAGE:(a)=>agg(a,(X)=>X.length===0?D:fin(X.reduce((s,y)=>s+y,0)/X.length)),
MIN:(a)=>agg(a,(X)=>X.reduce((w,y)=>y<w?y:w,X[0]??0)),
MAX:(a)=>agg(a,(X)=>X.reduce((w,y)=>y>w?y:w,X[0]??0)),
COUNT:(a)=>{let n=0;for(const g of a){const qq=rect(g);if(qq!==null){for(const v of cells(qq))isN(v)&&n++}else if(g!==null&&!isA(g)&&(isN(g)||typeof g!=='string'||!e(N(g))))n++}return n},
IF:(a)=>{if(!ct(a,2,3))return V;const c=th(B(U(a[0])));return c?U(a[1]):a.length===3?U(a[2]):false},
VLOOKUP:(a)=>{if(!ct(a,3,4))return V;const{v,q:qq}=lk(a),col=W(a[2]),ap=a.length===4?th(B(U(a[3]))):true;if(col<1)return V;if(col>qq[2])return R;const k=look(v,cells([qq[0],qq[1],1,qq[3]]),ap?1:0);return k<0?A:cv(qq[0]+col-1,qq[1]+k)},
INDEX:(a)=>{if(!ct(a,2,3))return V;const qq=rect(a[0]);if(qq===null)return V;let row=W(a[1]),col=a.length===3?W(a[2]):qq[3]===1&&qq[2]>1?(u=row,row=1,u):1;if(row<1||col<1)return V;if(row>qq[3]||col>qq[2])return R;return cv(qq[0]+col-1,qq[1]+row-1)},
MATCH:(a)=>{if(!ct(a,2,3))return V;const{v,q:qq}=lk(a);let t=1;if(a.length===3)t=Math.sign(W(a[2]));if(qq[3]!==1&&qq[2]!==1)return A;const k=look(v,cells(qq),t);return k<0?A:k+1},
CONCAT:(a)=>{let s='';for(const g of a){const qq=rect(g);for(const v of qq!==null?cells(qq):[g])s+=th(S(v))}return s},
LEFT:(a)=>side(a,1),RIGHT:(a)=>side(a,0),
LEN:(a)=>{if(!ct(a,1,1))return V;return th(S(U(a[0]))).length},
DATE:(a)=>{if(!ct(a,3,3))return V;const qq=a.map(W);if(qq[0]<1900||qq[0]>9999)return U0;const s=Date.UTC(qq[0],qq[1]-1,qq[2])/864e5+25569;return s<61||s>2958465?U0:s},
YEAR:(a)=>part(a,0),MONTH:(a)=>part(a,1),DAY:(a)=>part(a,2)};
const fmt=(v)=>e(v)?v[0]:typeof v==='boolean'?(v?'TRUE':'FALSE'):typeof v==='string'?JSON.stringify(v):String(v);
const run=(text)=>{M=new Map();L=[];
for(const line of text.split('\n'))if(line){const t=line.indexOf('\t'),ref=line.slice(0,t),s=line.slice(t+1),[c,r]=cl(ref);M.set(r*32+c,s[0]==='='?(x={f:1,s:s.slice(1)},L.push({ref,c,r,x}),x):{v:s[0]==="'"?s.slice(1):s==='TRUE'?true:s==='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s})}
return L.map((f)=>f.ref+'\t'+fmt(cv(f.c,f.r))+'\n').join('')};
for(const id of fs.readdirSync(I)){fs.mkdirSync(O+'/'+id,{recursive:true});fs.writeFileSync(O+'/'+id+'/values.txt',run(fs.readFileSync(I+'/'+id+'/workbook.txt','utf8')))}

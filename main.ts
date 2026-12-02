import fs from'node:fs';
const I='/input',O='/output';
const E=e=>({e}),ie=v=>v&&v.e,isN=v=>typeof v=='number',isS=v=>typeof v=='string',isB=v=>typeof v=='boolean';
const V=E('#VALUE!'),D=E('#DIV/0!'),R=E('#REF!'),A=E('#N/A'),U=E('#NUM!'),M=E('#NAME?');
const TOK=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![\w.(])|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const at=s=>[s.charCodeAt(0)-64,+s.slice(1)];
const EP=Date.UTC(1899,11,30);
function parse(src){
 const t=[];let m,i=0;
 for(TOK.lastIndex=0;TOK.lastIndex<src.length&&(m=TOK.exec(src));)t.push(m);
 const op=v=>t[i]?.[5]===v;
 const bin=(n,o)=>()=>{let a=n();while(t[i]&&o.includes(t[i][5]))a=['b',t[i++][5],a,n()];return a};
 const prim=()=>{
  const x=t[i++];
  if(x[1]||x[2])return['l',x[1]?+x[1]:x[2].slice(1,-1).replaceAll('""','"')];
  if(x[3]){const s=x[3].replaceAll('$','').split(':'),p=at(s[0]),q=at(s[1]||s[0]);
   return['g',Math.min(p[0],q[0]),Math.min(p[1],q[1]),Math.max(p[0],q[0]),Math.max(p[1],q[1]),s[1]?0:1]}
  if(x[4]){const w=x[4].toUpperCase(),a=[];
   if(!op('('))return w=='TRUE'||w=='FALSE'?['l',w=='TRUE']:['m'];
   for(i++;!op(')');op(',')&&i++)a.push(cmp());i++;return['f',w,a]}
  const e=cmp();return i++,e};
 const un=()=>(op('-')||op('+')?['n',t[i++][5],un()]:prim());
 const pct=()=>{let a=un();for(;op('%');i++)a=['p',a];return a};
 const cmp=bin(bin(bin(bin(bin(pct,['^']),['*','/']),['+','-']),['&']),['=','<>','<','>','<=','>=']);
 return cmp();
}
function wb(text){
 const C={},L=[],Q=[];
 for(const line of text.split('\n'))if(line){
  const[ref,s]=line.split('\t'),[c,r]=at(ref),x={c,r};
  if(s[0]=='='){x.a=parse(s.slice(1));L.push([ref,c,r]);Q.push(x)}
  else x.v=s[0]=="'"?s.slice(1):s=='TRUE'||s=='FALSE'?s=='TRUE':/^-?\d+(\.\d+)?$/.test(s)?+s:s;
  C[r*32+c]=x;
 }
 const nb=f=>{const s=new Set(),w=n=>{
  if(n[5]){const g=C[n[2]*32+n[1]];if(g&&g.a)s.add(g)}
  else if(n[0]=='g'){for(const g of Q)if(g.c>=n[1]&&g.c<=n[3]&&g.r>=n[2]&&g.r<=n[4])s.add(g)}
  else for(const z of n[0]=='f'?n[2]:n.slice(2))w(z)};
  w(f.a);return s};
 const circ=new Set();
 for(const f of Q){
  const y=new Set(),st=[...nb(f)];
  while(st.length){const x=st.pop();if(x===f){circ.add(f);break}if(!y.has(x)){y.add(x);st.push(...nb(x))}}
 }
 const fin=x=>isFinite(x)?x:U;
 const get=(c,r)=>{const x=C[r*32+c];if(!x)return null;if(!x.a||x.v!==undefined)return x.v;if(circ.has(x))return E('#CIRC!');const v=ev(x.a);x.v=v==null?0:v;return x.v};
 const NT=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
 const N=v=>{if(v==null||isN(v))return v||0;if(ie(v))return v;if(isB(v))return v?1:0;const m=NT.exec(v);return m?m[2]?+m[1]/100:+m[1]:V};
 const T=v=>{if(isS(v))return v;if(v==null)return'';if(ie(v))return v;if(isB(v))return v?'TRUE':'FALSE';return''+ +v.toPrecision(15)};
 const B=v=>{if(isB(v))return v;if(ie(v))return v;if(v==null||isN(v))return!!v;return(u=>u=='TRUE'?true:u=='FALSE'?false:V)(v.toUpperCase())};
 const rk=v=>isN(v)?0:isS(v)?1:2;
 const ord=(a,b)=>{
  if(a==null)a=isN(b)?0:isS(b)?'':false;
  if(b==null)b=isN(a)?0:isS(a)?'':false;
  const x=rk(a)-rk(b);
  if(x)return x<0?-1:1;
  if(isS(a))a=a.toLowerCase(),b=b.toLowerCase();
  return a<b?-1:a>b?1:0};
 const same=(a,b)=>a!=null&&b!=null&&!ie(a)&&!ie(b)&&rk(a)==rk(b);
 const look=(v,l,t)=>{let f=-1;for(let k=-1;++k<l.length;){const x=l[k];if(same(x,v)){const o=ord(x,v);if(!t){if(!o)return k}else if(t>0?o<=0:o>=0)f=k;else break}}return f};
 const rect=n=>n[0]=='g'?n.slice(1,5):null;
 const all=q=>{const o=[];for(let r=q[1],c;r<=q[3];r++)for(c=q[0];c<=q[2];c++)o.push(get(c,r));return o};
 const nums=a=>{const o=[];for(const v of a.flatMap(n=>rect(n)?all(rect(n)):[N(ev(n))])){if(ie(v))return v;if(isN(v))o.push(v)}return o};
 const sm=a=>{const x=nums(a);return ie(x)?x:[x.reduce((s,y)=>s+y,0),x.length]};
 const ext=(a,h)=>{const x=nums(a);return ie(x)?x:x.reduce((m,y)=>h?y>m?y:m:y<m?y:m,x.length?x[0]:0)};
 const Z=n=>{const v=N(ev(n));return ie(v)?v:Math.trunc(v)};
 const cnt=(a,l,h)=>a.length>=l&&a.length<=h;
 const side=(a,l)=>{if(!cnt(a,1,2))return V;const t=T(ev(a[0]));if(ie(t))return t;const n=Z(a[1]||['l',1]);if(ie(n))return n;if(n<0)return V;return l?t.slice(0,n):n?t.slice(-n):''};
 const part=(a,k)=>{if(!cnt(a,1,1))return V;let n=N(ev(a[0]));if(ie(n))return n;n=Math.floor(n);if(n<61||n>2958465)return U;const d=new Date(EP+n*864e5);return k==0?d.getUTCFullYear():k==1?d.getUTCMonth()+1:d.getUTCDate()};
 const vl=(a,l,h)=>{if(!cnt(a,l,h))return V;const v=ev(a[0]);if(ie(v))return v;if(v==null)return A;const q=rect(a[1]);if(!q)return V;return[v,q]};
 const F={
  SUM:a=>{const x=sm(a);return ie(x)?x:fin(x[0])},
  AVERAGE:a=>{const x=sm(a);return ie(x)?x:x[1]?fin(x[0]/x[1]):D},
  MIN:a=>ext(a,0),MAX:a=>ext(a,1),
  COUNT:a=>a.reduce((n,x)=>{const q=rect(x);if(q)return n+all(q).filter(isN).length;const v=ev(x);return n+(isN(v)||isB(v)||isS(v)&&!ie(N(v))?1:0)},0),
  IF:a=>{if(!cnt(a,2,3))return V;const c=B(ev(a[0]));return ie(c)?c:c?ev(a[1]):a[2]?ev(a[2]):false},
  VLOOKUP:a=>{const x=vl(a,3,4);if(ie(x))return x;const[v,q]=x,c=Z(a[2]);if(ie(c))return c;const p=a.length==4?B(ev(a[3])):true;if(ie(p))return p;if(c<1)return V;if(c>q[2]-q[0]+1)return R;const k=look(v,all([q[0],q[1],q[0],q[3]]),p?1:0);return k<0?A:get(q[0]+c-1,q[1]+k)},
  INDEX:a=>{if(!cnt(a,2,3))return V;const q=rect(a[0]);if(!q)return V;let r=Z(a[1]),c=a.length==3?Z(a[2]):1;if(ie(r))return r;if(ie(c))return c;if(a.length<3&&q[1]==q[3]&&q[2]>q[0]){c=r;r=1}const h=q[3]-q[1]+1,w=q[2]-q[0]+1;if(r<1||c<1)return V;if(r>h||c>w)return R;return get(q[0]+c-1,q[1]+r-1)},
  MATCH:a=>{const x=vl(a,2,3);if(ie(x))return x;const[v,q]=x;let t=1;if(a.length==3){t=Z(a[2]);if(ie(t))return t;t=Math.sign(t)}if(q[1]!=q[3]&&q[0]!=q[2])return A;const k=look(v,all(q),t);return k<0?A:k+1},
  CONCAT:a=>{const r=a.flatMap(x=>{const q=rect(x);return q?all(q):[ev(x)]}).map(T);for(const t of r)if(ie(t))return t;return r.join('')},
  LEFT:a=>side(a,1),RIGHT:a=>side(a,0),
  LEN:a=>{if(!cnt(a,1,1))return V;const t=T(ev(a[0]));return ie(t)?t:t.length},
  DATE:a=>{if(!cnt(a,3,3))return V;const[y,m,d]=a.map(Z);for(const v of[y,m,d])if(ie(v))return v;if(y<1900||y>9999)return U;const s=(Date.UTC(y,m-1,d)-EP)/864e5;return s>=61&&s<=2958465?s:U},
  YEAR:a=>part(a,0),MONTH:a=>part(a,1),DAY:a=>part(a,2)
 };
 const bi=n=>{
  const o=n[1],a=ev(n[2]),b=ev(n[3]);
  if(o=='&'){const s=T(a),t=T(b);return ie(s)?s:ie(t)?t:s+t}
  if(o[0]=='<'||o[0]=='>'||o=='='){if(ie(a))return a;if(ie(b))return b;const r=ord(a,b);return o=='='?r==0:o=='<>'?r!=0:o=='<'?r<0:o=='>'?r>0:o=='<='?r<=0:r>=0}
  const x=N(a);if(ie(x))return x;const y=N(b);if(ie(y))return y;
  if(o=='+')return fin(x+y);if(o=='-')return fin(x-y);if(o=='*')return fin(x*y);
  if(o=='/')return y==0?D:fin(x/y);
  if(x==0&&y==0)return U;if(x==0&&y<0)return D;
  const p=x**y;return p!=p?U:fin(p);
 };
 function ev(n){const k=n[0];
  return k=='l'?n[1]:k=='g'?n[5]?get(n[1],n[2]):V:k=='m'?M:k=='n'?(v=>n[1]=='+'?v:(x=>ie(x)?x:x==0?0:-x)(N(v)))(ev(n[2])):k=='p'?(x=>ie(x)?x:x/100)(N(ev(n[1]))):k=='f'?(f=>f?f(n[2]):M)(F[n[1]]):bi(n)}
 const fmt=v=>ie(v)?v.e:isS(v)?JSON.stringify(v):isB(v)?v?'TRUE':'FALSE':String(v||0);
 return L.map(([f,c,r])=>f+'\t'+fmt(get(c,r))+'\n').join('');
}
for(const id of fs.readdirSync(I))fs.mkdirSync(O+'/'+id,{recursive:true}),fs.writeFileSync(O+'/'+id+'/values.txt',wb(fs.readFileSync(I+'/'+id+'/workbook.txt','utf8')));

/* Gộp kết quả học từ vựng của nhiều nơi (web, Claude). Dùng chung cho app và tools/sync.js.
   merge3(base, x, y): base là bản chung ở lần đồng bộ trước; phần thay đổi của cả x và y đều được giữ. */
(function(root){
const OBJ=['cards','newLog','log','act','wrongs','wstat','lastWrong'];
const norm=v=>Array.isArray(v)?v.map(norm):v&&typeof v==='object'?Object.fromEntries(Object.keys(v).filter(k=>v[k]!==undefined).sort().map(k=>[k,norm(v[k])])):v;
const eq=(a,b)=>JSON.stringify(norm(a))===JSON.stringify(norm(b));
const copy=v=>v===undefined?v:JSON.parse(JSON.stringify(v));
const isO=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
/* Lấy riêng phần từ vựng: bài viết, bài nói, bài đọc, điểm thi không đi qua kho chung */
function extract(s){s=s||{};const o={};OBJ.forEach(k=>{o[k]=isO(s[k])?copy(s[k]):{}});o.custom=Array.isArray(s.custom)?copy(s.custom).filter(c=>c&&c.id&&c.w):[];o.newPerDay=+s.newPerDay||20;return o}
const apply=(s,m)=>Object.assign({},s,extract(m));
const when=v=>v.t||Date.parse(v.d||v.date||'')||0;
const newer=(x,y)=>when(y)>when(x)?y:x;
const sum=(b,x,y)=>Math.max(0,(+x||0)+(+y||0)-(+b||0));
function obj(b,x,y,f){const o={};for(const k of new Set([...Object.keys(x),...Object.keys(y)])){const B=b[k],X=x[k],Y=y[k];
  const v=eq(X,Y)?X:eq(X,B)?Y:eq(Y,B)?X:X===undefined?Y:Y===undefined?X:f(B,X,Y);if(v!==undefined)o[k]=v}return o}
const set3=(b,x,y)=>[...new Set([...x,...y])].filter(i=>x.includes(i)&&y.includes(i)||!b.includes(i));
function merge3(base,xs,ys){
  const b=extract(base),x=extract(xs),y=extract(ys),m={};
  m.cards=obj(b.cards,x.cards,y.cards,(B,X,Y)=>newer(X,Y));
  m.newLog=obj(b.newLog,x.newLog,y.newLog,sum);
  m.log=obj(b.log,x.log,y.log,(B,X,Y)=>{const r={...Y,...X,min:sum((B||{}).min,X.min,Y.min)};if((B||{}).note===X.note||!X.note)r.note=Y.note||X.note||'';return r});
  m.wstat=obj(b.wstat,x.wstat,y.wstat,(B,X,Y)=>({...newer(X,Y),n:sum((B||{}).n,X.n,Y.n),ok:sum((B||{}).ok,X.ok,Y.ok)}));
  m.act=obj(b.act,x.act,y.act,(B,X,Y)=>obj(B||{},X,Y,(p,q,r)=>({...newer(q,r),best:Math.max(q.best,r.best),n:sum((p||{}).n,q.n,r.n)})));
  m.lastWrong=obj(b.lastWrong,x.lastWrong,y.lastWrong,(B,X,Y)=>newer(X,Y));
  m.wrongs={};for(const u of new Set([...Object.keys(x.wrongs),...Object.keys(y.wrongs)])){const l=set3(b.wrongs[u]||[],x.wrongs[u]||[],y.wrongs[u]||[]);if(l.length)m.wrongs[u]=l}
  const ids=l=>l.map(c=>c.id),by=l=>Object.fromEntries(l.map(c=>[c.id,c])),B=by(b.custom),X=by(x.custom),Y=by(y.custom);
  m.custom=set3(ids(b.custom),ids(x.custom),ids(y.custom)).map(i=>!X[i]?Y[i]:!Y[i]?X[i]:eq(X[i],B[i])?Y[i]:X[i]);
  m.newPerDay=x.newPerDay===b.newPerDay?y.newPerDay:x.newPerDay;
  return copy(m);
}
const M={extract,apply,merge3,eq};
if(typeof module!=='undefined'&&module.exports)module.exports=M;else root.VSTEP_MERGE=M;
})(typeof window!=='undefined'?window:globalThis);

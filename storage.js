const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const DB={db:null,
open(){return new Promise((ok,no)=>{const r=indexedDB.open('notepad',1);r.onupgradeneeded=()=>r.result.createObjectStore('notes',{keyPath:'id'});r.onsuccess=()=>{this.db=r.result;ok()};r.onerror=()=>no(r.error)})},
tx(m,f){return new Promise((ok,no)=>{const t=this.db.transaction('notes',m),q=f(t.objectStore('notes'));t.oncomplete=()=>ok(q.result);t.onerror=()=>no(t.error)})},
all(){return this.tx('readonly',s=>s.getAll())},put(n){return this.tx('readwrite',s=>s.put(n))},del(id){return this.tx('readwrite',s=>s.delete(id))}};
const S={get(k,d){try{const v=localStorage.getItem('np_'+k);return v===null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('np_'+k,JSON.stringify(v))}catch(e){}},del(k){localStorage.removeItem('np_'+k)}};
const b2d=b=>new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result);f.readAsDataURL(b)});
const d2b=d=>{const[h,b]=d.split(','),m=h.match(/:(.*?);/)[1],s=atob(b),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return new Blob([a],{type:m})};
async function backup(){const a=await DB.all();for(const n of a)n.media=await Promise.all((n.media||[]).map(async m=>({...m,blob:await b2d(m.blob)})));return JSON.stringify({app:'notepad',v:1,notes:a})}
async function restore(t){const j=JSON.parse(t);if(j.app!='notepad')throw 0;for(const n of j.notes){n.media=(n.media||[]).map(m=>({...m,blob:d2b(m.blob)}));await DB.put(n)}return j.notes.length}
function dl(name,data,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type}));a.download=name;document.body.append(a);a.click();a.remove()}

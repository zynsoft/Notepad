const Ed={sel:null,img:null,
init(){
 Tbl.init();
 const L=[['bold','<b>B</b>','Bold'],['italic','<i>I</i>','Italic'],['underline','<u>U</u>','Underline'],['strikeThrough','<s>S</s>','Strikethrough'],0,['insertUnorderedList','list','Bullet list'],['insertOrderedList','1.','Numbered list'],['checklist','check','Checklist'],0,['justifyLeft','al','Align left'],['justifyCenter','ac','Center'],['justifyRight','ar','Align right'],['justifyFull','aj','Justify'],0,['link','link','Link'],['image','image','Image'],['table','table','Table'],['quote','”','Quote'],['code','&lt;/&gt;','Code'],['hr','—','Divider'],['clear','clear','Clear formatting']];
 $('#tb').innerHTML=`<button type="button" class="tsel" data-m="font"><span>Default</span>${ic('chev')}</button><button type="button" class="tsel" data-m="size"><span>16</span>${ic('chev')}</button><button type="button" class="tsel" data-m="style"><span>Body</span>${ic('chev')}</button><label class="tb" title="Text color"><input type="color" id="tc" value="#8fb0ff"><b class="ta">A</b></label><i class="sp"></i>`+L.map(b=>b?`<button type="button" class="tb" data-c="${b[0]}" title="${b[2]}">${P[b[1]]?ic(b[1]):b[1]}</button>`:'<i class="sp"></i>').join('');
 $('#tb').addEventListener('mousedown',e=>{if(e.target.closest('button'))e.preventDefault()});
 $('#tb').onclick=e=>{const m=e.target.closest('button[data-m]');if(m)return this.menu(m);const b=e.target.closest('button[data-c]');if(b)this.cmd(b.dataset.c)};
 $('#tb').onchange=e=>{const t=e.target;if(t.id=='tc')this.exec('foreColor',t.value)};
 let fr=0;document.addEventListener('selectionchange',()=>{const s=getSelection();if(s.rangeCount&&$('#body').contains(s.anchorNode)){this.sel=s.getRangeAt(0).cloneRange();cancelAnimationFrame(fr);fr=requestAnimationFrame(()=>this.fmt())}});
 $('#body').addEventListener('input',e=>{if(e.inputType=='insertParagraph'){const n=getSelection().anchorNode,el=n&&(n.nodeType==1?n:n.parentElement),li=el&&el.closest('ul.todo>li');if(li&&li.hasAttribute('data-done'))li.removeAttribute('data-done')}this.stats();dirty();this.keep()});
 $('#body').addEventListener('mousedown',e=>{const li=e.target.closest&&e.target.closest('ul.todo>li');if(li&&e.clientX-li.getBoundingClientRect().left<32)e.preventDefault()});
 $('#body').addEventListener('click',e=>{const li=e.target.closest&&e.target.closest('ul.todo>li');if(li&&e.clientX-li.getBoundingClientRect().left<32){li.toggleAttribute('data-done');dirty();e.preventDefault()}});
 $('#body').addEventListener('click',e=>this.imgTap(e));
 $('#imgbar').onclick=e=>{const b=e.target.closest('button');if(b)this.size(+b.dataset.d)};
 $('#imgIn').onchange=async e=>{for(const f of e.target.files){const d=await this.shrink(f);if(d)this.exec('insertHTML',`<img src="${d}"><p><br></p>`)}e.target.value=''};
},
exec(c,v){$('#body').focus();const s=getSelection();if(this.sel){s.removeAllRanges();s.addRange(this.sel)}document.execCommand('styleWithCSS',false,true);if(/List$/.test(c))this.withCaret(()=>{document.execCommand(c,false,v);this.fixLists()});else document.execCommand(c,false,v);this.stats();dirty();this.keep();this.fmt()},
async cmd(c){
 if(c=='link'){const r=await ask('Add link',[{ph:'https://…',type:'url'}],'Add');if(r&&r[0]){const u=/^\w+:/.test(r[0])?r[0]:'https://'+r[0];this.sel&&!this.sel.collapsed?this.exec('createLink',u):this.exec('insertHTML',`<a href="${esc(u)}">${esc(u)}</a>&nbsp;`)}}
 else if(c=='image')$('#imgIn').click();
 else if(c=='table'){const r=await ask('Insert table',[{ph:'Rows',val:'3',num:1},{ph:'Columns',val:'3',num:1},{ph:'Table title (optional)'}],'Insert');if(r){const R=Math.min(+r[0]||3,20),C=Math.min(+r[1]||3,8);this.exec('insertHTML','<table>'+(r[2]?`<caption>${esc(r[2])}</caption>`:'')+`<tr>${'<td><br></td>'.repeat(C)}</tr>`.repeat(R)+'</table><p><br></p>')}}
 else if(c=='quote')this.exec('formatBlock','<blockquote>');
 else if(c=='code'){const t=this.sel?this.sel.toString():'';t?this.exec('insertHTML',`<code>${esc(t)}</code>&nbsp;`):this.exec('formatBlock','<pre>')}
 else if(c=='hr')this.exec('insertHorizontalRule');
 else if(c=='clear'){this.exec('removeFormat');this.exec('formatBlock','<p>')}
 else if(c=='checklist')this.todo();
 else this.exec(c)
},
lines(){const b=$('#body');return[b,...b.querySelectorAll('div,p,li,h1,h2,h3,blockquote,pre,td')].filter(e=>[...e.childNodes].some(n=>n.nodeType==3&&n.length))},
withCaret(fn){const s=getSelection(),a=s.anchorNode;let m=null;
 if(a&&s.isCollapsed&&$('#body').contains(a)){const el=a.nodeType==1?a:a.parentElement,blk=el.closest('div,p,li,h1,h2,h3,blockquote,pre,td')||$('#body'),idx=this.lines().indexOf(blk);if(idx>-1){const r=document.createRange();r.selectNodeContents(blk);r.setEnd(a,s.anchorOffset);m={idx,off:r.toString().length}}}
 fn();if(!m)return;const blk=this.lines()[m.idx];if(!blk)return;const w=document.createTreeWalker(blk,NodeFilter.SHOW_TEXT);let n,left=m.off,t=null;while(n=w.nextNode()){if(left<=n.length){t=n;break}left-=n.length}
 if(t){const r=document.createRange();r.setStart(t,Math.min(left,t.length));r.collapse(true);s.removeAllRanges();s.addRange(r)}},
menu(b){const k=b.dataset.m,c=this.cur||{};let it;
 if(k=='font')it=['Sans-serif','Serif','Monospace','Georgia','Verdana','Courier New'].map(f=>({l:f,s:`font-family:${f}`,c:c.font==f?'on':'',fn:()=>this.exec('fontName',f)}));
 else if(k=='size')it=[10,13,16,18,24,32,48].map((p,i)=>({l:p+'',c:c.size==p?'on':'',fn:()=>this.exec('fontSize',i+1)}));
 else it=[['p','Body','1em'],['h1','Heading 1','1.4em;font-weight:700'],['h2','Heading 2','1.22em;font-weight:700'],['h3','Heading 3','1.08em;font-weight:700']].map(([t,l,s])=>({l,s:`font-size:${s}`,c:c.block==t?'on':'',fn:()=>this.exec('formatBlock','<'+t+'>')}));
 pop(b,it)},
fmt(){const s=getSelection();if(!s.rangeCount||!$('#body').contains(s.anchorNode))return;const el=s.anchorNode.nodeType==1?s.anchorNode:s.anchorNode.parentElement;if(!el)return;
 const cs=getComputedStyle(el),fam=cs.fontFamily.split(',')[0].replace(/["']/g,'').trim(),F=['Sans-serif','Serif','Monospace','Georgia','Verdana','Courier New'],f=F.find(x=>x.toLowerCase()==fam.toLowerCase()),px=parseFloat(cs.fontSize),S=[10,13,16,18,24,32,48],sz=S.reduce((a,b)=>Math.abs(b-px)<Math.abs(a-px)?b:a),h=el.closest('h1,h2,h3'),bl=h?h.tagName.toLowerCase():'p';
 this.cur={font:f,size:sz,block:bl};const set=(m,t)=>{const x=$('#tb [data-m='+m+'] span');if(x)x.textContent=t};set('font',f||'Default');set('size',sz);set('style',{p:'Body',h1:'Heading 1',h2:'Heading 2',h3:'Heading 3'}[bl]);
 const todo=!!el.closest('ul.todo');$$('#tb [data-c]').forEach(b=>{const c=b.dataset.c;let on=false;try{if(/^(bold|italic|underline|strikeThrough|insertOrderedList|justify)/.test(c))on=document.queryCommandState(c);else if(c=='insertUnorderedList')on=document.queryCommandState(c)&&!todo;else if(c=='checklist')on=todo}catch(e){}b.classList.toggle('on',!!on)})},
fixLists(){const b=$('#body');$$('#body ul,#body ol').forEach(l=>{const p=l.parentElement;if(p&&p!==b&&/^(P|DIV)$/.test(p.tagName)&&p.childNodes.length==1)p.replaceWith(l)})},
todo(){const b=$('#body');b.focus();const s=getSelection();if(this.sel){s.removeAllRanges();s.addRange(this.sel)}
 const cur=()=>{const n=getSelection().anchorNode,e=n&&(n.nodeType==1?n:n.parentElement);return e&&e.closest?e.closest('ul'):null};let ul=cur();
 this.withCaret(()=>{if(ul&&ul.classList.contains('todo'))document.execCommand('insertUnorderedList');
 else if(ul)ul.classList.add('todo');
 else{document.execCommand('insertUnorderedList');ul=cur();ul&&ul.classList.add('todo')}
 this.fixLists()});dirty();this.keep();this.fmt()},
keep(){const s=getSelection(),ec=$('.ec');if(!s.rangeCount||!$('#body').contains(s.anchorNode))return;const r=s.getRangeAt(0);let q=r.getBoundingClientRect();if(!q.height){const e=r.startContainer.nodeType==1?r.startContainer:r.startContainer.parentElement;if(!e)return;q=e.getBoundingClientRect()}
 const c=ec.getBoundingClientRect();if(q.bottom>c.bottom-30)ec.scrollTop+=q.bottom-c.bottom+70;else if(q.top<c.top+10)ec.scrollTop-=c.top-q.top+70},
shrink(f){return new Promise(ok=>{const u=URL.createObjectURL(f),i=new Image();i.onload=()=>{const k=Math.min(1,1280/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=i.width*k;c.height=i.height*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(u);ok(c.toDataURL('image/jpeg',.85))};i.onerror=()=>ok(null);i.src=u})},
imgTap(e){const bar=$('#imgbar'),t=e.target;if(t.tagName!='IMG'){bar.classList.remove('on');return}this.img=t;const r=t.getBoundingClientRect();bar.style.top=Math.max(8,r.top+8)+'px';bar.style.left=Math.max(8,Math.min(r.left+8,innerWidth-130))+'px';bar.classList.add('on')},
size(d){const i=this.img;if(!i)return;if(!d){i.remove();$('#imgbar').classList.remove('on')}else i.style.width=Math.max(10,Math.min(100,(parseInt(i.style.width)||100)+d))+'%';this.stats();dirty()},
stats(){return;const n=st.cur;if(!n)return;const t=($('#body').innerText+' '+n.items.map(i=>i.t).join(' ')).trim(),w=t?t.split(/\s+/).length:0;$('#stats').textContent=`${w} words · ${t.length} characters · ${w?Math.max(1,Math.round(w/200)):0} min read`}};

const Tbl={t:null,cell:null,picking:0,picks:[],
init(){const bar=document.createElement('div');bar.id='tblbar';bar.hidden=true;
 bar.innerHTML=[['pick','Select cells'],['merge','Merge'],['split','Split'],['title','Title'],['x','✕']].map(([k,l])=>`<button type="button" data-k="${k}">${l}</button>`).join('');
 $('#lbar').before(bar);this.bar=bar;
 bar.onmousedown=e=>e.preventDefault();
 bar.onclick=e=>{const k=e.target.dataset.k;if(k)this[k]()};
 $('#body').addEventListener('mousedown',e=>{if(this.picking&&e.target.closest('td'))e.preventDefault()});
 $('#body').addEventListener('click',e=>{const td=e.target.closest('td'),t=e.target.closest('table');
  if(!t)return this.hide();if(this.t!==t)this.clear();this.t=t;bar.hidden=false;if(!td)return;this.cell=td;
  if(this.picking){if(this.picks.length>1)this.clear(1);this.picks.push(td);this.paint()}})},
clear(keep){this.t&&this.t.querySelectorAll('.csel').forEach(c=>c.removeAttribute('class'));this.picks=[];if(!keep){this.picking=0;this.bar&&this.bar.querySelector('[data-k=pick]').classList.remove('on')}},
hide(){this.clear();if(this.bar)this.bar.hidden=true;this.t=this.cell=null},
x(){this.hide()},
pick(){const on=!this.picking;this.clear();this.picking=on;this.bar.querySelector('[data-k=pick]').classList.toggle('on',on);if(on){document.activeElement.blur();toast('Tap the first cell, then the last cell')}},
map(){const g=[],pos=new Map();[...this.t.rows].forEach((tr,r)=>{g[r]=g[r]||[];let c=0;for(const td of tr.cells){while(g[r][c])c++;pos.set(td,[r,c]);for(let y=0;y<td.rowSpan;y++)for(let x=0;x<td.colSpan;x++){g[r+y]=g[r+y]||[];g[r+y][c+x]=td}c+=td.colSpan}});return{g,pos}},
area(){const{g,pos}=this.map();let[r1,c1]=pos.get(this.picks[0]),r2=r1,c2=c1,grow=true;const set=new Set(this.picks);
 while(grow){grow=false;for(const td of set){const[r,c]=pos.get(td),b=r+td.rowSpan-1,d=c+td.colSpan-1;if(r<r1||c<c1||b>r2||d>c2){r1=Math.min(r1,r);c1=Math.min(c1,c);r2=Math.max(r2,b);c2=Math.max(c2,d);grow=true}}
  for(let r=r1;r<=r2;r++)for(let c=c1;c<=c2;c++){const td=g[r]&&g[r][c];if(td&&!set.has(td)){set.add(td);grow=true}}}
 return{set,r1,c1,r2,c2,first:g[r1][c1]}},
paint(){this.t.querySelectorAll('.csel').forEach(c=>c.removeAttribute('class'));this.area().set.forEach(c=>c.className='csel')},
merge(){if(this.picks.length<2)return toast('Select cells first');const{set,r1,c1,r2,c2,first}=this.area();
 const html=[first,...[...set].filter(c=>c!==first)].map(c=>c.innerHTML).filter(h=>h.replace(/<br>/g,'').trim()).join('<br>');
 set.forEach(c=>{if(c!==first)c.remove()});first.innerHTML=html||'<br>';first.rowSpan=r2-r1+1;first.colSpan=c2-c1+1;this.cell=first;this.clear();dirty()},
split(){const td=this.cell;if(!td||!td.isConnected||(td.colSpan<2&&td.rowSpan<2))return toast('Tap a merged cell first');
 const{g,pos}=this.map(),[r,c]=pos.get(td),h=td.rowSpan,w=td.colSpan;td.rowSpan=td.colSpan=1;
 for(let y=r;y<r+h;y++){const tr=this.t.rows[y];const ref=[...tr.cells].find(x=>x!==td&&pos.has(x)&&pos.get(x)[1]>c)||null;const before=y==r?td.nextSibling:ref;
  for(let x=0;x<w-(y==r?1:0);x++){const e=document.createElement('td');e.innerHTML='<br>';tr.insertBefore(e,before)}}
 this.clear();dirty()},
async title(){const t=this.t;if(!t)return;const cap=t.caption,r=await ask('Table title',[{ph:'Title',val:cap?cap.textContent:''}],'Save');if(!r)return;
 if(r[0])(t.caption||t.createCaption()).textContent=r[0];else t.deleteCaption();dirty()}};

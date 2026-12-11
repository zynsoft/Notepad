const Ed={sel:null,img:null,
init(){
 const L=[['bold','<b>B</b>','Bold'],['italic','<i>I</i>','Italic'],['underline','<u>U</u>','Underline'],['strikeThrough','<s>S</s>','Strikethrough'],0,['insertUnorderedList','list','Bullet list'],['insertOrderedList','1.','Numbered list'],['checklist','check','Checklist'],0,['justifyLeft','al','Align left'],['justifyCenter','ac','Center'],['justifyRight','ar','Align right'],['justifyFull','aj','Justify'],0,['link','link','Link'],['image','image','Image'],['table','table','Table'],['quote','”','Quote'],['code','&lt;/&gt;','Code'],['hr','—','Divider'],['superscript','x<sup>2</sup>','Superscript'],['subscript','x<sub>2</sub>','Subscript'],['clear','clear','Clear formatting']];
 $('#tb').innerHTML=`<select data-s="fontName"><option value="">Font</option>${['Sans-serif','Serif','Monospace','Georgia','Verdana','Courier New'].map(f=>`<option>${f}</option>`).join('')}</select><select data-s="fontSize"><option value="">Size</option>${[10,13,16,18,24,32,48].map((p,i)=>`<option value="${i+1}">${p}</option>`).join('')}</select><select data-s="formatBlock"><option value="">Style</option><option value="p">Body</option><option value="h1">Heading 1</option><option value="h2">Heading 2</option><option value="h3">Heading 3</option></select><label class="tb" title="Text color"><input type="color" id="tc" value="#8fb0ff"><b class="ta">A</b></label><i class="sp"></i>`+L.map(b=>b?`<button type="button" class="tb" data-c="${b[0]}" title="${b[2]}">${P[b[1]]?ic(b[1]):b[1]}</button>`:'<i class="sp"></i>').join('');
 $('#tb').addEventListener('mousedown',e=>{if(e.target.closest('button'))e.preventDefault()});
 $('#tb').onclick=e=>{const b=e.target.closest('button[data-c]');if(b)this.cmd(b.dataset.c)};
 $('#tb').onchange=e=>{const t=e.target;if(t.id=='tc')this.exec('foreColor',t.value);else if(t.dataset.s&&t.value){this.exec(t.dataset.s,t.dataset.s=='formatBlock'?'<'+t.value+'>':t.value);t.selectedIndex=0}};
 document.addEventListener('selectionchange',()=>{const s=getSelection();if(s.rangeCount&&$('#body').contains(s.anchorNode))this.sel=s.getRangeAt(0).cloneRange()});
 $('#body').addEventListener('input',()=>{this.stats();dirty()});
 $('#body').addEventListener('click',e=>this.imgTap(e));
 $('#imgbar').onclick=e=>{const b=e.target.closest('button');if(b)this.size(+b.dataset.d)};
 $('#imgIn').onchange=async e=>{for(const f of e.target.files){const d=await this.shrink(f);if(d)this.exec('insertHTML',`<img src="${d}"><p><br></p>`)}e.target.value=''};
},
exec(c,v){$('#body').focus();const s=getSelection();if(this.sel){s.removeAllRanges();s.addRange(this.sel)}document.execCommand('styleWithCSS',false,true);document.execCommand(c,false,v);this.stats();dirty()},
async cmd(c){
 if(c=='link'){const r=await ask('Add link',[{ph:'https://…',type:'url'}],'Add');if(r&&r[0]){const u=/^\w+:/.test(r[0])?r[0]:'https://'+r[0];this.sel&&!this.sel.collapsed?this.exec('createLink',u):this.exec('insertHTML',`<a href="${esc(u)}">${esc(u)}</a>&nbsp;`)}}
 else if(c=='image')$('#imgIn').click();
 else if(c=='table'){const r=await ask('Insert table',[{ph:'Rows',val:'3',num:1},{ph:'Columns',val:'3',num:1}],'Insert');if(r){const R=Math.min(+r[0]||3,20),C=Math.min(+r[1]||3,8);this.exec('insertHTML','<table>'+`<tr>${'<td><br></td>'.repeat(C)}</tr>`.repeat(R)+'</table><p><br></p>')}}
 else if(c=='quote')this.exec('formatBlock','<blockquote>');
 else if(c=='code'){const t=this.sel?this.sel.toString():'';t?this.exec('insertHTML',`<code>${esc(t)}</code>&nbsp;`):this.exec('formatBlock','<pre>')}
 else if(c=='hr')this.exec('insertHorizontalRule');
 else if(c=='clear'){this.exec('removeFormat');this.exec('formatBlock','<p>')}
 else if(c=='checklist')addItem();
 else this.exec(c)
},
shrink(f){return new Promise(ok=>{const u=URL.createObjectURL(f),i=new Image();i.onload=()=>{const k=Math.min(1,1280/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=i.width*k;c.height=i.height*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(u);ok(c.toDataURL('image/jpeg',.85))};i.onerror=()=>ok(null);i.src=u})},
imgTap(e){const bar=$('#imgbar'),t=e.target;if(t.tagName!='IMG'){bar.classList.remove('on');return}this.img=t;const r=t.getBoundingClientRect();bar.style.top=Math.max(8,r.top+8)+'px';bar.style.left=Math.max(8,Math.min(r.left+8,innerWidth-130))+'px';bar.classList.add('on')},
size(d){const i=this.img;if(!i)return;if(!d){i.remove();$('#imgbar').classList.remove('on')}else i.style.width=Math.max(10,Math.min(100,(parseInt(i.style.width)||100)+d))+'%';this.stats();dirty()},
stats(){return;const n=st.cur;if(!n)return;const t=($('#body').innerText+' '+n.items.map(i=>i.t).join(' ')).trim(),w=t?t.split(/\s+/).length:0;$('#stats').textContent=`${w} words · ${t.length} characters · ${w?Math.max(1,Math.round(w/200)):0} min read`}};

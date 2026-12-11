const Draw={h:[],r:[],col:'#111111',sz:4,er:0,down:0,cb:null,
init(){
 $('#dcol').innerHTML=['#111111','#e03131','#f08c00','#2f9e44','#1c7ed6','#7048e8'].map(c=>`<button class="sw" data-c="${c}" style="background:${c}" aria-label="Color ${c}"></button>`).join('')+'<input type="color" id="dpick" value="#111111" aria-label="Custom color">';
 $('#dcol').onclick=e=>{const b=e.target.closest('.sw');if(b){this.col=b.dataset.c;this.er=0;$('#der').classList.remove('on')}};
 $('#dpick').oninput=e=>{this.col=e.target.value;this.er=0;$('#der').classList.remove('on')};
 $('#dsz').onchange=e=>this.sz=+e.target.value;
 $('#der').onclick=e=>{this.er=this.er?0:1;e.currentTarget.classList.toggle('on',!!this.er)};
 $('#dun').onclick=()=>{if(this.h.length>1){this.r.push(this.h.pop());this.put()}};
 $('#dre').onclick=()=>{if(this.r.length){this.h.push(this.r.pop());this.put()}};
 $('#dcl').onclick=()=>{this.fill();this.snap()};
 $('#dX').onclick=back;
 $('#dSave').onclick=()=>{const d=$('#cv').toDataURL('image/png');back();this.cb&&this.cb(d)};
 const c=$('#cv'),pt=e=>{const r=c.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}};
 c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);this.down=1;const x=this.x;x.lineCap=x.lineJoin='round';x.lineWidth=this.er?this.sz*3:this.sz;x.strokeStyle=this.er?'#fff':this.col;const p=this.last=pt(e);x.beginPath();x.moveTo(p.x,p.y);x.lineTo(p.x+.01,p.y);x.stroke()};
 c.onpointermove=e=>{if(!this.down)return;const p=pt(e),x=this.x;x.beginPath();x.moveTo(this.last.x,this.last.y);x.lineTo(p.x,p.y);x.stroke();this.last=p};
 c.onpointerup=c.onpointercancel=()=>{if(this.down){this.down=0;this.snap()}};
},
fill(){const c=this.c;this.x.fillStyle='#fff';this.x.fillRect(0,0,c.width,c.height)},
snap(){this.h.push(this.x.getImageData(0,0,this.c.width,this.c.height));if(this.h.length>25)this.h.shift();this.r=[]},
put(){this.x.putImageData(this.h[this.h.length-1],0,0)},
open(cb){this.cb=cb;$('#draw').classList.add('on');layer(()=>$('#draw').classList.remove('on'));
 const c=this.c=$('#cv'),w=c.parentElement,d=devicePixelRatio||1;c.width=w.clientWidth*d;c.height=w.clientHeight*d;this.x=c.getContext('2d');this.x.setTransform(d,0,0,d,0,0);
 this.x.fillStyle='#fff';this.x.fillRect(0,0,c.width,c.height);this.h=[];this.r=[];this.snap()}};

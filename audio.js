const Rec={mr:null,ch:[],st:'idle',acc:0,t0:0,tm:null,blob:null,mime:'',stream:null,cb:null,
fmt(ms){const s=Math.floor(ms/1000);return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')},
el(){return this.acc+(this.st=='rec'?Date.now()-this.t0:0)},
ui(){const s=this.st;$('#rmain').textContent=s=='rec'?'Pause':s=='pause'?'Resume':'Record';$('#rstop').hidden=!(s=='rec'||s=='pause');$('#rmain').hidden=s=='done';$('#rdone').hidden=s!='done';$('#rt').textContent=this.fmt(this.el());$('#rt').classList.toggle('live',s=='rec')},
init(){$('#rmain').onclick=()=>this.main();$('#rstop').onclick=()=>this.stop();$('#rx').onclick=back;
 $('#rdis').onclick=()=>{this.st='idle';this.acc=0;$('#rpv').removeAttribute('src');this.ui()};
 $('#ratt').onclick=()=>{const b=this.blob,m=this.mime;back();this.cb&&this.cb(b,m)}},
open(cb){this.cb=cb;this.st='idle';this.acc=0;this.blob=null;$('#rmsg').textContent='';$('#rec').classList.add('on');this.ui();layer(()=>this.end())},
end(){clearInterval(this.tm);if(this.mr&&this.mr.state!='inactive'){this.mr.onstop=null;this.mr.stop()}this.stream&&this.stream.getTracks().forEach(t=>t.stop());this.stream=null;$('#rec').classList.remove('on');$('#rpv').removeAttribute('src')},
async main(){
 if(this.st=='idle'){
  if(!navigator.mediaDevices||!window.MediaRecorder)return $('#rmsg').textContent='Recording is not supported on this device.';
  try{this.stream=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){return $('#rmsg').textContent='Microphone access was denied. Allow it in your device settings, then try again.'}
  this.ch=[];const m=['audio/webm;codecs=opus','audio/mp4','audio/ogg'].find(t=>MediaRecorder.isTypeSupported(t));this.mr=new MediaRecorder(this.stream,m?{mimeType:m}:{});this.mime=this.mr.mimeType||m||'audio/webm';
  this.mr.ondataavailable=e=>e.data.size&&this.ch.push(e.data);
  this.mr.onstop=()=>{clearInterval(this.tm);this.blob=new Blob(this.ch,{type:this.mime});this.stream.getTracks().forEach(t=>t.stop());$('#rpv').src=URL.createObjectURL(this.blob);this.st='done';this.ui()};
  this.mr.start(1000);this.acc=0;this.t0=Date.now();this.st='rec';this.tm=setInterval(()=>this.ui(),250);
 }else if(this.st=='rec'){this.mr.pause();this.acc+=Date.now()-this.t0;this.st='pause'}
 else if(this.st=='pause'){this.mr.resume();this.t0=Date.now();this.st='rec'}
 this.ui()},
stop(){this.acc=this.el();this.st='pause';this.mr.stop()}};

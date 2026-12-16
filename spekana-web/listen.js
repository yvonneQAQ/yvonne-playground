(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const graph=$('graph'), seek=$('seek'), play=$('play');
  const frame=window.frameElement?.matches('iframe[data-spekana]') ? window.frameElement : null;
  const title=frame?.dataset.spekana || $('name').textContent;
  const clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
  const rate=44100, seconds=60;
  let result, clip, context, clipGain=1, time=0;
  let source, sourceVolume, startedAt, animation, canvasBox, loading=false;
  let selectedMetric=4;
  const buttons=MIR.short.map((label,i)=>{
    const b=document.createElement('button');
    const tag=document.createElement('small');
    tag.textContent='CC'+(20+i);
    b.append(label,tag);
    b.title=MIR.names[i];
    b.onclick=()=>{selectedMetric=i;paintField()};
    $('metrics').append(b);return b;
  });
  function paintMIR(g) {
    const {w,h,x,width,left,height,top}=canvasBox;
    const {rows,stereo}=result.mir;
    const step=height/6, small=w<605;
    const coords=[];
    g.textBaseline='middle';g.font='10px Menlo,monospace';
    for(let i=0;i<6;i++){
      const active=i===selectedMetric, base=top+step*i;
      buttons[i].setAttribute('aria-pressed',active);
      g.strokeStyle='#242629';g.lineWidth=1;
      g.beginPath();g.moveTo(left,base);g.lineTo(left+width,base);g.stroke();
      if(i===5&&!stereo){coords.push(null);continue}
      const series=rows.map(row=>row[i]);
      let lo=Math.min(...series), hi=Math.max(...series);
      if(i===5){lo=-Math.max(.05,Math.abs(lo),Math.abs(hi));hi=-lo}
      if(hi-lo<1e-7){lo-=.5;hi+=.5}
      const y=v=>base+step-5-(step-10)*(v-lo)/(hi-lo);
      coords.push(y);
      if(i===5){
        g.fillStyle='#25292c';g.fillRect(left,y(0),width,1);
      }
      g.beginPath();
      series.forEach((v,n)=>{
        const pos=x(n/MIR.fps);
        if(n){g.lineTo(pos,y(series[n-1]));g.lineTo(pos,y(v))}
        else g.moveTo(pos,y(v));
      });
      g.lineTo(left+width,y(series[series.length-1]));
      g.strokeStyle=active?'#ffcc9b':'#a0b6c4';g.lineWidth=active?1.25:1;g.stroke();
      g.lineTo(left+width,base+step-2);g.lineTo(left,base+step-2);g.closePath();
      g.fillStyle=active?'rgba(255,204,155,.095)':'rgba(144,176,197,.075)';g.fill();
      if(active)$('scale').textContent='Range   '+MIR.format(i,Math.min(...series))+' – '+MIR.format(i,Math.max(...series));
    }
    canvasBox.coords=coords;
    const ticks=width<300?3:6;
    for(let i=0;i<=ticks;i++){
      g.fillStyle='#999';g.textAlign=i===0?'left':i===ticks?'right':'center';
      const sec=i*clip.duration/ticks;
      g.fillText(+sec.toFixed(2)+'s',x(sec),h-10);
    }
    $('metricName').textContent=MIR.names[selectedMetric];
    const mono=selectedMetric===5&&!stereo;
    $('meaning').textContent=mono?'This recording is mono. Stereo energy and CC25 are unavailable.':MIR.notes[selectedMetric];
    if(mono)$('scale').textContent='';
    $('exportHint').textContent='Select a name to inspect its curve. Each row uses its own scale. Exports include the full clip at 30 Hz, CC20–'+(stereo?'25.':'24.');
    cursor();
  }
  function drawReadings(p) {
    const {g,w,height,top,coords}=canvasBox;
    const data=result.mir, row=Math.min(data.rows.length-1,Math.floor(time*MIR.fps));
    const small=w<605;
    g.textAlign='right';g.textBaseline='middle';
    data.rows[row].forEach((v,i)=>{
      const color=i===selectedMetric?'#ffcc9b':'#d9e0e4';
      const center=top+(i+.5)*height/6;
      g.fillStyle=color;g.font=(small?'9':'11')+'px Menlo,monospace';
      g.fillText(MIR.format(i,v),w-1,center);
      if(v!=null){
        g.beginPath();g.arc(p,coords[i](v),3.25,0,2*Math.PI);g.fill();g.stroke();
      }
    });
    const n=selectedMetric,v=data.rows[row][n];
    $('current').textContent=v==null?'Mono':MIR.format(n,v)+'   →   CC'+(20+n)+'  ·  '+data.cc[row][n]+' / 127';
  }
  let view=document.body.dataset.view, axis='log', ceiling=8000, probeBin=null, hover=null;
  const viewNames=['spectrogram','mir'];
  function switchView(next) {
    view=next;
    hover=null;
    document.body.dataset.view=view;
    for(const name of viewNames) $(name+'View').setAttribute('aria-pressed',name===view);
    seek.setAttribute('aria-label',view==='mir'?'Choose a moment in the MIR curves':
      'Inspect the spectrogram. Left and right change time. Up and down change frequency.');
    setTransport();
    paintField();
  }
  function setAxes(button) {
    if(button.dataset.hz) ceiling=Number(button.dataset.hz);
    if(button.dataset.axis) axis=button.dataset.axis;
    for(const other of button.parentNode.querySelectorAll('button'))other.setAttribute('aria-pressed',other===button);
    hover=null;
    paintField();
  }
  document.querySelectorAll('#spectrogram .specGroup button').forEach(b=>b.onclick=()=>setAxes(b));
  // This probe reports an actual FFT bin, independent of the selected pitch threshold.
  function probe(g) {
    const {x,y,left,width,lastBin,firstBin}=canvasBox;
    const s=hover?.s??time, bin=clamp(hover?.bin??probeBin,firstBin,lastBin);
    const hz=bin*result.hzPerBin,db=result.heat[result.frameAt(s)*result.rows+bin];
    const at=x(s), row=y(hz);
    g.save();
    g.strokeStyle='rgba(255,224,187,.60)';g.lineWidth=1;
    g.setLineDash([3,4]);g.beginPath();g.moveTo(left,row);g.lineTo(left+width,row);
    if(hover){g.moveTo(at,canvasBox.top);g.lineTo(at,canvasBox.top+canvasBox.height)}
    g.stroke();g.setLineDash([]);
    g.beginPath();g.arc(at,row,4,0,Math.PI*2);
    g.strokeStyle='#190f08';g.fillStyle='#ffcc9b';g.fill();g.stroke();g.restore();
    const label=hz.toFixed(1)+' Hz',level=db<=-139.99?'≤ −140 dBFS':db.toFixed(1).replace('-','−')+' dBFS';
    $('sampleTime').textContent=fmt(s);$('binHz').textContent=label;$('binDb').textContent=level;
    if(!hover)seek.setAttribute('aria-valuetext',s.toFixed(2)+' seconds, '+label+', '+level);
  }
  function frequencyAxis() {
    if(axis==='linear'){
      const intervals=ceiling===8000?8:5;
      return {unit:f=>f/ceiling, hz:t=>ceiling*t,
        ticks:Array.from({length:intervals+1},(_,i)=>i*ceiling/intervals)};
    }
    return {
      unit:f=>Math.log(f/40)/Math.log(ceiling/40),
      hz:t=>40*Math.pow(ceiling/40,t),
      ticks:[20000,8000,4000,2000,1000,500,250,125,63,40].filter(f=>f<=ceiling)
    };
  }
  function analyzeAudio(buffer,threshold) {
    const channels=Array.from({length:buffer.numberOfChannels},(_,i)=>buffer.getChannelData(i));
    return Spectrum.analyze(channels,rate,threshold);
  }
  function save(bytes,type,name) {
    const url=URL.createObjectURL(new Blob([bytes],{type}));
    const a=document.createElement('a');a.href=url;a.download=name;
    document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
  }
  $('ccExport').onclick=()=>save(MIR.midi(result.mir),'audio/midi','SPEKANA-Controllers.mid');
  $('csv').onclick=()=>save(MIR.csv(result.mir),'text/csv','SPEKANA-MIR.csv');
  for(const name of viewNames) $(name+'View').onclick=()=>switchView(name);
  function fmt(s) {
    const t=Math.round(s*100);
    return Math.floor(t/6000)+':'+(Math.floor(t/100)%60).toString().padStart(2,'0')+'.'+String(t%100).padStart(2,'0');
  }
  function contextFor(id,w,h) {
    const c=$(id), scale=Math.min(2,window.devicePixelRatio||1);
    c.width=Math.round(w*scale); c.height=Math.round(h*scale);
    const g=c.getContext('2d');
    g.scale(scale,scale);
    return g;
  }
  // Each view renders a static backdrop and a separate playback cursor.
  function paintField() {
    if(!result) return;
    const w=graph.clientWidth,h=graph.clientHeight;
    if(!w||!h) return;
    const g=contextFor('field',w,h), overlay=contextFor('head',w,h);
    const style=getComputedStyle(graph);
    const left=parseFloat(style.getPropertyValue('--axis')), right=parseFloat(style.getPropertyValue('--pad'));
    const top=12, width=w-left-right, height=h-top-29;
    const {unit:toUnit,hz:toHz,ticks}=frequencyAxis();
    const y=hz=>top+height*(1-toUnit(hz));
    const x=s=>left+width*s/clip.duration;
    canvasBox={g:overlay,x,y,left,width,height,top,w,h,view,toHz};
    if(view==='mir'){paintMIR(g);return}
    const {heat,rows,count,hzPerBin,frameAt}=result;
    const raster=document.createElement('canvas');
    raster.width=Math.min(2200,Math.max(count,Math.round(width)));
    raster.height=height*2;
    const c=raster.getContext('2d'), image=c.createImageData(raster.width,raster.height);
    const upper=Math.max(-60,Math.ceil(result.fullMaxDb/5)*5);
    const span=82, floor=upper-span;
    canvasBox.firstBin=axis==='log'?Math.ceil(40/hzPerBin):1;
    canvasBox.lastBin=Math.min(rows-1,Math.floor(ceiling/hzPerBin));
    if(probeBin===null)probeBin=Math.round((result.peaks[frameAt(time)]?.[0]?.hz||440)/hzPerBin);
    probeBin=clamp(probeBin,canvasBox.firstBin,canvasBox.lastBin);
    const palette=Array.from({length:256},(_,i)=>{
      const u=i/255;
      return [5+255*Math.pow(u,1.68),7+251*Math.pow(u,1.38),9+240*Math.pow(u,1.19)];
    });
    $('lowerDb').textContent=String(floor).replace('-','−');
    $('upperDb').textContent=String(upper).replace('-','−')+' dBFS';
    const stops=[0,51,102,153,204,255].map(i=>'rgb('+palette[i].map(Math.round).join(',')+')');
    document.querySelector('.legend i').style.background='linear-gradient(to right,'+stops.join(',')+')';
    const frames=Array.from({length:raster.width},(_,i)=>frameAt(clip.duration*i/(raster.width-1))*rows);
    let j=0;
    for(let row=0;row<raster.height;row++) {
      const freq=toHz(1-row/(raster.height-1));
      const fi=clamp(freq/hzPerBin,1,rows-1.001), b=Math.floor(fi), mix=fi-b;
      for(let col=0;col<raster.width;col++) {
        const k=frames[col]+b;
        const level=heat[k]+mix*(heat[k+1]-heat[k]);
        const pixel=palette[clamp(Math.round(255*(level-floor)/span),0,255)];
        image.data[j++]=pixel[0];image.data[j++]=pixel[1];image.data[j++]=pixel[2];image.data[j++]=255;
      }
    }
    c.putImageData(image,0,0);
    g.drawImage(raster,left,top,width,height);
    g.font='10px Menlo, Consolas, monospace';g.textAlign='right';g.textBaseline='middle';
    for(const hz of ticks) {
      const pos=y(hz);
      g.fillStyle='rgba(248,248,248,.085)';
      g.fillRect(left,pos,width,1);
      g.fillStyle='#a2a5a8';
      g.fillText(hz>=1000?hz/1000+'k':String(hz),left-9,pos);
    }
    g.fillText('Hz',left-9,h-10);
    const target=clip.duration/(width<480?4:8);
    const tick=[.01,.025,.05,.1,.2,.25,.5,1,2,3,5,10,15,20].find(v=>v>=target)||20;
    for(let t=0;t<clip.duration-1e-5;t+=tick) {
      if(t>0 && x(t)>left+width-35) break;
      g.fillStyle='#8d9194';g.textAlign=t===0?'left':'center';
      g.fillText(+t.toFixed(3)+'s',x(t),h-10);
    }
    g.textAlign='right';g.fillText(+clip.duration.toFixed(2)+'s',w-right,h-10);
    cursor();
  }
  function cursor() {
    if (!canvasBox || view!==canvasBox.view) return;
    const {g,x,top,height,w,h}=canvasBox;
    g.clearRect(0,0,w,h);
    const p=x(time);
    g.fillStyle='#ffcc9b';g.fillRect(p-.6,top-3,1.2,height+6);
    g.beginPath();g.moveTo(p-4,top-7);g.lineTo(p+4,top-7);g.lineTo(p,top);g.fill();
    g.lineWidth=1.4;g.strokeStyle='#1d1713';
    if(view==='mir')drawReadings(p);
    else probe(g);
  }
  function render(position) {
    time=clamp(position,0,clip.duration);
    seek.value=time;
    $('elapsed').textContent=fmt(time);
    seek.setAttribute('aria-valuetext',time.toFixed(2)+' seconds');
    cursor();
  }
  function setTransport() {
    play.querySelector('span').textContent=source?'Freeze':'Play sound';
    $('symbol').setAttribute('d',source?'M4 3h3v12H4zM11 3h3v12h-3z':'M5 3L15 9 5 15Z');
    const hint={mir:'Freeze to inspect the curves.',spectrogram:'Freeze to inspect the spectrum.'};
    $('instruction').textContent=source?hint[view]:view==='spectrogram'?'Drag to explore time and frequency.':'Drag the line to choose a moment.';
  }
  async function unlock() {
    context ??= new (window.AudioContext || window.webkitAudioContext)();
    if(context.state!=='running') await context.resume();
    if(context.state!=='running') throw Error('Tap Play sound to enable audio.');
  }
  function fade(g) {
    const t=context.currentTime;
    g.gain.cancelScheduledValues(t);
    g.gain.setTargetAtTime(0,t,.007);
    return t+.05;
  }
  function freeze() {
    if(!source) return;
    const position=context.currentTime-startedAt;
    cancelAnimationFrame(animation);
    source.onended=null;
    source.stop(fade(sourceVolume));
    source=null;setTransport();render(position);
    frame?.dispatchEvent(new Event('spekana:stop'));
  }
  function jump(position) {
    if(!clip||loading) return;
    freeze();render(position);
  }
  function animate() {
    if(!source) return;
    render(context.currentTime-startedAt);
    animation=requestAnimationFrame(animate);
  }
  async function toggle() {
    if(!clip||loading) return;
    if(source) {freeze();return}
    try {
      await unlock();
      if(source||loading)return;
      if(time>=clip.duration-.008)render(0);
      const now=context.currentTime;
      source=context.createBufferSource();source.buffer=clip;sourceVolume=context.createGain();
      sourceVolume.gain.setValueAtTime(0,now);sourceVolume.gain.linearRampToValueAtTime(clipGain,now+.014);
      source.connect(sourceVolume).connect(context.destination);
      source.onended=()=>{
        cancelAnimationFrame(animation);source=null;setTransport();render(clip.duration);
        frame?.dispatchEvent(new Event('spekana:stop'));
      };
      startedAt=now-time;source.start(now,time);setTransport();animate();
      frame?.dispatchEvent(new CustomEvent('spekana:play',{detail:{excerpt:$('restore').hidden}}));
    } catch { $('message').textContent='Tap Play sound again to enable audio.'; }
  }
  async function load(file) {
    if(loading)return;
    freeze();loading=true;
    const status=$('message');
    status.textContent='Reading the recording…';
    for (const n of [play,seek,$('open'),$('rewind'),$('restore')]) n.disabled=true;
    try {
      if(file && file.size>64*1024*1024)throw Error('Please choose an audio clip smaller than 64 MB.');
      const bytes=file?await file.arrayBuffer():Uint8Array.from(atob(excerpt),c=>c.charCodeAt(0)).buffer;
      const decoder=new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(2,1,rate);
      const audio=await decoder.decodeAudioData(bytes);
      if(audio.length<2048)throw Error('Please choose at least 0.05 seconds of audio.');
      const length=Math.min(audio.length,seconds*rate),channels=Math.min(2,audio.numberOfChannels);
      const buffer=decoder.createBuffer(channels,length,rate);
      let max=0;
      for(let c=0;c<channels;c++){
        const values=audio.getChannelData(c).subarray(0,length);
        buffer.copyToChannel(values,c);
        for(let i=0;i<length;i++){
          max=Math.max(max,Math.abs(values[i]));
        }
      }
      await Spectrum.ready;
      const threshold=file?-30:-69;
      const data=analyzeAudio(buffer,threshold);
      canvasBox=null;probeBin=null;hover=null;
      clip=buffer;result=data;clipGain=Math.min(3,.42/Math.max(.00001,max));
      $('name').textContent=file?file.name:title;
      $('movement').textContent=file?(audio.length>length?'First 60 seconds':'Local audio'):'Movement I';
      $('restore').hidden=!file;$('duration').textContent=fmt(clip.duration);
      seek.max=clip.duration;
      const selected=file?data.peaks.findIndex(p=>p.length>=3):0;
      const fallback=selected<0?data.peaks.findIndex(p=>p.length):selected;
      const t=file?(fallback<0?0:(fallback*512+2048)/rate):(frame?0:3.3);
      render(t);paintField();status.textContent='';
    } catch(error) {
      console.error(error);
      status.textContent=error.name.startsWith('Compile')||error.name==='LinkError'?'WebAssembly is unavailable. Open this file in a browser with WebAssembly enabled.':error.message.startsWith('Please choose')?error.message:'Could not read that recording. Try a WAV or MP3 file.';
    } finally {
      loading=false;
      $('open').disabled=$('restore').disabled=false;
      seek.disabled=play.disabled=$('rewind').disabled=!clip;
      $('ccExport').disabled=$('csv').disabled=!clip;
      $('audio').value='';
    }
  }
  $('open').onclick=()=>$('audio').click();
  $('audio').onchange=e=>{if(e.target.files[0])load(e.target.files[0])};
  $('restore').onclick=()=>load(null);
  play.onclick=toggle;$('rewind').onclick=()=>jump(0);
  seek.oninput=()=>jump(Number(seek.value));
  seek.onkeydown=e=>{
    if(view==='spectrogram' && (e.key==='ArrowUp'||e.key==='ArrowDown') && canvasBox){
      e.preventDefault();hover=null;
      const offset=(e.key==='ArrowUp'?1:-1)*(e.shiftKey?10:1);
      probeBin=clamp(probeBin+offset,canvasBox.firstBin,canvasBox.lastBin);
      cursor();return;
    }
    hover=null;
    const step=e.shiftKey ? .5 : .025;
    const pos={ArrowLeft:time-step,ArrowRight:time+step,ArrowDown:time-step,ArrowUp:time+step,Home:0,End:clip?.duration};
    if(e.key in pos){e.preventDefault();jump(pos[e.key])}
  };
  document.addEventListener('keydown',e=>{
    if(e.code==='Space'&&!e.repeat&&!e.altKey&&!e.metaKey&&!e.ctrlKey&&(e.target===seek||e.target===document.body)){
      e.preventDefault();toggle();
    }
  });
  function point(e){
    const rect=seek.getBoundingClientRect();
    const s=clamp((e.clientX-rect.left)/rect.width,0,1)*clip.duration;
    if(view!=='spectrogram')return {s};
    const {firstBin,lastBin,toHz}=canvasBox;
    const freq=toHz(clamp(1-(e.clientY-rect.top)/rect.height,0,1));
    return {s,bin:clamp(Math.round(freq/result.hzPerBin),firstBin,lastBin)};
  }
  function seekAt(e) {
    const {s,bin}=point(e);hover=null;
    if(bin!=null)probeBin=bin;
    jump(s);
  }
  seek.onpointerdown=e=>{
    if(e.button!==0||!clip||seek.disabled||!e.isPrimary)return;
    e.preventDefault();seek.focus({preventScroll:true});seek.setPointerCapture(e.pointerId);seekAt(e);
  };
  seek.onpointermove=e=>{
    if(!clip||seek.disabled||!e.isPrimary)return;
    if(seek.hasPointerCapture(e.pointerId))seekAt(e);
    else if(view==='spectrogram'&&e.pointerType==='mouse'){hover=point(e);cursor()}
  };
  seek.onpointerleave=()=>{if(hover){hover=null;cursor()}};
  if(frame){
    document.body.classList.add('embedded');
    // Only the built-in sound is shared with the host page.
    frame.addEventListener('spekana:toggle',e=>{
      if(!clip||loading||!$('restore').hidden)return;
      e.preventDefault();
      toggle();
    });
    frame.addEventListener('spekana:pause',freeze);
    new ResizeObserver(([entry])=>{
      frame.style.height=Math.ceil(entry.contentRect.height)+'px';
    }).observe(document.body);
  }
  new ResizeObserver(paintField).observe(graph);
  switchView(view);
  load(null);
})();

// The browser supplies PCM and reads the compiled C++ processor's output.
// The bundled module is built by github-core/compile.py from the v2.0.0 commit.
const Spectrum = (() => {
  const size=2048,hop=512,rows=size/2;
  let engine;
  const ready=WebAssembly.instantiate(Uint8Array.from(atob(coreBytes),c=>c.charCodeAt(0)),{})
    .then(({instance})=>{engine=instance.exports;engine._initialize()});
  function analyze(channels,rate,threshold=-30,bass=false) {
    if(rate!==44100 || channels.length<1 || channels.length>2)throw Error('Invalid PCM format');
    const length=channels[0].length,blocks=Math.floor(length/hop),count=blocks-3;
    if(count<1)throw Error('Please choose a longer sound.');
    const peakSet=[],heat=new Float32Array(count*rows);
    const mir={rows:[],cc:[],duration:length/rate,stereo:channels.length===2};
    const view=(address,n)=>new Float32Array(engine.memory.buffer,address,n);
    engine.reset(threshold,bass?1:0);
    let maxDb=-120,fullMaxDb=-120;
    for(let block=0;block<blocks;block++){
      const data=view(engine.input(),2*hop);
      channels.forEach((channel,i)=>data.set(channel.subarray(block*hop,(block+1)*hop),i*hop));
      const ptr=engine.advance(channels.length);
      if(block<3)continue;
      const peak=view(ptr,40), mag=view(engine.image(),rows), group=[];
      for(let k=0;k<40 && peak[k]>0;k+=4)
        group.push({hz:peak[k],db:peak[k+1],midi:peak[k+2],velocity:peak[k+3]});
      peakSet.push(group);
      for(let k=0;k<rows;k++){
        const db=20*Math.log10(Math.max(1e-7,mag[k]*2/size));
        heat[(block-3)*rows+k]=db;
        if(k>=2&&k<186)maxDb=Math.max(maxDb,db);
        if(k>0&&k*rate/size<=20000)fullMaxDb=Math.max(fullMaxDb,db);
      }
      // Sample the closest completed hop to the editor timer on an offline clock.
      const until=block===blocks-1?mir.duration:((block+1)*hop+hop/2)/rate;
      while(mir.rows.length/MIR.fps<until) {
        const values=view(engine.detail(),12), row=Array.from(values.subarray(0,6)), cc=Array.from(values.subarray(6));
        if(!mir.stereo)row[5]=cc[5]=null;
        mir.rows.push(row);mir.cc.push(cc);
      }
    }
    return {peaks:peakSet,heat,count,rows,maxDb,fullMaxDb,hzPerBin:rate/size,mir,
      frameAt:s=>Math.max(0,Math.min(count-1,Math.round((s*rate-size)/hop)))};
  }
  return {ready,analyze};
})();

// Render and serialize the six channels returned by the v2.0.0 DSP module.
const MIR = (() => {
  const names=['Spectral centroid','RMS level','Spectral flux','Spectral spread','Spectral flatness','Stereo energy'];
  const short=['Centroid','RMS','Flux','Spread','Flatness','Stereo'];
  const notes=[
    'The center of gravity of the spectrum. Higher frequencies pull the center upward.',
    'The level of the mono mix before playback gain. A larger value means a stronger signal.',
    'How much the shape of the spectrum has changed since the previous frame, after level normalization.',
    'How widely frequencies are distributed around the spectral centroid.',
    'Distinct peaks bring the value toward zero. A more evenly filled spectrum brings it toward one.',
    'The balance of energy between the left and right channels. Equal energy lies at the center.'
  ];
  const fps=30;
  function format(index,v) {
    if(v==null)return 'Mono';
    if(index===0||index===3)return Math.round(v)+' Hz';
    if(index===1)return v<=-119?'−∞ dB':v.toFixed(1)+' dB';
    if(index===5) return Math.abs(v)<.005?'Center':(v<0?'L ':'R ')+Math.abs(v).toFixed(2);
    return v.toFixed(3);
  }
  function midi(data){
    // SMF 0, channel 1. At 60 bpm and 960 PPQ each frame is 32 ticks.
    const track=[0,255,81,3,15,66,64], previous=[];
    let tick=0;
    function delta(to){
      let value=to-tick; tick=to;
      const bytes=[value&127];
      while(value>>=7)bytes.unshift(128|(value&127));
      track.push(...bytes);
    }
    data.cc.forEach((row,n)=>row.forEach((value,i)=>{
      if(value==null||previous[i]===value)return;
      delta(n*960/fps);
      track.push(176,20+i,value);previous[i]=value;
    }));
    delta(Math.max(tick,Math.round(data.duration*960)));
    track.push(255,47,0);
    const length=track.length;
    return Uint8Array.from([77,84,104,100,0,0,0,6,0,0,0,1,3,192,77,84,114,107,
      length>>>24,(length>>>16)&255,(length>>>8)&255,length&255,...track]);
  }
  function csv(data) {
    const lines=['seconds,centroid_Hz,rms_dBFS,flux,spread_Hz,flatness,stereo_energy_balance,CC20,CC21,CC22,CC23,CC24,CC25'];
    data.rows.forEach((row,i)=>lines.push([(i/fps).toFixed(6),...row.map(v=>v==null?'':v.toFixed(7)),
      ...data.cc[i]].join(',')));
    return lines.join('\r\n')+'\r\n';
  }
  return {format,midi,csv,names,short,notes,fps};
})();

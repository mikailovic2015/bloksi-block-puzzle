function createAudio(options,canVibrate){
let audio;
function sound(name,n=0){if(!options().sound)return;try{audio??=new(window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume();let tones={pick:[420],place:[250,380],line:[520,660,780],cross:[490,660,830,980],combo:[600,900],event:[880,1180],win:[392,523,659,784,1046],loss:[392,330,262,196]}[name];tones.forEach((f,i)=>{let o=audio.createOscillator(),v=audio.createGain(),t=audio.currentTime+i*.075;o.frequency.value=f*2**(Math.min(n,10)/12);o.type='sine';v.gain.setValueAtTime(.001,t);v.gain.exponentialRampToValueAtTime(.095,t+.009);v.gain.exponentialRampToValueAtTime(.001,t+.22);o.connect(v).connect(audio.destination);o.start(t);o.stop(t+.24)})}catch{}}
function buzz(ms){if(canVibrate&&options().vibrate)try{navigator.vibrate(ms)}catch{}}

return {sound,buzz};
}

export { createAudio };

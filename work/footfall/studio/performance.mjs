// Interpolate frame samples at the Web Audio playhead, including the wrap.
export function stageNotes(tape,t,duration){
 const frames=tape.length/4
 const clock=((Math.max(0,t)%duration)/duration)*frames
 const row=Math.floor(clock),frac=clock-row,a=4*(row%frames),b=4*((row+1)%frames)
 const channel=k=>(tape[a+k]*(1-frac)+tape[b+k]*frac)/255
 return {bass:channel(0),left:channel(1),right:channel(2),pitch:channel(3)}
}


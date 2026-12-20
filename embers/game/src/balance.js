// Enemy power never reads a player's training rank or the attempt number.
globalThis.Balance=(()=>{
 const costs=[0,1,2,3,4,5,6,7,8,9,10,11,12,14,16,18,20,22,24,26,28,30,32,34,36,38,40,42,44,45]
 const cost=r=>costs[r]||0
 function stats(rank){
   if(rank===1)return {maxHp:160,atk:11,def:5}
   if(rank===2)return {maxHp:324,atk:24,def:19}
   // Six training milestones. No extra cost, no change to the first two gates.
   const k=rank-3,step=Math.min(6,Math.floor(k/3))
   return {maxHp:410+k*36+step*20,atk:37+Math.ceil(2.2*k)+step*2,def:31+Math.floor(1.85*k)+step*2}
 }
 function scale(p,e){
   const {floor:f,id}=e,d=p.difficulty,boss=e.kind==='boss'
   if(f===1){
     if(id<=1){e.hp=id?29:22;e.atk=id?12:11;e.def=id?4:3}
     else if(id===7){
       e.hp=172;e.def=16;e.atk=25
       e.desc+=' 它守着钟后的路口。回营升到训练二阶，再来闯关。'
     }else{e.hp+=23;e.atk+=6;e.def+=5}
   }else if(f===2&&id===6){
     e.hp=468;e.atk=46;e.def=32
     e.desc+=' 它堵住了石室的出口。回营升到训练三阶，留 3 点能量用落雷。'
   }else{
     const a=[.94,1,1.14][d],z=Math.floor((f-1)/10)
     e.hp=Math.ceil(e.hp*(1.26+.009*f+z*.04+(boss ? .09 : 0)))
     e.atk+=Math.round((21+f*3.2+z*3+(boss?3:0))*a)
     e.def+=Math.round((17+f*2.96+z*3+(boss?3:0))*a)
     // Smoothly build to 10F, leave room for the new enemy types at 11F.
     // The last stretch puts pressure on long fights without turning every
     // enemy into a physical defence check. No change to the two gates.
     if(f>=3){
       const blend=(start,end)=>Math.max(0,Math.min(1,(f-start)/(end-start)))
       const forest=blend(2,9),forge=blend(10,13),sky=blend(14,28)
       const pressure=(6*forest-4*forge+14*sky+4*blend(12,18)*(1-blend(21,27)))*[.36,1,.75][d]
       const endurance=(.085*forest-.055*forge+.21*sky+.065*blend(12,18)*(1-blend(21,27)))*[.35,1,.7][d]
       e.atk+=Math.round(pressure)
       e.def+=Math.round(pressure*.41)
       e.hp=Math.ceil(e.hp*(1+endurance*(boss?1.15:1)))
       // Temper the extra power from the new forge, cores and rescued residents.
       // Keep defence changes modest so physical builds can still break through.
       const mid=blend(4,10),late=blend(11,25),abyss=blend(30,36),dusk=blend(39,48)
       const tuning=[.36,1,.92][d]
       const curve=mid*7+late*8-abyss*9+dusk*6
       e.atk+=Math.round(tuning*curve)
       e.def+=Math.round(tuning*curve*.27)
       const life=.085*mid+.08*late-.12*abyss+.06*dusk
       // Divine shields should cover short fights, without erasing entire districts.
       const depth=f>30&&!boss?.1*blend(30,34)+.10*blend(35,49):0
       const lord=boss?.065*mid+(f===30?.29:0)+(f===45?.13:0)+(f===50?.115:0):0
       e.hp=Math.ceil(e.hp*(1+tuning*(life+lord+depth)))
       // Smooth the second zone's transition and multi-attack spikes. The dragon
       // retains its full health and the same damage as the previous release.
       if(d===1){
         const shoulder=blend(4,10)*(1-blend(16,22))
         e.atk-=Math.round(3*shoulder)
         e.def-=Math.round(2*shoulder)
         const spike=e.type==='fallen'?.065:e.type==='inferno'?.04:e.type==='eclipse'?.035:0
         e.hp=Math.ceil(e.hp*(1-.036*shoulder-spike))
       }
     }
   }
   return e
 }
 return {cost,stats,scale}
})()

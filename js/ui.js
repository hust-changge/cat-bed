;(function () {
  const dark='#432f49', wood='#643947', paper='#fff5d9'
  function boy(p,x,y,s,asleep) {
    const {pose,path,line,oval,sparkle,fade} = p
    pose(x,y,0,s,s,()=>{
      const skin='#ffcca1', hair='#604250'
      path([[-30,-9],[-32,-21,-42,-12,-46,2],[-52,-23,-33,-39,-7,-39],[16,-41,34,-30,33,-6]],fade(-39,0,'#95c9ff','#5d7dd3'),dark,3)
      oval(-47,5,8,8,paper,dark,3)
      sparkle(-18,-27,6,'#ffe677');sparkle(6,-31,4,paper)
      oval(-31,10,6,7,skin,dark,2.5);oval(31,10,6,7,skin,dark,2.5)
      oval(0,5,31,26,skin,dark,3)
      path([[-31,9],[-36,-13,-25,-17],[-5,-26,28,-16],[35,-9,30,9],[24,7,21,-7],[16,-1,9,-1],[10,-5,8,-9],[3,1,-7,0],[-4,-3,-5,-8],[-14,1,-22,0],[-24,6,-31,9]],hair,dark,2.5)
      path([[-34,-9],[-36,-16,-31,-20],[-8,-28,30,-20],[37,-19,34,-8],[0,-16,-34,-9]],'#c7e5ff',dark,2.8)
      for (const i of [-1,1]) {
        oval(i*20,16,5,3,'#f39887')
        if (!asleep) {
          oval(i*12,11,7,4,'#ce8e80')
          oval(i*12,9,2.6,3,dark)
          line([[i*18,7],[i*6,7]],dark,2.6)
        } else line([[i*17,8],[i*13,13,i*7,8]],dark,2.8)
      }
      if(asleep) line([[-4,17],[0,20,4,17]],dark,2.3)
      else oval(0,18,3,4,'#a85058',dark,1.8)
    })
  }
  function logo(p) {
    const {pose,label,sparkle,path}=p
    const letters='猫睡床，我睡哪？'
    const coords=[[-121,1,-.09],[-82,-2,.05],[-43,-1,-.06],[-16,1,0],[14,0,.05],[53,0,-.06],[92,0,.05],[126,-2,.12]]
    // Lay the entire shadow down first so adjacent strokes join up.
    for(const pass of [0,1,2]) coords.forEach(([x,y,a],k)=>{
      pose(200+x,40+y+(pass===0?4:0),a,1,1,()=>{
        const fill=pass===0?'#281d3d':k<4?'#fff7d8':'#ffd067'
        if (k===3) {
          path([[-4,10],[-6,4,0,3],[8,5,1,13],[-5,19,-5,16],[-1,12,-4,10]],
            fill,pass===2?fill:'#281d3d',pass===2?1:6)
        } else label(letters[k],k===7?6:0,0,k===7?43:40,fill,'bold',pass===2?fill:'#281d3d',pass===2?1.2:7,true)
      })
    })
    sparkle(46,16,7,'#ffdb83');sparkle(335,62,6,'#fff4c2')
  }
  function icon(p, key, x, y, k, color) {
    const {pose,box,path,line,oval,label,sparkle}=p
    const ink=color||wood
    pose(x,y,0,k,k,()=>{
      if (key==='help') label('?',0,1,24,ink,'900')
      if (key==='sound'||key==='mute') {
        path([[-11,-4],[-6,-4],[0,-10],[0,10],[-6,4],[-11,4]],ink,ink,1.5)
        if(key==='sound') {
          line([[5,-5],[10,0,5,5]],ink,2.2);line([[9,-8],[17,0,9,8]],ink,2.2)
        } else {
          line([[5,-4],[12,4]],ink,2.2);line([[12,-4],[5,4]],ink,2.2)
        }
      }
      if(key==='levels') for(const i of [-1,1]) for(const j of [-1,1]) box(6*i-4.7,6*j-4.7,9.4,9.4,2.6,ink)
      if(key==='undo'){
        line([[-9,-4],[3,-4],[16,-4,15,10,3,10],[-2,10]],ink,3.5)
        line([[-4,-11],[-12,-4],[-4,3]],ink,3.5)
      }
      if(key==='reset'||key==='again') {
        line([[-10,-4],[-4,-16,12,-10,11,1],[10,15,-8,15,-11,5]],ink,3.3)
        line([[-11,-11],[-11,-3],[-3,-3]],ink,3.3)
      }
      if(key==='hint'){
        path([[-5,7],[-5,3,-10,1,-9,-5],[-7,-16,8,-16,9,-5],[10,1,5,3,5,7]],'#fff6c3',ink,2.5)
        line([[-4,10],[4,10]],ink,2.5);line([[-2,13],[2,13]],ink,2.2)
        line([[0,6],[0,0],[-3,-3]],ink,1.8);line([[0,0],[3,-3]],ink,1.8)
        sparkle(11,-12,4,ink)
      }
      if(key==='close') {
        line([[-7,-7],[7,7]],ink,3);line([[-7,7],[7,-7]],ink,3)
      }
    })
  }
  function top(p,state,add) {
    const {box,oval,path,line,label,fade,paw,pose}=p
    logo(p)
    const {down,sound,steps,index,message,won}=state
    for(const [id,x] of [['sound',27],['help',373]]) {
      const y=38+(down===id?3:0)
      oval(x,41,19,19,'#2c2145','#221f40',2)
      oval(x,y,18.7,18.7,fade(y-20,y+20,'#797cae','#4b5083'),'#252041',2.3)
      line([[x-11,y-12],[x-6,y-17,x+3,y-16]],'#a8acd4',1.5)
      icon(p,id==='sound'&&!sound?'mute':id,x,y,.9,'#fff1cc')
      add(id,x-23,14,46,49)
    }
    const msg=message || state.chapters[state.chapter].rule
    const bubbleWidth=Math.max(208,Math.min(277,msg.length*16+26))
    const bx=244-bubbleWidth/2
    box(bx,77,bubbleWidth,41,17,paper,dark,2.6)
    path([[bx+1,92],[bx-12,103],[bx+4,109]],paper,dark,2.6)
    path([[bx+3,91],[bx-9,102],[bx+6,108]],paper)
    label(msg,244,98,Math.min(16,(bubbleWidth-18)/msg.length),wood)
    pose(86,101,-.07,.94,.94,()=>boy(p,0,0,1,won))
    for(const x of [65,107]) {
      oval(x,130,9,6.8,'#ffcca1',dark,2.1)
      for(let i=-1;i<=1;i+=2)line([[x+i*3,136],[x+i*3,133]],wood,1.2)
    }
    pose(0,down==='levels'?2:0,0,1,1,()=>{
      box(36,139,131,35,14,'#ae674c','#924f40',2)
      box(37,140,129,31,13,fade(140,171,'#ffedb6','#ffd494'),wood,1.6)
      icon(p,'levels',54,156,.75)
      label('第 '+(index+1)+' 关',102,156.5,17,wood,'bold')
      path([[143,154],[152,154],[147.5,159]],wood,wood,1.5)
    })
    add('levels',35,132,133,47)
    line([[175,157],[221,157]],'#ce7c51',2)
    paw(198,157,12,'#ffca8a')
    paw(198,155,10,'#b66348')
    paw(282,156,10,wood,-.32)
    label(steps+' 步',323,157,19,wood,'bold')
    const perfect=state.best[index]===state.par
    label(state.name+'  ·  最少 '+state.par+' 步',perfect?210:200,623,14.5,wood)
    if(perfect)star(p,121,622,8.5)
  }
  function button(p,state,add,key,txt,x,y,w,primary,ico) {
    const {box,pose,fade,line,label}=p
    const down=key===state.down
    const disabled=key==='undo'&&!state.steps
    const tones = primary ? ['#ffe985','#ffc447','#da812a'] : ['#fffbea','#ffe2b8','#d09168']
    add(key,x-w/2,y-5,w,60)
    pose(x,y,0,1,1,()=>{
      box(-w/2,4,w,51,19,'#251e40','#251d3d',3)
      box(-w/2,1,w,50,18,tones[2],dark,3)
      const topY=down?5:-1
      box(-w/2,topY,w,45,18,fade(topY,44,tones[0],tones[1]),dark,3)
      line([[12-w/2,topY+8],[17-w/2,topY+4,27-w/2,topY+4]],'#fff7de',2.7)
      const color=disabled?'#ac8779':wood
      if(ico)icon(p,key,-23,topY+22,.9,color)
      label(txt,ico?13:0,topY+23,18,color,'bold')
    })
  }
  function bottom(p,state,add) {
    if(state.won) {
      const last=state.index===state.count-1
      button(p,state,add,'again','再玩',76,674,106,false,true)
      const nextChapter=(state.index+1)%state.chapterSize===0 && !last
      const next=nextChapter?'下一章 · '+state.chapters[state.chapter+1].name:'下一关'
      button(p,state,add,last?'levels':'next',last?(state.best.filter(Boolean).length===state.count?'全部通关 · 选关':'返回选关'):next,271,674,211,true,false)
    } else {
      button(p,state,add,'undo','撤回',73,674,108,false,true)
      button(p,state,add,'reset','重来',200,674,108,false,true)
      button(p,state,add,'hint','提示',327,674,108,true,true)
    }
  }
  function target(p,goal,t,won) {
    const {pose,box,oval,fade,line,label,dash,paw,sparkle}=p
    const horizontal=goal.w>goal.h
    const x=25+70*goal.x, y=185+70*goal.y, w=goal.w*70, h=goal.h*70
    const height=Math.max(w,h)
    box(x+3,y+3,w-6,h-6,18,won?'#ffeab4':'#ffedac','#fffbe1',4)
    dash([9,7])
    box(x+6,y+6,w-12,h-12,15,null,'#d5883e',3)
    dash([])
    pose(x+w/2,y+h/2,horizontal?-Math.PI/2:0,1,1,()=>{
      const upper=-height/2
      box(-52,upper+20,104,64,19,'#e5af81')
      box(-53,upper+15,106,63,18,fade(upper+15,upper+77,'#fffdf4','#fff4d7'),'#cb8b55',2.3)
      line([[-44,upper+30],[-38,upper+19,-23,upper+22]],'#fff',3)
      if (!won) {
        const col='#e9ac58'
        oval(0,upper+54,26,26,'#f8d38a',col,2.7)
        for(const side of [-1,1]){
          line([[side*15,upper+55],[side*11,upper+59,side*6,upper+55]],'#c69251',2.3)
          oval(side*17,upper+62,4,2.2,'#efb371')
        }
        oval(0,upper+65,2.7,3.3,'#cb9555')
        const endY=height/2-20
        p.path([[-26,upper+110],[-27,upper+86,-11,upper+86],[11,upper+86],[27,upper+86,26,upper+110],
          [25,endY-12],[25,endY+3,6,endY+3,5,endY-10],[3,upper+151],[-3,upper+151],[-5,endY-10],
          [-6,endY+3,-25,endY+3,-25,endY-12]],'#f8d38a',col,2.7)
        for (const i of [-1,1]) {
          line([[i*33,upper+104],[i*42,upper+143]],col,14)
          line([[i*33,upper+104],[i*42,upper+143]],'#f8d38a',10)
        }
        label('Z',21,upper+37,19,'#be7b42','bold','#fff8dd',3)
        label('z',34,upper+26,14,'#c38849','bold','#fff8dd',3)
      } else {
        boy(p,0,upper+61,1.03,true)
        const y0=upper+83+Math.sin(t*2)*1.3
        box(-50,y0,100,height-101,23,fade(y0,height/2,'#bdb6fe','#847ccc'),dark,3)
        box(-52,y0-4,104,20,9,'#eee7ff',dark,2)
        for(let j=0;j<3;j++){
          sparkle((j-1)*26,y0+41+22*(j%2),7,'#fff7c4')
        }
        if(height>245) paw(0,y0+102,17,'#d1caff')
        label('Z',37,upper+33+Math.sin(t*2)*3,21,'#69597e','bold','#fff',4)
      }
    })
  }
  // Keep the outline readable even if several cats fully cover the sleeping spot.
  function outline(p,goal) {
    const x=25+70*goal.x, y=185+70*goal.y, w=goal.w*70,h=goal.h*70
    p.dash([9,7])
    p.box(x+6,y+6,w-12,h-12,15,null,'rgba(255,252,206,.85)',4.6)
    p.box(x+6,y+6,w-12,h-12,15,null,'#de8335',2.6)
    p.dash([])
  }
  function arrow(p,cat,to,t) {
    const {line,path,pose,box,glow}=p
    const x=25+70*cat.x, y=185+70*cat.y, w=70*cat.w, h=70*cat.h
    const dx=to.x-cat.x, dy=to.y-cat.y
    const r=Math.sqrt(dx*dx+dy*dy)*70
    box(x+2,y+2,w-4,h-4,18,null,'#fff8d0',6)
    box(x+2,y+2,w-4,h-4,18,null,'#ef8138',3)
    pose(x+w/2,y+h/2,Math.atan2(dy,dx),1,1,()=>{
      const end=r-6+4*Math.sin(t*5)
      glow(end,0,29,'#ffdb6a')
      const points=[[0,-6],[end-18,-6],[end-18,-16],[end,0],[end-18,16],[end-18,6],[0,6]]
      path(points,'#ffbc37',paper,7);path(points,'#ffb729','#793f32',2.4)
      line([[2,-3],[end-19,-3]],'#fff8d9',2)
    })
  }
  function star(p,x,y,r) {
    const pts=[]
    for(let i=0;i<10;i++){
      const a=i*Math.PI/5-Math.PI/2, d=r*(i%2 ? .54 : 1)
      pts.push([x+Math.cos(a)*d,y+Math.sin(a)*d])
    }
    p.path(pts,'#ffce39','#ae572e',1.6)
    p.line([[x-r*.46,y-r*.18],[x-r*.18,y-r*.27],[x,y-r*.65]],'#fff6be',1.5)
  }
  function chapterBadge(p,page,x,y) {
    const {oval,pose,box,path,line,sparkle}=p
    pose(x,y,0,1,1,()=>{
      if(page===0) {
        path([[3,-19],[-9,-2,5,12,20,5],[14,24,-17,23,-19,2],[-20,-11,-8,-21,3,-19]],'#ffce57',wood,2)
        star(p,12,-10,9)
        sparkle(-11,5,5,'#fff4c2')
      } else if(page===1) {
        for(const s of [-1,1]){
          oval(s*9,-10,6,13,paper,wood,2,.28*s)
          oval(s*9,-11,2.8,7,'#ffb2ae',null,0,.28*s)
        }
        oval(0,6,19,14,'#fffefa',wood,2)
        for(const s of [-1,1]){
          oval(7*s,5,1.9,2.3,wood)
          oval(12*s,10,3.5,2,'#ffb6a7')
          line([[0,9],[s,12,s*4,10]],wood,1.5)
        }
      } else if(page===2) {
        path([[-16,3],[-15,-18],[-6,-12],[6,-12],[15,-18],[16,2]],'#ffb655',wood,2)
        for(const s of [-1,1])oval(7*s,-5,2,2.6,wood)
        box(-18,1,36,17,4,'#ebb070',wood,2)
        box(-21,-1,42,7,2,'#ffe1a5',wood,2)
        box(-4,6,8,10,1,'#fff0b6')
      } else {
        for(let i=0;i<8;i++)pose(0,0,i*Math.PI/4,1,1,()=>line([[0,-17],[0,-21]],'#df783f',3))
        oval(0,0,13,13,'#ffcc50','#c96642',2)
        path([[-18,16],[-27,15,-25,4,-15,5],[-13,-5,1,-5,3,6],[16,3,19,16,9,16]],paper,wood,2)
      }
    })
  }
  const modalTop=key=>key==='levels'?119:191
  function chapterGrid(p,state,add,y) {
    const {box,label,paw,fade}=p
    const {focus,chapters,chapterSize,levels,best}=state
    const page=Math.floor(focus/chapterSize), start=page*chapterSize
    const accent=['#575188','#a94566','#216b69','#814f8f'][page]
    chapterBadge(p,page,63,y+37)
    label('第 '+(page+1)+' 章 · '+chapters[page].name,200,y+39,22,wood)
    for(let i=0;i<chapters.length;i++){
      const key='page'+i,x=46+i*78,selected=i===page
      const color=selected?accent:state.down===key?'#ffc476':'#ffdfad'
      box(x,y+73,74,37,13,selected?'#432c4b':'#cc865b')
      box(x,y+70,74,37,13,color,selected?dark:'#bc7757',1.7)
      label((i*chapterSize+1)+'–'+((i+1)*chapterSize),x+37,y+89,16,selected?'#fff9df':wood)
      add(key,x-2,y+65,78,49)
    }
    label(chapters[page].rule,200,y+133,15,accent)
    for(let i=start;i<start+chapterSize;i++){
      const x=47+78*((i-start)%4), cy=y+156+81*Math.floor((i-start)/4)
      const key='lv'+i, pick=i===focus, done=best[i], gold=done===levels[i].par
      const fill=state.down===key?'#ffbd67':pick?fade(cy,cy+66,'#ffe88d','#ffc54d'):done?'#ffefbe':'#fffdf2'
      box(x,cy+4,71,67,14,pick?'#d17c43':'#d5a77f',wood,2)
      box(x,cy,71,67,14,fill,pick?'#b95328':wood,pick?3:2)
      label(String(i+1),x+35.5,cy+24,23,wood)
      if(done){
        if(gold)star(p,x+13,cy+13,9)
        label(done+' 步',x+35.5,cy+49,14,'#89502f')
      } else paw(x+35.5,cy+49,9,pick?'#ce7d37':'#e1c7a6')
      add(key,x,cy,71,71)
    }
    const focused=levels[focus]
    label('第 '+(focus+1)+' 关 · '+focused.name+' · 最少 '+focused.par+' 步',200,y+418,16,wood)
    box(47,y+448,306,43,15,'#ffe2b4')
    label('已完成 '+best.filter(Boolean).length+' / '+state.count+' 关',130,y+470,15,wood)
    const perfect=levels.filter((l,i)=>best[i]===l.par).length
    star(p,239,y+469,11)
    label('最优 '+perfect+' 关',294,y+470,15,wood)
  }
  function modal(p,state,add) {
    const {box,oval,label}=p
    const levels=state.modal==='levels', y=modalTop(state.modal)
    box(-4000,-4000,8000,8000,0,'rgba(18,15,45,.67)')
    box(23,y+6,354,750-2*y,27,'#bc7058',dark,4)
    box(23,y,354,750-2*y,27,'#fff1d0',dark,4)
    oval(342,y+35,18,18,state.down==='close'?'#f8b476':'#ffe0a7',wood,2)
    icon(p,'close',342,y+35,.82)
    add('close',316,y+9,52,53)
    if(levels) {
      chapterGrid(p,state,add,y)
    } else {
      label('怎么玩',200,y+40,26,wood)
      const texts=['拖动猫咪，腾空黄色虚线框。','每次只走直线，不能穿过别的猫。','兔子抱枕搬不动，纸箱沿箭头滑。','按最少步数过关，赢一颗星！']
      texts.forEach((str,i)=>label(str,200,y+94+i*35,16.5,wood,i===0?'bold':'normal'))
      label('点床头关号选关，卡住了就点「提示」',200,y+246,14.5,'#915836')
      button(p,state,add,'ok','知道啦',200,y+279,166,true)
    }
  }
  const ui={top,bottom,target,modal,modalTop,arrow,outline}
  if(typeof module!=='undefined')module.exports=ui
  else window.CatUI=ui
})()

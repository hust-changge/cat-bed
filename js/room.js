;(function () {
  const nights = [
    { wall:['#252749','#414477','#665789'], quilt:['#b9d6f2','#a4c6e9'], thread:'#789fcd', clock:'22:30' },
    { wall:['#42274c','#7e496e','#c17686'], quilt:['#f5c6cf','#edabb9'], thread:'#c78299', clock:'00:15' },
    { wall:['#142e4c','#286274','#54918e'], quilt:['#afe3d7','#92d1c9'], thread:'#5ca39e', clock:'02:30' },
    { wall:['#503f75','#c57c9b','#ffb675'], quilt:['#d9c9f5','#c3b1e7'], thread:'#9680bd', clock:'05:50' }
  ]
  function room(p, left, top, width, height, chapter=0) {
    const {c, path, line, oval, box, fade, pose, glow, sparkle, label, paw} = p
    const edge = '#282042', trim = '#766192'
    let seed = 816
    function rand() { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }
    function fill(x,y,w,h,color) { c.fillStyle = color; c.fillRect(x,y,w,h) }
    const colors=nights[chapter]
    const wall = fade(top,450,...colors.wall)
    fill(left,top,width,height,wall)
    for (let i = -Math.ceil(width/86); i <= width/86; i++) {
      fill(200+i*46,top,18,450-top,'rgba(150,154,236,.055)')
    }
    for (let i=0;i<width/12;i++) {
      const x=left+width*rand(), y=top+(410-top)*rand()
      if (i%4) oval(x,y,1.6,1.6,'#8484bb')
      else sparkle(x,y,5+rand()*4,'#a8a2ce')
    }
    // Panelled floor and the oval rug under the bed
    fill(left,421,width,height+top-421,fade(421,top+height,'#634966','#3a304f','#282441'))
    fill(left,404,width,22,'#302548');fill(left,408,width,13,'#79618b')
    fill(left,414,width,7,'#5c4978')
    for (let i=0;i<height/68;i++) {
      const y=433+74*i
      fill(left,y,width,3,'rgba(26,23,54,.33)')
      for(let j=-Math.ceil(width/370);j<width/370;j++) {
        const x=200+j*370+(i%2)*177
        fill(x,y,3,74,'rgba(26,23,54,.3)')
        for(let k=0;k<4;k++) {
          const xx=x+rand()*282, yy=y+rand()*55+8
          line([[xx,yy],[xx+35,yy-3,xx+51,yy]],'rgba(226,163,177,.062)',3)
        }
      }
    }
    oval(200,592,397,159,'#30254c')
    oval(200,587,390,154,'#716396','#453354',4)
    oval(200,587,375,141,'#594e83','#a08ab0',3)
    oval(200,587,338,120,'#716496','#9381b4',4)
    function windowScene() {
      box(-115,-144,230,287,26,'#39345e',edge,5)
      box(-107,-136,214,272,20,'#8885bf',edge,3)
      const dawn=chapter===3
      box(-93,-122,186,242,14,dawn?fade(-122,114,'#866ba8','#ffae80','#ffdb9a'):fade(-122,114,'#172657','#45549f','#db97a8'),edge,4)
      c.save(); c.clip()
      for (let i=0;i<30;i++) {
        const x=rand()*174-87, y=rand()*155-116
        if(i%5)oval(x,y,rand()+.7,rand()+.7,'#eee7ff')
        else sparkle(x,y,5,'#fff2ba')
      }
      glow(-36,-69,85,'rgba(254,223,150,.4)')
      if(dawn)oval(-44,-55,26,26,'#fff4b8')
      else path([[-29,-99],[-42,-85,-33,-57,-7,-57],[-21,-25,-70,-36,-69,-68],[-68,-90,-47,-105,-29,-99]],'#fff0ae')
      for(let k=0;k<2;k++) {
        for(let i=0;i<9;i++){
          const x=-98+i*25+8*k, y=20+Math.floor(rand()*60)+k*32
          fill(x,y,25,110,k?'#242554':'#414276')
          for(let m=0;m<7;m++) {
            if(rand()>.5) fill(x+5+11*(m%2),y+8+Math.floor(m/2)*13,5,7,rand()>.4?'#f7c291':'#8183c3')
          }
        }
      }
      c.restore()
      box(-6,-123,12,243,0,'#7474a2',edge,2)
      box(-93,-14,186,12,0,'#8881ad',edge,2)
      box(-127,130,254,19,7,'#9281ae',edge,4)
      for (const j of [-1,1]) pose(0,0,0,j,1,()=>{
        path([[33,-150],[44,-80,69,-5,90,24],[67,68,71,130,63,152],[85,162,103,147,126,157],
          [124,-145]],fade(-141,155,'#615f9e','#444778','#36365f'),edge,3)
        line([[61,-139],[73,-31,106,18]],'#7676b2',4)
        line([[95,-134],[103,-21,112,11]],'#353762',5)
        line([[104,40],[93,98,88,149]],'#333660',5)
        box(82,21,46,15,7,'#dfa877',edge,3)
      })
      box(-141,-158,282,14,7,'#93759a',edge,4)
      for(const j of [-1,1]) oval(j*142,-151,11,11,'#e1b087',edge,3)
    }
    function plant(x,y,s) {
      pose(x,y,0,s,s,()=>{
        for(let i=-2;i<=2;i++) {
          const tx=i*14, ty=-58+Math.abs(i)*10
          line([[0,0],[tx,ty]],'#34405b',4)
          oval(tx,ty,12,24,i%2?'#719c91':'#508481',edge,2.5,i*.62)
          line([[tx*.72,ty+13],[tx,ty]],'#85bc9e',2)
        }
        path([[-30,-24],[30,-24],[24,9,17,11],[-17,11],[-24,11,-30,-24]],'#d38775',edge,3)
        box(-34,-31,68,13,5,'#f8ae80',edge,3)
        paw(0,-7,9,'#fdd19b')
      })
    }
    function shelf() {
      box(-142,67,284,18,6,'#c28982',edge,4)
      box(-112,85,22,30,4,trim,edge,3);box(90,85,22,30,4,trim,edge,3)
      plant(89,56,1.08)
      for(let i=0;i<4;i++){
        const h=[70,60,75,64][i]
        box(-55+i*19,66-h,19,h,3,['#7e92b5','#cf8286','#efb673','#68a19c'][i],edge,3)
        fill(-51+i*19,76-h,11,4,'#ffdeb0')
      }
      pose(-78,60,-.27,1,1,()=>box(-19,-71,24,74,3,'#b092b7',edge,3))
      pose(-56,-103,-.1,1,1,()=>{
        box(-62,-57,124,114,7,'#d3987f',edge,4)
        box(-51,-46,102,92,3,'#fddba9',edge,2)
        path([[-33,45],[-31,-23],[-12,-11],[12,-11],[31,-23],[33,45]],'#6f607e')
        for(const i of [-1,1]) oval(i*14,7,4,6,'#ffd979')
        line([[-6,17],[-3,21,0,17],[3,21,6,17]],'#fff2d3',2)
        sparkle(32,-28,7,'#ffc259')
      })
    }
    const spread = Math.max(0,Math.min(165,(width-980)*.21))
    if(width>510) {
      pose(-190-spread,204,0,1,1,windowScene)
      pose(589+spread,220,0,1,1,shelf)
    }
    // Warm string lights at the top of the room
    for(const j of [-1,1]) pose(200,0,0,j,1,()=>{
      const a = Math.max(122,width*.50)
      const count = Math.max(6,Math.floor(a/52))
      const points=[]
      for(let i=0;i<=count;i++){
        const q = i/count
        points.push([146+q*a,Math.min(-9,top-4)+Math.sin(q*Math.PI)*(76-Math.min(12,top/2))-17*q])
      }
      line(points,edge,3)
      points.forEach(([x,y],i)=>{
        line([[x,y],[x,y+10]],edge,3)
        glow(x,y+15,28,'rgba(255,192,99,.48)')
        oval(x,y+14,5,7,i%3?'#ffdb89':'#ffb497','#c47c61',1)
        oval(x-1,y+12,2,3,'#fff5bf')
      })
    })
    for(const j of [-1,1]) {
      const x=200+j*307
      pose(x,394,0,1,1,()=>{
        oval(0,121,103,21,'rgba(36,21,61,.35)')
        box(-70,80,21,42,6,'#7e5161',edge,4);box(49,80,21,42,6,'#7e5161',edge,4)
        box(-78,4,156,99,9,'#995e66',edge,4)
        box(-68,21,136,68,8,'#c58170',edge,3)
        line([[-58,29],[-31,29]],'#f4b287',3)
        oval(0,57,10,10,'#754250');oval(0,54,10,9,'#edba80',edge,2)
        box(-88,-10,176,24,7,'#e2a57f',edge,4)
        line([[-74,-3],[72,-3]],'#ffcb9e',3)
        if(j===-1) {
          glow(-2,-85,192,'rgba(255,186,90,.55)')
          oval(0,-19,38,10,'#ffd58b',edge,3)
          box(-6,-91,12,70,5,'#faac71',edge,3)
          oval(0,-95,20,22,'#fff5b5')
          line([[36,-87],[36,-52]],edge,2)
          oval(36,-51,4,5,'#ffd465',edge,2)
          path([[-35,-142],[-7,-149,35,-142],[58,-80],[10,-73,-57,-80]],
            fade(-144,-76,'#ffb360','#ffe693','#fff5be'),'#593949',3)
          for(const k of [-1,1])line([[k*16,-140],[k*25,-87]],'#ffcd7a',3)
          glow(0,-80,133,'rgba(255,210,108,.24)')
        } else {
          box(-65,-78,103,67,15,'#dd9293',edge,4)
          box(-56,-69,85,46,8,'#463653',edge,2)
          label(colors.clock,-13,-44,25,'#ffd4a4','bold')
          box(-37,-85,35,7,3,'#f7bab0',edge,2)
          oval(76,-32,14,12,'#867294',edge,3)
          box(40,-56,38,45,10,'#d0bbdc',edge,3)
          oval(59,-54,19,6,'#885462',edge,2)
          paw(60,-32,8,'#ac7d9f')
        }
      })
    }
    if (width>940) plant(-285-spread*.8,537,1.71)
    pose(490,615,.27,1,1,()=>{
      for(const i of [-1,1]){
        box(i*29-25,-41,50,86,23,'#b07b8e',edge,3)
        box(i*29-20,-36,40,74,20,'#e7a9a2',edge,2)
        box(i*29-26,-44,52,53,20,'#f6b9aa',edge,3)
        paw(i*29,-20,13,'#bd6a75')
      }
    })
  }

  function bed(p,chapter=0) {
    const {c, box, oval, line, fade, paw, dash, ink} = p
    const {quilt,thread}=nights[chapter]
    box(5,149,390,503,31,'rgba(35,22,65,.53)')
    box(9,130,382,508,23,'#995762',ink,4)
    box(13,135,374,500,21,fade(135,630,'#f4b580','#b96d58','#e39862'),ink,3)
    box(11,126,378,88,21,fade(126,188,'#ffdc9c','#f2ac72','#d28256'),ink,3.6)
    line([[27,136],[48,131,365,135]],'#ffe5ae',4)
    for (const i of [-1,1]) {
      const x=200+i*182
      line([[x,219],[x,603]],'#ffca85',3)
      box(x-13,118,26,92,11,'#bc7054',ink,3)
      box(x-11,123,22,79,10,'#efac73')
      line([[x-6,144],[x-6,181]],'#ffce95',3)
      oval(x,125,16,16,'#ce794f',ink,3.4)
      oval(x,122,14,12,'#ffbc73')
      oval(x-4,117,6,3,'#ffe3a1',null,0,-.35)
    }
    box(20,179,360,442,23,'#8a759b',ink,3)
    box(21,179,358,434,22,'#ede8ff',ink,3)
    box(25,185,350,420,18,quilt[0])
    c.save(); c.clip()
    for(let i=0;i<5;i++) for(let j=0;j<6;j++) {
      const x=25+70*i, y=185+70*j
      box(x,y,70,70,0,quilt[(i+j+1)%2])
      box(x+2,y+2,66,66,11,'rgba(234,250,255,.14)')
      if((i+j)%3!==1) p.pose(x+35,y+35,.35*((i+j)%2?1:-1),1,1,()=>{
        const tint='rgba(255,255,245,.37)'
        if(chapter===1) {
          for(const s of [-1,1])oval(5*s,-7,3.7,9,tint,null,0,.23*s)
          oval(0,5,12,9,tint)
        } else if(chapter===2) {
          oval(-3,0,11,7,tint)
          p.path([[6,0],[14,-7],[14,7]],tint)
        } else if(chapter===3) {
          p.sparkle(-3,1,14,tint);p.sparkle(9,-8,6,tint)
        } else paw(0,0,13,tint)
      })
    }
    dash([4,5])
    for(let i=0;i<7;i++){
      if(i<=5) line([[25+i*70,185],[25+i*70,605]],thread,1.15)
      line([[25,185+i*70],[375,185+i*70]],thread,1.15)
    }
    c.restore()
    box(4,609,392,37,15,'#ac5a4a',ink,3.5)
    box(5,607,390,32,14,fade(606,638,'#ffd998','#eb985e'),'#643948',2.5)
    line([[24,612],[376,612]],'#ffe7ac',3)
    for(const i of [-1,1]){
      oval(200+170*i,624,5,5,'#aa6353',ink,1.4)
      line([[200+168*i,626],[200+172*i,622]],'#f3c498',1)
      line([[200+i*103,622],[200+i*115,620,200+i*125,624],[200+i*138,626,200+i*146,621]],'#dc8758',1.8)
    }
    box(105,610,190,25,11,'#ffdf9f','#a95b49',1.7)
  }
  const api={room,bed}
  if(typeof module!=='undefined')module.exports=api
  else window.CatRoom=api
})()

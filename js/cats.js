;(function () {
  // Light, fur, shade, markings, sock, contour, features.
  const coats = {
    ginger:  ['#ffdb8d','#ffb353','#eb8045','#d86a31','#fff2d6','#713d34','#5b302e'],
    calico:  ['#fffef5','#fff5db','#f4cfae','#ee9741','#fff9e8','#593840','#462e38'],
    cream:   ['#fff8da','#ffe4aa','#eeb781','#df9e65','#fffae7','#784738','#603b35'],
    gray:    ['#e2e4f1','#aab6cf','#828fb2','#687299','#f7f5f6','#444061','#3b354e'],
    brown:   ['#f3c298','#c78968','#a06958','#804738','#ffe2b8','#522f37','#422933'],
    siamese: ['#fff8da','#f6dbb9','#d5ac91','#705051','#85605c','#573842','#352632'],
    black:   ['#77768c','#57566d','#39384f','#36374f','#fff4dc','#33283d','#241e2c'],
    tuxedo:  ['#504861','#3f394e','#272638','#292335','#fffbec','#2d2034','#291e30'],
    peach:   ['#ffe8ce','#f9b29b','#e28583','#ca727a','#fff4dc','#7b4550','#5d3544'],
    white:   ['#ffffff','#fffcf4','#e6ddeb','#cbc6dc','#fffdf6','#544260','#403043']
  }
  function rabbit(p,x,y,unit) {
    const {pose,box,oval,line,dash,path,fade}=p
    pose(x+unit/2,y+unit/2,0,unit/70,unit/70,()=>{
      const ink='#683754', ivory='#fff8e6'
      box(-31,-27,62,61,14,'rgba(68,34,68,.24)')
      box(-31,-30,62,61,14,'#ba5671',ink,2.6)
      box(-31,-31,62,58,14,fade(-31,27,'#ffa9b1','#f67e93'),ink,2.4)
      dash([3,3])
      box(-26,-26,52,48,10,null,'#fff0cd',1.5)
      dash([])
      for(const s of [-1,1]) {
        oval(9*s,-13,6.6,15,ivory,ink,2,s*.21)
        oval(9*s,-15,2.9,8.5,'#ffadab',null,0,s*.21)
      }
      oval(0,4,20,15.8,ivory,ink,2.1)
      for(const s of [-1,1]) {
        oval(s*8,3,1.9,2.7,ink)
        oval(s*12.5,8,3.5,2.1,'#ffb4af')
        line([[s*3.6,8],[s*1.6,10,0,7]],ink,1.6)
      }
      path([[-2.4,5],[2.4,5],[0,8]],'#ae5d61')
      // Clasp stitched to the corner of the cushion.
      line([[14,17],[14,7,26,7,26,17]],ink,6)
      line([[14,17],[14,7,26,7,26,17]],ivory,2.4)
      box(10,16,20,14,4,'#ffd45e',ink,2.2)
      oval(20,22,1.9,2.4,ink)
      line([[20,23],[20,25]],ink,1.9)
    })
  }
  function carton(p,w,h,front) {
    const {box,pose,fade,line}=p
    const vertical=h>w, wide=Math.max(w,h), edge='#713944'
    // Work along the long edge, rotating just the cardboard and arrow label.
    pose(w/2,h/2,vertical?-Math.PI/2:0,1,1,()=>{
      const l=-wide/2+3
      if(!front) {
        box(l,-28,wide-6,64,11,'rgba(76,41,84,.28)')
        box(l,-32,wide-6,64,10,fade(-32,32,'#fff1bc','#efac60'),edge,2.5)
        box(l+5,-26,wide-16,50,6,'#b97347',edge,1.7)
        return
      }
      box(l,17,wide-6,15,5,fade(17,32,'#ffd997','#eda459'),edge,2.4)
      for(const s of [-1,1]) {
        const x=s*(wide/2-18)
        line([[x-4,20],[x-4,28],[x,25],[x+4,28],[x+4,20]],'#fff0bb',2)
      }
    })
  }
  // Draw the labels above the target dashes, including on moving boxes.
  function badge(p,cat,x,y,unit) {
    const {box,pose,line}=p
    pose(x+cat.w*unit/2,y+cat.h*unit/2,cat.axis==='y'?-Math.PI/2:0,1,1,()=>{
      box(-23,9,46,22,9,'#197677','#533648',2.4)
      line([[-14,20],[14,20]],'#fffbd8',3.1)
      for(const s of [-1,1])line([[s*9,14],[s*15,20],[s*9,26]],'#fffbd8',3.1)
    })
  }
  function drawCat(p, cat, x, y, unit, t, active, n) {
    if(cat.axis==='fixed')return rabbit(p,x,y,unit)
    if(cat.axis){
      const w=cat.w*unit,h=cat.h*unit
      p.pose(x,y,0,1,1,()=>{
        carton(p,w,h,false)
        // Inset the cat inside the box, leaving room for the direction label.
        p.pose(w/2-(h>w?4:0),h/2-(w>h?4:0),0,(w-12)/w,(h-12)/h,()=>{
          drawCat(p,{skin:cat.skin,w:cat.w,h:cat.h},-w/2,-h/2,unit,t,active,0)
        })
        carton(p,w,h,true)
      })
      return
    }
    const {c, path, oval, pose, fade, line, label} = p
    const skin = cat.skin
    const [light, fur, shade, patch, sock, edge, face] = coats[skin]
    const big = cat.w === 2 && cat.h === 2
    const square = cat.w === cat.h, tall = cat.h > cat.w
    const tuxedo = skin === 'tuxedo'
    const dark = skin === 'black' || tuxedo, masked = skin === 'siamese'
    const calico = skin === 'calico', plain = skin === 'white'
    const pen = big ? 2.15 : 3.05
    const b = unit * Math.min(cat.w,cat.h) / 100
    const w = cat.w*unit/b, h = cat.h*unit/b
    const phase = t * 2.1 + n * 2.81
    const breathe = Math.sin(phase)
    const tailColor = masked ? patch : fur
    function tail(points, size, tip) {
      line(points, edge, size+pen*2)
      line(points, tailColor, size)
      const k = points[points.length-1]
      const tx=k[k.length-2], ty=k[k.length-1]
      if (tip) oval(tx,ty,size*.5,size*.5,tip)
    }
    function foot(x1,y1,s,angle,up) {
      pose(x1,y1,angle,s,s,()=>{
        oval(0,0,11,8.5,sock,edge,pen/s)
        if (up) {
          oval(0,1.5,4.8,3.2,'#f89394')
          for (let k=-1;k<=1;k++) oval(k*5,-3+Math.abs(k),1.7,1.9,'#f89394')
        } else {
          for (const i of [-1,1]) line([[i*3,8],[i*3,5.5]],edge,1.4)
        }
      })
    }
    function head(hx,hy,s,a) {
      pose(hx,hy,a,s,s,()=>{
        const outline = pen / s
        for (const i of [-1,1]) {
          const ear = masked ? patch : calico ? (i<0 ? patch : '#4d4352') : fur
          pose(i*22,-12, active ? i*.08 : 0,i,1,()=>{
            path([[-14,-2],[-7,-10,4,-20,8,-17],[12,-13,13,2,11,10]],ear,edge,outline)
            path([[-5,-3],[1,-10,6,-13,6,-11],[8,-6,8,-2,7,1]],'#f88e8d')
          })
        }
        const shape=[[-31,-11],[-23,-20,-13,-21,0,-21],[15,-21,25,-18,31,-10],
          [39,-1,40,15,30,21],[18,30,-19,30,-30,21],[-40,15,-39,-2,-31,-11]]
        path(shape,fade(-22,27,light,fur,fur,shade))
        c.save(); c.clip()
        if (calico) {
          oval(-24,-12,23,23,patch,null,0,-.3)
          oval(23,-15,19,19,'#554755')
        } else if (masked) {
          path([[-38,-11],[-22,-25,0,-14],[20,-24,38,-12],[33,26,-30,30,-38,-11]],'#977066')
          oval(0,2,24,19,'#785757')
        } else if (tuxedo) {
          path([[-36,24],[-7,18,-6,-13,0,-14],[7,-13,6,17,37,23],[33,35,-32,35]],sock)
        } else if (!plain) {
          for (const j of [-1,0,1]) oval(j*10,-19+Math.abs(j),2.8,j ? 7 : 10,patch,null,0,j*.27)
          for (const j of [-1,1]) {
            oval(j*35,4,7,2.1,patch,null,0,-j*.24)
            oval(j*34,11,6,1.8,patch,null,0,j*.14)
          }
        }
        if (!masked) {
          if (tuxedo) oval(0,19,22,10,sock)
          else if (dark || skin==='gray') path([[-28,29],[-29,14,-11,11,0,1],[9,12,25,12,29,29]],sock)
          else oval(0,19,19,11,'rgba(255,250,229,.82)')
        }
        c.restore()
        line([[-13,-20],[0,-22,13,-20]],edge,outline)
        line([[31,-10],...shape.slice(3)],edge,outline)
        const eyes = dark || masked ? '#fff0c8' : face
        for (const j of [-1,1]) {
          oval(j*22,12,6.1,3.2,dark || masked ? '#e68788':'#ffafa0',null,0,j*.08)
          if (active) {
            oval(j*14,4,4.2,5.9,eyes)
            oval(j*14-1,2,1.4,1.7,dark||masked?face:'#fff')
          } else {
            line([[j*20,3],[j*15,9,j*9,4]],eyes,3)
          }
          for (let i=0;i<2;i++) line([[j*29,9+i*4],[j*40,7+i*8]],tuxedo?'#ecdcc9':edge,1.5)
          line([[0,12],[j*2,17,j*6,13]],masked ? '#fff5df':face,1.9)
        }
        path([[-3,9],[0,7,3,9],[0,14,-3,9]],masked?'#ffb3ac':'#975350',masked?'#48303a':face,1)
        if (active) oval(0,15,2.6,2.5,'#f68a86',face,1.1)
      })
    }
    function curled() {
      const a = [[9,44],[10,17,28,6,55,6],[80,6,96,23,96,53],
        [98,82,79,94,51,94],[14,94,5,75,9,44]]
      path(a,fade(6,94,light,fur,fur,shade),edge,pen)
      c.save(); c.clip()
      if (calico) {
        oval(82,22,22,23,patch); oval(76,62,18,19,'#574654')
      } else if (!plain && !masked) {
        for (let j=0;j<3;j++) oval(54+j*12,10+j*1.4,3.6,12-j,patch,null,0,.12+j*.2)
        for (let j=0;j<3;j++) oval(94,36+j*12,10-j,3.2,patch,null,0,(j-1)*-.3)
      }
      line([[22,23],[30,12,45,12]],'rgba(255,255,255,.38)',3.3)
      c.restore()
      line([[64,58],[65,46,76,41,82,44]],edge,pen*.7)
      tail([[84,59],[88,82,57,90,35,80]],14,masked?null:sock)
      if (!plain && !masked) {
        line([[72,71],[78,77,79,83]],patch,4.6)
        line([[60,75],[63,80,63,87]],patch,4.8)
      }
      head(36,45-breathe,.83,-.18)
      foot(22,69,.83,-.28); foot(45,68,.9,.13)
      foot(69,64,.97,-.9,true)
    }
    function loaf() {
      const short = tall ? h : w
      const fill = fade(5,tall?h:95,light,fur,fur,shade)
      if (tall) {
        path([[9,54],[6,17,21,6,50,6],[79,4,94,21,92,58],
          [90,h-69],[99,h-18,84,h-8,51,h-8],[18,h-7,7,h-24,9,h-56]],fill,edge,pen)
        if (calico) { oval(33,59,22,26,patch); oval(68,h-79,19,25,'#594659') }
        else if (!masked && !plain) {
          for (let j=0;j<short/25-4;j++) {
            const k=58+j*22
            for (const i of [-1,1]) oval(50+i*32,k,8,4,patch,null,0,-i*.22)
          }
        }
        tail([[72,36],[95,1,27,3,29,31],[31,43,46,46,52,38]],14,masked?null:sock)
        line([[17,68],[14,82,17,97]],'rgba(255,255,255,.38)',4)
        head(50,h-53,1.06,-.07)
        foot(29,h-20,1.38,-.18); foot(71,h-20,1.38,.18)
      } else {
        const shape = [[43,10],[w-88,14,w-29,-5,w-13,27],[w+3,58,w-5,87,w-45,89],
          [54,91],[18,95,6,76,10,46],[12,24,19,13,43,10]]
        path(shape,fill,edge,pen)
        c.save(); c.clip()
        if (calico) {
          oval(w-42,13,31,28,'#514454',null,0,.3)
          oval(91,17,23,30,patch,null,0,.28)
          if (w>200) oval(141,41,18,30,'#514454')
        } else if (!masked && !plain) {
          for (let j=0;j<(w-99)/19;j++) oval(78+j*19,14,5.2,19-j%3*4,patch,null,0,.2)
        }
        line([[w-31,21],[w-20,26,w-19,37]],'rgba(255,255,255,.38)',4)
        c.restore()
        line([[w-79,68],[w-81,48,w-58,42,w-49,53]],edge,pen*.8)
        tail([[w-19,51],[w-7,88,w-67,91,w-90,79]],16,calico?'#524454':sock)
        if (!masked && !plain) {
          for (let k=0;k<3;k++) line([[w-30-k*12,68+k*2],[w-24-k*12,74+k*2,w-24-k*12,79+k*2]],patch,5)
        }
        head(49,47,1.1,.04)
        foot(27,80,1.26,-.05); foot(78,78,1.3,.09)
      }
    }
    const mirror = skin==='cream'||skin==='black'||skin==='gray'||skin==='calico'
    pose(x+unit*cat.w/2,y+unit*cat.h/2,0,b*(mirror?-1:1),b,()=>{
      c.translate(-w/2,-h/2)
      // Contact shadow, stretching and shrinking as the cat is lifted.
      const off=active?8:2
      p.box(6,12+off,w-12,h-15,Math.min(39,w*.4,h*.4),'rgba(63,59,113,.22)')
      pose(w/2,h*.9,0,1+(.004*breathe),1+.009*breathe,()=>{
        c.translate(-w/2,-h*.9)
        if (square) curled(); else loaf()
      })
    })
    if (!active && (big || n%4===1)) {
      const r = unit/70, zx = x+unit*cat.w-16*r, zy = y+r*(17+breathe*2)
      pose(zx,zy,.17,r,r,()=>{
        label('z',-7,5,15,'#65547c','bold','#fff4dc',3)
        label('Z',3,-5,17,'#65547c','bold','#fff4dc',3)
      })
    }
  }
  drawCat.badge=badge
  if (typeof module !== 'undefined') module.exports = drawCat
  else window.CatDraw = drawCat
})()

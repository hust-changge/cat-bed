;(function () {
  const native = typeof module !== 'undefined'
  const puzzle = native ? require('./puzzle') : window.CatPuzzle
  const paint = native ? require('./paint') : window.CatPaint
  const drawCat = native ? require('./cats') : window.CatDraw
  const scene = native ? require('./room') : window.CatRoom
  const ui = native ? require('./ui') : window.CatUI
  const {levels,chapters,chapterSize,range,hint,solved} = puzzle
  const clamp = (x,a,b) => Math.max(a,Math.min(b,x))
  const unit=70, bx=25, by=185
  const inside = (x,y,r) => x>=r.x && x<r.x+r.w && y>=r.y && y<r.y+r.h
  const clone = a => a.map(c=>Object.assign({},c))
  function game(env) {
    const saved=env.load() || {}
    const canvas=env.canvas, ctx=canvas.getContext('2d')
    const state={ levels,chapters,chapterSize,count:levels.length,
      best: Array.isArray(saved.best)?saved.best.slice(0,levels.length):[],
      down:null, sound:saved.sound!==false, modal:null }
    let p, level, cats, history, drag, swipe, move, tip, chosen, wonAt, textUntil, buttons=[]
    let tile, scale, dx, dy, ratio, staticLayer, view
    let hidden=false, scheduled=false, last=0
    function save() {
      env.save({ index:state.index,best:state.best,sound:state.sound })
    }
    function play(id) { if (state.sound) env.play(id) }
    function say(str,ms) { state.message=str; textUntil=Date.now()+ms }
    function cancel() { drag=null;swipe=null;state.down=null }
    function turnPage(page) {
      if(page<0 || page>=chapters.length)return
      const first=page*chapterSize
      if(page===state.chapter) {state.focus=state.index;return}
      // Focus the first unfinished puzzle without changing the current game.
      state.focus=first
      for(let i=first;i<first+chapterSize;i++){
        if(!state.best[i]){state.focus=i;break}
      }
    }
    function keypress(key,reverse) {
      if(drag || swipe || state.down) return false
      if(key==='Escape') {state.modal=null;chosen=-1;tip=null;say('',0)}
      else if(state.modal) {
        if(state.modal==='help'&&key==='Enter') action('ok')
        else if(state.modal==='levels'&&key==='Enter') action('lv'+state.focus)
        else if(state.modal==='levels'&&(key==='PageDown'||key==='PageUp')) {
          turnPage(Math.floor(state.focus/chapterSize)+(key==='PageDown'?1:-1))
        }
        else if(state.modal==='levels'&&key.startsWith('Arrow')) {
          const delta={ArrowUp:-4,ArrowDown:4,ArrowLeft:-1,ArrowRight:1}[key]
          state.focus=clamp(state.focus+delta,0,state.count-1)
        }
        else return false
      } else if(state.won) {
        if(key==='Enter') action(state.index===state.count-1?'levels':'next')
        else if(key==='l') action('levels')
        else if(key==='m') action('sound')
        else if(key==='r') action('again')
        else return false
      } else if(key===' '){
        do {
          chosen=chosen<0?(reverse?cats.length-1:0):(chosen+cats.length+(reverse?-1:1))%cats.length
        } while(cats[chosen].axis==='fixed')
        tip=null
        say('方向键移动，空格换猫咪',1800)
      } else if(key.startsWith('Arrow') && chosen>=0) {
        const i=chosen,c=cats[i],r=range(cats,i)
        const x=clamp(c.x+(key==='ArrowRight'?1:key==='ArrowLeft'?-1:0),r.minX,r.maxX)
        const y=clamp(c.y+(key==='ArrowDown'?1:key==='ArrowUp'?-1:0),r.minY,r.maxY)
        if(x!==c.x || y!==c.y) {commit(i,x,y); if(!state.won)chosen=i}
        else say('这个方向过不去哦',1300)
      } else {
        const id={r:'reset',z:'undo',h:'hint',l:'levels',m:'sound'}[key]
        if(!id)return false
        action(id)
      }
      render()
      return true
    }
    function load(n) {
      const previousChapter=state.chapter
      state.chapter=Math.floor(n/chapterSize)
      state.index=n; level=levels[n]; cats=clone(level.cats); history=[]
      state.name=level.name; state.par=level.par
      state.steps=0; state.won=false; state.modal=null
      move=null; tip=null; chosen=-1; cancel()
      say('',0)
      if(view && previousChapter!==state.chapter) cacheBackground()
    }
    load(Number.isInteger(saved.index) && levels[saved.index] ? saved.index : 0)
    function drawBackground(brush) {
      scene.room(brush, -dx/scale-1,-dy/scale-1,view.w/scale+2,view.h/scale+2,state.chapter)
      scene.bed(brush,state.chapter)
    }
    function transform(c) {
      c.scale(ratio,ratio); c.translate(dx,dy); c.scale(scale,scale)
    }
    function resize(size) {
      cancel()
      const {w,h,top,bottom}=size
      if(w<=0||h<=top+bottom)return
      view=size
      ratio=clamp(view.ratio||1,1,Math.min(3,Math.sqrt(4800000/(w*h))))
      scale=Math.min(w/400,(h-top-bottom)/750)
      dx=(w-400*scale)/2; dy=top+(h-top-bottom-750*scale)/2
      tile=unit*scale
      canvas.width=Math.round(w*ratio); canvas.height=Math.round(h*ratio)
      p=paint(ctx,env.font)
      cacheBackground()
      render()
    }
    function cacheBackground() {
      staticLayer=null
      try {
        const layer=env.layer()
        layer.width=canvas.width;layer.height=canvas.height
        const bg=layer.getContext('2d')
        transform(bg)
        drawBackground(paint(bg,env.font))
        staticLayer=layer
      } catch (_) { staticLayer=null }
    }
    function add(id,x,y,w,h) { buttons.push({id,x,y,w,h}) }
    function buttonAt(x,y) { const b=buttons.find(a=>inside(x,y,a)); return b ? b.id : null }
    function catAt(x,y) { return cats.findIndex(a=>inside((x-bx)/unit,(y-by)/unit,a)) }
    function drawPiece(i,now,t,badges) {
      const cat=cats[i]
      const active=drag && drag.i===i
      let x=cat.x,y=cat.y
      if(active) {
        x=drag.x; y=drag.y
      } else if(move && move.i===i) {
        const k=clamp((now-move.start)/150,0,1)
        const blend=(1-k)*(1-k)*(1-k)
        x+=(move.x-x)*blend; y+=(move.y-y)*blend
        if(k>=1) move=null
      }
      if(active || chosen===i) {
        const r=range(cats,i)
        for(let j=r.minX;j<=r.maxX;j++) if(j!==cat.x) {
          const col=j<cat.x?j:j+cat.w-1
          p.box(bx+col*unit+3,by+cat.y*unit+3,unit-6,cat.h*unit-6,12,'rgba(148,255,206,.42)','#4c9a8d',1.8)
        }
        for(let j=r.minY;j<=r.maxY;j++) if(j!==cat.y) {
          const row=j<cat.y?j:j+cat.h-1
          p.box(bx+cat.x*unit+3,by+row*unit+3,cat.w*unit-6,unit-6,12,'rgba(148,255,206,.42)','#4c9a8d',1.8)
        }
        p.box(bx+x*unit+1,by+y*unit+1,cat.w*unit-2,cat.h*unit-2,18,'rgba(255,242,185,.36)','#fff4bd',3)
      }
      const left=bx+x*unit,top=by+y*unit-(active?4:0)
      drawCat(p,cat,left,top,unit,t,active||chosen===i,i)
      if(cat.axis==='x'||cat.axis==='y')badges.push({left,top,cat})
    }
    function coveredArea() {
      const g=level.goal
      const overlap=(a,b,w,h)=>Math.max(0,Math.min(a+w,b+h)-Math.max(a,b))
      return cats.reduce((n,c)=>n+overlap(c.x,g.x,c.w,g.w)*overlap(c.y,g.y,c.h,g.h),0)
    }
    function victory(now) {
      const dt=env.still?2500:now-wonAt
      const g=level.goal
      const cx=bx+(g.x+g.w/2)*unit,cy=by+(g.y+g.h/2)*unit
      if(dt>=800) {
        const k=Math.min(1,(dt-800)/400)
        const jump=1-Math.pow(1-k,3)
        const tall=g.w<g.h
        const x=cx+(tall?0:35)+(1-jump)*80
        const y=cy+(tall?33:1)+Math.sin(k*Math.PI)*-56
        const s=60*jump
        if(s>2) drawCat(p,{skin:'ginger',w:1,h:1},x-s/2,y-s/2,s,env.still?0:now/1000,false,0)
      }
      if(dt<1400) {
        const k=dt/1400
        for(let i=0;i<19;i++){
          const a=i*2.39, r=(i%3)*22+35+k*84
          p.sparkle(cx+Math.cos(a)*r,cy+Math.sin(a)*r+k*k*50,(1-k)*(i%2?10:16),i%2?'#fffcef':'#ffd54b')
        }
      }
    }
    function render() {
      // An embedded page can receive its first frame before it has a layout.
      if(!p)return
      const now=Date.now(), t=env.still?0:now/1000
      if(now>textUntil) state.message=''
      if(state.won) {
        state.message=now-wonAt<1350?'终于能睡了！ '+state.steps+' 步过关':
          (state.steps===level.par?'最佳步数！':'晚安！')+' 它又爬上来了…'
        if(now-wonAt>=1350 && state.best.filter(Boolean).length===state.count)
          state.message='全部通关！今晚一起睡吧'
      }
      buttons=[]
      if(staticLayer) {
        try { ctx.drawImage(staticLayer,0,0) } catch (_) { staticLayer=null }
      }
      ctx.save()
      transform(ctx)
      if(!staticLayer)drawBackground(p)
      ui.top(p,state,add)
      ui.target(p,level.goal,t,state.won)
      const lifted=drag ? drag.i : chosen, badges=[]
      for(let i=0;i<cats.length;i++) if(i!==lifted)drawPiece(i,now,t,badges)
      if(lifted>=0)drawPiece(lifted,now,t,badges)
      if(!state.won && (drag || chosen>=0 || coveredArea()>=level.goal.w*level.goal.h/2))
        ui.outline(p,level.goal)
      for(const b of badges)drawCat.badge(p,b.cat,b.left,b.top,unit)
      if(tip) ui.arrow(p,cats[tip.i],tip,t)
      if(state.won) victory(now)
      ui.bottom(p,state,add)
      if(state.modal) {
        buttons=[]
        ui.modal(p,state,add)
      }
      ctx.restore()
    }
    function win() {
      state.won=true; wonAt=Date.now()
      const n=state.index
      state.best[n]=Math.min(state.best[n]||Infinity,state.steps)
      play('win');save()
    }
    function commit(i,x,y,sx,sy) {
      const c=cats[i]
      history.push({i,x:c.x,y:c.y})
      move={i,x:sx==null?c.x:sx,y:sy==null?c.y:sy,start:Date.now()}
      c.x=x; c.y=y; tip=null; chosen=-1
      state.steps=history.length
      say('',0)
      if(solved(cats,level.goal)) win()
      else play('drop')
    }
    function action(id) {
      state.down=null
      if(!id)return
      if(id==='sound') {state.sound=!state.sound;save()}
      if(id==='help'||id==='levels') {state.modal=id;state.focus=state.index}
      if(id==='close'||id==='ok') state.modal=null
      if(id==='reset'||id==='again')load(state.index)
      if(id==='next') {load(state.index+1);save()}
      if(id.startsWith('page'))turnPage(+id.slice(4))
      if(id.startsWith('lv')) {load(+id.slice(2));save()}
      if(id==='undo' && !state.won) {
        if(!history.length) {say('还没有挪过猫咪哦',1450);return}
        const b=history.pop(), cat=cats[b.i]
        move={i:b.i,x:cat.x,y:cat.y,start:Date.now()}
        cat.x=b.x; cat.y=b.y; state.steps=history.length
        tip=null;chosen=-1;say('',0)
      }
      if(id==='hint'&&!state.won) {
        chosen=-1
        tip=hint(cats,level.goal)
        if(tip){
          const c=cats[tip.i]
          const x=tip.x-c.x, y=tip.y-c.y
          say('把这只猫向'+(x?x>0?'右':'左':y>0?'下':'上')+'挪 '+Math.abs(x||y)+' 格',3500)
        } else say('先点撤回，回到上一步吧',3000)
      }
      play(id==='hint'?'hint':'drop')
    }
    function down(px,py) {
      if (drag||swipe||state.down)return
      const x=(px-dx)/scale, y=(py-dy)/scale
      const id=buttonAt(x,y)
      if(state.modal==='levels'&&x>=23&&x<=377&&y>190&&y<610)swipe={x,y}
      if(id) state.down=id
      else if(state.modal) {
        const top=ui.modalTop(state.modal)
        if(x<23||x>377||y<top||y>750-top) state.down='outside'
      } else if(!state.won) {
        const i=catAt(x,y)
        if(i>=0) {
          const c=cats[i]
          if(c.axis==='fixed'){
            chosen=-1;tip=null
            say('兔子抱枕固定在床上啦',2000)
            render()
            return
          }
          drag={i,startX:px,startY:py,x:c.x,y:c.y,range:range(cats,i),axis:null}
          tip=null;chosen=-1;move=null;say('',0)
          play('pick')
        } else if(chosen>=0) {
          const cat=cats[chosen], r=range(cats,chosen)
          const col=Math.floor((x-bx)/unit), row=Math.floor((y-by)/unit)
          if(row>=cat.y&&row<cat.y+cat.h&&col>=r.minX&&col<r.maxX+cat.w)
            commit(chosen,col<cat.x?col:col-cat.w+1,cat.y)
          else if(col>=cat.x&&col<cat.x+cat.w&&row>=r.minY&&row<r.maxY+cat.h)
            commit(chosen,cat.x,row<cat.y?row:row-cat.h+1)
          else chosen=-1
        }
      }
      render()
    }
    function slide(px,py) {
      if(!drag)return
      const c=cats[drag.i], r=drag.range
      const x=(px-drag.startX)/tile,y=(py-drag.startY)/tile
      if(!drag.axis && Math.max(Math.abs(x),Math.abs(y))>.1) {
        drag.axis=Math.abs(x)>Math.abs(y)?'x':'y'
      }
      if(drag.axis==='x')drag.x=clamp(c.x+x,r.minX,r.maxX)
      if(drag.axis==='y')drag.y=clamp(c.y+y,r.minY,r.maxY)
    }
    function up(px,py) {
      if(swipe) {
        const mx=(px-dx)/scale-swipe.x, my=(py-dy)/scale-swipe.y
        swipe=null
        if(Math.abs(mx)>45 && Math.abs(mx)>Math.abs(my)*1.3){
          state.down=null
          turnPage(Math.floor(state.focus/chapterSize)+(mx<0?1:-1))
          render()
          return
        }
      }
      if(drag) {
        slide(px,py)
        const {i,axis,x,y,range:r}=drag, c=cats[i]
        drag=null
        const snap=(v,orig)=>Math.sign(v-orig)*Math.floor(Math.abs(v-orig)+.61)+orig
        const nx=snap(x,c.x), ny=snap(y,c.y)
        if(nx!==c.x||ny!==c.y)commit(i,nx,ny,x,y)
        else {
          move={i,x,y,start:Date.now()}
          const stuck=r.minX===r.maxX && r.minY===r.maxY
          chosen=stuck?-1:i
          if(stuck)say('挤住啦，先挪别的猫吧',1600)
          else if(c.axis)say(c.axis==='x'?'这只纸箱只能左右滑':'这只纸箱只能上下滑',1800)
          else if(axis)say('朝亮起的空位拖动试试',1600)
          else say('拖动我，或点亮起的空位',1800)
        }
      } else if(state.down) {
        const b=buttonAt((px-dx)/scale,(py-dy)/scale)
        if(state.down==='outside')action('close')
        else if(b===state.down)action(b)
        state.down=null
      }
      render()
    }
    function cursor(px,py) {
      const x=(px-dx)/scale,y=(py-dy)/scale
      if(drag)return 'grabbing'
      if(buttonAt(x,y))return 'pointer'
      if(!state.modal&&!state.won){
        const i=catAt(x,y)
        if(i>=0)return cats[i].axis==='fixed'?'not-allowed':'grab'
      }
      return 'default'
    }
    function frame() {
      scheduled=false
      if(hidden)return
      const now=Date.now()
      const fps=drag||move||(state.won&&now-wonAt<1500)?60:24
      if(now-last>=1000/fps-1){render();last=now}
      schedule()
    }
    function schedule(){if(!scheduled&&!hidden){scheduled=true;env.frame(frame)}}
    function pause(value) { hidden=value;cancel();if(!value)schedule() }
    resize(env.size())
    schedule()
    return {down,slide,up,cancel,cursor,resize,pause,keypress,redraw:render}
  }
  if(native)module.exports=game
  else window.CatGame=game
})()

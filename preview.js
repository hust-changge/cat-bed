;(function () {
  const canvas = document.querySelector('canvas')
  const key = 'catbed_progress_v1'
  const start = Number(canvas.getAttribute('data-start'))-1
  const shareBar = canvas.hasAttribute('data-share-bar')
  const sound = {}
  function size() {
    const css = getComputedStyle(document.documentElement)
    const inset = name => parseFloat(css.getPropertyValue(name)) || 0
    const w=canvas.clientWidth, h=canvas.clientHeight
    // The RunJS preview places a 42px toolbar 12px above the viewport edge.
    const footer=shareBar && w<1000 ? 54 : 0
    return {w,h,top:inset('--top'),bottom:Math.max(inset('--bottom'),footer),
      ratio:window.devicePixelRatio||1}
  }
  const game = window.CatGame({
    canvas,size,font:canvas.hasAttribute('data-system-font')?'':'SleepTitle, "PingFang SC", sans-serif',
    still:window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches,
    layer:()=>document.createElement('canvas'),
    frame:fn=>requestAnimationFrame(fn),
    load(){
      try {
        const saved=JSON.parse(localStorage.getItem(key))
        if(saved)return saved
      } catch(_) {}
      return {index:start}
    },
    save(data){try{localStorage.setItem(key,JSON.stringify(data))}catch(_){}},
    play(id) {
      try {
        if(!sound[id]) sound[id]=new Audio(window.CatAudio ? window.CatAudio[id] : 'assets/'+id+'.wav')
        const s=sound[id];s.volume=.55;s.currentTime=0
        const result=s.play()
        if(result)result.catch(()=>{})
      } catch (_) { /* If audio is unavailable the puzzle is still playable. */ }
    }
  })
  if(document.fonts && document.fonts.load)
    document.fonts.load('40px SleepTitle').then(game.redraw).catch(()=>{})
  let finger=null
  function cancel(){finger=null;game.cancel()}
  if(window.PointerEvent) {
    canvas.addEventListener('pointerdown',e=>{
      if(e.button!==0||finger!==null)return
      finger=e.pointerId
      try { canvas.setPointerCapture(finger) } catch (_) {}
      game.down(e.clientX,e.clientY)
      if(e.pointerType==='mouse')canvas.style.cursor=game.cursor(e.clientX,e.clientY)
    })
    window.addEventListener('pointermove',e=>{
      if(finger===e.pointerId)game.slide(e.clientX,e.clientY)
      if(e.pointerType==='mouse')canvas.style.cursor=game.cursor(e.clientX,e.clientY)
    })
    window.addEventListener('pointerup',e=>{
      if(finger!==e.pointerId)return
      finger=null;game.up(e.clientX,e.clientY)
      if(e.pointerType==='mouse')canvas.style.cursor=game.cursor(e.clientX,e.clientY)
    })
    const release=e=>{if(e.pointerId===finger)cancel()}
    window.addEventListener('pointercancel',release)
    canvas.addEventListener('lostpointercapture',release)
  } else {
    // Older embedded browsers expose TouchEvent only.
    function touch(action) {
      return e=>{
        if(e.cancelable)e.preventDefault()
        if(action==='down' && finger!==null)return
        for(let i=0;i<e.changedTouches.length;i++){
          const t=e.changedTouches[i]
          if(action==='down')finger=t.identifier
          if(t.identifier!==finger)continue
          if(action==='up')finger=null
          game[action](t.clientX,t.clientY)
          break
        }
      }
    }
    canvas.addEventListener('touchstart',touch('down'),{passive:false})
    canvas.addEventListener('touchmove',touch('slide'),{passive:false})
    canvas.addEventListener('touchend',touch('up'),{passive:false})
    canvas.addEventListener('touchcancel',cancel)
  }
  canvas.addEventListener('contextmenu',e=>e.preventDefault())
  window.addEventListener('blur',cancel)
  window.addEventListener('keydown',e=>{
    if(!e.metaKey&&!e.ctrlKey&&!e.altKey&&game.keypress(e.key,e.shiftKey)) e.preventDefault()
  })
  function layout(){cancel();game.resize(size())}
  window.addEventListener('resize',layout)
  window.addEventListener('pageshow',e=>{if(e.persisted){game.pause(false);layout()}})
  document.addEventListener('visibilitychange',()=>{cancel();game.pause(document.hidden)})
})()

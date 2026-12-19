// WeChat Mini Game bootstrap. The first canvas is the onscreen canvas.
const canvas = wx.createCanvas()
const start = require('./js/gameplay')
const storageKey = 'catbed_progress_v1'
const audio = {}
let font = ''
try { if (wx.loadFont) font = wx.loadFont('assets/title.ttf') || '' } catch (_) {}
function size() {
  const info = wx.getWindowInfo ? wx.getWindowInfo() : wx.getSystemInfoSync()
  const w = info.windowWidth, h = info.windowHeight
  const safe = info.safeArea || { top: 0, bottom: h }
  let capsule
  try { capsule = wx.getMenuButtonBoundingClientRect() } catch (_) {}
  return { w, h, ratio: info.pixelRatio, top: Math.max(safe.top || 0, capsule && capsule.bottom ? capsule.bottom + 3 : 0),
    bottom: Math.max(0, h - (safe.bottom || h)) }
}
const game = start({
  canvas, font, size, layer: () => wx.createCanvas(),
  frame: fn => requestAnimationFrame(fn),
  load() { try { return wx.getStorageSync(storageKey) } catch (_) { return null } },
  save(data) { try { wx.setStorageSync(storageKey, data) } catch (_) {} },
  play(id) {
    if (!wx.createInnerAudioContext) return
    try {
      if (!audio[id]) {
        const sound = wx.createInnerAudioContext()
        sound.src = 'assets/' + id + '.wav'
        sound.volume = 0.55
        audio[id] = sound
      } else audio[id].stop()
      audio[id].play()
    } catch (_) {}
  }
})
let finger = null
function touchEvent(action, event) {
  const touches = event.changedTouches || event.touches
  for (let i=0; i<touches.length; i++) {
    const t=touches[i]
    if(action==='down' && finger===null) finger=t.identifier
    if(t.identifier!==finger) continue
    game[action](t.clientX, t.clientY)
    if(action==='up') finger=null
    break
  }
}
wx.onTouchStart(e=>touchEvent('down',e))
wx.onTouchMove(e=>touchEvent('slide',e))
wx.onTouchEnd(e=>touchEvent('up',e))
wx.onTouchCancel(()=>{finger=null;game.cancel()})
wx.onHide(()=>{finger=null;game.pause(true);Object.keys(audio).forEach(k=>audio[k].stop())})
wx.onShow(()=>{game.pause(false);game.resize(size())})
if(wx.onWindowResize) wx.onWindowResize(()=>game.resize(size()))

// Small, portable drawing primitives. Coordinates are in design pixels.
;(function () {
  function paint(c, displayFont) {
    const ink = '#412d45'
    c.lineCap = c.lineJoin = 'round'
    function finish(fill, stroke, size) {
      if (fill) { c.fillStyle = fill; c.fill() }
      if (stroke) { c.strokeStyle = stroke; c.lineWidth = size || 1; c.stroke() }
    }
    function path(points, fill, stroke, size, close) {
      c.beginPath()
      c.moveTo(points[0][0], points[0][1])
      for (let i = 1; i < points.length; i++) {
        const p = points[i]
        if (p.length === 2) c.lineTo(p[0], p[1])
        else if (p.length === 4) c.quadraticCurveTo(p[0], p[1], p[2], p[3])
        else c.bezierCurveTo(p[0], p[1], p[2], p[3], p[4], p[5])
      }
      if (close || fill) c.closePath()
      finish(fill, stroke, size)
    }
    function line(points, stroke, size) { path(points, null, stroke, size) }
    function box(x, y, w, h, r, fill, edge, pen) {
      r = Math.min(r, w / 2, h / 2)
      c.beginPath()
      c.moveTo(x + r, y)
      c.lineTo(x + w - r, y); c.arcTo(x + w, y, x + w, y + r, r)
      c.lineTo(x + w, y + h - r); c.arcTo(x + w, y + h, x + w - r, y + h, r)
      c.lineTo(x + r, y + h); c.arcTo(x, y + h, x, y + h - r, r)
      c.lineTo(x, y + r); c.arcTo(x, y, x + r, y, r)
      c.closePath()
      finish(fill, edge, pen)
    }
    function oval(x, y, rx, ry, fill, stroke, pen, angle) {
      if (rx <= 0 || ry <= 0) return
      c.beginPath()
      if (c.ellipse) c.ellipse(x, y, rx, ry, angle || 0, 0, Math.PI * 2)
      else {
        c.save(); c.translate(x, y); if (angle) c.rotate(angle)
        c.scale(rx, ry); c.arc(0, 0, 1, 0, 2 * Math.PI); c.restore()
      }
      finish(fill, stroke, pen)
    }
    function pose(x, y, angle, sx, sy, draw) {
      c.save(); c.translate(x, y)
      if (angle) c.rotate(angle)
      c.scale(sx, sy)
      draw()
      c.restore()
    }
    function fade(y, end, ...tones) {
      const g = c.createLinearGradient(0, y, 0, end)
      tones.forEach((tone, i) => g.addColorStop(i / (tones.length - 1), tone))
      return g
    }
    function glow(x, y, r, color) {
      if (!c.createRadialGradient) return
      const g = c.createRadialGradient(x, y, 0, x, y, r)
      g.addColorStop(0, color); g.addColorStop(1, 'rgba(255,196,120,0)')
      oval(x, y, r, r, g)
    }
    function sparkle(x, y, r, color) {
      path([[x, y-r],[x+r*.18,y-r*.16,x+r*.78,y],[x+r*.18,y+r*.16,x,y+r],
        [x-r*.18,y+r*.16,x-r*.78,y],[x-r*.18,y-r*.16,x,y-r]], color)
    }
    function paw(x, y, r, color, angle) {
      pose(x, y, angle || 0, r / 12, r / 12, () => {
        oval(-9,-2,2.9,3.8,color,null,0,-.4); oval(9,-2,2.9,3.8,color,null,0,.4)
        oval(-3.5,-7,2.8,3.9,color,null,0,-.12); oval(3.5,-7,2.8,3.9,color,null,0,.12)
        path([[-7,4],[-2,-4,2,-4,7,4],[12,12,3,9,0,9],[-3,9,-12,12,-7,4]],color)
      })
    }
    function label(str, x, y, size, color, weight, edge, pen, title) {
      c.textAlign = 'center'; c.textBaseline = 'middle'
      c.font = title && displayFont ? size+'px '+displayFont :
        (weight || 'bold')+' '+size+'px "PingFang SC","Microsoft YaHei",sans-serif'
      if (edge) { c.strokeStyle = edge; c.lineWidth = pen; c.strokeText(str, x, y) }
      c.fillStyle = color; c.fillText(str, x, y)
    }
    function dash(list) { if (c.setLineDash) c.setLineDash(list) }
    return { c, ink, path, line, box, oval, pose, fade, glow, sparkle, paw, label, dash }
  }
  if (typeof module !== 'undefined') module.exports = paint
  else window.CatPaint = paint
})()

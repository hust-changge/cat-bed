'use strict'
// Package the game, sounds, font and license into a single offline HTML file.
const fs = require('node:fs')
const path = require('node:path')
const root = path.resolve(__dirname, '..')
const read = name => fs.readFileSync(path.join(root,name),'utf8')
const inline = (name,type) => 'data:'+type+';base64,'+fs.readFileSync(path.join(root,name)).toString('base64')

function bundle({share=false,start=1,runjs=false}={}) {
  const {levels}=require('../js/puzzle')
  if(!Number.isInteger(start)||start<1||start>levels.length)throw Error('起始关卡超出了范围')
  const audio = {}
  for (const id of ['pick','drop','hint','win']) audio[id] = inline('assets/'+id+'.wav','audio/wav')
  let html = read('index.html').replace('<canvas ', '<canvas data-start="'+start+'" '+
    (share?'data-system-font="true" ':'')+(runjs?'data-share-bar="true" ':''))
  // The temporary sharing service accepts embedded audio but requires HTTPS
  // for linked styles and icons. Use the game's system font fallback there.
  if (share) html = html.replace(/^ *<link rel="icon".*\n/m,'').replace(/^ *@font-face .*\n/m,'')
  else html = html.replace('assets/title.ttf', inline('assets/title.ttf','font/ttf'))
  const body = html
    .replace(/<script src="(js\/[a-z]+\.js|preview\.js)"><\/script>/g, (_, file) =>
      '<script>\n' + (file==='preview.js' ? 'window.CatAudio = '+JSON.stringify(audio)+';\n' : '') +
      read(file) + '\n</script>')
  if (body.includes('<script src=')) throw Error('有脚本尚未打包')
  if (share) return body
  return body.replace('</body>', ()=>'<!--\n'+read('assets/OFL.txt')+'\n-->\n</body>')
}

if (require.main === module) {
  const arg=process.argv.find(a=>a.startsWith('--start='))
  process.stdout.write(bundle({share:process.argv.includes('--share'),runjs:process.argv.includes('--runjs'),
    start:arg?Number(arg.slice(8)):1}))
}
module.exports = { bundle }

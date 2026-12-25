'use strict'

// 手机、课程和演示进度均取自同一条时间轴。浏览器负责原生滚动。
;(() => {
  const hero = document.querySelector('.hero')
  const scene = hero.querySelector('.scene')
  const intro = hero.querySelector('.intro')
  const stage = hero.querySelector('.stage')
  const device = stage.querySelector('.device')
  const field = stage.querySelector('.field')
  const canvas = field.querySelector('canvas')
  const copy = intro.querySelector('.copy')
  const actions = copy.querySelector('.hero-actions')
  const arrival = intro.querySelector('.arrival')
  const clock = scene.querySelector('.big-time')
  const begin = copy.querySelector('.play-intro')
  const transport = hero.querySelector('.transport')
  const seek = transport.querySelector('.seek')
  const movie = transport.querySelector('.movie')
  const act = transport.querySelector('.act')
  const viewWeek = device.querySelector('[data-screen=week]')
  const mast = document.querySelector('.mast')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const narrow = matchMedia('(max-width: 760px) and (max-aspect-ratio: 4/3), (max-aspect-ratio: 4/5)')
  const clamp = n => Math.max(0, Math.min(1, n))
  function ease(from, to, value) {
    const t = clamp((value - from) / (to - from))
    return t * t * (3 - 2 * t)
  }

  // 静态光轨只在尺寸或主题变化时绘制，滚动时整层合成，无逐帧粒子重绘。
  function drawOrbit() {
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const dark = document.documentElement.dataset.theme === 'dark'
    const ratio = Math.min(2,devicePixelRatio,2048 / field.offsetWidth)
    canvas.width = Math.round(field.offsetWidth * ratio)
    canvas.height = Math.round(field.offsetHeight * ratio)
    ctx.scale(canvas.width / 1200, canvas.height / 1060)
    ctx.translate(600, 530)
    let seed = 365
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    ctx.globalCompositeOperation = dark ? 'lighter' : 'source-over'
    const tau = Math.PI * 2
    const blue = dark ? '10,92,255' : '9,101,245'
    const ice = dark ? '74,203,255' : '0,157,255'
    const silver = dark ? '208,247,255' : '12,58,194'
    function haze(x,y,r,color,alpha) {
      const g = ctx.createRadialGradient(x,y,0,x,y,r)
      g.addColorStop(0,'rgba(' + color + ',' + alpha + ')')
      g.addColorStop(.36,'rgba(' + color + ',' + alpha * .32 + ')')
      g.addColorStop(1,'rgba(' + color + ',0)')
      ctx.fillStyle = g
      ctx.fillRect(x-r,y-r,2*r,2*r)
    }
    function trace(rx,ry,start,length,color,alpha,width,tilt = 0) {
      ctx.beginPath()
      ctx.ellipse(0,0,rx,ry,tilt,start,start+length)
      ctx.strokeStyle = 'rgba(' + color + ',' + alpha + ')'
      ctx.lineWidth = width
      ctx.stroke()
    }
    ctx.rotate(-.56)
    haze(220,-44,404,blue,.5)
    haze(-205,72,330,blue,.46)
    haze(-312,83,175,ice,.19)
    // 内圈辉光、极细平行光束和不等长的轨迹。
    for (const k of [1,-1]) {
      ctx.rotate(Math.PI)
      ctx.lineCap = 'round'
      for (const [width,alpha] of [[130,.023],[91,.044],[50,.08],[22,.13],[9,.24],[3,.46]]) {
        trace(429,212,-.36,1.9,blue,alpha,width)
      }
      haze(411,54,128,blue,.51)
      for (let i=0;i<145;i++) {
        const d = (random()-.5)*random()*100
        trace(428+d,207+d*.68,random()*3-1,random()*1.6+.03,
          i%3===0 ? ice : blue,random()*.37+.036,random()*1.26+.23,k*d*.0013)
      }
      trace(433,210,-.6,2.8,ice,.72,1.4)
      trace(431,210,-.2,1.34,silver,.78,1)
      trace(401,191,-1.4,2.65,ice,.4,.8)
      trace(487,255,-1.6,2.6,blue,.4,.82)
      trace(551,310,-1.33,2.2,ice,.18,.68)
      // 刻度与悬浮微粒
      for (let i=0;i<124;i++) {
        const a=i*Math.PI/124
        const size=i%10===0?10:4
        ctx.beginPath()
        ctx.moveTo(472*Math.cos(a),241*Math.sin(a))
        ctx.lineTo((472+size)*Math.cos(a),(241+size)*Math.sin(a))
        ctx.strokeStyle=dark?'#82c8ff54':'#0c60b954'
        ctx.lineWidth=.95
        ctx.stroke()
      }
      for(let i=0;i<1400;i++) {
        const a=random()*tau
        const d=(random()-.5)*random()*280
        const x=(432+d)*Math.cos(a)
        const y=(208+d)*Math.sin(a)
        const r=random() ** 5*1.22+.2
        ctx.fillStyle='rgba('+(i%2===0 ? ice : silver)+','+(.1+random()*.62)+')'
        ctx.beginPath()
        ctx.arc(x,y,r,0,tau)
        ctx.fill()
        if(i%128===0) haze(x,y,9,ice,.56)
      }
      const a = k===1 ? .29 : .6
      const x=431*Math.cos(a), y=210*Math.sin(a)
      haze(x,y,62,ice,.61)
      haze(x,y,16,silver,.99)
      ctx.save()
      ctx.translate(x,y)
      ctx.scale(1,.045)
      haze(0,0,97,silver,.9)
      ctx.restore()
    }
  }

  const badges = {
    math: '<path d="M4 23C14 23 12 5 22 5S30 23 40 23M4 30h36M18 6v30"/>',
    english: '<path d="M3 33 13 7l10 26M6 26h14M28 17c11-5 12 0 12 6v10m0-10c-16-1-15 16 0 6"/>',
    physics: '<ellipse cx="22" cy="21" rx="20" ry="7"/><ellipse cx="22" cy="21" rx="20" ry="7" transform="rotate(60 22 21)"/><ellipse cx="22" cy="21" rx="20" ry="7" transform="rotate(120 22 21)"/><circle cx="22" cy="21" r="2" fill="white"/>',
    code: '<path d="m13 10-10 11 10 11m18-22 10 11-10 11M26 5l-8 32"/>'
  }

  // 卡片脱离屏幕时用设备本地坐标表示。收回时对齐真实课程格的中心与宽高。
  const positions = {
    math: [-15,-10,6,-19,0],
    physics: [15.7,-10.4,6,1,.075],
    english: [-11,10,9,-20,.15],
    code: [15.8,8.7,6,-6,.225]
  }
  const tiles = [...device.querySelectorAll('[data-tile]')].map(cell => {
    const id = cell.dataset.tile
    const tile = document.createElement('div')
    tile.className = 'tile ' + id
    tile.setAttribute('aria-hidden','true')
    const slot = cell.parentElement.querySelector('.axis')
    tile.innerHTML = '<div class="tile-face"><svg viewBox="0 0 44 42" stroke="white" stroke-width="2.6" fill="none" stroke-linejoin="round" stroke-linecap="round">' +
      badges[id] + '</svg><b></b><small></small></div>'
    tile.querySelector('b').textContent = cell.firstChild.textContent
    const room = [...cell.querySelector('small').childNodes].map(node => node.textContent).filter(Boolean).join('-')
    tile.querySelector('small').textContent = slot.childNodes[1].textContent + ' · ' + room
    device.append(tile)
    return { cell, tile, pose: positions[id] }
  })

  let track = 0
  let travel = 0
  let mobile = false
  let progress = 0
  let lastProgress = -1
  let frame = 0
  let playback = null
  let entrance = 0
  let hasStarted = false
  let cursorX = 0
  let cursorY = 0
  let pointerX = 0
  let pointerY = 0
  let lastTick = 0
  let screenTop = 0
  let sceneHeight = 0
  let sceneWidth = 0

  function measure() {
    const unit = parseFloat(getComputedStyle(stage).fontSize)
    for (const item of tiles) {
      let x = 0, y = 0
      for (let node = item.cell; node && node !== device; node = node.offsetParent) {
        x += node.offsetLeft
        y += node.offsetTop
        if (node.offsetParent !== device) {
          x += node.offsetParent.clientLeft
          y += node.offsetParent.clientTop
        }
      }
      item.x = (x+item.cell.offsetWidth/2-device.offsetWidth/2)/unit
      item.y = (y+item.cell.offsetHeight/2-device.offsetHeight/2)/unit
      item.tile.style.left = x+item.cell.offsetWidth/2 + 'px'
      item.tile.style.top = y+item.cell.offsetHeight/2 + 'px'
      item.sx = item.cell.offsetWidth / item.tile.offsetWidth
      item.sy = item.cell.offsetHeight / item.tile.offsetHeight
    }
  }

  function positionTile(item, p, opening) {
    const [x,y,z,twist,delay] = item.pose
    const fly = ease(.12+delay,.565+delay,p)
    const lift = (1-fly)*ease(delay*.8,.78+delay*.8,opening)
    const arc = Math.sin(lift*Math.PI)
    const side = Math.sign(x)
    const dx = (x-item.x)*lift + side*arc*2.8
    const dy = (y-item.y)*lift - arc*2
    item.tile.style.transform = 'translate3d('+dx+'em,'+dy+'em,'+(z*lift+arc*3)+'em)' +
      ' rotateZ('+(twist*lift+side*arc*14)+'deg) rotateX('+(-11*lift)+'deg) rotateY('+((18+side*9)*lift)+'deg)' +
      ' scale('+(item.sx+(1-item.sx)*lift)+','+(item.sy+(1-item.sy)*lift)+')'
    item.tile.style.opacity = ease(.01,.23,lift)
    item.cell.style.opacity = 1-ease(.02,.31,lift)*.46
    item.cell.style.filter = fly>.7 && fly<1 ? 'brightness('+(1+Math.sin((fly-.7)*Math.PI/.3)*.55)+')' : ''
  }

  function paint(p, opening) {
    const pan = ease(.09,.91,p)
    const sweep = Math.sin(Math.PI*pan)
    const end = ease(.62,.94,p)
    const start = 1-ease(.04,.32,p)
    const launch = 1-ease(0,.86,opening)
    const tilt = 1-pan
    const lift = mobile ? -(pan * 17 + sweep * sceneHeight*.136) : -sweep*10
    const zoom = 1+(mobile ? .08 : .1)*sweep-.14*launch
    const lookX = cursorX*start
    const lookY = cursorY*start
    stage.style.transform = 'translate3d(calc(-50% - '+(travel*pan)+'px),calc(-50% + '+lift+'px),0)'
    device.style.transform = 'perspective(86em) rotateX('+(17*tilt+launch*33+sweep*9-lookY*3)+'deg) rotateY('+(-24*tilt+8*pan+12*sweep+lookX*4.5)+'deg) rotateZ('+(14*tilt-4*pan+launch*17)+'deg) scale('+zoom+')'
    field.style.transform = 'translate3d('+(-lookX*14)+'px,'+(-lookY*9)+'px,0) rotate('+(36*pan-19*launch)+'deg) scale('+(1+.2*sweep-.25*launch)+')'
    field.style.opacity = (1-.54*end)*(1-launch*.74)
    const minutes = 510+Math.round(71*ease(.26,.72,p))
    const time = '0'+Math.floor(minutes/60)+':'+String(minutes%60).padStart(2,'0')
    if (clock.textContent !== time) clock.textContent = time
    clock.style.opacity = sweep*sweep
    clock.style.transform = 'scale('+(.84+sweep*.16)+')'
    copy.style.opacity = start
    copy.style.transform = 'translate3d('+(mobile ? 0 : -90*(1-start))+'px,'+(mobile ? -70*(1-start) : 0)+'px,0)'
    if (actions.inert !== (start<.5)) actions.inert = start<.5
    arrival.style.opacity = end
    arrival.style.transform = 'translate3d('+(mobile ? 0 : 80*(1-end))+'px,'+(mobile ? -55*(1-end) : 0)+'px,0)'
    if (arrival.inert !== (end<.5)) arrival.inert = end<.5
    stage.classList.toggle('assembled',p>=.86)
    if (!viewWeek.hidden) for (const item of tiles) positionTile(item,p,opening)

    const index = p<.33 ? 1 : p<.8 ? 2 : 3
    const label = '0'+index
    if (act.textContent !== label) act.textContent = label
    if (lastProgress !== p) {
      seek.value = Math.round(p*1000)
      seek.style.setProperty('--seek',p*100+'%')
      seek.setAttribute('aria-valuetext',['课程展开','聚合周程','交互预览'][index-1]+' '+Math.round(p*100)+'%')
      lastProgress = p
    }
    const replay = !playback && p>=.999
    movie.classList.toggle('replay',replay)
    movie.classList.toggle('playing',!!playback && !replay)
    const control = replay ? '重播演示' : playback ? '暂停演示' : '播放演示'
    if (movie.getAttribute('aria-label') !== control) movie.setAttribute('aria-label',control)
  }

  function update(now) {
    frame = 0
    mast.classList.toggle('in-show',scrollY < track+screenTop+20)
    if (!track) return
    const next = clamp((scrollY-screenTop)/track)
    if (scrollY>track+sceneHeight && progress===1 && !playback) return
    progress = next
    const blend = 1-Math.exp(-Math.min(80,now-lastTick)/110)
    lastTick = now
    cursorX += (pointerX-cursorX)*blend
    cursorY += (pointerY-cursorY)*blend
    if (playback) {
      const elapsed = Math.max(0,now-playback.start)
      if (elapsed<playback.rewind) {
        progress = 1-ease(0,playback.rewind,elapsed)
      } else {
        const t = (elapsed-playback.rewind)/playback.duration
        progress = playback.from+(1-playback.from)*ease(0,1,t)
        if (t>=1) playback = null
      }
      window.scrollTo({top:screenTop+progress*track,behavior:'instant'})
    }
    if (!entrance) entrance = now
    const opening = hasStarted || progress>0 ? 1 : clamp((now-entrance)/1380)
    if (opening===1) hasStarted = true
    paint(progress,opening)
    if (!hasStarted || playback || Math.abs(pointerX-cursorX)+Math.abs(pointerY-cursorY)>.005) requestUpdate()
  }
  function requestUpdate() {
    if (!frame) frame = requestAnimationFrame(update)
  }
  function stop() {
    if (!playback) return
    playback = null
    requestUpdate()
  }

  function play() {
    if (playback) return stop()
    const from = progress>=.999 ? 0 : progress
    if (!from || viewWeek.hidden) device.querySelector('[data-view=week]').click()
    playback = { from, start: performance.now(), duration: (1-from)*4600, rewind: progress>=.999 ? 1250 : 0 }
    if (document.activeElement===begin) movie.focus({preventScroll:true})
    requestUpdate()
  }

  function layout() {
    stop()
    mobile = narrow.matches
    hero.classList.toggle('directed',!reduced.matches)
    transport.hidden = begin.hidden = reduced.matches
    track = reduced.matches ? 0 : hero.offsetHeight-scene.offsetHeight
    sceneWidth = scene.offsetWidth
    sceneHeight = scene.offsetHeight
    screenTop = hero.offsetTop
    travel = mobile ? 0 : intro.clientWidth*.495
    drawOrbit()
    if (track && !viewWeek.hidden) measure()
    if (!track) {
      for (const el of [copy,stage,device,field,clock]) el.removeAttribute('style')
      actions.inert = false
      arrival.inert = true
      tiles.forEach(({cell}) => {
        cell.style.removeProperty('opacity')
        cell.style.removeProperty('filter')
      })
    }
    requestUpdate()
  }

  hero.addEventListener('click', event => {
    const button = event.target.closest('[data-view]')
    if (button) {
      stage.classList.toggle('other-view',button.dataset.view!=='week')
      if (track && button.dataset.view==='week') requestAnimationFrame(() => { measure(); requestUpdate() })
    }
  })
  begin.addEventListener('click',play)
  movie.addEventListener('click',play)
  seek.addEventListener('input', () => {
    stop()
    window.scrollTo({top:screenTop+track*seek.value/1000,behavior:'instant'})
    requestUpdate()
  })
  // 不接管手势。用户主动操作时让出当前播放进度。
  for (const event of ['wheel','touchmove']) window.addEventListener(event,stop,{passive:true})
  window.addEventListener('pointerdown', event => {
    if (!movie.contains(event.target) && !begin.contains(event.target)) stop()
  })
  window.addEventListener('keydown', event => {
    if (movie.contains(event.target) && (event.key==='Enter' || event.key===' ')) return
    stop()
  })
  window.addEventListener('scroll',requestUpdate,{passive:true})
  scene.addEventListener('pointermove', event => {
    if (!track || mobile || progress>.32 || event.pointerType!=='mouse') return
    pointerX = event.clientX/innerWidth*2-1
    pointerY = event.clientY/innerHeight*2-1
    requestUpdate()
  })
  scene.addEventListener('pointerleave', () => {
    pointerX = pointerY = 0
    requestUpdate()
  })
  window.addEventListener('resize', () => {
    // 移动浏览器收起地址栏时不打断演示。
    if (sceneWidth!==scene.offsetWidth || sceneHeight!==scene.offsetHeight) layout()
  })
  document.addEventListener('visibilitychange',stop)
  reduced.addEventListener('change',layout)
  new MutationObserver(drawOrbit).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']})
  layout()
})()

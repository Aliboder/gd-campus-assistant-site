'use strict'

const root = document.documentElement
const mast = document.querySelector('.mast')
const menu = mast.querySelector('.menu')
const theme = mast.querySelector('.theme')
const navigation = [...mast.querySelectorAll('nav a')]
const sections = navigation.map(link => document.querySelector(link.hash))

function updateTheme() {
  const dark = root.dataset.theme === 'dark'
  theme.setAttribute('aria-label', dark ? '切换到浅色模式' : '切换到深色模式')
  document.querySelector('meta[name="theme-color"]').content = dark ? '#030711' : '#f1f8ff'
}

theme.hidden = menu.hidden = false
updateTheme()
theme.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'
  updateTheme()
  try { localStorage.setItem('ytx-theme', root.dataset.theme) } catch {}
})

function toggleMenu(visible) {
  menu.setAttribute('aria-expanded', String(visible))
  mast.classList.toggle('open', visible)
}

menu.addEventListener('click', event => {
  const opening = !mast.classList.contains('open')
  toggleMenu(opening)
  if (opening && event.detail === 0) navigation[0].focus()
})
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) toggleMenu(false)
})
mast.addEventListener('focusout', event => {
  if (!mast.contains(event.relatedTarget)) toggleMenu(false)
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && mast.classList.contains('open')) {
    toggleMenu(false)
    menu.focus()
  }
})

let currentSection
function updateNav() {
  mast.classList.toggle('pinned', window.scrollY > 24)
  const position = innerHeight * .33
  let index = 0
  sections.forEach((section, i) => {
    if (section.getBoundingClientRect().top < position) index = i
  })
  if (index === currentSection) return
  currentSection = index
  navigation.forEach((link, i) => {
    if (index === i) link.setAttribute('aria-current', 'location')
    else link.removeAttribute('aria-current')
  })
}

window.addEventListener('scroll', updateNav, { passive: true })
window.addEventListener('resize', () => {
  if (!menu.offsetWidth) toggleMenu(false)
  updateNav()
})
updateNav()

const views = document.querySelectorAll('[data-screen]')
const tabs = document.querySelectorAll('[data-view]')
tabs.forEach(tab => {
  tab.addEventListener('click', () => {
    views.forEach(view => { view.hidden = view.dataset.screen !== tab.dataset.view })
    tabs.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.view === tab.dataset.view)))
  })
})

// 保留旧版章节地址。切换预览保持当前滚动位置，从首屏或外链进入则连同标题一起展示。
const features = document.querySelector('#features')
const previews = [...features.querySelectorAll('.feature')]
const switches = [...features.querySelectorAll('.switcher a')]

function selectPreview(hash) {
  const index = switches.findIndex(link => link.hash === hash)
  if (index < 0) return false
  switches.forEach((link, i) => {
    if (i === index) link.setAttribute('aria-current', 'true')
    else link.removeAttribute('aria-current')
    previews[i].hidden = i !== index
  })
  return true
}

features.classList.add('enhanced')
if (selectPreview(location.hash)) features.scrollIntoView({ behavior: 'instant' })
else selectPreview('#ch01')

document.addEventListener('click', event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return
  const link = event.target.closest('a[href^="#"]')
  if (!link || !selectPreview(link.hash)) return
  event.preventDefault()
  // Chromium 对 file: 地址的 history 写入权限随环境不同。
  try { history.replaceState(null, '', link.hash) } catch {}
  if (!features.contains(link)) {
    features.scrollIntoView()
    features.querySelector('[aria-current]').focus({ preventScroll: true })
  }
})
window.addEventListener('hashchange', () => {
  if (selectPreview(location.hash)) features.scrollIntoView()
})

// 原生 dialog 处理焦点循环、Esc 和关闭后的焦点恢复。无支持时原锚点可直接阅读。
const dialog = document.querySelector('#panel')
const content = dialog.querySelector('.panel-content')
const guide = document.querySelector('#start-guide')
dialog.querySelector('button').addEventListener('click', () => dialog.close())
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close()
})
dialog.addEventListener('close', () => content.replaceChildren())

if (typeof dialog.showModal === 'function') {
  document.querySelectorAll('[data-start],[data-policy]').forEach(link => {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
      event.preventDefault()
      if (link.hasAttribute('data-start')) {
        content.replaceChildren(guide.content.cloneNode(true))
      } else {
        const copy = document.querySelector(link.hash).cloneNode(true)
        copy.removeAttribute('id')
        copy.querySelector('h2').id = 'panel-title'
        content.replaceChildren(copy)
        copy.tabIndex = 0
      }
      dialog.showModal()
    })
  })
}

document.querySelector('.start [data-copy]').hidden = false
document.addEventListener('click', async event => {
  const button = event.target.closest('[data-copy]')
  if (!button) return
  const name = '袁同学课表'
  const label = button.querySelector('span')
  try {
    await navigator.clipboard.writeText(name)
  } catch {
    window.prompt('请长按或选中复制，在微信里搜索', name)
    return
  }
  button.disabled = true
  label.textContent = '已复制，去微信搜索'
  setTimeout(() => {
    button.disabled = false
    label.textContent = '复制小程序名称'
  }, 2400)
})

// 预览在首次进入视口时播放。切换标签后，恢复显示的面板会从头演示。
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue
      entry.target.classList.add('entered')
      observer.unobserve(entry.target)
    }
  }, {threshold: .16})
  document.querySelectorAll('.sample,.storage-map,.start figure').forEach(node => observer.observe(node))
}

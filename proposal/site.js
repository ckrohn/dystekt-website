// This prototype runs from disk. Routes after # mirror the public URLs.
const {gigs, music, downloads, videos, posts, bio, members, social, contact, contactLede, imprint} = window.dystekt
const media = '../public'
const site = document.getElementById('site')
const zoom = document.getElementById('zoom')
const links = {'/':'Band', '/gigs':'Gigs', '/music':'Music', '/videos':'Videos', '/instagram':'Posts', '/downloads':'Downloads', '/contact':'Contact'}
const icon = name => window.lucideIcons[name]
const pad = n => String(n).padStart(2,'0')
const esc = s => String(s).replaceAll('&', '&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const logo = '<img class="logo" src="../public/media/dystekt-logo.svg" alt="Dystekt">'
const email = 'contact@dystekt.band'
const external = (url, text, cls = 'action') => `<a class="${cls}" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${text}</a>`
const dateObject = date => new Date(date + 'T12:00:00')
const dateLabel = d => dateObject(d).toLocaleDateString('en-GB',{day:'numeric', month:'long',year:'numeric'})
const iso = g => g.startDate.slice(0,10)
const eventUrl = g => '#/gigs/' + iso(g)
const venue = g => gigs.venues.find(v => v.id === g.venueId)
const allEvents = [...gigs.events].sort((a,b) => a.startDate.localeCompare(b.startDate))
function today(){
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`
}
const past = g => iso(g) < today()
const socials = social.replace(/<a href="([^"]+)"([^>]+)>(.*?)<span>([^<]+)<\/span>/g,
  '<a href="$1"$2 aria-label="$4" title="$4">$3<span>$4</span>')
const stamp = g => `<time class="stamp" datetime="${iso(g)}" aria-label="${dateLabel(iso(g))}"><b>${iso(g).slice(-2)}</b><span>${dateObject(iso(g)).toLocaleDateString('en-GB',{month:'short'})}<br> ${iso(g).slice(0,4)}</span></time>`
const fileSize = bytes => bytes < 1e6 ? Math.round(bytes/1000)+' KB' : (bytes/1e6).toFixed(1)+' MB'
const heading = (title, lead, extra='') => `<header class="mast"><div class="wrap"><h1>${title}</h1>${lead ? '<p class="page-lede">'+lead+'</p>' : ''}${extra}</div></header>`
const downloadLink = (item,cls='button') => `<a class="${cls}" download href="${media+item.file}">${icon('download')}${item.downloadLabel}</a>`
const brand = `<a class="brand" href="#/" aria-label="Dystekt home">${logo}</a>`
function header(page){
  return `<header class="site-header"><div class="bar">
    ${brand}
    <button class="toggle" aria-expanded="false" aria-controls="nav">Menu ${icon('menu')}</button>
    <nav id="nav" aria-label="Primary navigation">
      ${Object.entries(links).map(([url,label])=>`<a href="#${url}" ${url===page?'aria-current="page"':''}>${label}</a>`).join('')}
    </nav>
    ${socials}
  </div></header>`
}
const footer = () => `<footer><div class="wrap">
    ${brand}<div class="footer-copy"><p>Melodic death metal <span>·</span> Cologne, Germany</p>
    <div>© ${new Date().getFullYear()} Dystekt <a href="#/contact">Contact</a><a href="#/imprint">Imprint</a></div></div>
    ${socials}
</div></footer>`

function nextShow(){
  const g = allEvents.find(g=>!past(g))
  if (!g) return ''
  const v = venue(g)
  return `<section class="next"><div class="wrap">
    <div class="next-label">${stamp(g)}</div>
    <div class="next-info"><h2><a href="${eventUrl(g)}">${esc(g.title)}</a></h2>
      <p>${icon('map-pin')} ${v.name}, ${v.city} <span></span>${icon('clock')} Doors ${g.doors} &nbsp; / &nbsp; Start ${g.start}</p></div>
    <a class="action" href="${eventUrl(g)}">Next show details ${icon('arrow-right')}</a>
  </div></section>`
}
function home(){
  return `<section class="hero">
    <button class="portrait" data-large="../public/media/dystekt-band.jpg" aria-label="View full band photograph">
      <img fetchpriority="high" src="../public/media/dystekt-band-1920.webp" alt="Dystekt standing in a brick alley" srcset="../public/media/dystekt-band-960.webp 960w, ../public/media/dystekt-band-1440.webp 1440w, ../public/media/dystekt-band-1920.webp 1920w, ../public/media/dystekt-band-2880.webp 2880w" sizes="(max-width:760px) 100vw, 75vw">
      <span class="zoom-icon">${icon('zoom-in')}</span>
    </button>
    <div class="hero-copy">
      <h1>${logo}</h1>
      <p class="byline">Melodic death metal from Cologne, Germany</p>
      <div class="hero-cta">
        <a class="button" href="#/music">${icon('play')} Hear the sneak peek</a>
        <a class="button outline" href="#/gigs">${icon('calendar')} Upcoming shows</a>
      </div>
    </div>
  </section>
  ${nextShow()}
  <div class="wrap band">
    <section><h2>The band</h2>${bio}</section>
    <section><h2>Line-up</h2>${members}</section>
  </div>
  <section class="follow"><div class="wrap"><h2>Stay up to date.</h2>${socials}</div></section>`
}
function bands(list){
  return `<span class="bands">${list.map(b => b.instagram ? external(b.instagram,esc(b.name),'artist') : esc(b.name)).join('<span class="dot"> · </span>')}</span>`
}
function prices(g){
  const values = []
  if(g.earlyBirdPrice != null) values.push(g.earlyBirdPrice+' € early bird')
  if(g.presalePrice != null) values.push(g.presalePrice+' € advance')
  if(g.doorPrice != null) values.push(g.doorPrice+(values.length?' € door':' € at the door'))
  return values.map(price=>`<span class="price">${price}</span>`).join(' · ')
}
function facts(g,detail){
  const v=venue(g)
  const data = [
    ['Address',`${v.street}, ${v.postalCode} ${v.city}, ${v.country}`],
    ['Line-up',bands(g.bands)],
    ['Doors / Start',g.doors+' / '+g.start+(g.endDate?' · End '+g.endDate.slice(11,16):'')],
    [g.ticketType || 'Entry',prices(g)]
  ]
  if(detail && g.organizer) data.push(['Organizer',esc(g.organizer)])
  return `<dl>${data.map(([label,value])=>`<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl>`
}
function gigActions(g,detail){
  let actions=''
  if(!past(g)){
    actions += g.ticket ? external(g.ticket,icon('ticket')+'Presale tickets','button') :
      `<span class="door">${g.presalePrice != null ? 'Presale link coming soon':'Door tickets · no presale listed'}</span>`
  }
  if(g.website) actions+=external(g.website,'Event website '+icon('arrow-up-right'))
  if(!detail) actions+=`<a class="action" href="${eventUrl(g)}">Event details ${icon('arrow-right')}</a>`
  if(detail && past(g)) actions+='<span class="archive">Past show</span>'
  return `<div class="gig-actions">${actions}</div>`
}
const flyer = g => `<button class="flyer" data-large="${media+g.flyer}" aria-label="Enlarge flyer for ${esc(g.title)}">
  <img src="${media+g.image}" alt="${esc(g.title)} event flyer" width="${g.imageWidth}" height="${g.imageHeight}">
  <span class="zoom-icon">${icon('zoom-in')}</span></button>`
function gigRow(g){
  const v=venue(g)
  return `<article class="gig-row">
    ${stamp(g)}
    ${flyer(g)}
    <div class="gig-body">
      <h3><a href="${eventUrl(g)}">${esc(g.title)}</a></h3>
      <p class="venue">${icon('map-pin')}${v.name} <span>·</span> ${v.city}</p>
      ${facts(g,false)}
      ${gigActions(g,false)}
    </div>
  </article>`
}
function gigList(){
  const upcoming = allEvents.filter(g=>!past(g)), archive = allEvents.filter(past).reverse()
  const section = (events,label,id) => `<section id="${id}" class="shows wrap">
    <div class="section-title"><h2>${label}</h2></div>
    ${events.map(gigRow).join('')}</section>`
  return heading(gigs.title,gigs.eyebrow.split(' / ').pop(),
    archive.length && upcoming.length?'<button class="action jump" data-scroll="past">Past shows '+icon('arrow-down')+'</button>':'')
    + (upcoming.length?section(upcoming,gigs.intro,'upcoming'):'')
    + (archive.length?section(archive,'Past shows','past'):'')
}
function detailPage(g) {
  const pos=allEvents.indexOf(g), v=venue(g)
  const adjacent = (e,title,arrow) => e?`<a class="action" href="${eventUrl(e)}" title="${esc(e.title)}">${arrow==='left'?icon('arrow-left'):''}${title}${arrow==='right'?icon('arrow-right'):''}</a>`:'<span></span>'
  return `<div class="wrap detail">
    <nav class="crumb" aria-label="Breadcrumb"><a href="#/">Dystekt</a><span>/</span><a href="#/gigs">Gigs</a><span>/</span><span aria-current="page">${esc(g.title)}</span></nav>
    <article class="show">
      ${flyer(g)}
      <div class="gig-body">

        <h1>${esc(g.title)}</h1>
        <time class="event-date" datetime="${iso(g)}">${dateLabel(iso(g))}</time>
        <p class="venue">${icon('map-pin')}Dystekt live at ${v.name} in ${v.city}.</p>
        ${facts(g,true)}
        ${gigActions(g,true)}
      </div>
    </article>
    ${g.info?`<section class="notes"><div><h2>About the show</h2></div>
      <div>${g.info.map(s=>`<section><h3>${esc(s.heading)}</h3>${s.paragraphs.map(p=>`<p>${esc(p)}</p>`).join('')}${s.bands?bands(s.bands):''}</section>`).join('')}</div>
    </section>`:''}
    <nav class="adjacent" aria-label="More gigs">${adjacent(allEvents[pos-1],'Earlier show','left')}<a class="action" href="#/gigs">All gigs</a>${adjacent(allEvents[pos+1],'Later show','right')}</nav>
  </div>`
}
function musicPage(){
  const track=music.tracks[0]
  return `<section class="record wrap">
    <div class="sleeve"><img src="../public/media/dystekt-band-1440.webp" alt="Dystekt band photo">${logo}</div>
    <div class="track">

      <h1>${music.title.join(' ')}</h1>
      <p class="meta">${track.artist} <i></i> ${music.release} <i></i> ${track.format}</p>
      <audio preload="metadata" src="${media+track.file}"></audio>
      <div class="player" aria-label="${track.artist} – ${track.name}">
        <button id="play" aria-label="Play Sneak Peek">${icon('play')}</button>
        <div><div class="wave"><input type="range" min="0" max="100" step="0.1" value="0" aria-label="Seek through Sneak Peek"></div>
        <div class="timing"><span id="elapsed">0:00</span><span id="total">1:25</span></div></div>
      </div>
      <div class="save">${downloadLink(track,'action')} <span>FLAC · ${fileSize(track.bytes)}</span></div>
      <p class="note">${music.note}</p>
      ${external(music.followUrl,music.followLabel+icon('arrow-up-right'))}
    </div>
  </section>`
}
function videoPage(){
  return heading('Videos','From the stage. Watch our live gigs.')+
    `<div class="video-grid wrap">${videos.map(video=>{
      const g = allEvents.find(e=>iso(e)===video.date)
      const u = new URL(video.url)
      const id = u.searchParams.get('v') || u.pathname.split('/').pop()
      return `<article class="video">
        <a href="${video.url}" target="_blank" rel="noopener noreferrer">
          <div class="video-img">
            ${g?`<img src="${media+g.image}" alt="">`:''}
            <img class="thumb" src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" alt="">
            <span>${icon('play')}</span>
          </div>
          <div class="video-baseline"><time datetime="${video.date}">${dateLabel(video.date)}</time>
          <span>Watch on YouTube ${icon('arrow-up-right')}</span></div>
          <h2>${esc(video.name)}</h2>
        </a>
        ${g?`<a class="action" href="${eventUrl(g)}">Event details ${icon('arrow-right')}</a>`:''}
      </article>`
    }).join('')}</div>`
}
function postsPage(){
  const url = 'https://www.instagram.com/dystektofficial/'
  return heading('Posts','Posts, reels and moments from the band.')+
   `<section class="feed wrap">
    <div class="profile">
      <img src="../public/favicon.png" alt="">
      <div><h2>${external(url,'&#64;dystektofficial','handle')}</h2></div>
      <button class="button" id="load-posts" aria-expanded="false" aria-controls="post-list">Load Instagram feed ${icon('arrow-down')}</button>
    </div>
    <p id="feed-help">Load the captioned posts from Instagram, or open individual posts and reels below.</p>
    <div class="post-list" id="post-list">${posts.map((post,i)=>`<article>
      ${external(post.split('embed/')[0],`${icon(post.includes('/reel/')?'film':'camera')} ${post.includes('/reel/')?'Reel':'Post'} ${pad(i+1)} ${icon('arrow-up-right')}`,'post-link')}
    </article>`).join('')}</div>
    ${external(url,'View all posts on Instagram'+icon('arrow-up-right'))}
   </section>`
}
function downloadsPage(){
  return heading(downloads.title,downloads.intro)+
    `<div class="resources wrap">${downloads.items.map(item=>`<article>
      <div class="file-icon">${icon(item.file.endsWith('.zip')?'file-archive':'file-text')}</div>
      <div><h2>${item.name}</h2><p>${item.description}</p>
      <span class="format">${item.format} &nbsp; · &nbsp; ${fileSize(item.bytes)}</span></div>
      ${downloadLink(item,'button outline')}
    </article>`).join('')}</div>`
}
function contactPage(){
  return heading('Contact','',contactLede)+
    `<section class="wrap reach">
      <div><h2>Cologne, Germany</h2></div>
      <div class="mail"><a href="mailto:${email}">${icon('mail')} ${email}</a>
        <button aria-label="Copy email address" title="Copy email address" id="copy">${icon('copy')}</button>
        <span id="copy-status" role="status"></span>
      </div>
    </section>
    ${contact.replace(/<p class="contact-label">.*?<\/p>/g,'')}
    <div class="wrap contact-files">${downloads.items.map(item=>downloadLink(item,'action')).join('')}</div>`
}
function legalPage(){
  return heading('Imprint','')+
    `<div class="wrap legal">
      <nav aria-label="Sections">${[['provider','Provider'],['contact','Contact'],['content','Responsibility'],['dispute','Disputes'],['privacy','Privacy information']].map(([id,title])=>`<button data-scroll="${id}-heading">${title} ${icon('arrow-down')}</button>`).join('')}</nav>
      ${imprint.replace('<p class="eyebrow red">Data protection</p>','')}
    </div>`
}
function missingPage(){
  return `<div class="missing wrap"><h1>404</h1><h2>Page not found.</h2>
    <p>Signal lost. The page you were looking for does not exist or has moved.</p>
    <p aria-live="polite">Returning home in <strong id="seconds">5</strong> seconds.</p>
    <a class="button" href="#/">${icon('arrow-left')} Go home now</a></div>`
}

function initPlayer(){
  const audio=site.querySelector('audio')
  const play=site.querySelector('#play')
  const seek=site.querySelector('.wave input')
  const elapsed=site.querySelector('#elapsed')
  const total=site.querySelector('#total')
  const player=site.querySelector('.player')
  const clock=t=>Math.floor(t/60)+':'+pad(Math.floor(t%60))
  function update(){
    if(!Number.isFinite(audio.duration)) return
    seek.max=audio.duration
    seek.value=audio.currentTime
    seek.parentElement.style.setProperty('--pos',(audio.currentTime/audio.duration*100)+'%')
    seek.setAttribute('aria-valuetext',clock(audio.currentTime))
    elapsed.textContent=clock(audio.currentTime)
    total.textContent=clock(audio.duration)
  }
  function toggle(){
    play.innerHTML=icon(audio.paused?'play':'pause')
    play.setAttribute('aria-label',(audio.paused?'Play':'Pause')+' Sneak Peek')
  }
  function unsupported(){
    player.textContent='Your browser cannot play this audio. Download the FLAC below.'
  }
  play.onclick=()=>audio.paused?audio.play().catch(unsupported):audio.pause()
  seek.oninput=()=>{audio.currentTime=Number(seek.value)}
  audio.ontimeupdate=audio.onloadedmetadata=update
  audio.onplay=audio.onpause=toggle
  audio.onerror=unsupported
  update()
}

function menu(open){
  const button=site.querySelector('.toggle')
  button.setAttribute('aria-expanded',open)
  button.innerHTML=open?'Close '+icon('x'):'Menu '+icon('menu')
  site.querySelector('.bar').classList.toggle('open',open)
}
function loadPosts(button){
  const list=site.querySelector('.post-list')
  const loaded=list.classList.toggle('loaded')
  button.setAttribute('aria-expanded',loaded)
  button.innerHTML=loaded?'Hide Instagram feed '+icon('x'):'Load Instagram feed '+icon('arrow-down')
  site.querySelector('#feed-help').textContent=loaded?'If Instagram blocks a preview, use the direct link below it.':'Load the captioned posts from Instagram, or open individual posts and reels below.'
  list.querySelectorAll('article').forEach((el,i)=>{
    if(!loaded) return el.querySelector('iframe').remove()
    const frame=document.createElement('iframe')
    frame.title='Dystekt Instagram post '+(i+1)
    frame.loading=i?'lazy':'eager'
    frame.allow='encrypted-media'
    frame.src=posts[i]
    el.prepend(frame)
  })
}
async function copyEmail(){
  const message=site.querySelector('#copy-status')
  try{
    await navigator.clipboard.writeText(email)
    message.textContent='Copied'
  }catch{
    const selection=window.getSelection()
    selection.selectAllChildren(site.querySelector('.mail a'))
    message.textContent='Email selected'
  }
  window.setTimeout(()=>message.textContent='',2500)
}
zoom.querySelector('button').innerHTML=icon('x')
zoom.onclick=e=>{if(!e.target.matches('img')) zoom.close()}
site.onclick=e=>{
  const button=e.target.closest('button')
  if(e.target.closest('.toggle')) return menu(button.getAttribute('aria-expanded')!=='true')
  if(site.querySelector('.bar.open')) menu(false)
  if(e.target.closest('a')?.getAttribute('href') === location.hash) window.scrollTo(0,0)
  if(!button) return
  if(button.dataset.large){
    const img=zoom.querySelector('img')
    img.src=button.dataset.large
    img.alt=button.querySelector('img').alt
    zoom.showModal()
  }
  if(button.dataset.scroll){
    const dest=document.getElementById(button.dataset.scroll)
    dest.tabIndex=-1
    dest.focus({preventScroll:true})
    dest.scrollIntoView()
  }
  if(button.id==='copy') copyEmail()
  if(button.id==='load-posts') loadPosts(button)
}
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && site.querySelector('.bar.open')){
    menu(false)
    site.querySelector('.toggle').focus()
  }
})

const routes={'/':home,'/gigs':gigList,'/music':musicPage,'/videos':videoPage,'/instagram':postsPage,'/downloads':downloadsPage,'/contact':contactPage,'/imprint':legalPage}
let countdown
function render(){
  window.clearInterval(countdown)
  if(zoom.open) zoom.close()
  site.querySelector('audio')?.pause()
  const route=location.hash.slice(1)||'/'
  const gig=allEvents.find(g=>'/gigs/'+iso(g)===route)
  const active=gig?'/gigs':route
  document.title=(gig?.title||links[route]||(route==='/imprint'?'Imprint & Privacy':'Page not found'))+' — Dystekt'
  const page=gig?detailPage(gig):(routes[route]||missingPage)()
  site.innerHTML=header(active)+`<main class="${gig?'event':routes[route]?route.slice(1)||'home':'lost'}" tabindex="-1">${page}</main>`+footer()
  if(site.querySelector('audio')) initPlayer()
  if(site.querySelector('#seconds')){
    let seconds=5
    countdown=window.setInterval(()=>{
      document.getElementById('seconds').textContent=--seconds
      if(!seconds) location.replace('#/')
    },1000)
  }
  site.querySelectorAll('.thumb').forEach(img=>{
    img.onerror=()=>img.remove()
    img.onload=()=>{if(img.naturalWidth<200) img.remove()}
  })
  window.scrollTo(0,0)
}
window.addEventListener('hashchange',()=>{render();site.querySelector('main').focus({preventScroll:true})})
render()


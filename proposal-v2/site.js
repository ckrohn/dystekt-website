// Standalone design study. Keep the player mounted while reading any page.
const {gigs, music, downloads, videos, posts, bio, members, social, contact, contactLede, imprint} = window.dystekt
const media = '../public'
const site = document.getElementById('site')
const zoom = document.getElementById('zoom')
const links = {'/':'Home', '/music':'Music', '/gigs':'Gigs', '/videos':'Videos', '/band':'Band', '/instagram':'Posts', '/downloads':'Downloads', '/contact':'Contact'}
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
const fileSize = bytes => bytes < 1e6 ? Math.round(bytes/1000)+' KB' : (bytes/1e6).toFixed(1)+' MB'
const downloadLink = (item,cls='button') => `<a class="${cls}" download href="${media+item.file}">${icon('download')}${item.downloadLabel}</a>`
const brand = `<a class="brand" href="#/" aria-label="Dystekt home">${logo}</a>`

const track = music.tracks[0]
const nav = `<header class="rail">
  ${brand}
  <button class="toggle" aria-expanded="false" aria-controls="nav">Menu ${icon('menu')}</button>
  <div id="nav">
    <nav aria-label="Primary navigation">
      ${Object.entries(links).map(([url,label])=>`<a href="#${url}"><span>${label}</span></a>`).join('')}
    </nav>
  </div>
</header>`
const deck = `<section class="deck" aria-label="Dystekt – Sneak Peek">
  <audio preload="metadata" src="${media+track.file}"></audio>
  <button class="play" id="play" aria-label="Play Sneak Peek">${icon('play')}</button>
  <a class="now" href="#/music">${track.name} ${icon('arrow-up-right')}</a>
  <span id="elapsed">0:00</span>
  <div class="wave"><input type="range" min="0" max="85" step="0.1" value="0" aria-label="Seek through Sneak Peek"></div>
  <span id="total">1:25</span>
  <a class="flac" href="${media+track.file}" download aria-label="${track.downloadLabel}">${icon('download')}<span>FLAC</span></a>
  <button id="stop" aria-label="Close player">${icon('x')}</button>
</section>`
const footer = `<footer>
  ${socials}<div><span>© ${new Date().getFullYear()} Dystekt</span><span>Melodic death metal · Cologne, Germany</span>
  <a href="#/contact">Contact</a><a href="#/imprint">Imprint</a></div>
</footer>`
const mon = g=>dateObject(iso(g)).toLocaleDateString('en-GB',{month:'short'}).slice(0,3)
const stamp = g=>`<time datetime="${iso(g)}">${iso(g).slice(-2)} ${mon(g)} ${iso(g).slice(0,4)}</time>`
const bill = g=>`<span class="bill">${esc(g.title)}</span>`
const photo = `<img src="../public/media/dystekt-band-1440.webp" sizes="(max-width: 860px) 100vw, 82vw"
  srcset="../public/media/dystekt-band-960.webp 960w, ../public/media/dystekt-band-1440.webp 1440w, ../public/media/dystekt-band-1920.webp 1920w, ../public/media/dystekt-band-2880.webp 2880w"
  alt="Dystekt in a brick alley">`

const art=`<img class="art" src="assets/abbey.jpg" alt="" fetchpriority="high">`
const listen=`<button class="button listen" id="listen"></button>`
function home(){
  const dates=allEvents.filter(g=>!past(g)).slice(0,3)
  return `<section class="cover">
    ${art}
    <h1>${logo}</h1>
    <div class="feature"><h2><a href="#/music">Sneak Peek</a></h2>
      ${listen}
      ${socials}
    </div>
  </section>
  ${dates.length?`<section class="tour narrow"><h2>Upcoming shows</h2>
    ${dates.map(g=>`<article>
      ${stamp(g)}<div><a href="${eventUrl(g)}"><strong>${venue(g).city} · ${venue(g).name}</strong>${bill(g)}</a></div>
      <a class="action" href="${eventUrl(g)}">Details</a>
      ${g.ticket?external(g.ticket,'Tickets','button'):'<span>Door tickets</span>'}
    </article>`).join('')}
    <a class="action" href="#/gigs">All gigs ${icon('arrow-right')}</a></section>`:''}
  <section class="live narrow"><h2>Live videos</h2>
    ${clips()}
    <a class="action" href="#/videos">All videos ${icon('arrow-right')}</a>
  </section>
  <section class="band narrow" id="band">
    <h2>The band</h2>
    <button class="portrait" data-large="../public/media/dystekt-band.jpg" aria-label="View full band photograph">
      ${photo}<span class="lens">${icon('zoom-in')}</span>
    </button>
    <p class="origin">Melodic death metal from Cologne, Germany</p>
    <div class="spread">${bio}<section><h3>Line-up</h3>${members}</section></div>
    <div class="follow"><h3>Stay up to date.</h3>${socials}</div>
  </section>`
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
  <span class="lens">${icon('zoom-in')}</span></button>`

function gigRow(g){
  return `<article class="listing">
    <h3><a href="${eventUrl(g)}">${esc(g.title)}${icon('arrow-up-right')}</a></h3>
    <div class="gig-top">
      ${flyer(g)}
      <div>${stamp(g)}<strong>${venue(g).name}</strong><p>${venue(g).city}</p></div>
    </div>
    ${facts(g,false)}
    ${gigActions(g,false)}
  </article>`
}
function gigList(){
  const upcoming = allEvents.filter(g=>!past(g)), archive = allEvents.filter(past).reverse()
  const section = (events,label,id) => `<section id="${id}" class="shows">
    <h2>${label}</h2><div class="bills">${events.map(gigRow).join('')}</div>
    </section>`
  return `<div class="page"><div class="linehead"><h1>Gigs</h1>
    <p>${gigs.eyebrow.split(' / ').pop()}</p>
    ${archive.length && upcoming.length?'<button class="jump" data-scroll="past">Past shows '+icon('arrow-down')+'</button>':''}
    </div>
    ${upcoming.length?section(upcoming,gigs.intro,'upcoming'):''}
    ${archive.length?section(archive,'Past shows','past'):''}
  </div>`
}
function detailPage(g) {
  const pos=allEvents.indexOf(g), v=venue(g)
  const adjacent = (e,title,arrow) => e?`<a href="${eventUrl(e)}" title="${esc(e.title)}">${arrow==='left'?icon('arrow-left'):''}${title}${arrow==='right'?icon('arrow-right'):''}</a>`:'<span></span>'
  return `<div class="page detail">
    <h1>${esc(g.title)}</h1>
    <div class="concert">
      ${flyer(g)}
      <section class="admit">
        <time datetime="${iso(g)}">${dateLabel(iso(g))}</time>
        <div>
         <h2>${v.name}</h2>
         <p>Dystekt live at ${v.name} in ${v.city}.</p>
         ${facts(g,true)}
         ${gigActions(g,true)}
        </div>
      </section>
    </div>
    ${g.info?`<section class="notes"><h2>About the show</h2>
      <div>${g.info.map(s=>`<section><h3>${esc(s.heading)}</h3>${s.paragraphs.map(p=>`<p>${esc(p)}</p>`).join('')}${s.bands?bands(s.bands):''}</section>`).join('')}</div></section>`:''}
    <nav class="adjacent" aria-label="More gigs">${adjacent(allEvents[pos-1],'Earlier show','left')}<a href="#/gigs">All gigs</a>${adjacent(allEvents[pos+1],'Later show','right')}</nav>
  </div>`
}

function musicPage(){
  return `<section class="page studio">
    <div class="sleeve">${art}${logo}</div>
    <div class="track">
      <h1>${music.title.join(' ')}</h1>
      <p class="release">${track.artist} &nbsp;·&nbsp; ${music.release}</p>
      <p class="record-note">${music.note}</p>
      ${listen}
      ${external(music.followUrl,music.followLabel+icon('arrow-up-right'))}
      <div class="save">${downloadLink(track,'action')}<span>${track.format} · ${fileSize(track.bytes)}</span></div>
    </div>
  </section>`
}
function videoPage(){
  return `<div class="page"><h1>Videos</h1>
    <p class="lead">From the stage. Watch our live gigs.</p>
    ${clips()}</div>`
}
function clips(){
  return `<div class="cuts">${videos.map(video=>{
      const g = allEvents.find(e=>iso(e)===video.date)
      const u = new URL(video.url)
      const id = u.searchParams.get('v') || u.pathname.split('/').pop()
      return `<article class="cut">
        <a class="film" href="${video.url}" aria-label="Watch ${esc(video.name)} on YouTube" target="_blank" rel="noopener noreferrer">
          <div>
            ${g?`<img src="${media+g.image}" alt="">`:''}
            <img class="thumb" src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" alt="">
            <span>${icon('play')}</span>
          </div>
        </a>
        <div><h2>${esc(video.name)}</h2>
          <time datetime="${video.date}">${dateLabel(video.date)}</time>
          ${external(video.url,'Watch on YouTube '+icon('arrow-up-right'),'button')}
          ${g?`<a class="action" href="${eventUrl(g)}">Event details ${icon('arrow-right')}</a>`:''}
        </div>
      </article>`
    }).join('')}</div>`
}
function postsPage(){
  const url = 'https://www.instagram.com/dystektofficial/'
  return `<section class="page feed">
    <h1>Posts</h1>
    <p class="lead">Posts, reels and moments from the band.</p>
    <div class="handle">
      ${external(url,'@dystektofficial '+icon('arrow-up-right'),'account')}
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
  return `<div class="page"><h1>Downloads</h1><p class="lead">${downloads.intro}</p>
    <div class="files">${downloads.items.map(item=>`<article>
      <a class="preview" download href="${media+item.file}" aria-label="${item.downloadLabel}">
        ${item.file.endsWith('.zip')?photo+'<div>'+logo+'</div>':'<img src="assets/stage.png" alt="Dystekt stage plot from the tech rider">'}
      </a>
      <h2>${item.name}</h2><p>${item.description}</p>
      <div>${downloadLink(item)}<span>${item.format} · ${fileSize(item.bytes)}</span></div>
    </article>`).join('')}</div></div>`
}
function contactPage(){
  return `<div class="page contact-page"><h1>Contact</h1>
    <div class="mail"><a href="mailto:${email}">${email}</a>
        <button aria-label="Copy email address" title="Copy email address" id="copy">${icon('copy')}</button>
        <span id="copy-status" role="status"></span>
    </div>
    ${contactLede}
    ${contact.replace(/<p class="contact-label">.*?<\/p>/g,'')}
    <div class="contact-files">${downloads.items.map(item=>downloadLink(item,'action')).join('')}</div></div>`
}
function legalPage(){
  return '<div class="page imprint-page"><h1>Imprint</h1>'+
    `<div class="wrap legal">
      <nav aria-label="Sections">${[['provider','Provider'],['contact','Contact'],['content','Responsibility'],['dispute','Disputes'],['privacy','Privacy information']].map(([id,title])=>`<button data-scroll="${id}-heading">${title} ${icon('arrow-down')}</button>`).join('')}</nav>
      ${imprint.replace('<p class="eyebrow red">Data protection</p>','')}
    </div></div>`
}
function missingPage(){
  return `<div class="page missing"><h1>404</h1><h2>Page not found.</h2>
    <p>Signal lost. The page you were looking for does not exist or has moved.</p>
    <p aria-live="polite">Returning home in <strong id="seconds">5</strong> seconds.</p>
    <a class="button" href="#/">${icon('arrow-left')} Go home now</a></div>`
}


site.innerHTML=nav+'<div class="backdrop"></div><div id="sheet"><main tabindex="-1"></main>'+footer+'</div>'+deck
const main=site.querySelector('main')
const audio=site.querySelector('audio')
const play=site.querySelector('#play')
function toggleAudio(){
  if(!audio.paused) return audio.pause()
  site.classList.add('player-open')
  audio.play().catch(()=>{
    site.querySelector('.now').textContent='Audio unavailable'
    play.disabled=true
    const record=site.querySelector('.record-note')
    if(record)record.textContent='Audio could not play in this browser. You can still download the FLAC. '+music.note
  })
}
function updateButtons(){
  const label=audio.paused?'Play':'Pause'
  const symbol=icon(label.toLowerCase())
  site.classList.toggle('playing',!audio.paused)
  play.innerHTML=symbol
  play.setAttribute('aria-label',label+' Sneak Peek')
  const listen=site.querySelector('#listen')
  if(listen){
    listen.innerHTML=symbol+(audio.paused?(audio.currentTime>0&&!audio.ended?'Resume':'Listen now'):'Pause')
  }
}
function initPlayer(){
  const seek=site.querySelector('.wave input')
  const elapsed=site.querySelector('#elapsed')
  const total=site.querySelector('#total')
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
  play.onclick=toggleAudio
  seek.oninput=()=>{audio.currentTime=Number(seek.value)}
  audio.ontimeupdate=audio.onloadedmetadata=update
  audio.onplay=audio.onpause=updateButtons
  update()
}
initPlayer()
function menu(open){
  const button=site.querySelector('.toggle')
  button.setAttribute('aria-expanded',open)
  button.innerHTML=open?'Close '+icon('x'):'Menu '+icon('menu')
  site.querySelector('.rail').classList.toggle('open',open)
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
  if(site.querySelector('.rail.open')) menu(false)
  if(e.target.closest('a')?.getAttribute('href') === location.hash) {
    if(location.hash==='#/band') document.getElementById('band').scrollIntoView()
    else window.scrollTo(0,0)
  }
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
  if(button.matches('#listen')) toggleAudio()
  if(button.id==='stop'){
    audio.pause()
    audio.currentTime=0
    site.classList.remove('player-open')
    updateButtons()
  }
  if(button.id==='copy') copyEmail()
  if(button.id==='load-posts') loadPosts(button)
}
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && site.querySelector('.rail.open')){
    menu(false)
    site.querySelector('.toggle').focus()
  }
})

const routes={'/':home,'/band':home,'/gigs':gigList,'/music':musicPage,'/videos':videoPage,'/instagram':postsPage,'/downloads':downloadsPage,'/contact':contactPage,'/imprint':legalPage}
let countdown
function render(){
  window.clearInterval(countdown)
  if(zoom.open) zoom.close()
  menu(false)
  const route=location.hash.slice(1)||'/'
  const gig=allEvents.find(g=>'/gigs/'+iso(g)===route)
  const active=gig?'/gigs':route
  document.title=(gig?.title||links[route]||(route==='/imprint'?'Imprint & Privacy':'Page not found'))+' — Dystekt'
  const page=gig?detailPage(gig):(Object.hasOwn(routes,route)?routes[route]:missingPage)()

  site.classList.toggle('front',route==='/'||route==='/band')
  site.querySelector('.backdrop').innerHTML=['/','/band','/music'].includes(route)?'':art
  main.className=gig?'event':Object.hasOwn(routes,route)?route==='/band'?'home':route.slice(1)||'home':'lost'
  main.innerHTML=page
  site.querySelectorAll('.rail nav a').forEach(a=>{
    if(a.getAttribute('href')==='#'+active) a.setAttribute('aria-current','page')
    else a.removeAttribute('aria-current')
  })
  updateButtons()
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
  if(route==='/band')document.getElementById('band').scrollIntoView()
  else window.scrollTo(0,0)
}
window.addEventListener('hashchange',()=>{render();site.querySelector('main').focus({preventScroll:true})})
render()



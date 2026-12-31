// Run after the site's static export to refresh the file:// preview.
import { readFileSync, writeFileSync, statSync } from 'node:fs'

const local = path => new URL(path, import.meta.url)
const read = path => readFileSync(local('../' + path), 'utf8')
const json = name => JSON.parse(read('data/' + name + '.json'))
const extract = (name, pattern) => read('out/' + name + '.html').match(pattern)[0].replaceAll('<!-- -->', '')
const downloads = json('downloads')
const music = json('music')
for (const item of [...downloads.items, ...music.tracks]) {
  item.bytes = statSync(local('../public' + item.file)).size
}
const data = {
  gigs: json('gigs'), videos: json('videos'), music, downloads,
  bio: extract('index', /<div class="intro-body">[\s\S]*?<\/div>/),
  members: extract('index', /<ul class="members-list">[\s\S]*?<\/ul>/),
  social: extract('index', /<div class="social-list">[\s\S]*?<\/div>/),
  contact: extract('contact', /<section class="contact-list wrap"[\s\S]*?<\/section>/),
  contactLede: extract('contact', /<p class="page-lede">[\s\S]*?<\/p>/),
  imprint: extract('imprint', /<div class="legal-content wrap">[\s\S]*?<\/div>/),
  posts: read('app/instagram/page.tsx').match(/https:\/\/www\.instagram\.com\/(?:p|reel)\/[^"]+\/embed\/captioned\//g)
}
writeFileSync(local('content.js'), '// Local content snapshot for the design review. See snapshot.mjs.\nwindow.dystekt = ' + JSON.stringify(data, null, 2) + '\n')

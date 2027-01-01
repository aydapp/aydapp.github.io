const covers=[
  ['dm.jpg','Дворец молодежи','Солнце'],
  ['isart.jpg','ISART','Давай сойдём с ума'],
  ['selado.jpg','selado','leonida after dark']
]
let current=0
for(const button of document.querySelectorAll('[data-step]'))button.onclick=()=>{
  current=(current+Number(button.dataset.step)+covers.length)%covers.length
  const [file,artist,title]=covers[current]
  const image=document.getElementById('sleeve')
  image.src=file
  image.alt='Обложка сингла «'+title+'»'
  document.getElementById('artist').textContent=artist
  document.getElementById('title').textContent=title
}
const captions={
  card:[document.getElementById('shot').alt,document.getElementById('caption').textContent],
  album:['Альбом «ДМ» проекта «Дворец молодежи» с треклистом из 11 песен в приватном режиме AYDAPP','Откройте альбом, чтобы проверить порядок треков, послушать записи или перейти к отдельной песне.'],
  search:['Поиск «Солнце» в AYDAPP. Найдены «Солнце» проекта «Дворец молодежи» и «Красное солнце» проекта MOUNT VII.','Найдите трек по названию, артисту или альбому. Можно ввести даже часть имени аудиофайла.'],
  calendar:['Календарь релизов','Смотрите планы всех артистов на одном экране и выбирайте свободную пятницу для релиза.'],
}
const tabs=document.querySelectorAll('[data-key]')
for(const button of tabs)button.onclick=()=>{
  const key=button.dataset.key
  for(const tab of tabs)tab.setAttribute('aria-pressed',String(tab===button))
  const shot=document.getElementById('shot')
  shot.src=key+'.png'
  document.getElementById('zoom').href=shot.src
  shot.alt=captions[key][0]
  document.getElementById('caption').textContent=captions[key][1]
}
// The HTML links point to the verified preview even if the GitHub API is unavailable.
// Only replace them as a set, so both installers and their checksums stay in sync.
async function downloads(){
  try{
    const response=await fetch('https://api.github.com/repos/aydapp/desktop/releases/latest',{signal:AbortSignal.timeout(10000),credentials:'omit'})
    if(!response.ok)return
    const {tag_name:tag,assets,draft,prerelease}=await response.json()
    if(draft||prerelease||!/^v\d+\.\d+\.\d+$/.test(tag)||!Array.isArray(assets))return
    const base='https://github.com/aydapp/desktop/releases/'
    const files={mac:'AYDAPP-macOS-arm64.dmg',win:'AYDAPP-Windows-x64.exe',checksums:'SHA256SUMS.txt'}
    const url=name=>base+'download/'+tag+'/'+name
    if(!Object.values(files).every(name=>assets.some(a=>a.name===name&&a.state==='uploaded'&&a.size>0&&a.browser_download_url===url(name))))return
    for(const [id,name] of Object.entries(files))document.getElementById(id).href=url(name)
    document.getElementById('instructions').href=base+'tag/'+tag
    document.getElementById('version').textContent='Стабильная версия '+tag.slice(1)
    document.getElementById('previewLabel').hidden=true
    document.getElementById('status').textContent='Перед обновлением сохраните копию библиотеки и внешних файлов.'
  }catch{
    // Keep the pinned release when offline or rate-limited.
  }
}
if(location.protocol==='https:')downloads()

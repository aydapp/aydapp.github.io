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
const retry=document.getElementById('retry'),message=document.getElementById('status')
async function downloads(){
  retry.hidden=true
  try{
    const response=await fetch('https://api.github.com/repos/aydapp/desktop/releases/latest',{signal:AbortSignal.timeout(10000),credentials:'omit'})
    if(response.status===404){message.textContent='Установщики появятся после первого стабильного выпуска.';return}
    if(!response.ok)throw Error()
    const {tag_name:tag,assets,draft,prerelease}=await response.json()
    if(draft||prerelease||!/^v\d+\.\d+\.\d+$/.test(tag))return
    const base='https://github.com/aydapp/desktop/releases/'
    let count=0
    for(const [id,name] of [['mac','AYDAPP-macOS-arm64.dmg'],['win','AYDAPP-Windows-x64.exe']]){
      if(!assets.some(a=>a.name===name&&a.state==='uploaded'&&a.size>0&&a.browser_download_url===base+'download/'+tag+'/'+name))continue
      const link=document.getElementById(id)
      link.href=base+'latest/download/'+name
      link.removeAttribute('aria-disabled')
      count++
    }
    message.textContent=count?'Стабильная версия '+tag.slice(1)+(count===1?'. Вторая сборка пока недоступна.':''):'Установщики пока не опубликованы.'
  }catch{
    message.textContent='Не удалось проверить наличие сборок.'
    retry.hidden=false
  }
}
retry.onclick=downloads
if(location.protocol==='https:')downloads()

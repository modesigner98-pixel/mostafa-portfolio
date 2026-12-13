'use strict';
const $=s=>document.querySelector(s)
const hero=[3,8,17],order=[...hero,0,1,2,4,5,6,7,9,10,11,12,13,14,15,16,18,19,20]
const local={3:'hala.mp4',8:'falcon.mp4',17:'noor.mp4'}
const posters={3:'car.jpg',8:'beach.jpg',17:'testnoor.jpg'}
const scenes={...posters,3:'dubai.jpg'}
const player=$('dialog'),screenBox=$('#screen')
let featured=3,selection=order,current,playlist
function button(label,action){
 const el=document.createElement('button')
 el.type='button'
 el.setAttribute('aria-label',label)
 el.onclick=action
 return el
}
function choose(i){
 featured=i
 $('#heroImage').dataset.key=i
 $('#heroImage').src=scenes[i]
 $('#filmName').textContent=films[i][0]
 $('#play').setAttribute('aria-label','Play '+films[i][0])
 Array.from($('#switch').children).forEach((el,k)=>el.setAttribute('aria-pressed',hero[k]===i))
}
for(const i of hero){
 const b=button('Feature '+films[i][0],()=>choose(i))
 b.innerHTML='<img src="'+scenes[i]+'" alt="">'
 $('#switch').append(b)
}
choose(3)
$('#play').onclick=()=>openFilm(featured,hero)
function card(i,list=selection){
 const [name,category,cover]=films[i]
 const b=button('Play '+name,()=>openFilm(i,list))
 b.className='card'
 const pic=cover==="new-7"?'<span class="swatch valueCover">Brand value</span>':i===12||i===13?'<span class="swatch" style="background:'+(i===12?'#f2ba94;color:#462516':'#681c36')+'">'+name+'</span>':'<img loading="lazy" alt="" src="'+(posters[i]||covers[cover])+'">'
 b.innerHTML='<span class="frame '+(i===9?'red':'')+'">'+pic+'<i class="play"></i></span><span class="meta"><b>'+name+'</b><small>'+category+'</small></span>'
 return b
}
const groups=[
 ['Films',order.filter(i=>['Brand & Event','Interviews'].includes(films[i][1]))],
 ['AI',order.filter(i=>films[i][1]==='AI & CGI')],
 ['Fashion',order.filter(i=>films[i][1]==='Fashion')],
 ['Automotive',films.flatMap((film,i)=>film[1]==='Automotive'?[i]:[])],
 ['Creator',films.flatMap((film,i)=>film[1]==='Creator'?[i]:[])]
]
function selectGroup(name,ids){
 selection=ids
 for(const b of $('#filters').children)b.setAttribute('aria-pressed',b.dataset.name===name)
 $('#grid').dataset.group=name
 $('#grid').replaceChildren(...ids.map(i=>card(i,ids)))
}
for(const [name,ids] of groups){
 const b=button(name+' ('+ids.length+')',()=>{
  selectGroup(name,ids)
  history.replaceState(null,'','#'+name.toLowerCase())
 })
 b.dataset.name=name
 b.innerHTML=name+'<sup>'+ids.length+'</sup>'
 $('#filters').append(b)
}
const groupForHash={films:'Films',ai:'AI',fashion:'Fashion',automotive:'Automotive',creator:'Creator'}
function currentGroup(){
 return groups.find(([name])=>name===groupForHash[location.hash.slice(1)])||groups[0]
}
selectGroup(...currentGroup())
function revealWork(){
 $('#work').scrollIntoView()
}
if(Object.hasOwn(groupForHash,location.hash.slice(1)))requestAnimationFrame(revealWork)
window.addEventListener('hashchange',()=>{
 if(!Object.hasOwn(groupForHash,location.hash.slice(1)))return
 selectGroup(...currentGroup())
 revealWork()
})
const guideToggle=$('#guideToggle'),guidePanel=$('#guidePanel'),guideImage=guideToggle.querySelector('img')
let poseTimer
function setGuide(open,pose){
 clearTimeout(poseTimer)
 guidePanel.hidden=!open
 guideToggle.setAttribute('aria-expanded',open)
 guideImage.src='guide-'+(pose||(open?'ask':'hello'))+'.webp'
}
guideToggle.onclick=()=>setGuide(guidePanel.hidden)
function closeGuide(){
 setGuide(false)
 guideToggle.focus()
}
$('#guideClose').onclick=closeGuide
document.addEventListener('keydown',event=>{
 if(event.key==='Escape'&&!guidePanel.hidden&&!player.open)closeGuide()
})
for(const [id,label] of [...Object.entries(groupForHash),['about','About me'],['toolkit','Creative Toolkit'],['brands','Brands'],['contact','Contact']]){
 const link=document.createElement('a')
 link.href='#'+id
 link.textContent=label==='Creator'?'Creator Projects':label
 link.addEventListener('click',()=>{
  setGuide(false,'point')
  poseTimer=setTimeout(()=>setGuide(false),1400)
  const group=groups.find(([name])=>name===label)
  if(group)selectGroup(...group)
  const destination=$(group?'#work':'#'+id)
  destination.tabIndex=-1
  requestAnimationFrame(()=>{
   destination.focus({preventScroll:true})
   if(group)revealWork()
  })
 })
 $('#guideChoices').append(link)
}
function stop(){
 const v=screenBox.querySelector('video')
 if(v){v.pause();v.removeAttribute('src');v.load()}
 screenBox.replaceChildren()
}
function embed(i){
 const frame=document.createElement('iframe')
 frame.title=films[i][0]
 frame.src='https://drive.google.com/file/d/'+films[i][3]+'/preview'
 frame.allow='autoplay; fullscreen; picture-in-picture; encrypted-media'
 frame.allowFullscreen=true
 screenBox.replaceChildren(frame)
}
function openFilm(i,list){
 stop()
 current=i;playlist=list
 $('#title').textContent=films[i][0]
 if(!player.open)player.showModal()
 if(!local[i])return embed(i)
 const v=document.createElement('video')
 v.controls=true;v.playsInline=true;v.poster=posters[i]
 v.addEventListener('error',()=>{if(v.isConnected&&player.open)embed(i)},{once:true})
 v.src=local[i]
 screenBox.append(v)
 v.play().catch(()=>{})
}
$('#close').onclick=()=>player.close()
player.onclose=stop
player.onclick=e=>{if(e.target===player)player.close()}
$('#retry').onclick=()=>openFilm(current,playlist)
$('#next').onclick=()=>openFilm(playlist[(playlist.indexOf(current)+1)%playlist.length],playlist)

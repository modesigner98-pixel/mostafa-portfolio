'use strict';
const $=s=>document.querySelector(s)
const hero=[3,8,17],order=[...hero,0,1,2,4,5,6,7,9,10,11,12,13,14,15,16,18,19,20]
const local={3:'hala.mp4',8:'falcon.mp4',17:'noor.mp4'}
const posters={3:'car.jpg',8:'beach.jpg',17:'testnoor.jpg'}
const scenes={...posters,3:'dubai.jpg'}
const player=$('dialog'),screenBox=$('#screen')
let featured=3,selection=order,current,playlist,expanded=false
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
function card(i){
 const [name,category,cover]=films[i]
 const b=button('Play '+name,()=>openFilm(i,selection))
 b.className='card'
 const pic=i===12||i===13?'<span class="swatch" style="background:'+(i===12?'#f2ba94;color:#462516':'#681c36')+'">'+name+'</span>':'<img loading="lazy" alt="" src="'+(posters[i]||covers[cover])+'">'
 b.innerHTML='<span class="frame '+(i===9?'red':'')+'">'+pic+'<i class="play"></i></span><span class="meta"><b>'+name+'</b><small>'+category+'</small></span>'
 return b
}
function render(){
 const visible=expanded?selection:selection.slice(0,9)
 $('#grid').replaceChildren(...visible.map(card))
 $('#more').hidden=selection.length<=visible.length
}
for(const genre of ['All','Brand & Event','Fashion','Interviews','AI & CGI']){
 const b=button(genre,()=>{
  selection=genre==='All'?order:order.filter(i=>films[i][1]===genre)
  expanded=genre!=='All'
  for(const other of $('#filters').children)other.setAttribute('aria-pressed',other===b)
  render()
 })
 b.textContent=genre
 b.setAttribute('aria-pressed',genre==='All')
 $('#filters').append(b)
}
$('#more').onclick=()=>{expanded=true;render();$('#grid').children[9].focus({preventScroll:true})}
render()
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

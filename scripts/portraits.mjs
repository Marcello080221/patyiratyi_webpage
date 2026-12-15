import {crc32,deflateSync} from 'node:zlib'
import {mkdirSync,writeFileSync} from 'node:fs'
const root='public/art/pixel/'
mkdirSync(root,{recursive:true})
const ink='241d31',gold='f7c86b'
const pixels=Buffer.alloc(32*129)
const layers=new Map()
function rect(x,y,w,h,color){
  for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){
    if(i>=0&&i<32&&j>=0&&j<32)pixels.writeUInt32BE(parseInt(color+'ff',16),129*j+1+4*i)
  }
}
function number(value){
  const buf=Buffer.alloc(4)
  buf.writeUInt32BE(value)
  return buf
}
function chunk(type,data){
  const body=Buffer.concat([Buffer.from(type),data])
  return Buffer.concat([number(data.length),body,number(crc32(body))])
}
function save(name){
  layers.set(name,Buffer.from(pixels))
  const header=Buffer.concat([number(32),number(32),Buffer.from([8,6,0,0,0])])
  writeFileSync(root+name+'.png',Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',header),chunk('IDAT',deflateSync(pixels)),chunk('IEND',Buffer.alloc(0))]))
  pixels.fill(0)
}
const skin=['ffcf95 d78358','df976a a65145','94533d 623141','ffe2b6 e79a71','bc7954 864139','75443d 4d2732']
skin.forEach((pair,id)=>{
  const [light,shadow]=pair.split(' ')
  rect(13,20,6,9,shadow)
  for(let y=7;y<25;y++){
    const edge=y<10?9:y<19?7:y<22?8:10+(y-22)
    rect(edge-1,y,34-2*edge,1,ink)
    rect(edge,y,32-2*edge,1,shadow)
    rect(edge+1,y,29-2*edge,1,light)
  }
  for(const x of [5,24]){
    rect(x,15,3,5,ink);rect(x+1,16,2,3,shadow)
  }
  for(const x of [10,19]){
    rect(x-1,13,5,1,ink)
    rect(x+(id%2?0:1),15,3,3,ink)
    rect(x+1,15,1,1,'fff8dc')
    rect(x,19,3,1,shadow)
    if(id%2)rect(x===10?13:18,14,2,1,ink)
  }
  rect(15,18,2,1,shadow)
  rect(14,21,4,1,ink)
  if(id%2===0)rect(18,20,1,1,ink)
  if(id===2||id===5)for(let i=0;i<5;i++)rect(10+i*2,22+(i%2),1,1,ink)
  if(id===3)rect(21,12,1,8,'bf5950')
  save('face-'+id)
})
const colors=['703d38 ca7341','263455 587594','b97c37 ffdd86','733451 d86a73','594072 b68bbc','336464 62bda5','8d8891 ffead1','86362e f2944e','235046 75ab72','59372f a76344','423555 9b66bd','394669 90b4d2']
const fringe=['764443222123344567','984332223456777899','555555555555555555','975321012367544359','863464347655432368','974321133112334679','985421001100124589','876543210123456789','984433443344334489','655443322112233456','954444543234444459','754323454543234457']
colors.forEach((pair,id)=>{
  const [base,shine]=pair.split(' ')
  const length=[19,29,18,23,27,17,29,20,24,16,28,21][id]
  if(length>21){
    for(const x of [3,23]){
      rect(x,10,6,length-8,ink)
      rect(x+1,11,4,length-10,base)
      rect(x+2,14,1,length-15,shine)
    }
    save('back-'+id)
  }
  for(let x=0;x<22;x++){
    const d=Math.min(x,21-x)
    const top=[10,7,5,4,3,3,2][Math.min(6,d)]+(id%3===0?x%3:0)
    const end=d<3?length-d:Math.min(13,7+Number(fringe[id][x-2]))
    rect(x+5,top,1,end-top+1,ink)
    if(d)rect(x+5,top+1,1,end-top-1,base)
    if(d>1&&x%4&&x<17)rect(x+5,top+2,1,2,shine)
  }
  if(id%3===1){rect(20,1,7,5,ink);rect(21,2,5,3,base);rect(21,5,4,1,gold)}
  save('hair-'+id)
  const [cloth,trim]=colors[(id+4)%12].split(' ')
  for(let y=24;y<32;y++){
    const edge=Math.max(1,10-(y-24)*2)
    rect(edge,y,32-edge*2,1,ink)
    rect(edge+2,y+1,28-edge*2,1,cloth)
    const inset=Math.min(15,9+y-24)
    for(const x of [inset,30-inset])rect(x,y,2,1,id%2?gold:trim)
  }
  for(const x of [5,22]){
    rect(x,27,5,2,trim)
    rect(x+1,29,3,1,id%3?ink:gold)
  }
  rect(14,28,4,3,gold);rect(15,29,2,2,shine)
  save('coat-'+id)
})

// Each column is a hairstyle. Each row is a face and clothing combination.
const width=12*32,height=6*12*32
const atlas=Buffer.alloc((width*4+1)*height)
for(let face=0;face<6;face++)for(let coat=0;coat<12;coat++)for(let hair=0;hair<12;hair++){
  const parts=['back-'+hair,'face-'+face,'coat-'+coat,'hair-'+hair]
  for(const name of parts){
    const layer=layers.get(name)
    if(!layer)continue
    for(let y=0;y<32;y++)for(let x=0;x<32;x++){
      const source=y*129+1+x*4
      const target=((face*12+coat)*32+y)*(width*4+1)+1+(hair*32+x)*4
      if(layer[source+3])layer.copy(atlas,target,source,source+4)
    }
  }
}
mkdirSync('docs/proba',{recursive:true})
const header=Buffer.concat([number(width),number(height),Buffer.from([8,6,0,0,0])])
writeFileSync('docs/proba/portrék.png',Buffer.concat([
  Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',header),chunk('IDAT',deflateSync(atlas)),chunk('IEND',Buffer.alloc(0))
]))

"use client";
import {useEffect,useRef} from 'react';
import * as THREE from 'three';
import {products} from './data';

// Box faces remain real geometry: their UVs drive the animated grid and pointer trail.
const vertex=`varying vec2 tex; varying vec3 norm; varying vec2 slide;
void main(){tex=uv;norm=normal;
vec3 tx=normalize(normalMatrix*vec3(1.,0.,0.));
vec3 tz=normalize(normalMatrix*vec3(0.,0.,-1.));
vec3 ny=normalize(normalMatrix*vec3(0.,1.,0.));
slide=-vec2(tx.z,tz.z)/max(ny.z,.0001);
gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const fragment=`uniform vec3 tint; uniform float strength; uniform float time; uniform float seed; uniform float holeProgress; uniform float influence; uniform sampler2D movie; uniform sampler2D trail; uniform float mask[25];
varying vec2 tex; varying vec3 norm; varying vec2 slide;
float hash(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float noise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z)*2.-1.;}
float aa(float v){float w=max(fwidth(v),.0001);return smoothstep(-w,w,v);}
vec3 recess(vec2 uv,float depth,vec3 base,vec2 shade){vec2 back=uv+slide*depth;float visible=aa(min(min(back.x,1.-back.x),min(back.y,1.-back.y)));vec3 wall=mix(mix(tint,vec3(.0044),shade.x),mix(tint,vec3(.0044),shade.y),aa(uv.x+uv.y-1.));return mix(wall,base,visible);}
void main(){vec3 c=tint;
if(norm.z>.5){vec3 v=texture2D(movie,tex).rgb;v*=step(.1,dot(v,vec3(.2126,.7152,.0722)));c=v*tint;}
else if(norm.y>.5){
float gap=.03;float size=.164;float stride=.194;
vec2 cell=clamp(floor((tex-gap)/stride),0.,4.);vec2 uv=(tex-gap-cell*stride)/size;
vec2 edge=min(uv,1.-uv);float inside=aa(min(edge.x,edge.y)*size);
int index=int(cell.x)+5*(4-int(cell.y));float dark=mask[index];
float brush=clamp((texture2D(trail,tex).r*influence-.15)/.85,0.,1.);
float depth=(.5+noise(vec3(cell+seed*vec2(5.37,3.71),time)*.85)*.35)*holeProgress;
vec3 fill=mix(recess(uv,.7*brush,vec3(1),vec2(.25,.45)),recess(uv,depth*(1.-brush*.95),vec3(.0044),vec2(.45,.85)),dark);
c=mix(tint,fill,inside);
}
c*=mix(.1,1.,strength);if(norm.x<-.5)c*=.78;if(norm.x>.5)c*=.6;
gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`;
const smooth=t=>.5-.5*Math.cos(Math.PI*Math.min(1,Math.max(0,t)));
export default function Scene({active,onSelect}){
 const host=useRef(null),controller=useRef(null),latest=useRef(onSelect);latest.current=onSelect;
 useEffect(()=>{const el=host.current;
 const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.outputColorSpace=THREE.SRGBColorSpace;el.appendChild(renderer.domElement);
 const scene=new THREE.Scene();const camera=new THREE.OrthographicCamera(-1,1,1,-1,.01,100);camera.position.set(-2,2,2);camera.lookAt(0,0,0);camera.zoom=2.5;
 const group=new THREE.Group();scene.add(group);const geo=new THREE.BoxGeometry(1,1,1);
 const trailData=new Uint8Array(25*25*4);for(let i=3;i<trailData.length;i+=4)trailData[i]=255;
 const trailTexture=new THREE.DataTexture(trailData,25,25,THREE.RGBAFormat);trailTexture.minFilter=trailTexture.magFilter=THREE.LinearFilter;trailTexture.needsUpdate=true;
 const videos=products.map(p=>{let v=document.createElement('video');v.crossOrigin='anonymous';v.src=p.video;v.loop=true;v.muted=true;v.playsInline=true;v.preload='auto';return v;});
 const sets=products.map((p,i)=>{let texture=new THREE.VideoTexture(videos[i]);texture.colorSpace=THREE.NoColorSpace;
 const uniforms={tint:{value:new THREE.Color(p.color)},strength:{value:i===0?1:0},holeProgress:{value:i===0?1:0},time:{value:0},seed:{value:i},influence:{value:0},movie:{value:texture},trail:{value:trailTexture},mask:{value:p.pattern.join('').split('').map(Number)}};
 const mat=new THREE.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,uniforms});
 const backMat=new THREE.MeshBasicMaterial({color:p.color,transparent:true,opacity:.2,side:THREE.BackSide,depthWrite:false});
 return {uniforms,mat,backMat,texture};});
 const cubes=[];for(let slot=0;slot<15;slot++){let i=slot%5;const box=new THREE.Mesh(geo,sets[i].mat);box.position.x=slot*1.5;box.rotation.y=i===0?0:-Math.PI/2;box.userData={index:i,slot};const back=new THREE.Mesh(geo,sets[i].backMat);back.visible=slot===5;back.scale.z=slot===5?7:1;box.add(back);group.add(box);cubes.push(box);}
 group.position.x=-7.5;let selected=0,targetSlot=5,move=null;videos[0].play().catch(()=>{});
 const darkFloorColor=hex=>new THREE.Color(hex).multiplyScalar(0.14);
 const floorMat=new THREE.ShaderMaterial({uniforms:{color:{value:darkFloorColor(products[0].background)},offset:{value:-7.5}},vertexShader:`varying vec3 world;void main(){vec4 p=modelMatrix*vec4(position,1.);world=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,fragmentShader:`uniform vec3 color;uniform float offset;varying vec3 world;void main(){vec2 p=vec2(world.x-offset,world.z)/.5;vec2 d=abs(fract(p-.5)-.5)/max(fwidth(p)*.8,vec2(.0001));float line=1.-min(min(d.x,d.y),1.);gl_FragColor=vec4(mix(color,vec3(1),line*.16),1.);#include <colorspace_fragment>\n}`.replace(';#include',';\n#include')});
 const floor=new THREE.Mesh(new THREE.PlaneGeometry(200,200),floorMat);floor.rotation.x=-Math.PI/2;floor.position.y=-.501;scene.add(floor);
 const ray=new THREE.Raycaster(),pointer=new THREE.Vector2(100,100);let inside=false,hoverBlend=0,prevTime=performance.now(),raf=0,isVisible=true;
 const io=new IntersectionObserver(([entry])=>{isVisible=entry.isIntersecting;if(isVisible&&!raf){prevTime=performance.now();raf=requestAnimationFrame(frame);}},{rootMargin:'150px'});io.observe(el);
 function select(index){if(index===selected)return;let now=performance.now();let base=-group.position.x/1.5;
 // Keep the visible row near its middle repetition, allowing the shortest cyclic path.
 const shift=Math.round((base-5)/5)*5;group.position.x+=shift*1.5;for(const b of cubes)b.children[0].visible=false;
 base=-group.position.x/1.5;let slot=[index,index+5,index+10].sort((a,b)=>Math.abs(a-base)-Math.abs(b-base))[0];
 const old=targetSlot-shift;targetSlot=slot;selected=index;
 for(let j=0;j<25;j++)for(let k=0;k<25;k++)trailData[(j*25+k)*4]=0;trailTexture.needsUpdate=true;hoverBlend=0;
 move={start:now,x:group.position.x,end:-slot*1.5,rot:cubes.map(b=>b.rotation.y),strength:sets.map(s=>s.uniforms.strength.value),hole:sets.map(s=>s.uniforms.holeProgress.value),color:floorMat.uniforms.color.value.clone(),old};
 cubes[slot].children[0].visible=true;if(cubes[old])cubes[old].children[0].visible=true;
 videos[index].play().catch(()=>{});
 }
 controller.current=select;
 const resize=()=>{let w=el.clientWidth,h=el.clientHeight;renderer.setSize(w,h);camera.left=-3*w/h;camera.right=3*w/h;camera.top=3;camera.bottom=-3;camera.updateProjectionMatrix();};const ro=new ResizeObserver(resize);ro.observe(el);resize();
 function position(e){const r=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);inside=true;}
 function click(){ray.setFromCamera(pointer,camera);const hit=ray.intersectObjects(cubes,false)[0];if(hit)latest.current(hit.object.userData.index);}
 const canvas=renderer.domElement;canvas.addEventListener('pointermove',position);canvas.addEventListener('pointerenter',position);canvas.addEventListener('pointerleave',()=>{inside=false;});canvas.addEventListener('click',click);
 function frame(now){if(!isVisible){raf=0;return;}let dt=Math.min(.1,(now-prevTime)/1000);prevTime=now;
 if(move){const t=Math.min(1,(now-move.start)/600),e=smooth(t);group.position.x=THREE.MathUtils.lerp(move.x,move.end,e);camera.zoom=2.5*(1-.07*Math.sin(Math.PI*t));camera.updateProjectionMatrix();floorMat.uniforms.color.value.copy(move.color).lerp(darkFloorColor(products[selected].background),e);
 sets.forEach((s,i)=>{s.uniforms.strength.value=THREE.MathUtils.lerp(move.strength[i],i===selected?1:0,e);s.uniforms.holeProgress.value=THREE.MathUtils.lerp(move.hole[i],i===selected?1:0,smooth((t-.333)/.667));});
 cubes.forEach((b,i)=>{b.rotation.y=THREE.MathUtils.lerp(move.rot[i],i%5===selected?0:-Math.PI/2,e);let back=b.children[0];if(i===targetSlot)back.scale.z=1+6*smooth((t-.2)/.8);else if(i===move.old)back.scale.z=7-6*e;});
 if(t===1){cubes.forEach((b,i)=>{b.children[0].visible=i===targetSlot;});videos.forEach((v,i)=>{if(i!==selected)v.pause();});move=null;}}
 floorMat.uniforms.offset.value=group.position.x;
 camera.updateMatrixWorld();group.updateMatrixWorld();ray.setFromCamera(pointer,camera);
 const hits=inside?ray.intersectObjects(cubes,false):[];canvas.style.cursor=hits.length?'pointer':'';
 const hit=hits[0];const uv=hit&&hit.object===cubes[targetSlot]&&hit.face.normal.y>.5&&!move?hit.uv:null;
 hoverBlend+=((uv?1:0)-hoverBlend)*Math.min(1,dt*(uv?7:2));
 for(let y=0;y<25;y++)for(let x=0;x<25;x++){let k=(y*25+x)*4;let strength=0;if(uv){let d=Math.hypot((x+.5)/25-uv.x,(y+.5)/25-uv.y)/.6;strength=1-smooth(Math.min(1,d));}trailData[k]=Math.max(trailData[k]*Math.exp(-Math.LN2/.8*dt),strength*255);}
 trailTexture.needsUpdate=true;sets.forEach((s,i)=>{s.uniforms.time.value=now/1000;s.uniforms.influence.value=i===selected?hoverBlend:0;});renderer.render(scene,camera);raf=requestAnimationFrame(frame);
 }raf=requestAnimationFrame(frame);
 return()=>{controller.current=null;cancelAnimationFrame(raf);io.disconnect();ro.disconnect();videos.forEach(v=>{v.pause();v.removeAttribute('src');v.load();});sets.forEach(s=>{s.mat.dispose();s.backMat.dispose();s.texture.dispose();});trailTexture.dispose();floorMat.dispose();floor.geometry.dispose();geo.dispose();renderer.dispose();canvas.remove();};
 },[]);
 useEffect(()=>{controller.current?.(active)},[active]);
 return <div ref={host} className="scene" aria-hidden="true"/>;
}

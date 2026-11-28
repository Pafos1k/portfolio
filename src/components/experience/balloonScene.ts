import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export async function createBalloonScene(canvas: HTMLCanvasElement, heading: HTMLHeadingElement, staticScene = false) {

  const renderer = new THREE.WebGLRenderer({ canvas, alpha:true, antialias:true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.setClearColor(0, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene();
  const room = new RoomEnvironment();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = pmrem.fromScene(room, .04);
  scene.environment = environment.texture;
  room.dispose(); pmrem.dispose();
  const material = new THREE.MeshPhysicalMaterial({color:0x08090b, metalness:.12, roughness:.24, clearcoat:1, clearcoatRoughness:.12, envMapIntensity:1.1});
  const letters: {mesh:THREE.Mesh; home:THREE.Vector3; velocity:THREE.Vector3; returnAt:number}[] = [];
  let width = 0;
  for (const char of 'EXPERIENCE') {
    const strokes: Record<string, number[][][]> = {
      E:[[[.6,1],[0,1],[0,0],[.6,0]],[[0,.5],[.48,.5]]],
      X:[[[0,1],[.6,0]],[[.6,1],[0,0]]],
      P:[[[0,0],[0,1],[.45,1],[.65,.8],[.45,.57],[0,.57]]],
      R:[[[0,0],[0,1],[.45,1],[.65,.8],[.45,.57],[0,.57]],[[.3,.57],[.68,0]]],
      I:[[[.2,0],[.2,1]]],
      N:[[[0,0],[0,1],[.65,0],[.65,1]]],
      C:[[[.65,.88],[.4,1],[.08,.85],[0,.5],[.08,.15],[.4,0],[.65,.12]]],
    };
    const pieces:THREE.BufferGeometry[]=[];
    for(const stroke of strokes[char]) {
      const points=stroke.map(([x,y])=>new THREE.Vector3(x,y-.5,0));
      const curve=new THREE.CatmullRomCurve3(points,false,'centripetal');
      pieces.push(new THREE.TubeGeometry(curve,64,.175,24,false));
      for(const point of [points[0],points[points.length-1]]) {
        const end=new THREE.SphereGeometry(.175,24,16);end.translate(point.x,point.y,0);pieces.push(end);
      }
    }
    const geometry=mergeGeometries(pieces)!;pieces.forEach(g=>g.dispose());
    const advance=char==='I'?.53:.94;
    const mesh = new THREE.Mesh(geometry,material);
    mesh.position.x=width;
    scene.add(mesh);
    letters.push({mesh,home:new THREE.Vector3(),velocity:new THREE.Vector3(),returnAt:0});
    width += advance+.2;
  }
  for (const letter of letters) { letter.mesh.position.x-=width/2; letter.home.copy(letter.mesh.position); }
  const camera = new THREE.OrthographicCamera(-1,1,1,-1,.1,100);
  const resize=()=>{
    const bounds = heading.getBoundingClientRect();
    const w = staticScene ? heading.clientWidth : window.innerWidth;
    const h = staticScene ? heading.clientHeight : window.innerHeight;
    if (!bounds.width || !bounds.height) return;
    renderer.setSize(w,h,false);
    const originalAspect = bounds.width / bounds.height;
    const originalDistance = Math.max(3.8,(width+1)/(2*Math.tan(Math.PI/12)*originalAspect));
    const unitsPerPixel = 2*Math.tan(Math.PI/12)*originalDistance / bounds.height;
    const centerX = staticScene ? w/2 : bounds.left + bounds.width/2;
    const centerY = staticScene ? h/2 : bounds.top + bounds.height/2;
    camera.left = -centerX * unitsPerPixel;
    camera.right = (w-centerX) * unitsPerPixel;
    camera.top = centerY * unitsPerPixel;
    camera.bottom = (centerY-h) * unitsPerPixel;
    camera.position.set(0,0,20);
    camera.updateProjectionMatrix(); renderer.render(scene,camera);
  };
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const raycaster=new THREE.Raycaster(), pointer=new THREE.Vector2(), point=new THREE.Vector3();
  const plane=new THREE.Plane(new THREE.Vector3(0,0,1),0);
  let dragged: typeof letters[number] | undefined;
  const offset=new THREE.Vector3();
  const hit=(e:PointerEvent)=>{
    const b=canvas.getBoundingClientRect();pointer.set((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1);
    raycaster.setFromCamera(pointer,camera);raycaster.ray.intersectPlane(plane,point);
    return raycaster.intersectObjects(letters.map(l=>l.mesh))[0];
  };
  const down=(e:PointerEvent)=>{if(!visible||document.hidden||reduced.matches||e.pointerType==='touch')return;const intersection=hit(e);dragged=letters.find(l=>l.mesh===intersection?.object);if(dragged){dragged.returnAt=Infinity;dragged.velocity.set(0,0,0);offset.copy(dragged.mesh.position).sub(point);canvas.setPointerCapture(e.pointerId);canvas.style.cursor='grabbing';canvas.dataset.dragging='true';}};
  const move=(e:PointerEvent)=>{const intersection=hit(e);if(dragged){dragged.mesh.position.copy(point).add(offset);dragged.velocity.set(0,0,0);}else canvas.style.cursor=intersection&&!reduced.matches?'grab':'default';};
  const up=(e:PointerEvent)=>{if(dragged)dragged.returnAt=performance.now()+5000;dragged=undefined;canvas.dataset.dragging='false';canvas.style.cursor='grab';if(canvas.hasPointerCapture(e.pointerId))canvas.releasePointerCapture(e.pointerId);};
  if (!staticScene) { window.addEventListener('pointerdown',down);window.addEventListener('pointermove',move);window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up); }
  let visible=true,last=0;
  const tick=(time:number)=>{const dt=Math.min((time-last)/1000,.033);last=time;
    letters.forEach((l,i)=>{if(l===dragged||time<l.returnAt)return;const target=l.home.clone();if(!reduced.matches)target.y+=Math.sin(time*.0012+i*.6)*.045;
      l.velocity.addScaledVector(target.sub(l.mesh.position),dt*35).multiplyScalar(Math.exp(-dt*8));l.mesh.position.addScaledVector(l.velocity,dt);
      l.mesh.rotation.y=reduced.matches?0:Math.sin(time*.0008+i)*.09;
      l.mesh.rotation.z=reduced.matches?0:Math.sin(time*.0007+i*1.8)*.055;
    });renderer.render(scene,camera);
  };
  const sync=()=>{renderer.setAnimationLoop(!staticScene&&visible&&!document.hidden&&!reduced.matches?tick:null);if(reduced.matches){letters.forEach(l=>{l.mesh.position.copy(l.home);l.mesh.rotation.set(0,0,0);});renderer.render(scene,camera);}};
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();});observer.observe(heading);
  const size=new ResizeObserver(resize);size.observe(heading);resize();sync();
  // The canvas lives in body; update its material from the actual theme root.
  const themeRoot=heading.closest('.portfolio-with-projects');
  const updatePalette=()=>{
    const night=themeRoot?.classList.contains('theme-night') ?? false;
    material.color.setHex(0x08090b);
    canvas.dataset.palette='black';
    renderer.render(scene,camera);
  };
  const paletteObserver=new MutationObserver(updatePalette);
  if(themeRoot)paletteObserver.observe(themeRoot,{attributes:true,attributeFilter:['class']});
  updatePalette();

  if (!staticScene) window.addEventListener('scroll',resize,{passive:true});
  window.addEventListener('resize',resize);
  document.addEventListener('visibilitychange',sync);reduced.addEventListener('change',sync);
  return {dispose(){paletteObserver.disconnect();renderer.setAnimationLoop(null);window.removeEventListener('scroll',resize);window.removeEventListener('resize',resize);observer.disconnect();size.disconnect();document.removeEventListener('visibilitychange',sync);reduced.removeEventListener('change',sync);window.removeEventListener('pointerdown',down);window.removeEventListener('pointermove',move);window.removeEventListener('pointerup',up);window.removeEventListener('pointercancel',up);letters.forEach(l=>l.mesh.geometry.dispose());material.dispose();environment.dispose();renderer.dispose();}};
}

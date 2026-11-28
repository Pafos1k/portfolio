import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export function createComputerScene(host: HTMLDivElement, onExpand: () => void) {
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;
  renderer.domElement.setAttribute('aria-hidden', 'true');
  host.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-5, 5, 5, -5, .1, 100);
  camera.position.set(7, 6, 11);
  camera.lookAt(0, 1.4, 0);
  const world = new THREE.Group();
  scene.add(world);
  const casing = new THREE.MeshStandardMaterial({ color: '#101214', roughness: .38, metalness: .18 });
  const keycap = new THREE.MeshStandardMaterial({ color: '#222529', roughness: .42, metalness: .08 });
  const pale = new THREE.MeshStandardMaterial({ color: '#fcf7de', roughness: .34 });
  const orange = new THREE.MeshStandardMaterial({ color: '#ef920e', roughness: .25, metalness: .15 });
  const dark = new THREE.MeshStandardMaterial({ color: '#19362e', roughness: .4 });
  const green = new THREE.MeshStandardMaterial({ color: '#559a49', roughness: .6 });
  const wire = new THREE.MeshStandardMaterial({ color: '#17191c', roughness: .4 });
  scene.add(new THREE.HemisphereLight('#d6fcff', '#8a6350', 2.4));
  const keyLight = new THREE.DirectionalLight('#ffecd1', 4); keyLight.position.set(-5, 8, 5); scene.add(keyLight);
  const rim = new THREE.DirectionalLight('#a7ffeb', 2); rim.position.set(5, 5, -3); scene.add(rim);
  const cursorLight = new THREE.PointLight('#aeffe6', 10, 12); cursorLight.position.set(0, 4, 4); scene.add(cursorLight);
  const targets: THREE.Mesh[] = [];
  type Action = 'screen' | 'key' | 'lamp' | 'mouse';
  function box(w: number, h: number, d: number, x: number, y: number, z: number, material: THREE.Material, parent: THREE.Object3D = world, radius = .08) {
    const mesh = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(radius, w / 3, h / 3, d / 3)), material);
    mesh.position.set(x,y,z); parent.add(mesh); return mesh;
  }
  function cylinder(top: number, bottom: number, height: number, x: number, y: number, z: number, material: THREE.Material) {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(top,bottom,height,32), material);
    mesh.position.set(x,y,z); world.add(mesh); return mesh;
  }
  function cable(points: number[][], radius = .025, parent: THREE.Object3D = world, material: THREE.Material = wire) {
    const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p as [number,number,number])));
    const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 32, radius, 8, false), material); parent.add(mesh); return mesh;
  }
  function interactive(mesh: THREE.Mesh, action: Action) { mesh.userData.action = action; targets.push(mesh); return mesh; }
  box(3.15,.55,2.1,0,.45,0,casing);
  box(1.2,.12,1.05,0,.8,-.15,keycap);
  box(.42,.55,.4,0,1.05,-.35,casing);
  for (let i=0;i<8;i++) box(.055,.14,.015,-1.2+i*.095,.46,1.06,dark);
  box(.6,.045,.025,.65,.49,1.07,dark);
  interactive(box(.19,.15,.05,1.2,.46,1.08,orange),'screen');
  const monitor = new THREE.Group(); monitor.position.set(0,2.5,-.15); world.add(monitor);
  box(2.95,2.3,1.1,0,0,-.32,casing,monitor,.2);
  box(2.77,2.12,.16,0,0,.28,keycap,monitor,.16);
  box(2.43,1.78,.12,0,.02,.39,dark,monitor,.14);
  const textures = ['/assets/experience-2011.png'].map(url =>
    new THREE.TextureLoader().load(url, loaded => {
      if (disposed) { loaded.dispose(); return; }
      fitPhoto(); wake();
    })
  );
  textures.forEach(texture => texture.colorSpace = THREE.SRGBColorSpace);
  const screenMaterial = new THREE.MeshBasicMaterial({ color: '#000000', toneMapped: false });
  interactive(box(2.29,1.65,.05,0,.02,.47,screenMaterial,monitor,.1),'screen');
  // Preserve the photo's 4:3 proportions inside the monitor bezel.
  const photo = new THREE.Mesh(
    new THREE.PlaneGeometry(2.2,1.65),
    new THREE.MeshBasicMaterial({ map: textures[0], toneMapped: false })
  );
  photo.position.set(0,.02,.497);
  monitor.add(photo);
  interactive(photo,'screen');
  function fitPhoto() {
    const texture = textures[0];
    const image = texture.image as HTMLImageElement | undefined;
    const ratio = image?.width && image?.height ? image.width / image.height : 4/3;
    const height = Math.min(1.65, 2.29 / ratio);
    photo.scale.set(height * ratio / 2.2, height / 1.65, 1);
    photo.material.map = texture;
    photo.material.needsUpdate = true;
  }

  const keyboard = new THREE.Group(); keyboard.position.set(-.25,.13,2.15); keyboard.rotation.y=-.08; world.add(keyboard);
  box(3.1,.22,1.12,0,0,0,casing,keyboard);
  const keys: THREE.Mesh[] = [];
  for(let row=0;row<4;row++) for(let col=0;col<13;col++) {
    const mesh = interactive(box(.18,.1,.17,-1.36+col*.225,.16,-.39+row*.225,row===0&&col===0?orange:keycap,keyboard,.025),'key');
    mesh.userData.restY=.16;keys.push(mesh);
  }
  const space = interactive(box(1.2,.1,.16,0,.16,.48,orange,keyboard,.025),'key');space.userData.restY=.16;keys.push(space);
  const mouse = interactive(box(.53,.32,.85,2.25,.25,2.1,casing,world,.15),'mouse');
  box(.055,.04,.19,2.25,.42,1.95,orange);
  cable([[2.25,.2,1.7],[2.9,.1,.9],[2.9,.15,-.7],[1.4,.3,-.8]]);
  cable([[-.6,.16,1.6],[-1.9,.14,1.1],[-1.95,.2,-.5],[-1.5,.4,-.7]]);
  // Lamp with a real local light and clickable shade/base.
  const base = cylinder(.5,.52,.12,-2.45,.11,-.25,orange);interactive(base,'lamp');
  cylinder(.045,.045,2.2,-2.45,1.2,-.25,dark);
  const shade = cylinder(.09,.61,.55,-2.45,2.45,-.25,orange);interactive(shade,'lamp');
  const bulbMat = new THREE.MeshStandardMaterial({color:'#ffeb9a',emissive:'#ffb63d',emissiveIntensity:2});
  const bulb = cylinder(.45,.45,.025,-2.45,2.17,-.25,bulbMat);interactive(bulb,'lamp');
  const lampLight = new THREE.PointLight('#ffb34d',9,7);lampLight.position.set(-2.45,2.05,-.25);world.add(lampLight);
  // Tiny cactus, cup and notebook complete the reference's desk arrangement.
  cylinder(.19,.14,.34,1.07,.91,.3,pale);
  cylinder(.16,.16,.015,1.07,1.085,.3,dark);
  const cactus = new THREE.Mesh(new THREE.CapsuleGeometry(.07,.36,4,12),green);cactus.position.set(1.07,1.3,.3);world.add(cactus);
  cable([[1.07,1.25,.3],[.92,1.25,.3],[.92,1.43,.3]],.045,world,green);
  cable([[1.07,1.36,.3],[1.2,1.36,.3],[1.2,1.5,.3]],.045,world,green);
  cylinder(.25,.18,.6,2.35,.35,.25,pale);cylinder(.28,.28,.07,2.35,.69,.25,orange);cylinder(.22,.22,.02,2.35,.735,.25,dark);
  box(.88,.09,1.1,-2.25,.12,1.6,pale);box(.07,.07,.85,-2.78,.1,1.6,orange);

  const pointer = new THREE.Vector2(); const raycaster = new THREE.Raycaster();
  let targetX=0,targetY=0,lookX=0,lookY=0,dragY=0,dragTarget=0;
  let lampOn=true,expression=0,pressed: THREE.Mesh | null=null,pressUntil=0;
  let down: {x:number;y:number;rotation:number;id:number} | null=null;
  let visible=false,frame=0,lastTime=0,disposed=false;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  function tick(time:number) {
    frame=0;if(disposed||!visible||document.hidden)return;
    const ease=reduced.matches?1:1-Math.exp(-Math.min((time-lastTime)/1000,.05)*8);lastTime=time;
    lookX+=(targetX-lookX)*ease;lookY+=(targetY-lookY)*ease;dragY+=(dragTarget-dragY)*ease;
    monitor.rotation.y=lookX*.32;monitor.rotation.x=-lookY*.16;world.rotation.y=dragY;
    cursorLight.position.set(lookX*4,4+lookY*2,4);
    keys.forEach(key=>key.position.y=key.userData.restY-(pressed===key&&time<pressUntil?.07:0));
    if(time>=pressUntil)pressed=null;
    renderer.render(scene,camera);
    if(!reduced.matches||pressed)frame=requestAnimationFrame(tick);
  }
  function wake(){if(!frame&&visible&&!document.hidden&&!disposed)frame=requestAnimationFrame(tick);}
  function light(){lampOn=!lampOn;lampLight.intensity=lampOn?9:0;bulbMat.emissiveIntensity=lampOn?2:0;host.dataset.lamp=lampOn?'on':'off';wake();}
  function reset(){targetX=targetY=dragTarget=0;expression=0;host.dataset.expression='0';if(!lampOn)light();wake();}
  function pick(event:PointerEvent){const r=host.getBoundingClientRect();pointer.set((event.clientX-r.left)/r.width*2-1,-(event.clientY-r.top)/r.height*2+1);raycaster.setFromCamera(pointer,camera);return raycaster.intersectObjects(targets,false)[0]?.object as THREE.Mesh | undefined;}
  function move(event:PointerEvent){
    if(!visible)return;
    if(down&&event.pointerId===down.id&&event.pointerType!=='touch')dragTarget=THREE.MathUtils.clamp(down.rotation+(event.clientX-down.x)*.006,-.7,.7);
    const r=host.getBoundingClientRect();
    targetX=THREE.MathUtils.clamp((event.clientX-r.left)/r.width*2-1,-1,1);targetY=THREE.MathUtils.clamp(-((event.clientY-r.top)/r.height*2-1),-1,1);
    if(reduced.matches)targetX=targetY=0;
    if(host.contains(event.target as Node))host.style.cursor=pick(event)?'pointer':'grab';
    wake();
  }
  function start(event:PointerEvent){down={x:event.clientX,y:event.clientY,rotation:dragTarget,id:event.pointerId};if(event.pointerType!=='touch')renderer.domElement.setPointerCapture(event.pointerId);}
  function end(event:PointerEvent){
    if(!down||event.pointerId!==down.id)return;
    const clicked=Math.hypot(event.clientX-down.x,event.clientY-down.y)<7;down=null;
    if(renderer.domElement.hasPointerCapture(event.pointerId))renderer.domElement.releasePointerCapture(event.pointerId);
    if(!clicked)return;const hit=pick(event);if(!hit)return;
    if(hit.userData.action==='lamp')light();else {if(hit.userData.action==='screen')onExpand();if(hit.userData.action==='key'){pressed=hit;pressUntil=performance.now()+180;wake();}}
  }
  function cancel(){down=null;}
  function leave(){if(!down){targetX=targetY=0;wake();}}
  function resize(){const width=host.clientWidth,height=host.clientHeight;renderer.setSize(width,height);const aspect=width/height;const span=3.6;camera.left=-span*aspect;camera.right=span*aspect;camera.top=span;camera.bottom=-span;camera.updateProjectionMatrix();
    wake();}
  const resizeObserver=new ResizeObserver(resize);resizeObserver.observe(host);
  const visibilityObserver=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(!visible&&frame){cancelAnimationFrame(frame);frame=0;}wake();});visibilityObserver.observe(host);
  function visibility(){if(document.hidden&&frame){cancelAnimationFrame(frame);frame=0;}wake();}
  window.addEventListener('pointermove',move,{passive:true});
  renderer.domElement.addEventListener('pointerdown',start);
  renderer.domElement.addEventListener('pointerup',end);
  renderer.domElement.addEventListener('pointercancel',cancel);
  host.addEventListener('pointerleave',leave);
  document.addEventListener('visibilitychange',visibility);
  reduced.addEventListener('change',reset);
  host.dataset.lamp='on';host.dataset.expression='0';host.dataset.ready='true';
  const themeRoot=host.closest('.portfolio-with-projects');
  const updatePalette=()=>{
    const night=themeRoot?.classList.contains('theme-night') ?? false;
    casing.color.set(night ? '#f5f3ee' : '#101214');
    keycap.color.set(night ? '#deded9' : '#222529');
    host.dataset.palette=night ? 'white' : 'black';
    wake();
  };
  const paletteObserver=new MutationObserver(updatePalette);
  if(themeRoot)paletteObserver.observe(themeRoot,{attributes:true,attributeFilter:['class']});
  updatePalette();

  resize();
  return {light,reset,dispose(){paletteObserver.disconnect();disposed=true;cancelAnimationFrame(frame);resizeObserver.disconnect();visibilityObserver.disconnect();window.removeEventListener('pointermove',move);renderer.domElement.removeEventListener('pointerdown',start);renderer.domElement.removeEventListener('pointerup',end);renderer.domElement.removeEventListener('pointercancel',cancel);host.removeEventListener('pointerleave',leave);document.removeEventListener('visibilitychange',visibility);reduced.removeEventListener('change',reset);textures.forEach(texture=>texture.dispose());const materials=new Set<THREE.Material>();scene.traverse(object=>{if(object instanceof THREE.Mesh){object.geometry.dispose();(Array.isArray(object.material)?object.material:[object.material]).forEach(m=>materials.add(m));}});materials.forEach(m=>m.dispose());renderer.dispose();renderer.domElement.remove();delete host.dataset.ready;}};
}

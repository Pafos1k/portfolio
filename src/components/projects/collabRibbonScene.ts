import * as THREE from 'three';
import { createSocialObjects } from './collabSocialObjects';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

/** Connected black 3D handwriting layered over the original HTML serif heading. */
export async function createCollabRibbon(host: HTMLDivElement, signal: AbortSignal) {
  if (signal.aborted) return () => {};
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  const phone = matchMedia('(max-width: 900px)').matches;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  host.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, .1, 100);
  const composition = new THREE.Group();scene.add(composition);
  composition.rotation.x = -.045;
  const environment = new RoomEnvironment();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(environment);
  scene.environment = env.texture;
  environment.dispose();pmrem.dispose();
  scene.add(new THREE.HemisphereLight('#ffffff', '#666666', 2.4));
  const key = new THREE.DirectionalLight('#ffffff', 3.2);key.position.set(-4, 7, 8);scene.add(key);
  const rim = new THREE.DirectionalLight('#ffffff', 2);rim.position.set(3, 2, -4);scene.add(rim);
  // Continuous cursive c-o-l-l-a-b stroke. Tall ascenders and descending turns
  // recreate the reference's hand-drawn loops, with real depth crossings.
  const points = [
    [-4.5,.5,.38],[-4.95,.7,.4],[-5.25,.25,.42],[-5.1,-.35,.4],[-4.6,-.48,.38],[-4.1,-.12,.35],
    [-3.7,.48,.32],[-3.15,.4,.35],[-3.05,-.2,.4],[-3.5,-.5,.38],[-3.9,-.15,.35],[-3.7,.48,.32],[-3.1,.1,.34],
    [-2.65,.3,.4],[-2.12,1.4,.38],[-2.12,2.12,.22],[-2.48,2.4,-.18],[-2.8,2.04,-.3],[-2.76,.8,-.32],[-2.63,-.6,-.3],[-2.4,-1.9,-.18],[-2.1,-2.15,.12],[-2.02,-1.45,.38],[-2.35,-.65,.4],[-2.8,-.5,.4],[-2.15,-.45,.42],
    [-1.4,.2,.4],[-.85,1.3,.38],[-.68,2.02,.2],[-.95,2.35,-.15],[-1.35,2.05,-.32],[-1.45,1.18,-.35],[-1.35,-.22,-.25],[-1.07,-.65,.34],[-.5,-.42,.42],
    [.1,.32,.4],[.58,.4,.4],[.75,-.2,.4],[.35,-.55,.4],[-.02,-.26,.4],[.1,.32,.4],[.58,.4,.35],[.7,-.5,.36],[1.15,-.4,.35],
    [1.62,.2,.36],[2.1,1.1,.34],[2.23,1.98,.15],[1.95,2.3,-.17],[1.62,1.9,-.32],[1.6,.85,-.32],[1.7,-.55,-.22],[2.0,-.18,.36],[2.2,.38,.4],[2.65,.38,.42],[2.8,-.2,.42],[2.42,-.6,.4],[1.7,-.55,.38],[2.7,-.52,.36],[3.5,-.25,.32],[4.2,.15,.28],[4.9,.65,.2]
  ];
  const path = new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p as [number,number,number])), false, 'centripetal');
  const segments=1100, radial=12;
  const geometry = new THREE.TubeGeometry(path,segments,.085,radial,false);
  const glass=new THREE.MeshPhysicalMaterial({ color:'#080808', envMapIntensity:.65, metalness:.35, roughness:.23, clearcoat:1, clearcoatRoughness:.12 });
  const tube=new THREE.Mesh(geometry,glass);composition.add(tube);
  const capMaterial=glass;
  const capGeometry=new THREE.SphereGeometry(.085,16,12);
  const startCap=new THREE.Mesh(capGeometry,capMaterial),endCap=new THREE.Mesh(capGeometry,capMaterial);composition.add(startCap,endCap);startCap.position.copy(path.getPointAt(0));
  const socialObjects = await createSocialObjects(signal);
  socialObjects.forEach(object => composition.add(object));
  if (phone) {
    const phonePositions = [
      new THREE.Vector3(4.35, 1.05, .7),
      new THREE.Vector3(4.35, -1.55, .65),
      new THREE.Vector3(-4.35, -1.55, .75),
    ];
    socialObjects.forEach((object, index) => object.position.copy(phonePositions[index]));
  }
  const socialHomes = socialObjects.map(object => ({y:object.position.y, rotation:object.rotation.clone()}));
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let ownsCursor = false;
  let previousCursor = '';
  const clearCursor = () => {
    if (ownsCursor) document.body.style.cursor = previousCursor;
    ownsCursor = false;
  };
  const socialHit = (event: MouseEvent) => {
    if (!visible || document.hidden || disposed) return;
    if (event.target instanceof Element && event.target.closest('a,button,input,textarea,select')) return;
    const bounds = renderer.domElement.getBoundingClientRect();
    if (!bounds.width || !bounds.height || event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) return;
    pointer.set((event.clientX-bounds.left)/bounds.width*2-1, -(event.clientY-bounds.top)/bounds.height*2+1);
    scene.updateMatrixWorld(true);
    raycaster.setFromCamera(pointer,camera);
    let object: THREE.Object3D | null = raycaster.intersectObjects(socialObjects,true)[0]?.object ?? null;
    while (object && !object.userData.href) object = object.parent;
    return object?.userData.href as string | undefined;
  };
  const hoverSocial = (event: PointerEvent) => {
    if (event.pointerType === 'touch') return;
    if (socialHit(event)) {
      if (!ownsCursor) previousCursor = document.body.style.cursor;
      ownsCursor = true;
      document.body.style.cursor = 'pointer';
    } else clearCursor();
  };
  const openSocial = (event: MouseEvent) => {
    if (event.defaultPrevented || event.button !== 0) return;
    const href = socialHit(event);
    if (!href) return;
    if (href.startsWith('mailto:')) window.location.href = href;
    else window.open(href,'_blank','noopener,noreferrer');
  };
  window.addEventListener('pointermove',hoverSocial,{passive:true});
  window.addEventListener('click',openSocial);
  window.addEventListener('scroll',clearCursor,{passive:true});

  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let visible=false,frame=0,disposed=false,last=0,elapsed=0,tx=0,ty=0;
  const smooth=(v:number)=>v*v*(3-2*v);
  function render(time:number) {
    frame=0;if(disposed||!visible||document.hidden)return;
    if(last)elapsed+=Math.min(time-last,80);last=time;
    // A seven-second draw / hold / retract cycle; reduced motion shows the full logo.
    const phase=(elapsed%7200)/7200;
    let progress=1;
    if(!reduced.matches)progress=phase<.48?smooth(phase/.48):phase<.66?1:phase<.96?1-smooth((phase-.66)/.3):0;
    const count=Math.floor(progress*segments);
    geometry.setDrawRange(0,count*radial*6);
    startCap.visible=endCap.visible=count>0;endCap.position.copy(path.getPointAt(count/segments));
    composition.rotation.y+=( (reduced.matches?0:tx*.08)-composition.rotation.y)*.06;
    composition.rotation.x+=( (reduced.matches?-.045:-.045+ty*.06)-composition.rotation.x)*.06;
    socialObjects.forEach((object,i) => {
      const home = socialHomes[i];
      object.position.y = home.y + (reduced.matches ? 0 : Math.sin(elapsed*.0008+i*2)*.12);
      object.rotation.y = home.rotation.y + (reduced.matches ? 0 : Math.sin(elapsed*.0005+i)*.22);
      object.rotation.z = home.rotation.z + (reduced.matches ? 0 : Math.sin(elapsed*.00065+i)*.08);
    });
    renderer.render(scene,camera);
    host.dataset.phase=progress>.99?'complete':progress<.01?'rest':phase<.48?'drawing':'retracting';
    if(!reduced.matches)frame=requestAnimationFrame(render);
  }
  function wake(){if(!frame&&visible&&!document.hidden&&!disposed)frame=requestAnimationFrame(render);}
  function resize(){const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;renderer.setSize(w,h);camera.aspect=w/h;camera.position.z=Math.max(6.1/Math.tan(THREE.MathUtils.degToRad(16))/camera.aspect,2.75/Math.tan(THREE.MathUtils.degToRad(16)));camera.updateProjectionMatrix();wake();}
  function move(event:PointerEvent){if(!visible||reduced.matches)return;const r=host.getBoundingClientRect();tx=THREE.MathUtils.clamp((event.clientX-r.left)/r.width-.5,-.5,.5);ty=THREE.MathUtils.clamp((event.clientY-r.top)/r.height-.5,-.5,.5);}
  function visibility(){last=0;if((document.hidden||!visible)&&frame){cancelAnimationFrame(frame);frame=0;}wake();}
  const resizeObserver=new ResizeObserver(resize);resizeObserver.observe(host);
  const observer=new IntersectionObserver(([e])=>{visible=e.isIntersecting;visibility();});observer.observe(host);
  window.addEventListener('pointermove',move,{passive:true});document.addEventListener('visibilitychange',visibility);reduced.addEventListener('change',wake);
  host.dataset.ready='true';resize();
  return ()=>{disposed=true;clearCursor();window.removeEventListener('pointermove',hoverSocial);window.removeEventListener('click',openSocial);window.removeEventListener('scroll',clearCursor);cancelAnimationFrame(frame);resizeObserver.disconnect();observer.disconnect();window.removeEventListener('pointermove',move);document.removeEventListener('visibilitychange',visibility);reduced.removeEventListener('change',wake);const geometries=new Set<THREE.BufferGeometry>();const materials=new Set<THREE.Material>();scene.traverse(obj=>{if(obj instanceof THREE.Mesh){geometries.add(obj.geometry);(Array.isArray(obj.material)?obj.material:[obj.material]).forEach(m=>materials.add(m));}});geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());env.dispose();renderer.dispose();renderer.domElement.remove();delete host.dataset.ready;};
}

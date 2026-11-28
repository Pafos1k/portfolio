import * as THREE from 'three';
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';

/** Small glossy social objects; reuse the ribbon renderer and its lighting. */
export async function createSocialObjects(signal: AbortSignal) {
  const objects: THREE.Group[] = [];
  const socialScale = matchMedia('(max-width: 900px)').matches ? .96 : .72;
  // Keep logo faces color-accurate instead of washing them out under the ribbon's lights.
  const material = (color: string) => new THREE.MeshBasicMaterial({color, toneMapped:false});
  const logoMaterials = (color: string) => [
    material(color),
    new THREE.MeshBasicMaterial({color:new THREE.Color(color).multiplyScalar(.48), toneMapped:false}),
  ];
  const polygon = (points: number[][], color: string, depth=.1, bevelEnabled=true) => {
    const shape = new THREE.Shape();
    points.forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y));shape.closePath();
    return new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled,bevelSegments:2,steps:1,bevelSize:.025,bevelThickness:.025}),logoMaterials(color));
  };
  const gmail = new THREE.Group();
  gmail.userData.href = "mailto:hoilavladislav@gmail.com";
  gmail.add(
    polygon([[-.65,-.45],[-.43,-.45],[-.43,.26],[-.65,.43]],'#20a6ff',.1,false),
    polygon([[.43,-.45],[.65,-.45],[.65,.12],[.43,.26]],'#00c853',.1,false),
    polygon([[-.65,.43],[-.43,.55],[0,.22],[0,-.06],[-.43,.26]],'#ff4145',.1,false),
    polygon([[0,.22],[.43,.55],[.43,.26],[0,-.06]],'#ff4145',.1,false),
    polygon([[.43,.55],[.65,.43],[.65,.12],[.43,.26]],'#ffe000',.1,false),
  );
  gmail.scale.setScalar(socialScale);gmail.position.set(4.7,1.2,.7);gmail.rotation.set(.15,-.3,-.18);objects.push(gmail);
  const linkedin = new THREE.Group();
  linkedin.userData.href = "https://www.linkedin.com/in/vladislav-hoila/";
  linkedin.add(polygon([[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]],'#0a66c2',.15));
  const white=material('#ffffff');
  const bar=(x:number,y:number,w:number,h:number)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,.04),white);m.position.set(x,y,.2);linkedin.add(m);};
  bar(-.26,-.08,.13,.43);bar(.01,-.08,.12,.43);bar(.26,-.08,.12,.43);bar(.14,.09,.25,.12);
  const dot=new THREE.Mesh(new THREE.SphereGeometry(.075,12,8),white);dot.position.set(-.26,.28,.2);linkedin.add(dot);
  linkedin.scale.setScalar(socialScale);linkedin.position.set(4.9,-.9,.65);linkedin.rotation.set(-.1,.25,.18);objects.push(linkedin);
  try {
    const response=await fetch('/assets/dashboard/github-white.svg',{signal});
    if(!response.ok)throw new Error('GitHub asset unavailable');
    const svg=new SVGLoader().parse(await response.text());
    const github=new THREE.Group();
    github.userData.href = "https://github.com/Pafos1k";
    for(const path of svg.paths)for(const shape of SVGLoader.createShapes(path)){
      const mesh=new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth:2,bevelEnabled:true,bevelSegments:2,bevelSize:.35,bevelThickness:.35,curveSegments:16}),logoMaterials('#ffffff'));
      mesh.scale.set(.052,-.052,.052);mesh.position.set(-.624,.624,0);github.add(mesh);
    }
    github.scale.setScalar(socialScale);github.position.set(-4.7,-1.55,.75);github.rotation.set(.1,-.2,-.14);objects.push(github);
  } catch { /* Keep the other objects if the existing GitHub asset cannot load. */ }
  return objects;
}

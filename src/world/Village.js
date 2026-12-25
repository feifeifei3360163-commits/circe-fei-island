import * as THREE from 'three';
import { toonMaterial, addOutline } from '../core/toon.js';

// A hand-built storybook village: three crafted cottages, tiled roofs,
// warm windows, flower boxes and a continuous garden path.
const M = (color, extra = {}) => new THREE.MeshToonMaterial({ color, ...extra });
const mesh = (geometry, material, x=0, y=0, z=0) => {
  const o = new THREE.Mesh(geometry, material);
  o.position.set(x,y,z);
  o.castShadow = true;
  o.receiveShadow = true;
  return o;
};

export class Village {
  constructor() {
    this.group = new THREE.Group();
    this.colliders = [];
    this._buildCottage({x:0,z:-9.2,w:7.2,d:5.3,h:3.45,roof:0x405c50,hero:true});
    this._buildCottage({x:-8.1,z:-5.0,w:4.7,d:4.2,h:2.7,roof:0x527b69});
    this._buildCottage({x:8.0,z:-5.2,w:4.8,d:4.3,h:2.65,roof:0xb77b45});
    this._buildGardenPath();
    this._buildFrontGarden();
    this._buildGardenFence();
  }

  _buildCottage({x,z,w,d,h,roof,hero=false}) {
    const g = new THREE.Group();
    const wall = M(hero ? 0xffedce : 0xf7e5c3);
    const plaster = M(hero ? 0xf8e3b7 : 0xf2ddb6);
    const timber = M(0x87583b);
    const timberLight = M(0xb47a4c);
    const roofMat = M(roof);
    const roofLight = M(hero ? 0x66806b : 0xd29a5d);
    const glass = M(0x8fc8d0, {emissive:0x315d62,emissiveIntensity:0.16});
    const glassGlow = M(0xffd99a, {emissive:0xe9a64c,emissiveIntensity:0.24});
    const stone = M(0xe4cda5);
    const dark = M(0x594333);

    // Warm plaster walls with timber corner posts and a raised stone foundation.
    g.add(mesh(new THREE.BoxGeometry(w+0.18,0.34,d+0.18),stone,0,0.17,0));
    const body=mesh(new THREE.BoxGeometry(w,h,d),wall,0,0.34+h/2,0);
    g.add(body);
    for(const sx of [-1,1]) for(const sz of [-1,1]){
      g.add(mesh(new THREE.BoxGeometry(0.16,h+0.08,0.16),timber,sx*(w/2-0.1),0.34+h/2,sz*(d/2-0.08)));
    }
    for(const yy of [0.62,h*0.72+0.34]){
      g.add(mesh(new THREE.BoxGeometry(w+0.08,0.12,0.13),timber,0,yy,d/2+0.08));
    }

    // Deep, overhanging two-sided roof with ridge cap and individually layered tiles.
    const rise=hero?2.12:1.62;
    const half=w/2+0.52;
    const slope=Math.hypot(half,rise);
    const angle=Math.atan2(rise,half);
    const roofGroup=new THREE.Group();
    for(const side of [-1,1]){
      const plane=mesh(new THREE.BoxGeometry(slope+0.12,0.22,d+0.9),roofMat,side*half/2,h+rise/2,0);
      plane.rotation.z=side===-1?angle:-angle;
      roofGroup.add(plane);
      const tileRows=hero?5:4, tileCols=hero?9:7;
      for(let row=0;row<tileRows;row++){
        for(let col=0;col<tileCols;col++){
          const t=(row+0.5)/tileRows;
          const along=(t-0.5)*(slope-0.28);
          const zz=-d/2-0.18+(col+0.5)*(d+0.36)/tileCols;
          const tile=mesh(new THREE.BoxGeometry((slope-0.2)/tileRows*1.08,0.075,(d+0.36)/tileCols*0.94),row%2?roofLight:roofMat,side*(half/2+along*Math.cos(angle)),h+rise/2+Math.abs(along)*Math.sin(angle)+0.15,zz);
          tile.rotation.z=side===-1?angle:-angle;
          roofGroup.add(tile);
        }
      }
      // Carved-looking fascia along both eaves.
      const fascia=mesh(new THREE.BoxGeometry(0.16,0.2,d+1.0),timberLight,side*(half+0.02),h+0.05,0);
      fascia.rotation.z=side===-1?angle:-angle;
      roofGroup.add(fascia);
    }
    const ridge=mesh(new THREE.CylinderGeometry(0.14,0.14,d+1.02,10),timberLight,0,h+rise+0.12,0);
    ridge.rotation.x=Math.PI/2;
    roofGroup.add(ridge);
    g.add(roofGroup);

    // Front facade: framed door, glowing divided windows and flower boxes.
    const front=d/2+0.12;
    const doorW=hero?1.18:0.9;
    g.add(mesh(new THREE.BoxGeometry(doorW+0.22,2.0,0.18),timber,0,1.34,front));
    g.add(mesh(new THREE.BoxGeometry(doorW,1.78,0.1),dark,0,1.28,front+0.12));
    g.add(mesh(new THREE.BoxGeometry(doorW*0.62,0.72,0.035),timberLight,0,1.48,front+0.19));
    g.add(mesh(new THREE.SphereGeometry(0.07,12,8),M(0xf4c66e),doorW*0.31,1.2,front+0.22));
    g.add(mesh(new THREE.BoxGeometry(doorW+0.56,0.16,0.76),roofMat,0,2.42,front+0.34));
    g.add(mesh(new THREE.BoxGeometry(doorW+0.72,0.12,0.12),timberLight,0,2.49,front+0.68));

    const windowY=hero?2.35:1.95;
    const windowXs=hero?[-2.35,2.35]:[-w*0.29,w*0.29];
    for(const wx of windowXs){
      const ww=hero?1.0:0.82;
      g.add(mesh(new THREE.BoxGeometry(ww+0.22,1.0,0.16),timber,wx,windowY,front));
      g.add(mesh(new THREE.BoxGeometry(ww,0.78,0.08),glassGlow,wx,windowY,front+0.1));
      g.add(mesh(new THREE.BoxGeometry(0.075,0.82,0.06),timber,wx,windowY,front+0.16));
      g.add(mesh(new THREE.BoxGeometry(ww,0.075,0.06),timber,wx,windowY,front+0.16));
      // Flower box, brackets and individual blooms.
      g.add(mesh(new THREE.BoxGeometry(ww+0.26,0.2,0.34),timberLight,wx,windowY-0.64,front+0.22));
      for(let i=0;i<6;i++){
        const color=[0xf4a9bd,0xffdc83,0xfff2df,0xc8a9df][i%4];
        const bloom=mesh(new THREE.SphereGeometry(0.12,9,7),M(color),wx-ww*0.42+i*ww*0.168,windowY-0.43,front+0.26);
        bloom.scale.y=0.72; g.add(bloom);
        const leaf=mesh(new THREE.SphereGeometry(0.09,7,6),M(0x6e9d59),bloom.position.x,windowY-0.52,front+0.2);
        leaf.scale.set(1.5,0.45,0.8); g.add(leaf);
      }
    }

    // Half-timber gable on the front face.
    const gableShape=new THREE.Shape();
    gableShape.moveTo(-w/2,0); gableShape.lineTo(0,rise); gableShape.lineTo(w/2,0); gableShape.closePath();
    const gable=new THREE.Mesh(new THREE.ExtrudeGeometry(gableShape,{depth:0.12,bevelEnabled:true,bevelSize:0.035,bevelThickness:0.035}),plaster);
    gable.position.set(0,h+0.29,front-0.06); g.add(gable);
    g.add(mesh(new THREE.BoxGeometry(w+0.18,0.14,0.16),timber,0,h+0.36,front+0.05));
    const beam=mesh(new THREE.BoxGeometry(0.13,rise,0.13),timber,0,h+0.29+rise/2,front+0.08);
    beam.rotation.z=0; g.add(beam);
    for(const side of [-1,1]){
      const brace=mesh(new THREE.BoxGeometry(0.1,slope*0.48,0.1),timber,side*w*0.24,h+rise*0.48+0.28,front+0.09);
      brace.rotation.z=side===-1?angle:-angle; g.add(brace);
    }

    // Tall chimney with cap, ivy and a little dormer on the main cottage.
    const chimneyX=w*0.29;
    g.add(mesh(new THREE.BoxGeometry(0.58,1.28,0.58),M(0xb66e55),chimneyX,h+rise+0.42,-d*0.2));
    g.add(mesh(new THREE.BoxGeometry(0.76,0.16,0.76),M(0xf1d9b4),chimneyX,h+rise+1.08,-d*0.2));
    if(hero){
      const dormer=new THREE.Group();
      dormer.add(mesh(new THREE.BoxGeometry(1.18,0.86,0.22),plaster,0,0.55,0));
      dormer.add(mesh(new THREE.BoxGeometry(0.58,0.56,0.1),glassGlow,0,0.58,0.14));
      const roofA=mesh(new THREE.BoxGeometry(0.9,0.14,1.05),roofLight,-0.28,1.08,0);
      roofA.rotation.z=0.58; dormer.add(roofA);
      const roofB=mesh(new THREE.BoxGeometry(0.9,0.14,1.05),roofLight,0.28,1.08,0);
      roofB.rotation.z=-0.58; dormer.add(roofB);
      dormer.position.set(-1.9,h+rise*0.45,-0.3); g.add(dormer);
    }

    // Main welcome sign: warm wood frame and crisp canvas lettering.
    if(hero){
      const sign=new THREE.Group();
      sign.add(mesh(new THREE.BoxGeometry(4.55,1.12,0.2),timber,0,0,0));
      sign.add(mesh(new THREE.BoxGeometry(4.32,0.9,0.08),M(0xffe6b7),0,0,0.14));
      const canvas=document.createElement('canvas'); canvas.width=900; canvas.height=220;
      const ctx=canvas.getContext('2d');
      ctx.fillStyle='#70492f'; ctx.textAlign='center';
      ctx.font='600 54px Georgia, serif'; ctx.fillText('Welcome to',450,82);
      ctx.font='600 62px Georgia, serif'; ctx.fillText('Circe Fei Island ♡',450,160);
      const texture=new THREE.CanvasTexture(canvas); texture.colorSpace=THREE.SRGBColorSpace;
      const lettering=new THREE.Mesh(new THREE.PlaneGeometry(4.12,0.84),new THREE.MeshBasicMaterial({map:texture,transparent:true}));
      lettering.position.z=0.2; sign.add(lettering);
      sign.position.set(0,h+rise+0.85,front+0.24); g.add(sign);
      // timber brackets supporting the sign
      for(const sx of [-1,1]) g.add(mesh(new THREE.BoxGeometry(0.14,0.82,0.16),timberLight,sx*2.12,h+rise+0.3,front+0.16));
    }

    // Stone doorstep and paired pots with flowers.
    g.add(mesh(new THREE.BoxGeometry(1.9,0.22,0.92),stone,0,0.11,front+0.68));
    for(const sx of [-1,1]){
      const pot=new THREE.Group();
      pot.add(mesh(new THREE.CylinderGeometry(0.2,0.15,0.32,10),M(0xb97855),0,0.16,0));
      for(let i=0;i<5;i++){
        const bloom=mesh(new THREE.SphereGeometry(0.12,8,7),M([0xf3a9c1,0xffdf8d,0xfff2dc][i%3]),Math.cos(i*1.25)*0.2,0.42,Math.sin(i*1.25)*0.2);
        pot.add(bloom);
      }
      pot.position.set(sx*(w/2-0.42),0,front+0.65); g.add(pot);
    }

    g.position.set(x,0,z);
    this.group.add(g);
    this.colliders.push(new THREE.Box3(
      new THREE.Vector3(x-w*0.46,0.05,z-d*0.46),
      new THREE.Vector3(x+w*0.46,h+0.8,z+d*0.46)
    ));
  }

  _buildGardenPath(){
    const pathMat=M(0xe7c99a),edgeMat=M(0xb98a5b),stoneMat=M(0xf5dfb9);
    const curve=new THREE.CatmullRomCurve3([
      new THREE.Vector3(0,0.06,10),new THREE.Vector3(0.2,0.06,6),
      new THREE.Vector3(-0.1,0.06,2),new THREE.Vector3(0,0.06,-2),
      new THREE.Vector3(0,0.06,-5.7)
    ]);
    const path=new THREE.Mesh(new THREE.TubeGeometry(curve,80,1.12,10,false),pathMat);
    path.scale.y=0.12; path.receiveShadow=true; this.group.add(path);
    for(let i=0;i<30;i++){
      const t=(i+0.5)/30,p=curve.getPoint(t);
      const stone=mesh(new THREE.CylinderGeometry(0.43,0.48,0.1,8),i%4===0?edgeMat:stoneMat,p.x+(i%2?0.28:-0.28),0.12,p.z);
      stone.rotation.y=i*0.61; stone.scale.set(1.15,1,0.82); this.group.add(stone);
    }
    // Low flower borders along the walk.
    for(const side of [-1,1]){
      for(let i=0;i<19;i++){
        const z=8-i*0.72,x=side*(1.8+Math.sin(i*0.42)*0.35);
        const stem=mesh(new THREE.CylinderGeometry(0.018,0.025,0.3,5),M(0x659451),x,0.15,z);
        this.group.add(stem);
        const bloom=mesh(new THREE.SphereGeometry(0.13,8,7),M([0xf4abc2,0xffdf8c,0xfff3df,0xc8b2e8][i%4]),x,0.34,z);
        bloom.scale.y=0.72; this.group.add(bloom);
      }
    }
  }

  _buildFrontGarden(){
    const wood=M(0x9b6844), leaf=M(0x6f9d58);
    // Decorative low fences and a small pergola beside the main approach.
    for(const side of [-1,1]){
      const x=side*5.1;
      for(let i=0;i<8;i++){
        const post=mesh(new THREE.BoxGeometry(0.13,0.72,0.13),wood,x,0.36,3.5+i*0.58);
        this.group.add(post);
      }
      for(const y of [0.25,0.52]){
        const rail=mesh(new THREE.BoxGeometry(0.13,0.11,4.2),wood,x,y,5.5);
        this.group.add(rail);
      }
    }
    // A large flowering cherry tree on the right foreground, echoing the reference composition.
    const tree=new THREE.Group();
    tree.add(mesh(new THREE.CylinderGeometry(0.28,0.42,3.2,10),M(0x8a5a40),0,1.6,0));
    for(let i=0;i<5;i++){
      const branch=mesh(new THREE.CylinderGeometry(0.08,0.13,1.55,7),M(0x946346),Math.cos(i*1.26)*0.56,2.65,Math.sin(i*1.26)*0.56);
      branch.rotation.z=Math.cos(i*1.26)*0.62; branch.rotation.x=Math.sin(i*1.26)*0.62; tree.add(branch);
    }
    const pinks=[0xffb6cc,0xffc9d9,0xf7a7c0,0xffdce5];
    for(let i=0;i<13;i++){
      const a=i*2.399,r=0.72+(i%3)*0.18;
      const crown=mesh(new THREE.SphereGeometry(0.72+(i%4)*0.08,14,10),M(pinks[i%4]),Math.cos(a)*r,3.45+(i%3)*0.2,Math.sin(a)*r);
      crown.scale.y=0.83; tree.add(crown);
    }
    tree.position.set(10.8,0,1.6); this.group.add(tree);
    // Tiny flower clusters at the foot of the tree.
    for(let i=0;i<18;i++){
      const a=i*2.4,r=1.0+(i%3)*0.24;
      const f=mesh(new THREE.SphereGeometry(0.14,8,7),M([0xf3a9bd,0xffdf8d,0xfff1de][i%3]),10.8+Math.cos(a)*r,0.25,1.6+Math.sin(a)*r);
      f.scale.y=0.7; this.group.add(f);
    }
  }

  _buildGardenFence(){
    const wood=M(0xa8754d);
    const makeFence=(x,z,length,alongX=true)=>{
      const railLen=length;
      for(let i=0;i<=Math.floor(length/0.72);i++){
        const p=mesh(new THREE.BoxGeometry(0.13,0.76,0.13),wood,alongX?x-length/2+i*0.72:x,0.38,alongX?z:z-length/2+i*0.72);
        this.group.add(p);
      }
      for(const y of [0.28,0.57]){
        const rail=mesh(new THREE.BoxGeometry(alongX?railLen:0.12,0.11,alongX?0.12:railLen),wood,x,y,z);
        this.group.add(rail);
      }
    };
    makeFence(-12.5,8.8,5.2,true);
    makeFence(12.5,8.8,4.8,true);
  }
}

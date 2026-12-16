import * as THREE from 'three';

const mat = (color, roughness=1) => new THREE.MeshToonMaterial({ color, roughness });
const sphere = (r, color, w=12, h=9) => new THREE.Mesh(new THREE.SphereGeometry(r,w,h), mat(color));
const box = (w,h,d,color) => new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(color));
const flowerColors=[0xffa9c7,0xffe28d,0xfff4e7,0xc9b5f4,0xf28f9f];

export class StorybookGarden {
  constructor() {
    this.group=new THREE.Group();
    this._buildPath();
    this._buildSakuraGrove();
    this._buildPond();
    this._buildLanterns();
    this._buildSignposts();
    this._buildFlowerBeds();
    this._buildFences();
  }

  _buildPath(){
    const paths=[
      [[0,0,10],[0,0.04,6],[0.2,0.04,2],[0,0.04,-2],[0,0.04,-7]],
      [[0,0.05,1],[-2,0.05,0],[-4,0.05,-1],[-6,0.05,-3]],
      [[0,0.05,0],[2,0.05,0],[4,0.05,-1],[6,0.05,-3]],
      [[0,0.05,5],[2,0.05,6],[4,0.05,7],[6,0.05,8]]
    ];
    for(const points of paths){
      const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
      const road=new THREE.Mesh(new THREE.TubeGeometry(curve,48,0.78,8,false),mat(0xd8bd91));
      road.scale.y=0.16;
      road.receiveShadow=true;
      this.group.add(road);
      // Irregular pale stepping stones along the path.
      for(let i=0;i<Math.floor(points.length*2.5);i++){
        const t=(i+0.35)/(Math.floor(points.length*2.5));
        const p=curve.getPoint(t);
        const stone=new THREE.Mesh(new THREE.CylinderGeometry(0.38,0.43,0.075,7),mat(i%3===0?0xf0dfbd:0xe5d0a7));
        stone.position.set(p.x,0.105,p.z);
        stone.rotation.y=i*0.73;
        stone.scale.set(1.1,1,0.82);
        this.group.add(stone);
      }
    }
  }

  _sakura(x,z,scale=1,variant=0){
    const tree=new THREE.Group();
    const trunk=new THREE.Mesh(new THREE.CylinderGeometry(0.18*scale,0.3*scale,2.8*scale,9),mat(0x8d5b43));
    trunk.position.y=1.4*scale; trunk.castShadow=true; tree.add(trunk);
    const branchMat=mat(0x9b684d);
    for(let i=0;i<4;i++){
      const branch=new THREE.Mesh(new THREE.CylinderGeometry(0.055*scale,0.1*scale,1.45*scale,7),branchMat);
      branch.position.set(Math.cos(i*1.57)*0.5*scale,2.35*scale,Math.sin(i*1.57)*0.5*scale);
      branch.rotation.z=Math.cos(i*1.57)*0.65;
      branch.rotation.x=Math.sin(i*1.57)*0.65;
      tree.add(branch);
    }
    const palettes=[[0xffb5ca,0xffc8d8,0xf69dbb],[0xffd1dc,0xffe1e9,0xf5a9c4],[0xf5a7c1,0xffc0d2,0xffe0e8]];
    const colors=palettes[variant%palettes.length];
    const crowns=[
      [0,3.15,0,0.92],[-0.72,2.85,0.15,0.72],[0.72,2.9,-0.1,0.76],
      [0.15,3.5,0.58,0.67],[-0.25,3.4,-0.6,0.7],[0.05,2.85,-0.65,0.66],
      [-0.62,3.35,-0.42,0.56],[0.66,3.35,0.4,0.57]
    ];
    for(let i=0;i<crowns.length;i++){
      const [cx,cy,cz,r]=crowns[i];
      const crown=sphere(r*scale,colors[i%colors.length],14,10);
      crown.position.set(cx*scale,cy*scale,cz*scale);
      crown.scale.y=0.82;
      crown.castShadow=true;
      tree.add(crown);
    }
    // A few loose blossom clusters make the canopy feel soft and layered.
    for(let i=0;i<13;i++){
      const petal=sphere(0.105*scale,colors[i%colors.length],8,6);
      const a=i*2.4;
      petal.position.set(Math.cos(a)*0.95*scale,(2.9+(i%4)*0.17)*scale,Math.sin(a)*0.9*scale);
      tree.add(petal);
    }
    tree.position.set(x,0,z);
    this.group.add(tree);
  }

  _buildSakuraGrove(){
    const trees=[
      [-11,-7,1.2,0],[-14,1,1.05,1],[-10,9,1.15,2],[-4,-12,1.08,1],
      [5,-12,1.15,0],[12,-7,1.2,2],[13,2,1.05,1],[10,10,1.12,0],
      [-9,5,0.82,2],[8,4,0.88,1],[-3,7,0.9,0]
    ];
    trees.forEach(t=>this._sakura(...t));
  }

  _buildPond(){
    const pond=new THREE.Group();
    const bank=new THREE.Mesh(new THREE.CylinderGeometry(4.1,4.25,0.25,48),mat(0x9fbe72));
    bank.scale.set(1.22,1,0.78); bank.position.y=0.08; pond.add(bank);
    const water=new THREE.Mesh(new THREE.CircleGeometry(3.85,48),new THREE.MeshToonMaterial({color:0x64c7dc,transparent:true,opacity:0.92}));
    water.rotation.x=-Math.PI/2; water.scale.set(1.2,0.8,1); water.position.y=0.22; pond.add(water);
    for(let i=0;i<9;i++){
      const lily=new THREE.Mesh(new THREE.CircleGeometry(0.34+(i%3)*0.08,16),mat(0x72b66b));
      lily.rotation.x=-Math.PI/2; lily.position.set(Math.cos(i*2.4)*(1.2+(i%3)*0.55),0.245,Math.sin(i*2.4)*(1.1+(i%3)*0.45));
      pond.add(lily);
      const bloom=sphere(0.16,flowerColors[i%flowerColors.length],9,7);
      bloom.position.set(lily.position.x,0.37,lily.position.z); bloom.scale.y=0.55; pond.add(bloom);
    }
    // Little storybook ducks, each with a beak and tiny dark eyes.
    for(let i=0;i<2;i++){
      const duck=new THREE.Group();
      const body=sphere(0.38,0xfff2d7,14,10); body.scale.set(1.25,0.78,0.85); body.position.y=0.48; duck.add(body);
      const head=sphere(0.23,0xfff7e7); head.position.set(0.28,0.72,0.05); duck.add(head);
      const beak=new THREE.Mesh(new THREE.ConeGeometry(0.11,0.28,7),mat(0xe99a45)); beak.rotation.z=-Math.PI/2; beak.position.set(0.52,0.69,0.05); duck.add(beak);
      const eye=sphere(0.035,0x4d453d,7,6); eye.position.set(0.37,0.77,0.24); duck.add(eye);
      duck.position.set(-0.6+i*1.8,0.23,-0.4+i*0.6); duck.rotation.y=i*1.3; pond.add(duck);
    }
    // Pebble edging.
    for(let i=0;i<28;i++){
      const a=i/28*Math.PI*2;
      const pebble=new THREE.Mesh(new THREE.SphereGeometry(0.22+(i%3)*0.035,8,6),mat(i%2?0xe9d6b4:0xf4e7cb));
      pebble.scale.set(1.3,0.55,0.8);
      pebble.position.set(Math.cos(a)*4.75,0.18,Math.sin(a)*3.8);
      pond.add(pebble);
    }
    pond.position.set(-7,0,3.3);
    this.group.add(pond);
  }

  _buildLanterns(){
    const positions=[[-2.3,5.7],[2.3,5.7],[-4.4,-2.7],[4.4,-2.7],[-13,-3],[13,4]];
    for(const [x,z] of positions){
      const lamp=new THREE.Group();
      const wood=mat(0x8a593b),gold=mat(0xffd77b);
      const post=new THREE.Mesh(new THREE.CylinderGeometry(0.075,0.12,2.0,8),wood); post.position.y=1; lamp.add(post);
      const glow=new THREE.Mesh(new THREE.BoxGeometry(0.48,0.52,0.48),new THREE.MeshToonMaterial({color:0xffe4a0,emissive:0xffb84f,emissiveIntensity:0.28}));
      glow.position.y=2.18; lamp.add(glow);
      for(const y of [1.88,2.48]){
        const rim=new THREE.Mesh(new THREE.CylinderGeometry(0.34,0.34,0.1,8),wood); rim.position.y=y; lamp.add(rim);
      }
      const cap=new THREE.Mesh(new THREE.ConeGeometry(0.42,0.32,8),gold); cap.position.y=2.72; lamp.add(cap);
      lamp.position.set(x,0,z); this.group.add(lamp);
      const light=new THREE.PointLight(0xffcf87,0.45,5); light.position.set(x,2.3,z); this.group.add(light);
    }
  }

  _buildSignposts(){
    const post=mat(0x875538),plank=mat(0xd9a45f),ink=mat(0x70472f);
    const make=(x,z,labels,rot=0)=>{
      const sign=new THREE.Group();
      const pole=new THREE.Mesh(new THREE.CylinderGeometry(0.09,0.12,1.55,8),post); pole.position.y=0.78; sign.add(pole);
      labels.forEach((label,i)=>{
        const board=box(1.5,0.42,0.13,i%2?0xc98d4f:0xe3b56f);
        board.position.set((i%2?0.03:-0.03),1.18-i*0.5,0.08); sign.add(board);
        const mark=box(0.78,0.035,0.025,ink); mark.position.set(0,1.18-i*0.5,0.16); sign.add(mark);
      });
      sign.rotation.y=rot; sign.position.set(x,0,z); this.group.add(sign);
    };
    make(-2.5,7.4,["WELCOME","ISLAND"],0.18);
    make(6.8,-2.1,["GARDEN","VILLAGE"],-0.4);
    make(-12,4,["WATERFALL","BRIDGE"],0.6);
  }

  _buildFlowerBeds(){
    for(let bed=0;bed<24;bed++){
      const a=bed*2.399;
      const x=Math.cos(a)*(5.5+(bed%4)*1.7);
      const z=Math.sin(a)*(5.5+(bed%4)*1.45);
      if(Math.abs(x)<4&&z>4) continue;
      for(let j=0;j<7;j++){
        const fx=x+(j%3-1)*0.32, fz=z+(Math.floor(j/3)-1)*0.32;
        const stem=new THREE.Mesh(new THREE.CylinderGeometry(0.018,0.025,0.25,5),mat(0x62934e)); stem.position.set(fx,0.13,fz); this.group.add(stem);
        const bloom=sphere(0.13,flowerColors[(bed+j)%flowerColors.length],8,6); bloom.position.set(fx,0.28,fz); bloom.scale.y=0.7; this.group.add(bloom);
      }
    }
  }

  _buildFences(){
    const wood=mat(0x98633f);
    const rails=(x,z,length,alongX=true)=>{
      const g=new THREE.Group();
      for(let i=0;i<=length/0.75;i++){
        const p=box(0.14,0.75,0.14,0x8b593a); p.position.set(alongX?-length/2+i*0.75:0,0.38,alongX?0:-length/2+i*0.75); g.add(p);
      }
      for(const y of [0.27,0.57]){
        const r=box(alongX?length:0.12,0.12,alongX?0.12:length,0xb37a4c); r.position.y=y; g.add(r);
      }
      g.position.set(x,0,z); this.group.add(g);
    };
    rails(-12,8,5,true); rails(12,8,5,true); rails(12,-8,4,false); rails(-12,-8,4,false);
  }
}

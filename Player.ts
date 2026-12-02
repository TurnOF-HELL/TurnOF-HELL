import * as THREE from 'three';
import type { CharacterDefinition } from '../data/characters';

/** Ashen's dark rogue-knight blockout, based on the supplied character sheet. */
export class Player {
  group: THREE.Group;
  position = new THREE.Vector3(0, 0, 5);
  forward = new THREE.Vector3(0, 0, -1);
  hp = 100; maxHp = 100; energy = 0; skillCooldown = 0;
  moveSpeed = 7.2; characterId = 'ashen';
  private velocity = new THREE.Vector3();
  private vertical = 0; private grounded = true; private dodgeTime = 0; private attackTime = 0;
  private body: THREE.Group; private cloak: THREE.Mesh; private aura: THREE.PointLight;
  private coreMaterial: THREE.MeshStandardMaterial;
  private dark: THREE.MeshStandardMaterial; private armor: THREE.MeshStandardMaterial;
  private skin: THREE.MeshStandardMaterial;

  constructor(scene: THREE.Scene) {
    this.group = new THREE.Group(); this.group.position.copy(this.position); scene.add(this.group);
    this.dark = new THREE.MeshStandardMaterial({ color: 0x211f24, roughness: .82, metalness: .12 });
    this.armor = new THREE.MeshStandardMaterial({ color: 0x77747a, roughness: .38, metalness: .78 });
    this.skin = new THREE.MeshStandardMaterial({ color: 0xc99d91, roughness: .78 });
    const leather = new THREE.MeshStandardMaterial({ color: 0x49362f, roughness: .9 });
    const trim = new THREE.MeshStandardMaterial({ color: 0x171519, roughness: .65, metalness: .25 });
    this.coreMaterial = new THREE.MeshStandardMaterial({ color: 0x5c1b8c, emissive: 0x6d22a5, emissiveIntensity: 1.15 });
    this.body = new THREE.Group(); this.group.add(this.body);
    const add = (g: THREE.BufferGeometry, m: THREE.Material, p: [number,number,number], s?: [number,number,number], r?: [number,number,number]) => {
      const o = new THREE.Mesh(g,m); o.position.set(...p); if(s)o.scale.set(...s); if(r)o.rotation.set(...r);
      o.castShadow=true; o.receiveShadow=true; this.body.add(o); return o;
    };
    const box = (p:[number,number,number],s:[number,number,number],m:THREE.Material,r?:[number,number,number]) => add(new THREE.BoxGeometry(...s),m,p,undefined,r);
    const capsule = (p:[number,number,number],radius:number,length:number,m:THREE.Material) => add(new THREE.CapsuleGeometry(radius,length,5,8),m,p);

    // Dark trousers, strapped boots and knee plates.
    for (const x of [-.2,.2]) {
      capsule([x,.66,0],.145,.58,this.dark);
      box([x,.39,.015],[.32,.35,.43],trim);
      box([x,.17,-.045],[.35,.28,.52],this.armor);
      box([x,.91,-.015],[.31,.15,.34],leather);
      box([x,1.04,-.01],[.31,.08,.35],trim);
    }
    // Long black tunic and split coat tails.
    capsule([0,1.42,0],.37,.68,this.dark);
    box([0,.91,.12],[.76,.62,.28],this.dark);
    box([-.24,.76,.2],[.27,.72,.12],trim,[0,0,-.1]);
    box([.24,.76,.2],[.27,.72,.12],trim,[0,0,.1]);
    box([0,1.08,-.205],[.65,.12,.09],leather);
    box([0,1.17,-.22],[.69,.055,.055],this.armor);
    // Raised collar and crossed leather harness.
    box([0,1.91,-.015],[.68,.28,.57],trim);
    box([0,1.76,-.302],[.62,.09,.035],this.armor);
    box([-.08,1.48,-.31],[.105,.91,.045],leather,[0,0,-.48]);
    box([-.18,1.23,-.31],[.1,.72,.04],leather,[0,0,.75]);
    box([0,1.14,-.355],[.22,.13,.05],this.armor);
    box([0,1.14,-.39],[.065,.065,.025],leather);
    // Sleeves, bracers and the single battered pauldron.
    for (const side of [-1,1]) {
      const x=side*.49; capsule([x,1.43,0],.13,.42,this.dark);
      capsule([x*1.08,1.02,-.015],.115,.35,trim);
      box([x*1.08,1.03,-.105],[.22,.36,.12],leather,[0,0,side*-.06]);
      capsule([x*1.08,.76,-.015],.105,.12,this.dark);
      if(side===-1){
        add(new THREE.SphereGeometry(.28,8,6),this.armor,[-.49,1.72,0],[1.25,.72,1.05]);
        add(new THREE.IcosahedronGeometry(.22,0),this.armor,[-.66,1.63,-.02],[1,.6,.85]);
        box([-.5,1.54,-.03],[.36,.22,.36],this.armor);
      } else box([.5,1.7,0],[.28,.15,.32],leather);
    }
    // Face, hoop earring, short messy black hair and stern eyes.
    add(new THREE.SphereGeometry(.255,18,14),this.skin,[0,2.18,-.015],[1,1.12,.9]);
    add(new THREE.BoxGeometry(.31,.13,.25),this.skin,[0,2.02,-.07],[1,.65,.8]);
    for(const x of [-.255,.255]) add(new THREE.SphereGeometry(.065,10,8),this.skin,[x,2.16,0]);
    add(new THREE.TorusGeometry(.052,.012,6,14),this.armor,[-.28,2.08,.025],undefined,[Math.PI/2,0,0]);
    const hair=new THREE.MeshStandardMaterial({color:0x171619,roughness:.92});
    add(new THREE.SphereGeometry(.29,16,12),hair,[0,2.34,.015],[1.08,.72,1.02]);
    const spikes:[number,number,number,number,number,number][]=[
      [-.22,2.43,-.02,.12,.34,.13],[-.1,2.53,-.05,.13,.32,.14],[.05,2.55,-.03,.14,.34,.13],[.19,2.47,-.02,.13,.31,.13],
      [-.27,2.32,-.08,.12,.25,.12],[.27,2.32,-.08,.12,.24,.12],[-.13,2.28,-.23,.12,.27,.12],[.02,2.3,-.25,.12,.3,.12],[.16,2.31,-.21,.12,.26,.12]
    ];
    for(const [x,y,z,sx,sy,sz] of spikes) add(new THREE.ConeGeometry(1,1,6),hair,[x,y,z],[sx,sy,sz],[0,0,x*1.8]);
    const brow=new THREE.MeshStandardMaterial({color:0x292126});
    for(const x of [-.105,.105]){
      box([x,2.205,-.239],[.12,.025,.025],brow,[0,0,x<0?-.12:.12]);
      add(new THREE.SphereGeometry(.022,8,6),new THREE.MeshBasicMaterial({color:0x282329}),[x,2.16,-.245],[1.3,.55,.5]);
    }
    // Diagonal sword sheath and handle visible over the shoulder.
    box([.13,1.42,.34],[.16,1.28,.18],trim,[0,0,-.48]);
    box([.13,1.47,.43],[.22,.09,.2],leather,[0,0,-.48]);
    box([.46,2.05,.35],[.13,.53,.13],leather,[0,0,-.48]);
    box([.4,1.82,.34],[.42,.08,.14],this.armor,[0,0,-.48]);
    for(const x of [-.42,.42]){box([x,1.08,-.27],[.19,.24,.12],leather);box([x,1.08,-.34],[.1,.1,.025],this.armor);}
    this.cloak=add(new THREE.ConeGeometry(.49,1.18,5,1,true),new THREE.MeshStandardMaterial({color:0x211a20,side:THREE.DoubleSide,roughness:.9}),[0,1.18,.36],[1,1,.55],[Math.PI,0,0]);
    add(new THREE.OctahedronGeometry(.09),this.coreMaterial,[0,1.47,-.37]);
    this.aura=new THREE.PointLight(0x8d3cff,1.5,3.5);this.aura.position.y=1.35;this.group.add(this.aura);
    const ring=new THREE.Mesh(new THREE.TorusGeometry(.62,.022,6,36),new THREE.MeshBasicMaterial({color:0x9a54ff,transparent:true,opacity:.32}));
    ring.rotation.x=Math.PI/2;ring.position.y=.025;this.group.add(ring);
  }
  update(dt:number,direction:THREE.Vector3){
    this.skillCooldown=Math.max(0,this.skillCooldown-dt);this.dodgeTime=Math.max(0,this.dodgeTime-dt);this.attackTime=Math.max(0,this.attackTime-dt);
    const speed=this.dodgeTime>0?15:direction.lengthSq()>.01?this.moveSpeed:0;const target=direction.clone().multiplyScalar(speed);
    this.velocity.x=THREE.MathUtils.damp(this.velocity.x,target.x,this.dodgeTime>0?18:12,dt);
    this.velocity.z=THREE.MathUtils.damp(this.velocity.z,target.z,this.dodgeTime>0?18:12,dt);
    if(this.dodgeTime>0&&direction.lengthSq()<.01)this.velocity.copy(this.forward).multiplyScalar(14);
    this.position.x+=this.velocity.x*dt;this.position.z+=this.velocity.z*dt;this.vertical-=20*dt;this.position.y+=this.vertical*dt;
    if(this.position.y<=0){this.position.y=0;this.vertical=0;this.grounded=true;}
    if(direction.lengthSq()>.01&&this.dodgeTime<=0){this.forward.lerp(direction.clone().normalize(),1-Math.exp(-14*dt)).normalize();this.group.rotation.y=Math.atan2(-this.forward.x,-this.forward.z);}
    this.group.position.copy(this.position);this.body.position.y=Math.sin(performance.now()*.004)*.018;
    this.cloak.rotation.z=Math.sin(performance.now()*.006)*.035+this.velocity.length()*.006;
    this.body.rotation.x=this.dodgeTime>0?-.35:0;this.body.scale.y=this.attackTime>0?.97:1;
  }
  setCharacter(character:CharacterDefinition,bonusHp=0){this.characterId=character.id;this.maxHp=character.hp+bonusHp;this.hp=Math.min(this.hp,this.maxHp);this.moveSpeed=character.speed;this.aura.color.setHex(character.color);this.coreMaterial.color.setHex(character.color);this.coreMaterial.emissive.setHex(character.color);}
  jump(){if(!this.grounded)return;this.vertical=8.5;this.grounded=false;}
  dodge(){if(this.dodgeTime>0)return;this.dodgeTime=.24;this.energy=Math.min(100,this.energy+8);}
  attack(){if(this.attackTime>0)return false;this.attackTime=.28;this.energy=Math.min(100,this.energy+5);return true;}
  chargedAttack(){if(this.attackTime>0)return false;this.attackTime=.62;this.energy=Math.min(100,this.energy+12);return true;}
  ultimate(){if(this.energy<100)return false;this.energy=0;return true;}
  castSkill(){if(this.skillCooldown>0||this.energy<25)return false;this.energy-=25;this.skillCooldown=4.5;return true;}
  respawn(){this.position.set(0,0,5);this.velocity.set(0,0,0);this.vertical=0;this.hp=this.maxHp;}
}

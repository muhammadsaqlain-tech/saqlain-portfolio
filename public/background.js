// Three.js setup, procedural server racks, camera path and rendering.
async function bootScene() {
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
  try {
    await new Promise((resolve,reject)=> {
      const tag=document.createElement('script')
      tag.src='js/three.min.js'
      tag.onload=resolve;tag.onerror=reject;document.head.appendChild(tag)
    })
    const T=THREE,scene=new T.Scene(),cam=new T.PerspectiveCamera(48,1,.06,165),r=new T.WebGLRenderer( {
      antialias:false,alpha:false,powerPreference:'default'
    });
    art.append(r.domElement)
    const {
      PI,sin,cos,abs,max,min,pow
    }
    =Math,tau=2*PI,V=(...a)=>new T.Vector3(...a),cl=x=>min(1,max(0,x)),ease=x=>cl(x)**2*(3-2*cl(x))
    let seed=873,rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
    function put(p,o,x=0,y=0,z=0) {
      p.add(o);
      o.position.set(x,y,z);
      return o
    }
    const group=(p,...xyz)=>put(p,new T.Group(),...xyz),mesh=(p,g,m,...xyz)=>put(p,new T.Mesh(g,m),...xyz),basic=color=>new T.MeshBasicMaterial( {
      color
    }),metal=color=>new T.MeshPhongMaterial( {
      color,shininess:38,specular:0x8792a2
    }),iron=metal(0x323941),silver=metal(0x8793a1),dark=metal(0x10141c),orange=basic(0x28bbff),white=basic(0xedfdff),ice=basic(0xa7e7ff),cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,36,24)
    function box(p,m,x,y,z,w,h,d) {
      let o=mesh(p,cube,m,x,y,z);
      o.scale.set(w,h,d);
      return o
    }
    function tor(p,m,rad,t,z=0) {
      return mesh(p,new T.TorusGeometry(rad,t,8,128),m,0,0,z)
    }
    function batch(p,m,rows) {
      let o=new T.InstancedMesh(cube,m,rows.length),a=new T.Object3D();
      rows.forEach(([x,y,z,w,h,d,rz=0,ry=0],i)=> {
        a.position.set(x,y,z);a.scale.set(w,h,d);a.rotation.set(0,ry,rz);a.updateMatrix();o.setMatrixAt(i,a.matrix)
      });
      p.add(o);
      return o
    }
    function texture(w,h,fn) {
      let c=document.createElement('canvas');
      let scale=w>=512?.5:1;
      c.width=w*scale;
      c.height=h*scale;
      let ctx=c.getContext('2d');
      ctx.scale(scale,scale);
      fn(ctx,w,h);
      let map=new T.CanvasTexture(c);
      map.colorSpace=T.SRGBColorSpace;
      return map
    }
    const halo=texture(128,128,c=> {
      let g=c.createRadialGradient(64,64,0,64,64,64);for(let [v,a] of [[0,1],[.09,.62],[.27,.25],[.6,.055],[1,0]])g.addColorStop(v,'rgba(255,255,255,'+a+')');c.fillStyle=g;c.fillRect(0,0,128,128)
    })
    function glow(p,x,y,z,w,h,color=0x268dff,opacity=.75) {
      let o=put(p,new T.Sprite(new T.SpriteMaterial( {
        map:halo,color,transparent:true,opacity,depthWrite:false,blending:T.AdditiveBlending
      })),x,y,z);
      o.scale.set(w,h,1);
      return o
    }
    scene.background=new T.Color(0x06121b)
    scene.fog=new T.FogExp2(0x102638,.046)
    let rows=new Map()
    function part(m,...a) {
      if(!rows.has(m))rows.set(m,[]);
      rows.get(m).push(a)
    }
    const steel=basic(0x233545),trim=basic(0x435663),carbon=basic(0x080e15),seal=basic(0x020507),light=basic(0xdaf5ff),warm=basic(0xffac61),blue=basic(0x77d9ff)
    let sparks=[]
    function paint() {
    }
    function grad(c,x,y,u,v,...stops) {
      let g=c.createLinearGradient(x,y,u,v);
      stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));
      return g
    }
    function mat(w,h,fn) {
      let map=texture(w,h,fn);
      map.anisotropy=2;
      return new T.MeshBasicMaterial( {
        map
      })
    }
    function face(p,m,w,h,x,y,z,a,b) {
      let o=mesh(p,new T.PlaneGeometry(w,h),m,x,y,z);
      o.rotation.set(a,b,0);
      return o
    }
    const units=Array.from( {
      length:2
    },(_,variant)=>mat(512,1536,(c,w,h)=> {
      function rect(col,...a) {
        c.fillStyle=col;c.fillRect(...a)
      }
      rect('#06090d',0,0,w,h)
      for(let j=0;j<24;) {
        let tall=rand()>.72&&j<23?2:1;let y=64*j,H=tall*64-4;j+=tall
        rect(grad(c,0,y,0,y+H,'#566b7c','#1a2935','#0d141b','#26323d'),0,y,w,H)
        rect('#0b1015',26,y+6,455,H-12)
        for(let a=0;a<4;a++) {
          let x=32+a*112;rect(grad(c,x,0,x+106,0,'#394652','#0e1720','#283240'),x,y+8,105,H-16)
          for(let b=0;b<12;b++)rect('#05090d',x+4+6*b,y+13,4,H-26)
          rect('#06090d',x+81,y+12,19,H-24);rect('#52626a',x+82,y+13,4,H-27)
          if(rand()>.35) {
            let col=rand()>.86?'#ffa547':(variant===2?'#73fec7':'#74dfff');c.shadowBlur=12;c.shadowColor=col;rect(col,x+91,y+17,5,7);c.shadowBlur=0
          }
        }
        for(let x of [6,491]) {
          rect('#101921',x,y+5,15,H-10);rect('#81909a',x+3,y+9,9,5)
        }
        if(tall===2) {
          rect('#070d14',34,y+20,442,75);for(let i=0;i<24;i++) {
            rect('#344859',43+i*17.8,y+32,15,17);rect('#070c13',45+i*17.8,y+35,11,13);if(rand()>.3)rect(rand()>.83?'#ff992c':'#64f9ef',45+i*17.8,y+59,6,4)
          }
        }
      }
      rect(grad(c,0,0,w,0,'#000912aa','#183a5033','#00071177','#010308cc'),0,0,w,h)
      for(let i=0;i<512;i+=5)rect('#02060aaa',i,0,1.5,h)
      for(let i=0;i<h;i+=6)rect('#02060a70',0,i,w,1.2)
      rect(grad(c,0,0,0,h,'#020408a6','#132c3900','#001a260a','#000307bb'),0,0,w,h)
      paint(c,w,h)
    }))
    const floorMat=mat(1024,1024,(c,w,h)=> {
      for(let j=0;j<4;j++)for(let i=0;i<8;i++) {
        let x=i*128,y=j*256;c.fillStyle=grad(c,x,0,x+128,0,'#101a24','#233240','#152333');c.fillRect(x,y,128,256);c.fillStyle='#071017';c.fillRect(x,y,128,3);c.fillRect(x,y,2,256);if(i===1||i===6)for(let k=0;k<38;k++) {
          c.fillRect(x+12,y+15+k*6,45,3);c.fillRect(x+64,y+15+k*6,52,3)
        }
      }
      for(let i of [36,240,784,988]) {
        let g=c.createLinearGradient(i-80,0,i+80,0);for(let [v,col] of [[0,'#75ccff00'],[.4,'#79bcf11f'],[.5,'#ccefff60'],[.6,'#79bcf11f'],[1,'#75ccff00']])g.addColorStop(v,col);c.fillStyle=g;c.fillRect(i-80,0,160,h)
      }
      paint(c,w,h)
    })
    const grate=mat(512,512,(c,w,h)=> {
      c.fillStyle='#111a22';c.fillRect(0,0,w,h);for(let i=0;i<64;i++) {
        c.fillStyle='#030609';c.fillRect(i*8,0,4,h)
      }
      for(let i=0;i<4;i++) {
        c.fillStyle='#263a4a';c.fillRect(0,128*i,w,4)
      }
    })
    for(let j=0;j<24;j++) {
      if(j===8||j===16)await new Promise(resolve=>requestAnimationFrame(resolve));
      let z=7-j*2.6
      if(j%2===0)face(scene,floorMat,6.4,5.2,0,-3.22,z-1.3,-PI/2,0)
      face(scene,grate,6.4,2.6,0,3.34,z,PI/2,0)
      part(carbon,0,3.26,z+1.26,6.5,.23,.09)
      for(let s of [-1,1]) {
        let x=3.2*s
        face(scene,units[(j+(s===1?1:0))%2],2.39,5.75,x,0,z,0,-s*PI/2)
        part(seal,x+s*.18,0,z,.33,6.55,2.6)
        for(let a of [-1,1]) {
          part(steel,x-s*.045,0,z+a*1.21,.14,6.37,.066)
          part(trim,x-s*.126,0,z+a*1.24,.012,6.38,.021)
          part(carbon,x-s*.06,a*3,z,.13,.21,2.46)
          part(trim,x-s*.131,a*2.91,z,.025,.019,2.36)
        }
        part(seal,x-s*.125,0,z+1.1,.15,1.09,.13)
        part(steel,x-s*.202,0,z+1.1,.035,.7,.067)
        part(blue,x-s*.228,.31,z+1.11,.02,.09,.034)
        part(carbon,s*1.56,3.15,z,.38,.23,2.6)
        part(light,s*1.56,3.015,z,.204,.039,2.27)
        part(blue,s*2.96,3.05,z,.034,.028,2.46)
        part(steel,s*2.63,3.17,z,.087,.13,2.6)
        part(warm,s*3.014,-3.09,z,.034,.035,2.47)
        part(carbon,s*3.03,-3.17,z,.21,.086,2.58)
        if(j%4===0) {
          part(carbon,s*3,0,z-1.285,.33,6.58,.2);
          part(steel,s*2.831,0,z-1.21,.025,6.5,.04);
          part(light,s*2.831,0,z-1.26,.026,5.97,.025);
          glow(scene,s*2.78,0,z-1.18,1.2,8,0x80caff,.19)
        }
        if(j<20) {
          let sign=mat(512,96,c=> {
            c.fillStyle='#0c141c';c.fillRect(0,0,512,96);c.fillStyle='#c7d8e6';c.font='bold 68px Consolas';c.fillText((s===1?'B':'A')+'–'+String(j+1).padStart(2,'0'),14,71);c.fillStyle='#738e9e';for(let i=0;i<40;i++)c.fillRect(292+i*5,20,rand()*3+1,53)
          })
          face(scene,sign,1.15,.213,x-s*.138,3,z+.34,0,-s*PI/2)
        }
        glow(scene,s*1.56,2.99,z,1.63,1.45,0x9cdbff,.31)
        glow(scene,s*3,-3,z,1.15,.44,0xff873b,.38)
        for(let l=0;l<9;l++) {
          let v=rand()*5.3-2.65,q=z+rand()*1.8-.9
          let m=l===2?warm:blue
          part(m,x-s*.029,v,q,.022,.024,.055)
          if(l<1)sparks.push(glow(scene,x-s*.06,v,q,.38,.33,l===2?0xff7519:0x47caff,.43))
        }
      }
    }
    for(let [m,a] of rows)batch(scene,m,a)
    box(scene,carbon,0,0,-54,7,7,.12)
    for(let s of [-1,1])box(scene,light,s*1.8,0,-53.8,.049,6,.03)
    glow(scene,0,0,-52,17,17,0x528bbe,.65)
    const detailObjects=scene.children.filter(o=>o.isSprite||o.isMesh&&!o.isInstancedMesh&&o.geometry.type==='PlaneGeometry')
    let budget=420000,slowFrames=0,fastFrames=0,settled=false
    let manualX=0,manualY=0,hold=null,mx=0,my=0,zoom=false,t=0,last=0,dirty=true,old=-1,prev=-1,slide=0
    const dive=$('#dive'),info=$('#sceneLabel')
    function resize() {
      let w=art.clientWidth,h=art.clientHeight;
      if(!w||!h)return;
      r.setPixelRatio(min(devicePixelRatio,1.25,Math.sqrt(budget/(w*h))));
      r.setSize(w,h,false);
      cam.aspect=w/h;
      cam.updateProjectionMatrix();
      dirty=true
    }
    resize();
    addEventListener('resize',resize)
    art.onpointerdown=e=> {
      hold=[e.clientX,e.clientY,manualX,manualY];
      art.setPointerCapture(e.pointerId)
    }
    art.onpointermove=e=> {
      if(hold) {
        manualX=Math.max(-.7,min(.7,hold[2]+(e.clientX-hold[0])*.003));
        manualY=Math.max(-.3,min(.3,hold[3]+(e.clientY-hold[1])*.002));
        dirty=true
      }
    }
    art.onpointerup=art.onpointercancel=()=>hold=null
    art.ondblclick=()=> {
      manualX=manualY=0;
      dirty=true
    }
    dive.onclick=()=> {
      zoom=!zoom;
      document.body.classList.toggle('cinema',zoom);
      dive.textContent=zoom?'Exit scene ×':'Explore 3D';
      resize()
    }
    addEventListener('keydown',ev=> {
      if(ev.key==='Escape'&&zoom)dive.click()
    })
    function frame(now) {
      requestAnimationFrame(frame)
      if(document.body.classList.contains('reading')||document.hidden)return
      let elapsed=now-last
      if(elapsed<25&&!dirty&&old===progress&&prev===idx)return
      if(!settled&&last>0&&elapsed>0&&!paused) {
        if(elapsed>67)slowFrames++;
        else if(elapsed<43)fastFrames++
        if(slowFrames===4||fastFrames===8) {
          settled=true;
          budget=slowFrames>=4?320000:1050000;
          resize()
        }
      }
      let dt=min(.08,elapsed*.001);
      last=now
      let u=max(0,min(4,progress));
      if(paused)u=Math.round(u)
      if(paused&&!dirty&&old===u&&prev===idx)return
      old=u;
      prev=idx;
      dirty=false;
      if(!paused)t+=dt
      let k=Math.floor(u),v=ease((u-k-.04)/.92)
      let shots=[[0,0,3,0,0,0],[.38,-.38,-7,-.35,.05,.013],[-.84,.09,-17,.79,.04,-.022],[.69,.35,-25,-.48,-.09,.013],[0,-.19,-35,0,.035,0]]
      let [x,y,z,yaw,pitch,roll]=shots[k].map((a,i)=>a+(shots[min(4,k+1)][i]-a)*v)
      slide=paused?idx:slide+(idx-slide)*min(1,dt*4)
      z-=paused?0:track*2.3*max(0,1-abs(u-2))
      cam.fov=(cam.aspect<1?79:65)-(zoom?9:0);
      cam.updateProjectionMatrix()
      cam.position.set(x+.042*sin(t*.44),y+.03*sin(t*.32),z+.68*cos(.33*t))
      cam.rotation.order='YXZ';
      cam.rotation.set(pitch+manualY,yaw+manualX,roll)
      sparks.forEach((o,i)=>o.material.opacity=.09+.52*pow(max(0,sin(t*2+i*11)),4))
      for(let obj of detailObjects) {
        const d=cam.position.z-obj.position.z
        obj.visible=d>-4&&d<(obj.isSprite?13:Math.abs(obj.position.y)===3?14:36)
      }
      r.render(scene,cam);
      if(!art.classList.contains("live"))art.classList.add("live")
    }
    frame(0)
  }
  catch(e) {
    console.warn(e);
    $('#dive').hidden=true;
    $('#hint').textContent='Scroll to explore'
  }
}
bootScene()

/* Family Games: a modern look for the three.js games (r128).
   - Colour-correct rendering: colours written as hex or CSS are treated as sRGB and converted to linear light (what
     newer three.js does by default), output is sRGB with filmic (ACES) tone mapping.
   - Cartoon materials become smooth physically based ones (MeshStandardMaterial), so light wraps round shapes.
   - A real sky (gradient, glowing sun, soft drifting clouds, optional stars) that also lights the scene.
   Include it right after three.js and before the game code. */
(function(){
  const T=THREE,CP=T.Color.prototype;
  /* colour management: sRGB in, linear inside, sRGB out */
  const setHex=CP.setHex,setStyle=CP.setStyle,setHSL=CP.setHSL,getHex=CP.getHex,getHSL=CP.getHSL,getStyle=CP.getStyle;let raw=0;
  CP.setHex=function(h){setHex.call(this,h);if(!raw)this.convertSRGBToLinear();return this;};
  CP.setStyle=function(s){raw++;try{setStyle.call(this,s);}finally{raw--;}if(!raw)this.convertSRGBToLinear();return this;};
  CP.setHSL=function(h,s,l){setHSL.call(this,h,s,l);if(!raw)this.convertSRGBToLinear();return this;};
  const tmp=new T.Color();const srgb=c=>{tmp.r=c.r;tmp.g=c.g;tmp.b=c.b;return tmp.convertLinearToSRGB();};
  CP.getHex=function(){return getHex.call(srgb(this));};
  CP.getHSL=function(t){return getHSL.call(srgb(this),t);};
  CP.getStyle=function(){return getStyle.call(srgb(this));};
  /* cartoon materials become smooth, softly lit standard ones */
  const Std=T.MeshStandardMaterial;T.MeshStandardMaterial=class extends Std{constructor(p){super(p);if(!p||p.envMapIntensity==null)this.envMapIntensity=LOOK.envI;}};
  /* scenery: cheap smooth light worked out per corner (Lambert) instead of per pixel; shiny things (cars, coins, the hero) stay physically based */
  const Lam=T.MeshLambertMaterial;T.MeshToonMaterial=class extends Lam{constructor(p){p=Object.assign({},p||{});delete p.gradientMap;super(p);}};
  T.MeshSceneryMaterial=class extends Lam{constructor(p){p=Object.assign({},p||{});for(const k of ['roughness','metalness','envMapIntensity'])delete p[k];super(p);}};
  /* every canvas texture is a picture in sRGB */
  const CT=T.CanvasTexture;T.CanvasTexture=class extends CT{constructor(...a){super(...a);this.encoding=T.sRGBEncoding;this.anisotropy=4;}};
  const LOOK={envI:.55,
    setup(r){if(!r)return;r.outputEncoding=T.sRGBEncoding;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.0;r.physicallyCorrectLights=false;},
    /* a sky dome that follows the camera: gradient, a glowing sun and slow clouds */
    sky(o){const u={top:{value:new T.Color()},hor:{value:new T.Color()},bot:{value:new T.Color()},sunCol:{value:new T.Color()},sunDir:{value:new T.Vector3()},
        clouds:{value:0},cloudCol:{value:new T.Color()},stars:{value:0},time:{value:0},sunSize:{value:1}};
      const m=new T.ShaderMaterial({uniforms:u,side:T.BackSide,depthWrite:false,fog:false,
        vertexShader:'varying vec3 vDir;void main(){vDir=position;vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.0);gl_Position=p.xyww;}',
        fragmentShader:`uniform vec3 top,hor,bot,sunCol,sunDir,cloudCol;uniform float clouds,stars,time,sunSize;varying vec3 vDir;
          float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
          float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
          float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<3;i++){v+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}
          void main(){vec3 d=normalize(vDir);float y=d.y;
            vec3 c=y>0.?mix(hor,top,pow(clamp(y,0.,1.),.5)):mix(hor,bot,pow(clamp(-y*4.,0.,1.),.6));
            vec3 sd3=normalize(sunDir);float sd=max(dot(d,sd3),0.);
            c+=sunCol*(smoothstep(.9994-.0006*sunSize,.9998-.0002*sunSize,sd)*4.+pow(sd,40.)*.35+pow(sd,5.)*.12);
            if(clouds>0.&&y>-.02){vec2 uv=d.xz/(max(y,0.)+.12)*.9+vec2(time*.01,time*.003);float f=fbm(uv);float cl=smoothstep(.58-.2*clouds,.82,f);
              float lit=clamp(1.15-f*.7,.55,1.);vec3 cc=cloudCol*lit+sunCol*pow(sd,6.)*.4;
              c=mix(c,cc,cl*smoothstep(-.02,.12,y)*min(1.,clouds*1.4));}
            if(stars>0.&&y>0.){vec2 g=floor(d.xz/(y+.35)*260.);float s=step(.996,h(g))*(.5+.5*sin(time*3.+h(g+3.)*40.));c+=vec3(s*stars*smoothstep(0.,.25,y));}
            gl_FragColor=vec4(c,1.);
            #include <tonemapping_fragment>
            #include <encodings_fragment>
          }`});
      const mesh=new T.Mesh(new T.SphereGeometry(1,32,16),m);mesh.scale.setScalar(200);mesh.frustumCulled=false;mesh.renderOrder=-10;
      mesh.set=function(o){const s=(k,v)=>{if(v!=null)u[k].value.set(v);};s('top',o.top);s('hor',o.hor);s('bot',o.bot||o.hor);s('sunCol',o.sun||'#fff3d6');s('cloudCol',o.cloudCol||'#ffffff');
        if(o.sunDir)u.sunDir.value.set(...o.sunDir).normalize();u.clouds.value=o.clouds==null?.5:o.clouds;u.stars.value=o.stars||0;u.sunSize.value=o.sunSize==null?1:o.sunSize;return mesh;};
      mesh.uniforms=u;return mesh;},
    /* light the scene with the same sky (image-based lighting), so shiny and matte surfaces sit in the world */
    env(r,sky,ground){if(!r)return null;const pm=new T.PMREMGenerator(r),sc=new T.Scene(),s=new T.Mesh(sky.geometry,sky.material.clone());
      s.material.uniforms=T.UniformsUtils.clone(sky.material.uniforms);s.material.uniforms.clouds.value=0;s.material.uniforms.stars.value=0;s.scale.setScalar(50);sc.add(s);
      if(ground!=null){const g=new T.Mesh(new T.CircleGeometry(60,24),new T.MeshBasicMaterial({color:ground}));g.rotation.x=-Math.PI/2;g.position.y=-3;sc.add(g);}
      const tex=pm.fromScene(sc,.04,.1,200).texture;pm.dispose();s.material.dispose();return tex;},
    /* soft round sprite for dust, sparks and pollen */
    dot(){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);
      g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.45,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new T.CanvasTexture(c);}
  };
  window.LOOK=LOOK;
})();

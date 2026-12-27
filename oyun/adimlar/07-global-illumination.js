// Global illumination: ışık yalnız çarptığı yeri değil, sektiği yeri de aydınlatır. Bölümün içine dizilen yüzlerce sonda, geçen ışığı ve rengini kaydeder.
import * as THREE from 'three';
import { LightProbeGridWebGL } from 'three/addons/lighting/LightProbeGridWebGL.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { gokU, GOK_GLSL } from '../gok.js';

export function kur(S) {
  const { renderer: r, scene, camera } = S, u = gokU(S); u.uHdr.value = 1.55;
  // ---- güneş: sıcak, güçlü, gölgeli. Eski düz ışıklar gider
  S.isiklar.forEach(l => scene.remove(l)); scene.remove(S.ortam);
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
  const g = new THREE.DirectionalLight('#ffd9a6', 6.2); g.castShadow = true; g.shadow.mapSize.set(4096, 4096); g.shadow.bias = -.0004; g.shadow.normalBias = .04; g.shadow.radius = 2.2; scene.add(g, g.target); S.isiklar = [g];
  S.golgeOdak = new THREE.Vector3(); S.golgeR = 17;
  const golge = (o, R) => { const c = g.shadow.camera; Object.assign(c, { left: -R, right: R, top: R, bottom: -R, near: 1, far: R * 6 + 60 }); c.updateProjectionMatrix(); g.target.position.copy(o); g.position.copy(o).addScaledVector(S.gunesYon, R * 3 + 30); g.target.updateMatrixWorld(); g.updateMatrixWorld(); };
  S.once.push(h => { if (!S.golgeElle) S.golgeOdak.set(h.cx ?? h.x, h.cy ?? h.y, -2); g.shadow.normalBias = .04 * S.golgeR / 17; golge(S.golgeOdak, S.golgeR); });
  S.herMalzeme(m => { m.shadowSide = THREE.DoubleSide; });

  // ---- gökten gelen ışık: aynı gök fonksiyonundan küçük bir ortam haritası (yansıma + sondaların dışında kalan yer)
  const os = new THREE.Scene(); os.add(new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), new THREE.ShaderMaterial({ uniforms: u, side: THREE.BackSide, vertexShader: 'varying vec3 d; void main() { d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec3 d; ${GOK_GLSL} void main() { vec3 y = normalize(d); gl_FragColor = vec4(mix(gokRenk(y), vec3(.40, .34, .24), smoothstep(.02, -.18, y.y)) * uHdr, 1.); }` })));
  const pm = new THREE.PMREMGenerator(r); scene.environment = pm.fromScene(os, .02).texture; scene.environmentIntensity = .62;

  // ---- sondalar: 28 x 6 x 3 = 504 nokta. Her biri 6 yöne 8 x 8 piksellik minik fotoğraf çeker; ikinci turda sekmiş ışığı da görür
  const s = S.sondalar = new LightProbeGridWebGL(56, 15, 12, 28, 6, 3); s.position.set(1.5, 2, -4); scene.add(s);
  const isikGok = new THREE.Mesh(os.children[0].geometry, os.children[0].material); isikGok.scale.setScalar(10); isikGok.visible = false; scene.add(isikGok);
  S.pisir = (bas = 0, adet = 504, tur = 0) => {                                       // yalnız yakındaki şeyler: 1,2 milyon üçgenlik manzarayı binlerce kez çizmek dakikalar sürer
    const gizli = [S.govde, S.kubbe, S.manzara, S.daglar, S.dev, ...(S.darbeli ?? []), ...S.altinMesh].filter(o => o?.visible), e = scene.environment, d = S.dalga?.value, R = S.golgeR;
    scene.traverse(o => { if (o.isMesh && o.visible && /yaprak|toz/.test(o.material.name)) gizli.push(o); }); gizli.forEach(o => { o.visible = false; }); scene.environment = null; isikGok.visible = true; if (S.dalga) S.dalga.value = 1e4; golge(new THREE.Vector3(1.5, 2, -3), 32); const yy = S.yakin?.position.y, dz = u.uDuz.value; if (S.yakin) S.yakin.position.y = 0; u.uDuz.value = 0;
    s.bake(r, scene, { cubemapSize: 8, near: .05, far: 900, start: bas, count: adet, pass: tur });
    gizli.forEach(o => { o.visible = true; }); isikGok.visible = false; scene.environment = e; if (S.dalga) S.dalga.value = d; S.golgeR = R; if (S.yakin) S.yakin.position.y = yy; u.uDuz.value = dz; scene.updateMatrixWorld(true);
  };
  let sira = 0; S.once.push(() => { if (S.pisti || sira >= 1008) return; S.pisir(sira % 504, 24, Math.floor(sira / 504)); sira += 24; });      // kare başına 24 sonda: açılış donmaz, ışık bir saniyede yayılır
  s.intensity = .85;
  // sonda kutusunun içindeki yüzey ortam haritasının YAYGIN ışığını almasın: yoksa gök iki kez sayılır, köşeler kararmaz
  const kutu = { uK0: { value: new THREE.Vector3(1.5 - 28, -6, -10) }, uK1: { value: new THREE.Vector3(1.5 + 28, 10, 2) }, uGI: { value: 1 } }; S.gi = kutu.uGI;
  S.herMalzeme(m => { if (m.isMeshBasicMaterial) return; S.yama(m, 'gi', sh => { Object.assign(sh.uniforms, kutu); S.dunya(sh);
    sh.fragmentShader = 'uniform vec3 uK0, uK1;\n' + sh.fragmentShader.replace('#include <lights_fragment_maps>', THREE.ShaderChunk.lights_fragment_maps.replace('irradiance += getIBLIrradiance( geometryNormal );',
      `{ vec3 a = smoothstep(uK0, uK0 + 1.5, vDunya) * smoothstep(uK1, uK1 - 1.5, vDunya); irradiance += getIBLIrradiance( geometryNormal ) * mix(1., .26, a.x * a.y * a.z); }`)); }); });

  for (const ad of ['kahraman', 'atki', 'eldiven', 'bot']) S.yama(S.malzeme(ad), 'dolgu', sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * .22;'); });   // kahraman gölgede de okunsun

  // ---- HDR görüntü: ışıma, ışık huzmesi, ton eşleme
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = .92;
  const c = S.composer = new EffectComposer(r, new THREE.WebGLRenderTarget(16, 16, { type: THREE.HalfFloatType, samples: 4 })); c.setPixelRatio(1);
  const huzme = S.huzme = new ShaderPass({ uniforms: { tDiffuse: { value: null }, uG: { value: new THREE.Vector3() }, uGuc: { value: .16 }, uE: { value: 1 } }, vertexShader: 'varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `varying vec2 v; uniform sampler2D tDiffuse; uniform vec3 uG; uniform float uGuc, uE; float h(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
      void main() { vec3 c = clamp(texture2D(tDiffuse, v).rgb, 0., 24.), t = vec3(0.); vec2 d = (uG.xy - v) / 28. * .75; float k = h(gl_FragCoord.xy); vec2 p = v + d * k; float w = 1., W = 0.;      // güneşe doğru 28 adım: parlak gök, kenarların arasından taşar
        for (int i = 0; i < 28; i++) { vec3 q = clamp(texture2D(tDiffuse, clamp(p, .001, .999)).rgb, 0., 6.); t += max(q - 1.05, 0.) * w; W += w; w *= .955; p += d; }
        gl_FragColor = vec4(c + t / W * uGuc * uG.z * vec3(1.25, 1., .72) * 5., 1.); }` });
  c.addPass(new RenderPass(scene, camera)); c.addPass(huzme); S.bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), .22, .75, 1.35); c.addPass(S.bloom); c.addPass(new OutputPass());
  const renk = S.renk = new ShaderPass({ uniforms: { tDiffuse: { value: null }, uT: S.zaman }, vertexShader: 'varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `varying vec2 v; uniform sampler2D tDiffuse; uniform float uT; void main() { vec3 c = texture2D(tDiffuse, v).rgb; float l = dot(c, vec3(.2126, .7152, .0722));
      c += vec3(-.022, .006, .030) * (1. - smoothstep(0., .45, l)) + vec3(.030, .008, -.022) * smoothstep(.45, 1., l); c = mix(vec3(l), c, 1.10); c = (c - .45) * 1.05 + .455;               // gölge petrol, ışık altın
      c *= 1. - .22 * smoothstep(.35, .95, length((v - .5) * vec2(.95, 1.1)) * 1.25); gl_FragColor = vec4(clamp(c, 0., 1.), 1.); }` }); c.addPass(renk);
  S.boyutla = (w, h) => { c.setSize(w, h); huzme.uniforms.uE.value = w / h; }; S.ciz = () => c.render();
  const q = new THREE.Vector3(); S.once.push(() => { q.copy(S.gunesYon).multiplyScalar(1000).add(camera.position).project(camera); const on = camera.getWorldDirection(new THREE.Vector3()).dot(S.gunesYon); huzme.uniforms.uG.value.set(q.x * .5 + .5, q.y * .5 + .5, THREE.MathUtils.smoothstep(on, -.05, .45)); });
  S.herMalzeme(m => S.yama(m, 'tavan', sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <tonemapping_fragment>', 'gl_FragColor.rgb = clamp(gl_FragColor.rgb, 0., 24.);\n#include <tonemapping_fragment>'); }));

  // ---- havada süzülen, ışığı yakalayan toz zerreleri
  const n = 260, tz = new THREE.InstancedMesh(new THREE.CircleGeometry(.022, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 3.9, 2.4), transparent: true, opacity: .75, depthWrite: false }), n), M = new THREE.Matrix4(); tz.frustumCulled = false; scene.add(tz);
  S.goster.push((h, t) => { const X = h.cx ?? h.x, Y = h.cy ?? h.y; for (let i = 0; i < n; i++) { const a = i * .618034 % 1, b = i * .7548777 % 1, d = i * .5698403 % 1, w = (v, m) => ((v % m) + m) % m, x = X - 9 + w(a * 18 + t * (.25 + .3 * b) - X, 18), y = Y - 7 + w(b * 15 + Math.sin(t * .6 + i) * .4 + t * .12 - Y, 15), k = .35 + .6 * Math.max(0, Math.sin(t * 1.6 + i * 2.4)); M.makeScale(k, k, k).setPosition(x, y, -6 + d * 11); tz.setMatrixAt(i, M); } tz.instanceMatrix.needsUpdate = true; });
}

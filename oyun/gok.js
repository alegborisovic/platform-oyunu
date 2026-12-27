// Gök rengi tek yerde: kubbe, sis, ortam ışığı ve su aynı fonksiyonu kullanır, bu yüzden birbirine oturur.
import * as THREE from 'three';
export const GOK = { tepe: '#2c6aa6', orta: '#7fb2cf', ufuk: '#f2d2a4', gunes: '#ffb765' };
export const gokU = S => S.gokU ??= { uGun: { value: S.gunesYon }, uTepe: { value: new THREE.Color(GOK.tepe) }, uOrta: { value: new THREE.Color(GOK.orta) }, uUfuk: { value: new THREE.Color(GOK.ufuk) }, uGunR: { value: new THREE.Color(GOK.gunes) }, uHdr: { value: 1 }, uSis: { value: 1 }, uTabaka: { value: 1 }, uUzak: { value: 300 }, uDuz: { value: 0 }, uGokT: S.zaman };
export const GOK_GLSL = `uniform vec3 uGun, uTepe, uOrta, uUfuk, uGunR; uniform float uHdr, uSis, uTabaka, uUzak, uDuz, uGokT;
  vec3 gokRenk(vec3 d) { float y = max(d.y, 0.), m = max(dot(d, uGun), 0.);
    vec3 c = mix(uUfuk, uOrta, smoothstep(0., .22, y)); c = mix(c, uTepe, smoothstep(.12, .75, y));
    c = mix(c, c * vec3(.72, .86, 1.02), .55 * smoothstep(.3, -.8, dot(d, uGun)));                                 // güneşin tersi daha soğuk
    return mix(c + uGunR * (.55 * pow(m, 6.) + .45 * pow(m, 40.)) * mix(1., uHdr, .6), vec3(.238, .468, .823), uDuz); }                 // uDuz = 1: önceki adımın düz mavisi
  vec3 havaKat(vec3 renk, vec3 p) {                                                                               // uzaklık + vadide biriken sis
    vec3 v = p - cameraPosition; float d = length(v); v /= max(d, .001);
    float uz = 1. - exp(-pow(d / uUzak, 1.25));
    float a = max(cameraPosition.y + 46., 0.) / 15., b = max(p.y + 46., 0.) / 15., k = a - b, yo = abs(k) < .01 ? exp(-a) : (exp(-b) - exp(-a)) / k;   // yükseklik sisinin yol integrali
    float ta = 1. - exp(-d * yo * .0042 * uTabaka);
    vec3 g = gokRenk(normalize(vec3(v.x, max(v.y, 0.) * .6 + .05, v.z))) * uHdr;
    g = mix(g, g * vec3(.70, .86, 1.04), .75 * (1. - ta) * smoothstep(.9, -.2, dot(v, uGun)));                            // güneşten uzak yönde pus mavileşir: katmanlar ayrışır
    return mix(renk, g * mix(.74, .92, ta), clamp(1. - (1. - uz) * (1. - ta * .93), 0., .985) * uSis); }`;

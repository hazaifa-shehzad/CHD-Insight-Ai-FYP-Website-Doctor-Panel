import * as THREE from "three";

import { getNoiseVolume } from "./noise";

/** Uniforms shared by every part of the heart, updated once per frame. */
export interface SharedUniforms {
  uBeat: { value: THREE.Vector2 };
}

/** Uniforms owned by one loaded heart, used for the scan between two hearts. */
export interface RevealUniforms {
  uReveal: { value: THREE.Vector4 };
  uRevealSign: { value: number };
  uSolid: { value: number };
}

export function createSharedUniforms(): SharedUniforms {
  return {
    uBeat: { value: new THREE.Vector2(0, 0) },
  };
}

export function createRevealUniforms(): RevealUniforms {
  return {
    uReveal: { value: new THREE.Vector4(0, 0, 0, 0) },
    uRevealSign: { value: 1 },
    uSolid: { value: 1 },
  };
}

/** The squeeze: ventricles pull in toward the long axis, atria answer first. */
const BEAT_GLSL = /* glsl */ `
uniform vec2 uBeat;
vec3 heartBeat(vec3 p){
  const vec3 base = vec3(.02,-.12,.15);
  const vec3 axis = vec3(.415,-.886,.205);
  float t = dot(p-base,axis);
  vec3 onAxis = base+axis*t;
  float v = smoothstep(-.05,.75,t);
  float a = (1.-smoothstep(-.12,.12,t))*(1.-smoothstep(.22,.55,p.y));
  p += (onAxis-p)*v*uBeat.x*.085;
  p -= axis*v*uBeat.x*.045*smoothstep(.2,1.5,t);
  p += (onAxis-p)*a*uBeat.y*.045;
  return p;
}`;

const SCAN_PARS = /* glsl */ `
uniform vec4 uReveal;
uniform float uRevealSign;
uniform float uSolid;
precision highp sampler3D;
uniform sampler3D uNoise;
varying vec3 vObj;`;

/** Discards everything outside the scan circle. */
const SCAN_BODY = /* glsl */ `
float scanEdge = uRevealSign*(distance(vObj,uReveal.xyz)-uReveal.w);
if(scanEdge>0.) discard;
if(uSolid<.999 && texture(uNoise,vObj*1.1).x*.7+texture(uNoise,vObj*3.7).x*.3>uSolid*1.02) discard;`;

function withHeartUniforms(
  material: THREE.Material,
  shared: SharedUniforms,
  reveal: RevealUniforms,
  patch: (shader: THREE.WebGLProgramParametersWithUniforms) => void,
  key: string,
) {
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, shared, reveal, {
      uNoise: { value: getNoiseVolume() },
    });
    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        `#include <common>\n${BEAT_GLSL}\nvarying vec3 vObj;`,
      )
      .replace(
        "#include <begin_vertex>",
        "vec3 transformed = heartBeat(position);\nvObj = transformed;",
      );
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\n${SCAN_PARS}`)
      .replace("#include <clipping_planes_fragment>", SCAN_BODY);
    patch(shader);
  };
  material.customProgramCacheKey = () => key;
}

/** Living tissue: fibres, fat, vessels and the chamber lining. */
export function createTissueMaterial(
  shared: SharedUniforms,
  reveal: RevealUniforms,
): THREE.MeshPhysicalMaterial {
  const material = new THREE.MeshPhysicalMaterial({
    vertexColors: true,
    roughness: 0.46,
    metalness: 0,
    clearcoat: 0.42,
    clearcoatRoughness: 0.34,
    specularIntensity: 0.6,
  });

  withHeartUniforms(
    material,
    shared,
    reveal,
    (shader) => {
      shader.vertexShader = shader.vertexShader
        .replace(
          "#include <common>",
          "#include <common>\nattribute vec4 tissue;\nvarying vec4 vTissue;\nvarying vec3 vObjN;",
        )
        .replace(
          "vObj = transformed;",
          "vObj = transformed; vTissue = tissue; vObjN = normal;",
        );
      shader.fragmentShader = shader.fragmentShader
        .replace(
          SCAN_PARS,
          `${SCAN_PARS}
uniform mat3 normalMatrix;
varying vec4 vTissue;
varying vec3 vObjN;
vec4 nz(vec3 p){ vec4 t = texture(uNoise,p); return vec4(t.x,(t.yzw-.5)*2.); }`,
        )
        .replace(
          SCAN_BODY,
          `${SCAN_BODY}
vec3 relief = vec3(0.);
float fibre = 0.;`,
        )
        .replace(
          "#include <color_fragment>",
          `#include <color_fragment>
{
  float muscle = vTissue.x*(1.-vTissue.w), fat = vTissue.y, vessel = vTissue.z, lining = vTissue.w*(1.-vessel);
  vec3 dir = normalize(vec3(.62,-.70,.34));
  vec3 q = vObj-dir*dot(vObj,dir)*.84;
  vec4 a = nz(q*1.9), b = nz(q*4.7+.31), c = nz(vObj*.8+.12), d = nz(vObj*3.3), e = nz(vObj*8.1+.27);
  fibre = (a.x-.5)*.9+(b.x-.5)*.8;
  float blotch = (c.x-.5)*.8+(d.x-.5)*.5;
  diffuseColor.rgb *= 1.-muscle*.1+muscle*(fibre*.42+blotch*.22)+fat*((d.x-.5)*.34+(e.x-.5)*.18)+vessel*blotch*.12+lining*(blotch*.3+(e.x-.5)*.12);
  float grey = dot(diffuseColor.rgb,vec3(.3,.55,.15));
  diffuseColor.rgb = mix(diffuseColor.rgb,vec3(grey),vessel*.14)*(1.-vessel*.1);
  relief = muscle*(a.yzw*.16+b.yzw*.15)+fat*(d.yzw*.24+e.yzw*.10)+vessel*d.yzw*.022+lining*(d.yzw*.24+e.yzw*.05);
  float line = 1.-smoothstep(.0,.035,-scanEdge);
  diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.42,.88,.96),line*step(.02,uReveal.w)*step(uReveal.w,3.6));
}`,
        )
        .replace(
          "#include <roughnessmap_fragment>",
          `float roughnessFactor = roughness+fibre*.10*vTissue.x-vTissue.w*.04;`,
        )
        .replace(
          "#include <normal_fragment_maps>",
          `{
  vec3 n0 = normalize(vObjN);
  relief -= n0*dot(relief,n0);
  normal = normalize(normalMatrix*normalize(n0-relief*.55));
}`,
        )
        .replace(
          "#include <clearcoat_normal_fragment_begin>",
          "vec3 clearcoatNormal = normal;",
        )
        .replace("#include <clearcoat_normal_fragment_maps>", "");
    },
    "chd-tissue-2",
  );
  return material;
}

/** Coronary vessels and valves. */
export function createPartMaterial(
  shared: SharedUniforms,
  reveal: RevealUniforms,
  kind: "coronaries" | "valves",
): THREE.MeshPhysicalMaterial {
  const material = new THREE.MeshPhysicalMaterial({
    vertexColors: true,
    roughness: kind === "valves" ? 0.5 : 0.38,
    clearcoat: kind === "valves" ? 0.25 : 0.5,
    clearcoatRoughness: 0.3,
    side: kind === "valves" ? THREE.DoubleSide : THREE.FrontSide,
  });
  withHeartUniforms(material, shared, reveal, () => undefined, `chd-part-${kind}`);
  return material;
}

/** Glass shell used while the blood route is on show. */
export function createGlassMaterial(
  shared: SharedUniforms,
  reveal: RevealUniforms,
): { depth: THREE.ShaderMaterial; glass: THREE.ShaderMaterial; opacity: { value: number } } {
  const opacity = { value: 0 };
  const uniforms = {
    ...shared,
    ...reveal,
    uOpacity: opacity,
    uNoise: { value: getNoiseVolume() },
  };
  const vertexShader = /* glsl */ `
attribute vec3 color;
${BEAT_GLSL}
varying vec3 vObj; varying vec3 vN; varying vec3 vV; varying vec3 vC;
void main(){
  vObj = heartBeat(position);
  vec4 mv = modelViewMatrix*vec4(vObj,1.);
  vN = normalMatrix*normal; vV = -mv.xyz; vC = color;
  gl_Position = projectionMatrix*mv;
}`;
  const fragmentShader = /* glsl */ `
${SCAN_PARS}
uniform float uOpacity;
varying vec3 vN; varying vec3 vV; varying vec3 vC;
void main(){
  float scan = uRevealSign*(distance(vObj,uReveal.xyz)-uReveal.w);
  if(scan>0.) discard;
  float f = 1.-abs(dot(normalize(vN),normalize(vV)));
  // lit from the edge, so the glass reads on the dark screen
  float a = .10+.78*pow(f,2.);
  gl_FragColor = vec4(mix(vC*.8,vC*1.15+vec3(.05,.08,.11),f),a*uOpacity);
  #include <colorspace_fragment>
}`;
  const depth = new THREE.ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader,
    colorWrite: false,
  });
  const glass = new THREE.ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: false,
  });
  return { depth, glass, opacity };
}

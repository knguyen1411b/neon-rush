import { useMemo } from 'react';
import { BackSide } from 'three';
import { useRace } from '../../core/store';

const vertex = `varying vec3 direction; void main(){ direction=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`;
const fragment = `varying vec3 direction;
uniform float uNeon;
void main(){
 vec3 d=normalize(direction);
 float h=clamp(d.y*0.85+0.18,0.0,1.0);
 vec3 dayColor=mix(vec3(0.56,0.66,0.57),vec3(0.28,0.52,0.68),h);
 float sun=pow(max(dot(d,normalize(vec3(-0.7,0.8,-0.5))),0.0),256.0);
 vec3 dayFinal=dayColor+vec3(0.3,0.24,0.1)*sun;

 vec3 nightHorizon=vec3(0.03,0.05,0.10);
 vec3 nightZenith=vec3(0.12,0.03,0.20);
 vec3 nightFinal=mix(nightHorizon,nightZenith,pow(h,0.65));
 float moon=pow(max(dot(d,normalize(vec3(0.6,0.7,0.4))),0.0),320.0);
 nightFinal+=vec3(0.4,0.75,1.0)*moon*2.2;

 vec3 finalColor=mix(dayFinal,nightFinal,uNeon);
 gl_FragColor=vec4(finalColor,1.0);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;

export function Sky() {
  const theme = useRace((s) => s.theme);
  const uniforms = useMemo(() => ({ uNeon: { value: 1.0 } }), []);
  uniforms.uNeon.value = theme === 'neon' ? 1.0 : 0.0;

  return (
    <mesh scale={430} renderOrder={-1000}>
      <sphereGeometry args={[1, 16, 12]} />
      <shaderMaterial
        vertexShader={vertex}
        fragmentShader={fragment}
        uniforms={uniforms}
        side={BackSide}
        depthWrite={false}
      />
    </mesh>
  );
}

#version 300 es
precision highp float;

uniform highp sampler2D surface;
uniform vec2 resolution;
uniform bool film, kawaii;
const vec3 paper = vec3(.97,.951,.912);

vec4 sampleAt(vec2 uv) {
  return texture(surface,uv+.5/vec2(textureSize(surface,0)));
}
float shine(vec3 r, vec3 center, vec3 spread) {
  vec3 d = (r-center)/spread;
  return exp(-dot(d,d));
}
vec4 light(vec3 normal) {
  vec3 raw = normal*255. - vec3(128.,128.,0.);
  vec3 n = dot(raw,raw) > 1e-6 ? normalize(raw) : vec3(0.,0.,1.);
  vec3 r = 2.*n*n.z - vec3(0,0,1);
  float sun = max(0.,dot(n,vec3(-.56,-.77,.30)));
  float rim = pow(1.-n.z,2.);
  float ruby = .43+.48*sun*sun+.45*pow(max(0.,dot(n.xy,vec2(.36,.91))),3.)+.31*rim;
  float spec = 1.28*shine(r,vec3(-.41,-.78,.47),vec3(.38,.109,.6))
             + .42*shine(r,vec3(-.46,-.76,.54),vec3(.68,.29,.82))
             + .91*shine(r,vec3(-.88,-.18,-.17),vec3(.095,.31,.70))
             + .64*shine(r,vec3(.62,.63,-.44),vec3(.31,.11,.65))
             + rim*sun*1.4;
  vec3 red = vec3(.97,.037,.114)*(.65+.35*ruby);
  if (kawaii) red = mix(vec3(1.,.28,.55),vec3(1.,.72,.84),.3+.7*sun)*(.8+.28*ruby) + vec3(.8,.72,1.)*rim*.46;
  return vec4(mix(red,paper,smoothstep(.07,1.,spec)),.1+.87*ruby+.42*spec);
}
uniform float dustPitch;
flat in vec3 mark;
flat in vec2 stretch;
flat in vec4 ink;
out vec4 color;

float square(vec2 distance, float side) {
  vec2 a = clamp(.5*side-distance+.5, 0., min(1., side));
  return a.x*a.y;
}
// The stars are behind the liquid.
float dust(vec2 px, vec2 uv) {
  vec2 cell = floor(px/dustPitch);
  vec3 p = fract(cell.xyx*vec3(.1031,.1030,.0973));
  p += dot(p,p.yzx+33.33);
  vec2 edge = min(uv,1.-uv);
  float star = smoothstep(.995,1.,fract((p.x+p.y)*p.z))*smoothstep(0.,.1,min(edge.x,edge.y));
  vec2 d = abs(px-(cell+.5)*dustPitch);
  return square(d,dustPitch*star)*(.22+.65*fract(p.x*p.y));
}
void main() {
  vec2 px = vec2(gl_FragCoord.x,resolution.y-gl_FragCoord.y);
  if (!film) {
    vec2 d = px-mark.xy;
    d -= mat2(stretch.x,stretch.y,stretch.y,-stretch.x)*d;
    color = ink*(kawaii ? clamp(.58*mark.z-length(d)+.5,0.,min(1.,mark.z)) : square(abs(d),mark.z));
    return;
  }
  vec2 uv = px/resolution;
  vec4 s = sampleAt(uv);
  float wet = smoothstep(.035,.32,s.a);
  color = vec4(kawaii ? vec3(1.,.8,.73) : paper,1.)*dust(px,uv)*(1.-wet);
  if (wet<=0.) return;
  vec4 lit = light(s.rgb);
  float gloss = smoothstep(.735,1.16,lit.a);
  float fill = mix(min(1.,lit.a*lit.a),.012+.988*gloss*gloss,smoothstep(.19,.88,s.a));
  color += vec4(lit.rgb,1.)*(wet*fill);
}

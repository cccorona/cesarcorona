#version 300 es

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
layout(location=0) in vec3 grain;
layout(location=1) in vec2 velocity;
uniform vec3 retire;
flat out vec3 mark;
flat out vec2 stretch;
flat out vec4 ink;

void main() {
  if (film) {
    vec2 xy = vec2((gl_VertexID<<1)&2, gl_VertexID&2);
    gl_Position = vec4(2.*xy-1.,0,1);
    return;
  }
  vec2 uv = grain.xy / vec2(896.,416.);
  vec4 s = sampleAt(uv);
  float wet = smoothstep(.035,.32,s.a);
  if (wet <= 0.) {
    gl_Position = vec4(2.,2.,0.,1.);
    gl_PointSize = 0.;
    ink = vec4(0.);
    mark = vec3(0.);
    stretch = vec2(0.);
    return;
  }
  vec4 lit = light(s.rgb);
  // The grain's identity stays with it, even under a moving reflection.
  float id = float(gl_VertexID);
  vec3 p = fract(id*vec3(.1031,.1030,.0973));
  p += dot(p,p.yzx+33.33);
  float noise = fract((p.x+p.y)*p.z);
  float glint = smoothstep(.96,1.,noise);
  ink = vec4(mix(lit.rgb,paper,.15*glint),1.)*wet;
  // Deposit the same amount of ink per area when the sheet compresses.
  float pitch = resolution.x/896. * inversesqrt(max(grain.z, 1e-6));
  if (id>=retire.x) pitch *= smoothstep(0.,retire.z,retire.y-id);
  float side = pitch*clamp(lit.a+.46*(noise-.5)+.06*glint,.13,1.15);
  mark = vec3(uv*resolution,side);
  // Stretch along the current. A stationary mark is square.
  vec2 v = velocity;
  stretch = vec2(v.x*v.x-v.y*v.y,2.*v.x*v.y)*(.24/(12.+dot(v,v)));
  gl_Position = vec4(uv*vec2(2,-2)+vec2(-1,1),0,1);
  gl_PointSize = ceil(1.5*side)+2.;
}

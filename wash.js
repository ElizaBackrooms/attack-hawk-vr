export const schema='bool'
export const vertexCount=6,pointerEvents='none'
export const pipeline={blend:{color:{srcFactor:'src-alpha',dstFactor:'one-minus-src-alpha'},alpha:{srcFactor:'one',dstFactor:'one-minus-src-alpha'}},depthWriteEnabled:false}
// One quad, two jobs, told apart by size.z (arrival dust keeps z 1-2):
// z>5.5 is a Lane D gust-front streak — a pale blowing-dust ribbon the
// flight model drifts downwind so a front is seen before it is felt.
export const shader=`fn fragment(c:VertexOutput)->vec4f{
 if(size_z(c.thing)>5.5){
  let q=c.uv;let band=.72+.28*sin((q.x*5.-camera.time*1.7)*6.283);
  let a=(1.-abs(q.y-.5)*2.)*sin(q.x*3.1416)*.30*band;
  return vec4f(vec3f(.86,.78,.62),max(0.,a));}
 return vec4f(.84,.58,.31,.68*max(0.,1.-length(c.uv-.5)*2.)*saturate((9.5-size_x(c.thing))*.32));}`

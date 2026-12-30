"""Authored game-metre hull stations; 1979 stills constrain silhouette, not cotes."""
import math
ENTRANCE=(-30.,0.,-40.)
# x,y,z,transverse radius,second radius. The existing game frame is preserved.
BODY=[(-32.8,20,-28,4.6,4.2),(-35.8,15.5,-25.8,5.5,4.9),(-38.1,8.6,-19.8,6.8,6.4),(-39.4,5.9,-9,7.4,6.1),(-39.2,5.1,4,8.2,5.35),(-36.5,5.3,18,9.1,5.55),(-29.8,6,32,9.7,6.25),(-17,7.2,41.7,9.8,7.2),(0,7.8,44,8.8,7.6),(18,7.2,40,9.6,7.2),(31.3,6,29,9.4,6.2),(38.4,5,15,8.3,5.25),(39.2,5.8,1,7.4,6),(38.1,8.8,-13,7,6.4),(36.9,13,-22,6.1,5.6),(35.5,19.7,-26.5,5.2,4.9),(34.1,24,-28,4.7,4.1)]
# Along the cranial axis: distance,centre Y,half breadth,top/bottom depth.
# The lower pendant lobes belong to the head, not extra capped cylinders.
UPPER_HEAD=[(-8,23.3,.8,.7,1),(-5,24.8,4,2,2.7),(0,25.9,6.3,3.6,3.5),(4,26.4,6.9,4,2.2),(8,26,7,4.3,2.5),(13,25.5,6.5,3.9,4.8),(18,24.8,5,3.3,6.9),(21,24.4,3,1.8,4.2),(22.5,24.3,2.3,1.2,1.6)]
LOWER_HEAD=[(-6,18.7,.8,.7,1),(-3,19.7,4.8,3.5,3.1),(0,20.3,6.8,5.3,4.2),(4,21,7.2,5.1,3.4),(9,21.1,6.7,4.5,4),(15,20.9,5.6,3.8,6),(19,20.3,4.9,3.6,6.2),(22,18.5,2.8,2.5,3.1),(23.5,16.8,.6,.7,.7)]
HEAD_AXES={'upper':{'origin':[34.1,-28],'direction':[-.85,-.53]},'lower':{'origin':[-32.8,-28],'direction':[.98,-.20]}}

def unit(v):
 d=math.sqrt(sum(x*x for x in v));return tuple(x/d for x in v)
def cross(a,b):return(a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0])
def samples(points,steps):
 out=[]
 for i in range(len(points)-1):
  p,a,b,q=points[max(0,i-1)],points[i],points[i+1],points[min(len(points)-1,i+2)]
  for j in range(steps):
   t=j/steps;out.append(tuple(.5*(2*a[k]+(-p[k]+b[k])*t+(2*p[k]-5*a[k]+4*b[k]-q[k])*t*t+(-p[k]+3*a[k]-3*b[k]+q[k])*t*t*t)for k in range(len(a))))
 return out+[tuple(points[-1])]
def body_rings(n=32):
 stations=samples(BODY,8);rings=[]
 for i,p in enumerate(stations):
  a,b=stations[max(0,i-1)],stations[min(len(stations)-1,i+1)];tangent=unit(tuple(b[k]-a[k]for k in range(3)));side=unit((-tangent[2],0,tangent[0]));vertical=unit(cross(tangent,side))
  rings.append([tuple(p[k]+side[k]*math.cos(t)*p[3]+vertical[k]*math.sin(t)*p[4]for k in range(3))for t in[i/n*math.tau for i in range(n)]])
 return rings
def head_rings(stations,origin,direction,n=32):
 dx,dz=unit(direction);nx,nz=-dz,dx;rings=[]
 for along,y,width,upper,lower in samples(stations,3):
  rings.append([(origin[0]+dx*along+nx*math.cos(t)*width,y+math.sin(t)*(upper if math.sin(t)>=0 else lower),origin[1]+dz*along+nz*math.cos(t)*width)for t in[i/n*math.tau for i in range(n)]])
 return rings
def sections():return[('crescent-body',body_rings()),('upper-overhanging-head',head_rings(UPPER_HEAD,**HEAD_AXES['upper'])),('lower-overhanging-head',head_rings(LOWER_HEAD,**HEAD_AXES['lower']))]
def section_boxes(groups,margin=.24):
 boxes=[]
 for name,rings in groups:
  stride=3 if name=='crescent-body'else 2
  for i in range(0,len(rings)-1,stride):
   vertices=[p for ring in rings[i:min(len(rings),i+stride+1)]for p in ring];boxes.append({'id':f'derelict-hull:{name}:{i}','part':name,'min':[min(p[k]for p in vertices)-margin for k in range(3)],'max':[max(p[k]for p in vertices)+margin for k in range(3)]})
 return boxes

# The old eleven mission cells are support geometry, not a film interior plan.
# Local Z is world Z minus the unchanged hull instance offset (15 m).
LEGACY_CLEARANCES=[]
for name,gx,gz,height in [('pad',-3,-4,5.3),('ridge',-3,-3,5.3),('entry',-3,-2,5.3),('passage',-3,-1,5.3),('vestibule',-3,0,5.3),('pilot',-3,1,8.5),('throat',-3,2,5.3),('eggs',-3,3,7),('hold',-2,3,7),('bypass',-2,2,5.3),('gallery',-2,1,5.3)]:
 x,z=gx*10,gz*10-15
 LEGACY_CLEARANCES.append({'id':name,'provenance':'ORIGINAL_CONNECTOR','min':[round(v,5)for v in[x-5.4,-.6,z-5.4]],'max':[round(v,5)for v in[x+5.4,height+.4,z+5.4]]})

def intersects(a,b):return all(a['min'][k]<b['max'][k]and a['max'][k]>b['min'][k]for k in range(3))
def subtract(box,hole):
 if not intersects(box,hole):return[box]
 a=list(box['min']);b=list(box['max']);out=[]
 for axis in range(3):
  if a[axis]<hole['min'][axis]:
   end=b.copy();end[axis]=hole['min'][axis];out.append({**box,'min':a.copy(),'max':end});a[axis]=hole['min'][axis]
  if b[axis]>hole['max'][axis]:
   start=a.copy();start[axis]=hole['max'][axis];out.append({**box,'min':start,'max':b.copy()});b[axis]=hole['max'][axis]
 return out

def collision_boxes(groups):
 boxes=section_boxes(groups)
 for hole in LEGACY_CLEARANCES:boxes=[piece for b in boxes for piece in subtract(b,hole)]
 for i,b in enumerate(boxes):
  b['id']=f'derelict-hull:{i}';b['min']=[round(v,5)for v in b['min']];b['max']=[round(v,5)for v in b['max']]
 return boxes

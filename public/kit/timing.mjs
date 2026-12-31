// M3 duration scale. Group entrances use a decelerating finish, independent
// actions keep the catalog's slightly softer curve.
export const time={
  short1:50,short2:100,short3:150,short4:200,
  medium1:250,medium2:300,medium3:350,medium4:400,
  long1:450,long2:500,long3:550,long4:600,
  extra1:700,extra2:800,extra3:900,extra4:1000
}
export const ease={
  settle:'cubic-bezier(.22,.72,.18,1)',
  enter:'cubic-bezier(.16,.76,.22,1)',
  glide:'cubic-bezier(.37,0,.19,1)',
  exit:'cubic-bezier(.4,0,.84,.68)'
}
export const stagger={small:35,card:55,row:95}

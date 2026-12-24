// Same counter and collision footprint on both sides of the room.
export const booth={kind:'kiosk',x:62,z:-29.65,w:2.96,d:1.92};
export const approach=i=>({place:11,x:i?61:59.4,z:-22.7,face:i?.14:.314});
export const atCounter=p=>p.z>=booth.z-.65&&Math.hypot(p.x-60.95,p.z+28.36)<=2.85;

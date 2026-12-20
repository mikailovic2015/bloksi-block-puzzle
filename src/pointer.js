function landing(px,py,p,touch,r,w,h,viewport){
 const u=r.width/w,v=r.height/h;
 const lift=touch?Math.min(38,Math.max(16,v*.72),Math.max(0,viewport-r.bottom-6)):0;
 let left=px-u*p.w/2,top=py-v*p.h*(touch?1:.5)-lift;
 if(touch&&py>=r.top-8)top=Math.max(r.top,top);
 if(touch&&px>=r.left-6&&px<=r.right+6)left=Math.min(r.right-u*p.w,Math.max(r.left,left));
 const x=Math.round((left-r.left)/u),y=Math.round((top-r.top)/v);
 return {x,y,left,top,u,v};
}

export { landing };

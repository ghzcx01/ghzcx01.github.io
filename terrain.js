// An imaginary ridge in three dimensions. Coordinates are in scene units.
function Landscape(canvas) {
  let seed=123994;
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const {floor,sin,cos,sqrt,abs,pow,exp,min,max,PI}=Math;
  const field=Float32Array.from({length:65536},()=>random()*2-1);
  function noise(x,y){
    const i=floor(x),j=floor(y),a=i+(j<<8);
    let u=x-i,v=y-j; u*=u*(3-2*u);v*=v*(3-2*v);
    return (field[a&65535]*(1-u)+field[a+1&65535]*u)*(1-v)+(field[a+256&65535]*(1-u)+field[a+257&65535]*u)*v;
  }
  const peak=(x,z,r,h)=>h*max(0,1-sqrt(x*x+z*z)/r);
  function height(x,z){
    let h=max(peak(x+58,z+54,159,185),peak(x+138,z+34,110,93),
       peak(x-20,z+74,136,104),peak(x-102,z+24,126,102),
       peak(x-175,z+58,100,76),peak(x+136,z-72,105,50),peak(x-90,z-89,140,46));
    let s=88,t=0;
    for(let i=0;i<7;i++,s*=.487){
      t+=s*(.35-abs(noise((x+38)/s+i*17,(z+20)/s)))*.64;
    }
    return max(0,h+t*min(1,.22+h/54));
  }
  const pts=[],color=[],sizes=[];
  function add(x,y,z,c,r){
    pts.push(x,y,z);color.push(c);sizes.push(r);
  }
  const pal=['#091e54','#0c3081','#113fb7','#184ddd','#2464f2','#3485ff','#57a1ff','#83bbff','#b2d6ff','#d8eaff','#eaf5ff'];
  for(let k=-320;k<320;k++){
    for(let j=-465;j<=465;j++){
      let x=(j+random())*.55,z=(k+random())*.53;
      let d=x*x/55225+z*z/23600;
      if(d>1.22 || random()>min(1,(1.19-d)*2.5)*.68) continue;
      let h=height(x,z);
      const n=(h-height(x+1.7,z))*.55, m=(h-height(x,z+1.7))*.55;
      let light=(n*.85-m*.26+.55)/sqrt(1+n*n+m*m);
      let v=2.35+light*4.8-z*.014+random()*1.65-1;
      if(h<3)v=6+random()*4;
      const fuzz=random()<.036?10*random():.35;
      const a=pow(max(0,d-.59),2)*47;
      add(x+(random()-.5)*(a+fuzz),h+(random()-.45)*(a+fuzz),z,
        pal[min(10,max(0,floor(v)))],.56+random()*.86);
      if(z>5 && h>5 && h<68 && random()<.009 && noise(x*.03,z*.025)>.02){
        let H=(.38+random()**2)*min(29,(75-h)*.4)*(1+z*.0025);
        let leaf=pal[random()<.7?0:1];
        for(let l=0;l<H*4;l++){
          let p=random(),b=random()*PI*2,r=(1-p)*random()*H*.24;
          add(x+cos(b)*r,h+p*H,z+sin(b)*r,leaf,.6+random()*.84);
        }
      }
    }
  }
  const ctx=canvas.getContext('2d');
  const clouds=Float32Array.from(pts),radii=Float32Array.from(sizes);
  const ball=[];
  for(let i=0;i<38000;i++){
    let y=random()*2-1,t=random()*PI*2,x=cos(t)*sqrt(1-y*y),z=sin(t)*sqrt(1-y*y);
    let seam=min(abs(x),abs(y),abs(abs(z)-.46-.44*y*y));
    let light=.47-.25*x+.38*y+.12*z+random()*.13;
    let c=seam<.031?'#102456':['#752702','#9c300b','#cb4210','#e8500d','#fc630f','#ff791b','#ff9236','#ffae57','#ffd296'][max(0,min(8,floor(light*8)))];
    ball.push([x,y,z,c,1.12+random()*1.25]);
  }
  function draw(yaw=0,tilt=0,basket=false,fast=false){
    const scale=canvas.width/550;
    ctx.setTransform(scale,0,0,scale,0,0);ctx.clearRect(0,0,550,360);
    let c=cos(yaw),s=sin(yaw),u=sin(.36+tilt),v=cos(.36+tilt);
    if(basket){
      ctx.save();ctx.translate(275,168);ctx.rotate(-.43);
      for(let [x,y,z,col,r] of ball){
        let a=x*c+z*s,b=z*c-x*s;
        if(b*v+y*u<0)continue;
        ctx.fillStyle=col;ctx.fillRect(a*138,(b*u-y*v)*138,r,r);
      }
      ctx.restore();return;
    }
    let sun=ctx.createLinearGradient(0,32,0,145);
    sun.addColorStop(0,'#ff762a');sun.addColorStop(.95,'#ffc569');
    ctx.fillStyle=sun;ctx.beginPath();ctx.arc(377,103,55,0,2*PI);ctx.fill();
    ctx.strokeStyle='#1a356f';ctx.lineWidth=1.6;ctx.lineCap='round';
    for(let [x,y,w] of [[286,66,7],[304,54,4.4],[315,69,5.1],[274,48,3.2]]){
      ctx.beginPath();ctx.moveTo(x-w,y-w*.55);ctx.quadraticCurveTo(x-w*.2,y-w*.44,x,y);
      ctx.quadraticCurveTo(x+w*.24,y-w*.7,x+w,y-w*.86);ctx.stroke();
    }
    let count=color.length, stride=fast?3:1;
    const indices=new Int32Array(count),heads=new Int32Array(640);heads.fill(-1);
    for(let i=0;i<count;i+=stride){
      let j=i*3,b=floor(clouds[j+2]*c-clouds[j]*s+320);
      indices[i]=heads[b];heads[b]=i;
    }
    const fit=Math.min(1, 98/(u*sqrt(156*156*c*c+235*235*s*s)));
    const buf=fast?ctx.getImageData(0,0,canvas.width,canvas.height):null;
    const pixels=fast?new Uint32Array(buf.data.buffer):null;
    const makePixel=h=>0xff000000|parseInt(h.slice(5),16)<<16|parseInt(h.slice(3,5),16)<<8|parseInt(h.slice(1,3),16);
    const hues=Object.fromEntries(pal.map(h=>[h,makePixel(h)]));
    for(let k=0;k<640;k++)for(let i=heads[k];i>=0;i=indices[i]){
      const j=i*3,x=clouds[j],y=clouds[j+1],z=clouds[j+2];
      let a=x*c+z*s,b=z*c-x*s,r=radii[i]*(fast?1.49:1);
      let px=275+a*fit,py=250+(b*u-y*v)*fit;
      if(!fast){ctx.fillStyle=color[i];ctx.fillRect(px,py,r,r);continue}
      let x0=floor(px*scale),y0=floor(py*scale);
      if(x0<0||x0>=canvas.width-5||y0<0||y0>=canvas.height-5)continue;
      let pixel=hues[color[i]],size=Math.round(r*scale);
      for(let dy=0;dy<size;dy++){
        let start=(y0+dy)*canvas.width+x0;
        for(let dx=0;dx<size;dx++)pixels[start+dx]=pixel;
      }
    }
    if(fast)ctx.putImageData(buf,0,0);
  }
  return draw;
}

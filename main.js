'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const cvf='https://openaccess.thecvf.com/content/';
const trio=['Chuanmao Fan','Chenxi Zhao','Ye Duan'],joint=['Chuanmao Fan*','Chenxi Zhao*','Ye Duan'];
// Entries are also used to generate the public CV. Keep author order and stars.
const papers=[
{key:'SMVRTplus',project:'https://ghzcx01.github.io/SMVRT-page/#:~:text=SMVRT%2B%3A%20Textured%20Human%20Reconstruction',topic:'Humans',venue:'MIG',year:2026,authors:['Chenxi Zhao','Chuanmao Fan','Ye Duan'],
title:'SMVRT+: Sparse Multi-View Textured Human Reconstruction',
summary:'We use metric depth to recover a human mesh and fill gaps in its texture where none of the cameras could see.',
doi:'10.1145/3828647.3857306',pages:'1--8'},
{key:'PanoSplat',topic:'Scenes',venue:'MIG',year:2026,authors:['Payal Mohadikar','Kevin Xue','Chenxi Zhao','Ye Duan'],
title:'PanoSplat: Feed-Forward Gaussian Splatting from a Single Indoor Panorama',
summary:'A single 360° photo gives us a 3D room made of Gaussians that we can render from new viewpoints.',
doi:'10.1145/3828647.3857302',pages:'1--11'},
{key:'SMVRT',project:'https://ghzcx01.github.io/SMVRT-page/',topic:'Humans',venue:'CVPR',year:2026,authors:trio,
title:'SMVRT: Implicit Human 3D Modeling Using Sparse Multi-View Volumetric Reconstruction with Transformer Fusion',
summary:'We combine features from a few camera views in a 3D volume to reconstruct the surface of a clothed person.',
url:cvf+'CVPR2026/html/Fan_SMVRT_Implicit_Human_3D_Modeling_Using_Sparse_Multi-View_Volumetric_Reconstruction_CVPR_2026_paper.html',pages:'14556--14566'},
{key:'GBGSLAM',topic:'Scenes',venue:'CVPRW',year:2026,authors:trio,
title:'GBG-SLAM: Key-frame Centered Monocular Gaussian SLAM with Scale Consistent Dense Geometry Boosting',
summary:'Anchoring 3D Gaussians to keyframes lets us update the scene map when camera poses change.',
url:cvf+'CVPR2026W/URVIS/papers/Fan_GBG-SLAM_Key-frame_Centered_Monocular_Gaussian_SLAM_with_Scale_Consistent_Dense_CVPRW_2026_paper.pdf',project:'https://ghzcx01.github.io/gbg-slam-page/'},
{key:'PVT',topic:'Surfaces',venue:'WACV',year:2025,authors:joint,
title:'PVT: An Implicit Surface Reconstruction Framework via Point Voxel Geometric-Aware Transformer',
summary:'A transformer connects local point features with the surrounding voxel grid to reconstruct surfaces from point clouds.',
url:cvf+'WACV2025/papers/Fan_PVT_An_Implicit_Surface_Reconstruction_Framework_via_Point_Voxel_Geometric-Aware_WACV_2025_paper.pdf',doi:'10.1109/WACV61041.2025.00298',pages:'3013--3023'},
{key:'PVIF',topic:'Surfaces',venue:'Graphics Interface',year:2024,authors:[...joint.slice(0,2),'Kevin Xue','Ye Duan'],
title:'Point Voxel Bi-directional Fusion Implicit Field for 3D Reconstruction',
summary:'Points and voxels exchange features in both directions to capture fine surface details and the overall shape.',
doi:'10.1145/3670947.3670950'}
];
const books={MIG:'Proceedings of the 19th ACM SIGGRAPH Conference on Motion, Interaction, and Games',CVPR:'Proceedings of the IEEE/CVF Conference on Computer Vision and Pattern Recognition',CVPRW:'Proceedings of the IEEE/CVF Conference on Computer Vision and Pattern Recognition Workshops',WACV:'Proceedings of the IEEE/CVF Winter Conference on Applications of Computer Vision','Graphics Interface':'Proceedings of the 50th Graphics Interface Conference'};
function citation(p){
  const fields={author:p.authors.join(' and ').replaceAll('*',''),title:'{'+p.title+'}',booktitle:books[p.venue],year:p.year,pages:p.pages,doi:p.doi,url:p.url};
  return '@inproceedings{'+p.authors[0].split(' ').pop().replace('*','')+p.year+p.key+',\n'+Object.entries(fields).filter(a=>a[1]).map(([k,v])=>'  '+k+' = {'+v+'}').join(',\n')+'\n}';
}
const icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
const dialog=$('dialog');
const pipelines={
  "SMVRTplus": {
    "name": "SMVRT+",
    "src": "assets/SMVRTplus-pipeline.png",
    "caption": "Figure 1",
    "alt": "SMVRT+ pipeline from posed images through metric geometry and feature fusion to a textured mesh."
  },
  "PanoSplat": {
    "name": "PanoSplat",
    "src": "assets/PanoSplat-pipeline.png",
    "caption": "MIG 2026 presentation, slide 4",
    "alt": "PanoSplat pipeline showing depth estimation, Gaussian prediction and novel view enhancement."
  },
  "SMVRT": {
    "name": "SMVRT",
    "src": "assets/SMVRT-pipeline.svg",
    "caption": "Architecture overview",
    "alt": "SMVRT architecture with multi-view feature fusion and occupancy prediction."
  },
  "GBGSLAM": {
    "name": "GBG-SLAM",
    "src": "assets/GBGSLAM-pipeline.jpg",
    "caption": "Tracking and mapping",
    "alt": "GBG-SLAM tracking, keyframe selection and Gaussian mapping pipeline."
  },
  "PVT": {
    "name": "PVT",
    "src": "assets/PVT-pipeline.png",
    "caption": "Figure 2",
    "alt": "Point-voxel transformer encoder and multi-level implicit field decoder."
  },
  "PVIF": {
    "name": "Point Voxel Bi-directional Fusion",
    "src": "assets/PVIF-pipeline.png",
    "caption": "Figure 2",
    "alt": "Point and volume U-Net branches for implicit surface reconstruction."
  }
};
const viewer=$('#pipelineViewer');
const viewImage=$('#pipelineImage');
const viewport=$('#pipelineViewport');
const zoom=$('#pipelineZoom');
function figureMarkup(p) {
  const item=pipelines[p.key];
  if(!item) return '<div></div>';
  return '<a class="pipeline" href="'+item.src+'" aria-label="Enlarge '+item.name+' pipeline"><img src="'+item.src+'" alt="'+item.alt+'" loading="lazy" decoding="async"><span aria-hidden="true">+</span></a>';
}
function setZoom(enlarged) {
  viewport.classList.toggle('magnified',enlarged);
  zoom.setAttribute('aria-pressed',String(enlarged));
  zoom.textContent=enlarged?'Fit to window':'Zoom in';
  viewport.scrollLeft=viewport.scrollTop=0;
}
function openDiagram(p,url) {
  const item=pipelines[p.key];
  $('#pipelineLabel').textContent=item.name+' · '+item.caption;
  $('#pipelineSource').href=url;
  viewImage.alt=item.alt;
  viewImage.src=item.src;
  setZoom(false);
  viewer.showModal();
}
zoom.onclick=()=>setZoom(!viewport.classList.contains('magnified'));
viewImage.onclick=()=>zoom.click();
$('#pipelineClose').onclick=()=>viewer.close();
viewer.onclick=e=>{if(e.target===viewer)viewer.close()};

$('#papers').replaceChildren();
for(let p of papers){
  let a=document.createElement('article'),url=p.url||'https://doi.org/'+p.doi;
  a.dataset.topic=p.topic;
  a.innerHTML=figureMarkup(p)+'<div><div class="venue">'+p.venue+' '+p.year+(p.venue==='CVPRW'?' · URVIS':'')+'</div><h3><a href="'+url+'">'+p.title+'</a></h3><p class="authors">'+p.authors.map(s=>s.includes('Chenxi')?'<strong>'+s+'</strong>':s).join(', ')+'</p><p class="summary">'+p.summary+'</p><div class="resources"><a href="'+url+'">'+icon('paper')+'Paper</a>'+(p.project?'<a href="'+p.project+'">Project</a>':'')+'<button>'+icon('bib')+'BibTeX</button></div></div>';
  const trigger=a.querySelector('.pipeline');
  if(trigger)trigger.onclick=e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    e.preventDefault();openDiagram(p,url);
  };
  a.querySelector('.resources button').onclick=()=>{$('pre').textContent=citation(p);$('#copy').textContent='Copy citation';dialog.showModal()};
  $('#papers').append(a);
}
$('#close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
$('#copy').onclick=async()=>{
  try{await navigator.clipboard.writeText($('pre').textContent);$('#copy').textContent='Copied!'}
  catch{const range=document.createRange();range.selectNodeContents($('pre'));getSelection().removeAllRanges();getSelection().addRange(range);$('#copy').textContent='Selected · Press Ctrl/Cmd + C'}
};
for(const b of $$('.filters button'))b.onclick=()=>{
  for(const x of $$('.filters button'))x.setAttribute('aria-pressed',x===b);
  for(const a of $$('article'))a.hidden=b.textContent!=='All' && a.dataset.topic!==b.textContent;
  $('.note').firstChild.textContent=['All','Surfaces'].includes(b.textContent)?'* Equal contribution. ':'';
  active();
};
function theme(dark){
  document.documentElement.classList.toggle('night',dark);
  $('#theme').innerHTML=icon(dark?'sun':'moon');
  $('#theme').setAttribute('aria-label','Switch to '+(dark?'light':'dark')+' mode');
  try{localStorage.setItem('cz-theme',dark?'dark':'light')}catch{}
}
try{theme(localStorage.getItem('cz-theme')==='dark')}catch{}
$('#theme').onclick=()=>theme(!document.documentElement.classList.contains('night'));
function active(){
  let id=scrollY+innerHeight>=document.documentElement.scrollHeight-3?'background':$('section#publications').getBoundingClientRect().top<135?'publications':'about';
  for(let a of $$('nav a'))if(a.hash==='#'+id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');
}
addEventListener('scroll',active,{passive:true});active();
const canvas=$('#scene'),draw=Landscape(canvas);
let yaw=0,pitch=0,ball=false,start=null,pending=0;
function redraw(){
  pitch=Math.max(-.3,Math.min(.24,pitch));
  if(!pending)pending=requestAnimationFrame(()=>{draw(yaw,pitch,ball,!!start);pending=0});
}
function reset(){yaw=0;pitch=0;start=null;redraw()}
canvas.onpointerdown=e=>{if(!e.isPrimary)return;canvas.setPointerCapture(e.pointerId);start=[e.clientX,e.clientY,yaw,pitch]};
canvas.onpointermove=e=>{if(!start||!e.isPrimary)return;yaw=start[2]+(e.clientX-start[0])*5/canvas.clientWidth;pitch=start[3]+(e.clientY-start[1])*1.6/canvas.clientWidth;redraw()};
canvas.onlostpointercapture=()=>{start=null;redraw()};
canvas.onkeydown=e=>{
 if(e.key==='Home')reset();else if(e.key==='ArrowLeft')yaw-=.16;else if(e.key==='ArrowRight')yaw+=.16;else if(e.key==='ArrowUp')pitch+=.05;else if(e.key==='ArrowDown')pitch-=.05;else return;
 e.preventDefault();redraw();
};
$('#reset').onclick=reset;
$('#swap').onclick=()=>{
 ball=!ball;let b=$('#swap');b.innerHTML=icon(ball?'hill':'ball');b.title=ball?'Show mountains':'Show basketball';b.setAttribute('aria-label',b.title);
 canvas.setAttribute('aria-label',(ball?'Basketball':'Mountain')+' point cloud. Drag or use arrow keys to rotate. Home resets the view.');reset();
};
redraw();

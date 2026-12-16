'use strict';
// Offline A4 PDF, rendered at 180 dpi with native Cyrillic glyphs.
function makeDiaryPDF(records,period){
 const W=1488,H=2105,per=34,pages=Math.ceil(records.length/per),enc=new TextEncoder(),chunks=[],offsets=[0];let length=0;
 function put(v){const b=typeof v==='string'?enc.encode(v):v;chunks.push(b);length+=b.length}
 function obj(n,body){offsets[n]=length;put(n+' 0 obj\n');put(body);put('\nendobj\n')}
 function stream(n,dict,data){offsets[n]=length;put(n+' 0 obj\n<< '+dict+' /Length '+data.length+' >>\nstream\n');put(data);put('\nendstream\nendobj\n')}
 put('%PDF-1.4\n');obj(1,'<< /Type /Catalog /Pages 2 0 R >>');obj(2,'<< /Type /Pages /Count '+pages+' /Kids ['+Array.from({length:pages},(_,i)=>(3+i*3)+' 0 R').join(' ')+'] >>');
 const fmt=v=>v===null?'—':String(v).replace('.',',');
 for(let p=0;p<pages;p++){
  const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,W,H);g.fillStyle='#222';g.font='bold 54px Arial, sans-serif';g.fillText('Дневник самоконтроля',85,115);g.font='30px Arial, sans-serif';g.fillText(period,85,175,W-170);g.font='26px Arial, sans-serif';g.fillText('Страница '+(p+1)+' из '+pages,85,H-65);
  const xs=[85,390,590,860,1140,1403],top=220,rh=50,headers=['Дата','Время','Сахар, ммоль/л','Инсулин, ЕД','ХЕ'];
  g.fillStyle='#edf0f3';g.fillRect(xs[0],top,xs[5]-xs[0],rh);g.textAlign='center';g.textBaseline='middle';g.font='bold 29px Arial, sans-serif';g.fillStyle='#222';headers.forEach((v,i)=>g.fillText(v,(xs[i]+xs[i+1])/2,top+rh/2,xs[i+1]-xs[i]-12));
  const rows=records.slice(p*per,(p+1)*per);g.font='30px Arial, sans-serif';rows.forEach((r,j)=>{const y=top+(j+1)*rh;if(j%2){g.fillStyle='#f7f8fa';g.fillRect(xs[0],y,xs[5]-xs[0],rh)}g.fillStyle='#222';[r.date.split('-').reverse().join('.'),r.time,fmt(r.sugar),fmt(r.insulin),fmt(r.xe)].forEach((v,i)=>g.fillText(v,(xs[i]+xs[i+1])/2,y+rh/2,xs[i+1]-xs[i]-12))});
  g.strokeStyle='#a5a9ae';g.lineWidth=1.5;g.beginPath();for(const x of xs){g.moveTo(x,top);g.lineTo(x,top+(rows.length+1)*rh)}for(let j=0;j<=rows.length+1;j++){g.moveTo(xs[0],top+j*rh);g.lineTo(xs[5],top+j*rh)}g.stroke();
  const raw=atob(c.toDataURL('image/jpeg',.92).split(',')[1]),img=Uint8Array.from(raw,x=>x.charCodeAt(0)),n=3+p*3;
  obj(n,`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im0 ${n+1} 0 R >> >> /Contents ${n+2} 0 R >>`);stream(n+1,`/Type /XObject /Subtype /Image /Width ${W} /Height ${H} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode`,img);stream(n+2,'',enc.encode('q 595.28 0 0 841.89 0 0 cm /Im0 Do Q'));c.width=c.height=1;
 }
 const start=length;put('xref\n0 '+offsets.length+'\n0000000000 65535 f \n');for(let i=1;i<offsets.length;i++)put(String(offsets[i]).padStart(10,'0')+' 00000 n \n');put('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF\n');return new Blob(chunks,{type:'application/pdf'});
}

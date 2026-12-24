// Static exposure. Coordinates are relative to a 720-unit tall frame.
(() => {
  const sky = document.querySelector("#sky");
  const ctx = sky.getContext("2d");
  if (!ctx) return;
  function render() {
    if (!sky.clientWidth || !sky.clientHeight) return;
    let seed = Number(sky.dataset.seed) || 937;
    const rand = () => (seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296;
    const scale = Math.min(devicePixelRatio, 1800 / sky.clientWidth, 2);
    sky.width = Math.round(sky.clientWidth * scale);
    sky.height = Math.round(sky.clientHeight * scale);
    const w = 720 * sky.width / sky.height;
    const x = w * (w < 1100 ? .38 : .67);
    const night=document.documentElement.classList.contains('night');
    const y = night ? 215 : 286;
    const k = sky.height / 720;
    ctx.setTransform(k,0,0,k,0,0);
    const glow = ctx.createRadialGradient(x,y,0,x,y,830);
    glow.addColorStop(0,"#fff9f2");
    glow.addColorStop(.047,"#ffb6bb");
    glow.addColorStop(.115,"#ff457c");
    glow.addColorStop(.29,"#e90056");
    glow.addColorStop(.59,"#670139");
    glow.addColorStop(.87,"#170921");
    glow.addColorStop(1,"#080711");
    if (night) {
      const colors=['#effcff','#8adeff','#3a77c7','#293079','#121333','#09081e','#040414'];
      const blue=ctx.createRadialGradient(x,y,0,x,y,830);
      [0,.047,.115,.29,.59,.87,1].forEach((r,i)=>blue.addColorStop(r,colors[i]));
      ctx.fillStyle=blue;
    } else ctx.fillStyle = glow;
    ctx.fillRect(0,0,w,720);
    ctx.fillStyle = "#fffdec";
    ctx.beginPath();
    ctx.arc(x,y,42,0,Math.PI*2);
    ctx.fill();
    if(night){
      ctx.fillStyle='#152152';
      ctx.beginPath();ctx.arc(x+17,y-9,39,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#dafaff';
      for(let i=1;i<240;i++)ctx.fillRect((i*777.73)%w,(i*i*11.83)%630,i%3*.65+.5,1.2);
    }
    // Tapered limbs subdivide at irregular intervals.
    function limb(px,py,angle,length,radius,depth) {
      let side = rand() < .5 ? -1 : 1;
      const steps = 8;
      for (let i=0; i<steps; i++) {
        angle += (rand()-.5)*.42 - Math.cos(angle)*.035;
        const nx = px + Math.cos(angle)*length/steps;
        const ny = py + Math.sin(angle)*length/steps;
        ctx.lineWidth = Math.max(.65,radius*(1-.55*i/steps));
        ctx.beginPath();
        ctx.moveTo(px,py);
        ctx.lineTo(nx,ny);
        ctx.stroke();
        px=nx;py=ny;
        if (depth && (i===3 || i===6 || (i===1 && rand()<.24))) {
          limb(px,py,angle+side*(.38+rand()*.81),length*(.37+rand()*.28),radius*.38,depth-1);
          side *= -1;
        }
      }
      if (depth) limb(px,py,angle+(rand()-.5)*.52,length*.76,radius*.52,depth-1);
    }
    ctx.lineCap="round";
    ctx.strokeStyle="#0b0410";
    limb(w+50,670,-2.24,394,63,6);
    limb(w+48,340,-2.96,334,24,5);
    limb(w-98,-55,2.81,350,25,5);
    limb(x-440,-40,1.05,196,14,5);
    if(w<1100) limb(-22,606,-1.23,278,26,5);
    else {
      const fade=ctx.createLinearGradient(0,0,x,0);
      fade.addColorStop(0,"#070512ed");
      fade.addColorStop(.62,"#070512c7");
      fade.addColorStop(1,"#07051200");
      ctx.fillStyle=fade;
      ctx.fillRect(0,0,x,720);
    }
    const film=ctx.getImageData(0,0,sky.width,sky.height);
    const d=film.data;
    for(let i=0;i<d.length;i+=4) {
      const n=(rand()-.5)*(10+Math.min(38,d[i]*.4));
      d[i]+=n;d[i+1]+=n;d[i+2]+=n;
    }
    ctx.putImageData(film,0,0);
  }
  const reroll = document.querySelector("#reroll");
  if (reroll) {
    reroll.hidden = false;
    reroll.onclick = () => {
      sky.dataset.seed = String(1 + Math.floor(Math.random()*99999));
      document.querySelector("#seed").textContent = "№ " + sky.dataset.seed;
      render();
    };
  }
  document.addEventListener('skychange',render);
  new ResizeObserver(render).observe(sky);
})();

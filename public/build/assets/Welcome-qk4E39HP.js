import{r as e}from"./rolldown-runtime-XKyaHtl9.js";import{a as t,i as n,n as r,t as i}from"./FindBadgeModal-qPNym0Ll.js";import{n as a,t as o}from"./map-pin-C25L7VZ7.js";import{t as s}from"./log-in-R64acH8y.js";import{a as c,i as l,n as u}from"./activeBadge-SaQgPbOl.js";import{t as d}from"./shield-check-veWI_bbM.js";import{t as f}from"./zap-CXGOd0Wu.js";import{a as p,f as m,i as h,n as g,o as _,r as v,s as y}from"./app-Dk1JYqSr.js";import{n as b,t as x}from"./PageReveal-BJ_dI7rI.js";var S={name:`megaphone`,size:24,node:[[`path`,{d:`M11 6a13 13 0 0 0 8.4-2.8A1 1 0 0 1 21 4v12a1 1 0 0 1-1.6.8A13 13 0 0 0 11 14H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z`,key:`q8bfy3`}],[`path`,{d:`M6 14a12 12 0 0 0 2.4 7.2 2 2 0 0 0 3.2-2.4A8 8 0 0 1 10 14`,key:`1853fq`}],[`path`,{d:`M8 6v8`,key:`15ugcq`}]]};S.node;var C=p(S),w=e(m(),1),T=h(),E=`
  attribute vec2 position;
  varying vec2 vUv;
  void main() {
    vUv = position * 0.5 + 0.5;
    gl_Position = vec4(position, 0.0, 1.0);
  }
`,D=`
  precision highp float;

  uniform float u_time;
  uniform vec3 u_color1;
  uniform vec3 u_color2;
  uniform vec3 u_color3;
  uniform float u_scale;
  uniform float u_noise;
  uniform vec2 u_resolution;
  varying vec2 vUv;

  float grain(vec2 st) {
    return fract(sin(dot(st, vec2(12.9898, 78.233))) * 43758.5453);
  }

  // centered coordinates, y in [-0.5, 0.5], x stretched by the aspect ratio
  vec2 centered(vec2 uv) {
    vec2 p = uv - 0.5;
    p.x *= u_resolution.x / max(u_resolution.y, 1.0);
    return p;
  }

  mat2 rot(float a) {
    float s = sin(a);
    float c = cos(a);
    return mat2(c, -s, s, c);
  }

  // panes of glass folded over each other. Each pane has one creased edge
  // that catches the light and thins out to nothing behind it; panes screen
  // over one another, so overlaps get brighter instead of darker.
  vec3 shade(vec2 uv, float time) {
    vec2 q = rot(0.6) * centered(uv) * 2.0 * u_scale;
    float t = time * 0.6;
    float pixel = 2.0 * u_scale / max(u_resolution.y, 1.0);

    vec3 color = mix(u_color2, u_color2 * 0.45, clamp(length(centered(uv)) * 1.3, 0.0, 1.0));

    for (int i = 0; i < 6; i++) {
      float fi = float(i);
      float bend = mod(fi, 2.0) * 2.0 - 1.0;

      float crease = (fi - 2.5) * 0.4
                   + 0.26 * sin(q.x * (1.05 + 0.12 * fi) + fi * 1.9 + t * (0.25 + 0.05 * fi))
                   + 0.1 * bend * q.x * q.x;
      float s = q.y - crease;
      float pane = smoothstep(-pixel, pixel, s);
      float back = max(s, 0.0);

      // thick near the crease, clear further in
      float body = exp(-back * 1.7);
      float fresnel = exp(-back * 8.0);
      // the lit edge, and a fainter line just inside it for the glass's thickness
      float rim = exp(-back * 80.0);
      float inner = exp(-pow((back - 0.045) / 0.014, 2.0));
      float bloom = exp(-abs(s) * 20.0);

      vec3 tint = mix(u_color1, u_color3, clamp(fresnel * 0.6 + 0.08 + 0.14 * sin(fi * 2.1 + q.x * 0.8 + t * 0.2), 0.0, 1.0));
      vec3 light = tint * pane * (body * 0.42 + fresnel * 0.4)
                 + u_color3 * (pane * (rim * 0.6 + inner * 0.12) + bloom * 0.1);

      // screen blend
      color += light * (1.0 - color);
    }

    return clamp(color, 0.0, 1.0);
  }

  void main() {
    vec3 color = shade(vUv, u_time);
    if (u_noise > 0.001) {
      float g = grain(vUv * 200.0 + u_time * 0.1);
      color *= 1.0 - u_noise * 0.4 + u_noise * g * 0.4;
    }
    gl_FragColor = vec4(color, 1.0);
  }
`;function O(e){let t=e.replace(`#`,``),n=t.length===3?t.split(``).map(e=>e+e).join(``):t,r=parseInt(n,16);return[(r>>16&255)/255,(r>>8&255)/255,(r&255)/255]}function k(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}function A({color1:e=`#1e3cc8`,color2:t=`#06081e`,color3:n=`#96d7ff`,speed:r=.5,scale:i=1,noise:a=.12,className:o}){let s=(0,w.useRef)(null),c=(0,w.useRef)({color1:e,color2:t,color3:n,speed:r,scale:i,noise:a});return c.current={color1:e,color2:t,color3:n,speed:r,scale:i,noise:a},(0,w.useEffect)(()=>{let e=s.current;if(!e)return;let t=e.getContext(`webgl`,{antialias:!1,alpha:!1});if(!t)return;let n=t.createProgram();t.attachShader(n,k(t,t.VERTEX_SHADER,E)),t.attachShader(n,k(t,t.FRAGMENT_SHADER,D)),t.linkProgram(n),t.useProgram(n);let r=t.createBuffer();t.bindBuffer(t.ARRAY_BUFFER,r),t.bufferData(t.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),t.STATIC_DRAW);let i=t.getAttribLocation(n,`position`);t.enableVertexAttribArray(i),t.vertexAttribPointer(i,2,t.FLOAT,!1,0,0);let a=e=>t.getUniformLocation(n,e),o={time:a(`u_time`),color1:a(`u_color1`),color2:a(`u_color2`),color3:a(`u_color3`),scale:a(`u_scale`),noise:a(`u_noise`),resolution:a(`u_resolution`)},l=()=>{let n=Math.min(window.devicePixelRatio||1,2),r=Math.max(1,Math.round(e.clientWidth*n)),i=Math.max(1,Math.round(e.clientHeight*n));(e.width!==r||e.height!==i)&&(e.width=r,e.height=i),t.viewport(0,0,r,i)},u=0,d=null,f=0,p=n=>{let r=c.current;d!==null&&(u+=Math.min((n-d)/1e3,.1)*r.speed),d=n,l(),t.uniform1f(o.time,u),t.uniform3fv(o.color1,O(r.color1)),t.uniform3fv(o.color2,O(r.color2)),t.uniform3fv(o.color3,O(r.color3)),t.uniform1f(o.scale,r.scale),t.uniform1f(o.noise,r.noise),t.uniform2f(o.resolution,e.width,e.height),t.drawArrays(t.TRIANGLES,0,6)},m=window.matchMedia(`(prefers-reduced-motion: reduce)`).matches,h=e=>{p(e),m||(f=requestAnimationFrame(h))};f=requestAnimationFrame(h);let g=new ResizeObserver(()=>{m&&p(performance.now())});return g.observe(e),()=>{cancelAnimationFrame(f),g.disconnect(),t.deleteBuffer(r),t.deleteProgram(n)}},[]),(0,T.jsx)(`canvas`,{ref:s,"aria-hidden":`true`,className:o,style:{display:`block`,width:`100%`,height:`100%`}})}function j({auth:e,setting:p,location:m}){let{isDark:h}=v(),S=!(!m||m.is_head_office),E=S&&m?m.name:m?.name||`PT PLN (Persero) UPT Manado`,D=S&&m?m.ultg&&m.ultg!==m.name?`${m.name} • ${m.ultg}`:m.name:`Unit Pelaksana Transmisi Manado`,O=m?.welcome_title?m.welcome_title:p.welcome_title||`SINTESA — PT PLN (Persero) UPT Manado`,k=m?.welcome_subtitle?m.welcome_subtitle:p.welcome_subtitle||`Selamat datang di Kantor PT PLN (Persero) Unit Pelaksana Transmisi Manado. Silakan lakukan pencatatan kehadiran kunjungan Anda dengan menekan tombol di bawah ini.`,j=m?.announcement_text?m.announcement_text:S?null:p.announcement_text,M=S&&m?route(`guest.gi.check-in`,m.slug):route(`guest.check-in`),N=S&&m?route(`gi.login`,m.slug):route(`login`),P=!!(e.user&&e.user.role!==`super_admin`&&m&&Number(e.user.office_location_id)===Number(m.id)),[F,I]=(0,w.useState)(``),[L,R]=(0,w.useState)(``),[z,B]=(0,w.useState)(!1),[V,H]=(0,w.useState)(!1);return(0,w.useEffect)(()=>{H(!!u(m?.slug??null))},[m?.slug]),(0,w.useEffect)(()=>{let e=()=>{let e=new Date;I(e.toLocaleTimeString(`id-ID`,{timeZone:`Asia/Makassar`,hour:`2-digit`,minute:`2-digit`,second:`2-digit`})+` WITA`),R(e.toLocaleDateString(`id-ID`,{timeZone:`Asia/Makassar`,weekday:`long`,day:`numeric`,month:`long`,year:`numeric`}))};e();let t=setInterval(e,1e3);return()=>clearInterval(t)},[]),(0,T.jsxs)(T.Fragment,{children:[(0,T.jsx)(_,{title:`SINTESA - ${E}`}),(0,T.jsxs)(`div`,{className:`min-h-[100dvh] w-full overflow-x-clip bg-[#E7F6F9] dark:bg-[#082732] text-[#125D72] dark:text-[#E7F6F9] flex flex-col relative selection:bg-[#14A2BA] selection:text-white`,children:[(0,T.jsx)(`div`,{className:`relative z-20 h-1.5 w-full pln-ribbon-flow`}),(0,T.jsxs)(`div`,{className:`absolute inset-0 overflow-hidden pointer-events-none`,children:[(0,T.jsx)(`div`,{className:`absolute inset-0 transition-opacity duration-300 opacity-50 dark:opacity-45`,children:(0,T.jsx)(A,{className:`w-full h-full`,speed:.25,scale:1.2,color1:`#14A2BA`,color2:h?`#125D72`:`#7AD1E4`,color3:`#EFE62F`})}),(0,T.jsx)(`div`,{className:`absolute inset-0 opacity-50 dark:opacity-20`,style:{backgroundImage:`radial-gradient(rgba(18, 93, 114, 0.35) 1px, transparent 1px)`,backgroundSize:`24px 24px`}}),(0,T.jsx)(`div`,{className:`absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 sm:w-[650px] sm:h-[650px] rounded-full bg-[#14A2BA]/20 dark:bg-[#14A2BA]/15 blur-[80px] sm:blur-[160px] transform-gpu`}),(0,T.jsx)(`div`,{className:`absolute bottom-10 right-10 w-60 h-60 sm:w-[450px] sm:h-[450px] rounded-full bg-[#EFE62F]/40 dark:bg-[#EFE62F]/12 blur-[80px] sm:blur-[150px] transform-gpu`}),(0,T.jsx)(`div`,{className:`absolute top-10 left-10 w-56 h-56 sm:w-[400px] sm:h-[400px] rounded-full bg-[#14A2BA]/25 dark:bg-[#125D72]/25 blur-[70px] sm:blur-[130px] transform-gpu`})]}),(0,T.jsx)(`header`,{className:`animate-pln-header-down relative z-10 border-b-2 border-[#14A2BA]/30 dark:border-[#14A2BA]/25 bg-white/95 dark:bg-[#082732]/90 backdrop-blur-md px-3.5 sm:px-8 lg:px-12 py-3 sm:py-3.5 shadow-sm`,children:(0,T.jsxs)(`div`,{className:`max-w-7xl mx-auto flex items-center justify-between gap-2 sm:gap-4`,children:[(0,T.jsx)(b,{size:`md`,showTitle:!0,subtitle:D,unitLogoUrl:m?.logo_url,variant:`auto`}),(0,T.jsxs)(`div`,{className:`flex items-center gap-2 sm:gap-4 shrink-0`,children:[(0,T.jsxs)(`div`,{className:`hidden sm:flex flex-col items-end border-r border-[#D9D9D9] dark:border-[#125D72] pr-4 text-right`,children:[(0,T.jsxs)(`span`,{className:`text-sm font-bold tracking-wider text-[#125D72] dark:text-[#E7F6F9] tabular-nums font-mono flex items-center gap-1.5`,children:[(0,T.jsx)(`span`,{className:`w-2 h-2 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-pulse`}),F||`00:00:00 WITA`]}),(0,T.jsx)(`span`,{className:`text-[11px] text-zinc-500 dark:text-[#D9D9D9]/80`,children:L})]}),(0,T.jsx)(g,{}),P?(0,T.jsxs)(y,{href:route(`dashboard`),className:`inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-[#125D72] hover:bg-[#14A2BA] text-white dark:bg-[#0B3543]/90 dark:hover:bg-[#125D72] dark:text-[#E7F6F9] border border-[#125D72] dark:border-[#14A2BA]/40 transition-all hover:scale-[1.02] active:scale-95 shadow-sm shrink-0 whitespace-nowrap`,children:[(0,T.jsx)(a,{className:`w-4 h-4 text-[#EFE62F]`}),(0,T.jsx)(`span`,{children:`Buka Dasbor`})]}):(0,T.jsxs)(y,{href:N,className:`inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl text-xs sm:text-sm font-semibold text-[#125D72] hover:text-white bg-white hover:bg-[#125D72] dark:bg-[#0B3543]/80 dark:hover:bg-[#125D72] dark:text-[#E7F6F9] border border-[#D9D9D9] hover:border-[#125D72] dark:border-[#14A2BA]/35 transition-all active:scale-95 shrink-0 whitespace-nowrap`,children:[(0,T.jsx)(s,{className:`w-4 h-4 text-[#14A2BA]`}),(0,T.jsx)(`span`,{children:`Masuk Petugas`})]})]})]})}),(0,T.jsx)(`main`,{className:`relative z-10 flex-1 flex items-center justify-center p-6 md:p-12`,children:(0,T.jsxs)(`div`,{className:`max-w-2xl w-full text-center space-y-6 sm:space-y-7 my-auto`,children:[(0,T.jsxs)(x,{delay:80,className:`space-y-3`,children:[(0,T.jsxs)(`div`,{className:`inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#EFE62F] text-[#125D72] border border-[#125D72]/15 dark:bg-[#14A2BA]/15 dark:border-[#14A2BA]/40 dark:text-[#E7F6F9] text-xs font-extrabold backdrop-blur-sm shadow-sm`,children:[(0,T.jsx)(f,{className:`w-3.5 h-3.5 text-[#125D72] dark:text-[#EFE62F] animate-pulse`}),(0,T.jsx)(`span`,{children:S&&m?`PT PLN (Persero) UPT Manado • ${m.name}`:`PT PLN (Persero) • Unit Pelaksana Transmisi Manado`})]}),(0,T.jsxs)(`div`,{className:`space-y-2 pt-1`,children:[(0,T.jsx)(`h1`,{className:`text-5xl sm:text-7xl font-black tracking-[0.06em] text-[#125D72] dark:text-white leading-none drop-shadow-sm`,children:`SINTESA`}),(0,T.jsx)(`div`,{className:`h-1.5 w-28 sm:w-36 mx-auto rounded-full pln-ribbon-flow shadow-sm`}),(0,T.jsx)(`div`,{className:`pt-1`,children:(0,T.jsx)(`span`,{className:`inline-flex flex-wrap items-center justify-center px-4 py-1.5 rounded-2xl bg-white/85 dark:bg-[#0B3543]/85 border-2 border-[#14A2BA]/40 dark:border-[#14A2BA]/45 shadow-sm text-xs sm:text-sm font-semibold text-zinc-700 dark:text-[#E7F6F9] backdrop-blur-sm`,children:(0,T.jsxs)(`span`,{children:[(0,T.jsx)(`strong`,{className:`font-black text-[#125D72] dark:text-[#EFE62F]`,children:`S`}),`istem`,` `,(0,T.jsx)(`strong`,{className:`font-black text-[#125D72] dark:text-[#EFE62F]`,children:`In`}),`formasi`,` `,(0,T.jsx)(`strong`,{className:`font-black text-[#125D72] dark:text-[#EFE62F]`,children:`T`}),`amu`,` `,(0,T.jsx)(`strong`,{className:`font-black text-[#125D72] dark:text-[#EFE62F]`,children:`E`}),`lektronik &`,` `,(0,T.jsx)(`strong`,{className:`font-black text-[#125D72] dark:text-[#EFE62F]`,children:`S`}),`ecurity`,` `,(0,T.jsx)(`strong`,{className:`font-black text-[#125D72] dark:text-[#EFE62F]`,children:`A`}),`ccess`]})})})]})]}),(0,T.jsxs)(x,{delay:180,className:`space-y-3`,children:[(0,T.jsx)(`h2`,{className:`text-xl sm:text-3xl font-extrabold text-[#125D72] dark:text-[#E7F6F9] tracking-tight leading-snug`,children:O}),(0,T.jsx)(`p`,{className:`text-sm sm:text-base text-zinc-600 dark:text-[#E7F6F9]/85 max-w-lg mx-auto leading-relaxed font-normal`,children:k}),(m?.address||m?.contact_phone)&&(0,T.jsxs)(`div`,{className:`flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-xs text-zinc-600 dark:text-[#E7F6F9]/75 pt-1`,children:[m.address&&(0,T.jsxs)(`span`,{className:`inline-flex items-center gap-1.5`,children:[(0,T.jsx)(o,{className:`w-3.5 h-3.5 text-[#14A2BA] shrink-0`}),(0,T.jsx)(`span`,{children:m.address})]}),m.contact_phone&&(0,T.jsxs)(`span`,{className:`inline-flex items-center gap-1.5`,children:[(0,T.jsx)(l,{className:`w-3.5 h-3.5 text-[#125D72] dark:text-[#EFE62F] shrink-0`}),(0,T.jsx)(`span`,{children:m.contact_phone})]})]}),j&&(0,T.jsxs)(`div`,{className:`inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-[#EFE62F]/35 border border-[#EFE62F] text-[#125D72] dark:bg-[#EFE62F]/10 dark:border-[#EFE62F]/40 dark:text-[#E7F6F9] text-xs font-semibold max-w-xl mx-auto`,children:[(0,T.jsx)(C,{className:`w-3.5 h-3.5 text-[#125D72] dark:text-[#EFE62F] shrink-0`}),(0,T.jsx)(`span`,{children:j})]})]}),(0,T.jsx)(x,{delay:280,children:(0,T.jsx)(r,{className:`text-left`,location:m,onDismiss:()=>H(!1)})}),(0,T.jsxs)(x,{delay:360,className:`pt-2 flex flex-col items-center justify-center gap-3`,children:[(0,T.jsxs)(y,{href:M,className:`group w-full sm:w-auto inline-flex items-center justify-center gap-3.5 px-10 py-5 rounded-2xl bg-gradient-to-r from-[#125D72] via-[#14A2BA] to-[#125D72] hover:from-[#14A2BA] hover:to-[#125D72] text-white font-extrabold text-lg sm:text-xl shadow-xl shadow-[#125D72]/25 dark:shadow-[#14A2BA]/35 ring-4 ring-[#EFE62F]/60 dark:ring-[#14A2BA]/25 pln-btn-sheen pln-card-hover active:scale-[0.98]`,children:[(0,T.jsx)(c,{className:`w-6 h-6 text-[#EFE62F] transition-transform duration-300 group-hover:-rotate-6`}),(0,T.jsx)(`span`,{children:`Isi Buku Tamu (Check-In)`}),(0,T.jsx)(t,{className:`w-6 h-6 text-[#EFE62F] dark:text-white/90 transition-transform duration-300 group-hover:translate-x-1`})]}),!V&&(0,T.jsxs)(`button`,{type:`button`,onClick:()=>B(!0),className:`w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-[#E7F6F9] hover:bg-[#EFE62F]/40 dark:bg-[#0B3543]/85 dark:hover:bg-[#125D72] border border-[#14A2BA]/40 hover:border-[#125D72]/40 dark:hover:border-[#14A2BA]/80 text-[#125D72] dark:text-[#E7F6F9] dark:hover:text-white text-xs sm:text-sm font-bold pln-card-hover active:scale-95`,children:[(0,T.jsx)(n,{className:`w-4 h-4 text-[#14A2BA] dark:text-[#EFE62F]`}),(0,T.jsx)(`span`,{children:`Sudah Registrasi? Buka E-Badge Saya`})]})]}),(0,T.jsxs)(x,{delay:460,className:`flex items-center justify-center gap-2 text-xs text-zinc-500 dark:text-[#E7F6F9]/70 pt-2`,children:[(0,T.jsx)(d,{className:`w-4 h-4 text-[#14A2BA]`}),(0,T.jsx)(`span`,{children:`Pencatatan Tamu Resmi & Terverifikasi Tanda Tangan Digital`})]})]})}),(0,T.jsx)(`footer`,{className:`relative z-10 border-t border-[#D9D9D9] dark:border-[#125D72]/50 bg-[#E7F6F9]/60 dark:bg-[#061E27]/95 px-6 py-4 text-center text-xs text-zinc-600 dark:text-[#E7F6F9]/70`,children:(0,T.jsxs)(`p`,{children:[`© `,new Date().getFullYear(),` SINTESA — PT PLN (Persero) UPT Manado • Sistem Informasi Tamu Elektronik & Security Access`]})})]}),(0,T.jsx)(i,{isOpen:z,onClose:()=>B(!1),location:m})]})}export{j as default};
// Lechería Conecta · bienvenida del ciudadano (v3.4): valor primero, datos personales al final.
// La primera vez que alguien abre el portal del ciudadano ya no ve los datos de una vecina de ejemplo.
// Responde dónde vive (o si está de visita), a quién avisar en una emergencia y si quiere avisos de cortes,
// y ve «Así está tu sector hoy» con el camión de basura, los cortes y los servicios de SU sector. Nombre y
// teléfono se piden al final y se pueden dejar para después. Emergencias, SOS y teléfonos nunca se bloquean.
// Desarrollado por Qiu Agency de Qiu Capital Group C.A. · RIF J-50880192-0
(() => {
const A = window.L360, { esc, ic, on, go, toast } = A;
const st = { paso: 0, tipo: '', nombre: '', tel: '', cNombre: '', cTel: '', ubicando: false };
const LIBRES = ['bienvenida', 'emergencia', 'sos', 'telefonos', 'visit'];

if (!document.getElementById('bv-css')) {
  const s = document.createElement('style'); s.id = 'bv-css';
  s.textContent = `.bv{max-width:560px;margin:0 auto;padding:calc(env(safe-area-inset-top,0px) + 18px) 20px 32px;min-height:100vh;display:flex;flex-direction:column}
.bv-top{display:flex;align-items:center;gap:12px;margin-bottom:22px}.bv-bar{flex:1;display:flex;gap:6px}.bv-bar i{flex:1;height:5px;border-radius:5px;background:var(--line)}.bv-bar i.on{background:var(--mar)}
.bv h1{font:800 1.75rem/1.15 var(--fd);color:var(--navy);margin:6px 0 8px}.bv .lead{font-size:1.02rem}
.bv-opts{display:grid;gap:10px;margin-top:18px}.bv-opt{display:flex;gap:14px;align-items:center;text-align:left;width:100%;min-height:64px;padding:14px 16px;border-radius:var(--r,18px);border:1.5px solid var(--line);background:var(--card,#fff);font:inherit;color:var(--ink);cursor:pointer}
.bv-opt[aria-pressed="true"]{border-color:var(--mar);background:var(--mar-l)}.bv-opt b{display:block;font-family:var(--fd)}.bv-opt small{color:var(--mut)}
.bv-chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px}.bv-chip{min-height:48px;padding:0 16px;border-radius:999px;border:1.5px solid var(--line);background:var(--card,#fff);font:600 .95rem var(--fd);color:var(--ink);cursor:pointer}
.bv-chip[aria-pressed="true"]{background:var(--mar-d);border-color:var(--mar-d);color:#fff}
.bv label{display:block;margin-top:14px;font-weight:600}.bv input{display:block;width:100%;margin-top:6px;min-height:48px;padding:10px 14px;border:1.5px solid var(--line);border-radius:12px;font:inherit;font-size:16px}
.bv-pie{margin-top:auto;padding-top:22px;display:grid;gap:8px}.bv-skip{background:none;border:0;color:var(--mut);text-decoration:underline;font:inherit;min-height:44px;cursor:pointer}
.bv-card{margin-top:14px;padding:14px 16px;border-radius:var(--r,18px);border:1px solid var(--line);background:var(--card,#fff)}.bv-card h3{margin:0 0 6px;font:700 1rem var(--fd)}
.bv-tag{display:inline-block;margin:2px 6px 2px 0;padding:3px 10px;border-radius:999px;font:600 .78rem var(--fd);background:var(--mar-l);color:var(--mar-d)}.bv-tag.warn{background:var(--sol-l);color:var(--sol-d)}.bv-tag.bad{background:var(--sos-l);color:var(--sos-d)}`;
  document.head.append(s);
}

// Pasos según la respuesta: quien está de visita no ve preguntas de vecino.
const pasos = () => st.tipo === 'visita' ? ['tipo', 'visita'] : ['tipo', 'sector', 'contacto', 'avisos', 'listo'];
const opt = (on_, act, v, t, s, i) => `<button type="button" class="bv-opt" data-act="${act}" data-v="${esc(v)}" aria-pressed="${on_}">${i ? `<span class="svc-ic">${ic(i, 22)}</span>` : ''}<span><b>${esc(t)}</b>${s ? `<small>${esc(s)}</small>` : ''}</span></button>`;
const dia = S => (A.vida && A.vida.myDay ? A.vida.myDay(S) : []);

const pantalla = S => {
  const P = pasos(), id = P[Math.min(st.paso, P.length - 1)], me = S.me;
  const bar = `<div class="bv-top">${st.paso ? `<button class="cz-back" data-act="bvAtras" aria-label="Atrás">${ic('back')}</button>` : `<span class="wordmark">Lechería <b>Conecta</b></span>`}<div class="bv-bar" aria-hidden="true">${P.map((_, k) => `<i class="${k <= st.paso ? 'on' : ''}"></i>`).join('')}</div></div>`;
  const saltar = `<button type="button" class="bv-skip" data-act="bvSaltar">Ahora no, entrar a la app</button>`;
  let body = '', pie = '';
  if (id === 'tipo') {
    body = `<h1>Bienvenido a Lechería Conecta</h1><p class="lead">Te armamos la app en un minuto con lo que pasa donde estás. No necesitas crear una cuenta.</p>
      <div class="bv-opts">${opt(st.tipo === 'vecino', 'bvTipo', 'vecino', 'Vivo en Lechería', 'Cortes, basura y avisos de mi sector', 'home')}${opt(st.tipo === 'visita', 'bvTipo', 'visita', 'Estoy de visita', 'Playas, eventos y dónde quedarme', 'pin')}</div>`;
    pie = saltar;
  } else if (id === 'sector') {
    body = `<h1>¿En qué sector vives?</h1><p class="lead">Con tu sector te avisamos del camión de basura, los cortes de luz y agua y las fallas que te afectan.</p>
      <button type="button" class="btn btn-line btn-block" data-act="bvUbicar" style="margin-top:16px" ${st.ubicando ? 'disabled' : ''}>${ic('pin', 18)} ${st.ubicando ? 'Buscando tu ubicación…' : 'Usar mi ubicación'}</button>
      <div class="bv-chips">${Object.keys(A.SECTORS).map(s => `<button type="button" class="bv-chip" data-act="bvSector" data-v="${esc(s)}" aria-pressed="${s === me.sector && st.sectorElegido}">${esc(s)}</button>`).join('')}</div>`;
    pie = `<button class="btn btn-mar btn-lg btn-block" data-act="bvSig" ${st.sectorElegido ? '' : 'disabled'}>Siguiente</button>`;
  } else if (id === 'contacto') {
    body = `<h1>¿A quién avisamos si pides ayuda?</h1><p class="lead">Si usas el botón SOS, su número va en la alerta y en el SMS de emergencia, aunque no tengas internet.</p>
      <label>Nombre<input id="bvCNombre" value="${esc(st.cNombre)}" autocomplete="off" placeholder="Ej. Luis González"></label>
      <label>Teléfono<input id="bvCTel" value="${esc(st.cTel)}" inputmode="tel" autocomplete="off" placeholder="0424 555 0102"></label>`;
    pie = `<button class="btn btn-mar btn-lg btn-block" data-act="bvContacto">Siguiente</button><button type="button" class="bv-skip" data-act="bvSig">Lo agrego después</button>`;
  } else if (id === 'avisos') {
    const ya = !!A.prefs.notif && 'Notification' in window && Notification.permission === 'granted';
    body = `<h1>¿Te avisamos de cortes en ${esc(me.sector)}?</h1><p class="lead">Te llega un aviso al teléfono cuando programen un corte de luz o agua en tu sector, y 30 minutos antes de que empiece.</p>
      ${ya ? `<p class="bv-card">${ic('check', 18)} Los avisos ya están activados.</p>` : ''}`;
    pie = ya ? `<button class="btn btn-mar btn-lg btn-block" data-act="bvSig">Siguiente</button>` : `<button class="btn btn-mar btn-lg btn-block" data-act="bvAvisos">Sí, avisarme</button><button type="button" class="bv-skip" data-act="bvSig">Ahora no</button>`;
  } else if (id === 'listo') {
    const L = dia(S), hoy = L.filter(x => x.now || new Date(x.at).toDateString() === new Date().toDateString()), semana = L.filter(x => !hoy.includes(x));
    const fallas = S.services.filter(x => x.status !== 'ok' && (x.sectors || []).includes(me.sector));
    const diaDe = x => { const d = new Date(x.at).toLocaleDateString('es-VE', { weekday: 'long' }); return d.charAt(0).toUpperCase() + d.slice(1); };
    const fila = (x, conDia) => `<li style="margin:6px 0"><b>${conDia ? esc(diaDe(x)) + ': ' : ''}${esc(x.t)}</b>${x.s ? `<br><small class="fine">${esc(x.s)}</small>` : ''}</li>`;
    body = `<h1>Así está ${esc(me.sector)} hoy</h1>
      <div class="bv-card"><h3>Servicios en tu sector</h3>${S.services.map(x => { const mal = fallas.includes(x); return `<span class="bv-tag${mal ? ' ' + A.SVC[x.status][1] : ''}">${esc(x.n)}: ${mal ? esc(A.SVC[x.status][0].toLowerCase()) : 'normal'}</span>`; }).join('')}</div>
      <div class="bv-card"><h3>Hoy</h3>${hoy.length ? `<ul style="margin:0;padding-left:18px">${hoy.slice(0, 4).map(x => fila(x)).join('')}</ul>` : '<p class="fine">Nada pendiente hoy. ¡Disfruta Lechería!</p>'}</div>
      ${semana.length ? `<div class="bv-card"><h3>Esta semana</h3><ul style="margin:0;padding-left:18px">${semana.slice(0, 5).map(x => fila(x, true)).join('')}</ul></div>` : ''}
      <div class="bv-card"><h3>Para que la Alcaldía te responda</h3><p class="fine">Tu nombre y teléfono van con tus reportes y alertas. Se guardan solo en este teléfono.</p>
        <label>Nombre y apellido<input id="bvNombre" value="${esc(st.nombre)}" autocomplete="name"></label>
        <label>Teléfono<input id="bvTel" value="${esc(st.tel)}" inputmode="tel" autocomplete="tel" placeholder="0414 555 0101"></label></div>`;
    pie = `<button class="btn btn-mar btn-lg btn-block" data-act="bvFin">Guardar y entrar</button><button type="button" class="bv-skip" data-act="bvFinSin">Entrar sin mis datos</button>`;
  } else if (id === 'visita') {
    const playas = S.beaches || [], ev = (S.events || []).filter(e => e.date >= new Date().toISOString().slice(0, 10)).slice(0, 3);
    body = `<h1>Lechería hoy para ti</h1><p class="lead">Lo esencial para tu visita. Funciona aunque no tengas internet.</p>
      <div class="bv-card"><h3>Playas</h3>${playas.map(b => `<span class="bv-tag${A.BEACH[b.status][1] === 'ok' ? '' : ' ' + A.BEACH[b.status][1]}">${esc(b.n)}: ${esc(A.BEACH[b.status][0].toLowerCase())}</span>`).join('')}</div>
      ${ev.length ? `<div class="bv-card"><h3>Esta semana</h3><ul style="margin:0;padding-left:18px">${ev.map(e => `<li style="margin:6px 0"><b>${esc(e.title)}</b><br><small class="fine">${esc(e.time || '')} · ${esc(e.place || '')}</small></li>`).join('')}</ul></div>` : ''}
      <div class="bv-card"><h3>En una emergencia</h3><p class="fine">El botón SOS y «Emergencias» funcionan sin internet: llamada al 911, SMS con tu ubicación y primeros auxilios.</p></div>`;
    pie = `<button class="btn btn-mar btn-lg btn-block" data-act="bvVisita" data-v="#/ciudadano/lecheria">Conoce Lechería</button><button class="btn btn-line btn-block" data-act="bvVisita" data-v="#/ciudadano/visit">Visitor guide in English</button>`;
  }
  return `<main class="bv" id="main">${bar}${body}<div class="bv-pie">${pie}</div>${A.credit ? A.credit() : ''}</main>`;
};

A.cz.pages.bienvenida = (p, S) => ({ html: pantalla(S), after: el => { const f = el.querySelector('input'); if (f && st.paso) f.focus(); } });

// La primera vez, el inicio del ciudadano pasa por la bienvenida. Nunca en el recorrido guiado,
// la vista en vivo (embed) ni en Emergencias, SOS o Teléfonos.
const original = A.views.ciudadano;
A.views.ciudadano = p => {
  const sub = p[0] || 'inicio';
  const tour = A.tour && A.tour.i >= 0;
  if (!A.prefs.onb && !tour && !A.EMBED && window.top === window && (sub === 'inicio') && !LIBRES.includes(sub)) {
    setTimeout(() => go('#/ciudadano/bienvenida'), 0);
    return A.cz.pages.bienvenida([], A.S);
  }
  return original(p);
};

const terminar = (tipo, destino) => { A.setPref('onb', tipo); st.paso = 0; go(destino || '#/ciudadano/inicio'); };
const mover = d => { st.paso = Math.max(0, st.paso + d); A.render(); window.scrollTo(0, 0); };
// Al elegir, la app deja de ser la de la vecina de ejemplo: sus reportes, citas, solicitudes, reservas,
// mascotas y votos pasan a ser de la comunidad (la Alcaldía los sigue viendo) y no aparecen como «tuyos».
// El contacto de emergencia se borra: un SOS nunca debe avisar a alguien que no es de esta persona.
const soltarEjemplo = (perfil) => A.commit(s => {
  Object.assign(s.me, perfil);
  ['reports', 'sos', 'events'].forEach(k => (s[k] || []).forEach(x => { x.mine = false; }));
  const V = A.vida && A.vida.st ? A.vida.st(s) : null;
  if (V) { (V.citas || []).forEach(c => { c.mine = false; }); V.pets = []; V.myVotes = []; }
  const T = A.tram ? A.tram(s) : null; if (T) T.forEach(t => { t.mine = false; });
  const I = A.inm && A.inm.st ? A.inm.st(s) : null; if (I) (I.bookings || []).forEach(b => { b.mine = false; });
});
on.bvTipo = el => { st.tipo = el.dataset.v; st.paso = 1;
  soltarEjemplo(st.tipo === 'visita' ? { name: 'Visitante', phone: '', contact: '' } : { contact: '' }); A.render(); };
on.bvAtras = () => mover(-1);
on.bvSig = () => mover(1);
on.bvSaltar = () => terminar('omitido');
on.bvSector = el => { st.sectorElegido = true; A.act.profile({ sector: el.dataset.v }); A.render(); };
on.bvUbicar = async () => { st.ubicando = true; A.render(); const loc = await A.locate(A.S.me.sector); st.ubicando = false;
  if (loc.real) { st.sectorElegido = true; A.act.profile({ sector: loc.sector }); toast('Estás en ' + loc.sector); } else toast('No pudimos ubicarte. Elige tu sector en la lista.');
  A.render(); };
on.bvContacto = () => { st.cNombre = A.$('#bvCNombre').value.trim(); st.cTel = A.$('#bvCTel').value.trim();
  if (st.cNombre || st.cTel) A.act.profile({ contact: [st.cNombre, st.cTel].filter(Boolean).join(' · ') }); mover(1); };
on.bvAvisos = async () => { if (on.notif) await on.notif(); mover(1); };
on.bvFin = () => { st.nombre = A.$('#bvNombre').value.trim(); st.tel = A.$('#bvTel').value.trim();
  if (!st.nombre) { toast('Escribe tu nombre, o toca «Entrar sin mis datos».'); return A.$('#bvNombre').focus(); }
  A.act.profile({ name: st.nombre, phone: st.tel }); terminar('vecino'); toast('Listo, ' + st.nombre.split(' ')[0] + '. Esta es tu Lechería.'); };
on.bvFinSin = () => { A.act.profile({ name: 'Vecino de ' + A.S.me.sector, phone: '' }); terminar('vecino'); };
on.bvVisita = el => terminar('visita', el.dataset.v);
})();

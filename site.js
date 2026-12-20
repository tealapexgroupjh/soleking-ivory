(function(){
  var btn=document.querySelector('.menu-btn'),nav=document.getElementById('nav');
  if(btn&&nav){btn.addEventListener('click',function(){var o=nav.classList.toggle('open');btn.setAttribute('aria-expanded',o)})}
  var y=document.getElementById('yr');if(y)y.textContent=new Date().getFullYear();
  var rv=[].slice.call(document.querySelectorAll('.rv'));
  if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px'});rv.forEach(function(el,i){el.style.transitionDelay=(i%4)*80+'ms';io.observe(el)})}else{rv.forEach(function(el){el.classList.add('in')})}
  /* hero crossfade (Northline) */
  var imgs=[].slice.call(document.querySelectorAll('.slides img')),bars=[].slice.call(document.querySelectorAll('.slide-label i')),cur=0;
  var still=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(imgs.length>1&&!still){setInterval(function(){imgs[cur].classList.remove('on');if(bars[cur])bars[cur].classList.remove('on');cur=(cur+1)%imgs.length;imgs[cur].classList.add('on');if(bars[cur])bars[cur].classList.add('on')},7000)}

  /* light and dark switch: Pearl and Dark, remembered per visitor (2026-12-17) */
  var root=document.documentElement,sw=document.querySelector('.mode-switch');
  function mark(){if(sw)sw.setAttribute('aria-checked',String(root.getAttribute('data-theme')==='evening'))}
  if(sw)sw.addEventListener('click',function(){var t=root.getAttribute('data-theme')==='evening'?'pearl':'evening';root.setAttribute('data-theme',t);try{localStorage.setItem('sk-theme',t)}catch(x){}mark()});mark();
  /* cards: a soft gold light follows the pointer */
  if(!still&&window.matchMedia('(hover:hover)').matches){
    [].slice.call(document.querySelectorAll('.card,.photo-card,.seller,.ghost')).forEach(function(c){
      c.addEventListener('pointermove',function(ev){var r=c.getBoundingClientRect();c.style.setProperty('--mx',(ev.clientX-r.left)+'px');c.style.setProperty('--my',(ev.clientY-r.top)+'px')});
    });
  }
  /* offer forms: checked here for the visitor, checked again on the server */
  var endpoint=document.body.getAttribute('data-endpoint')||'';
  var DOMAINS=['gmail.com','yahoo.com','icloud.com','outlook.com','hotmail.com','aol.com','comcast.net','verizon.net','optonline.net','msn.com'];
  function digits(v){return String(v||'').replace(/\D/g,'')}
  function fmtPhone(v){var d=digits(v);if(d.length===11&&d[0]==='1')d=d.slice(1);if(d.length!==10)return v;return '('+d.slice(0,3)+') '+d.slice(3,6)+'-'+d.slice(6)}
  function okPhone(v){var d=digits(v);if(d.length===11&&d[0]==='1')d=d.slice(1);return d.length===10&&/[2-9]/.test(d[0])&&/[2-9]/.test(d[3])}
  function okMail(v){return !v||/^[^\s@<>()",;:]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/.test(v)}
  [].slice.call(document.querySelectorAll('form.offer-form')).forEach(function(f){
    var tel=f.querySelector('input[name=phone]'),mail=f.querySelector('input[name=email]'),dl=mail&&mail.getAttribute('list')?document.getElementById(mail.getAttribute('list')):null,err=f.querySelector('.form-err'),btn=f.querySelector('button[type=submit]');
    if(tel)tel.addEventListener('blur',function(){tel.value=fmtPhone(tel.value)});
    /* 2026-12-20 (owner): the property address suggests real addresses as the seller types (Photon, OpenStreetMap
       data, no key, limited to New Jersey and Pennsylvania). If the lookup fails, the field still works by hand. */
    var ad=f.querySelector('input[name=address]'),adl=ad&&ad.getAttribute('list')?document.getElementById(ad.getAttribute('list')):null,at=0,aq='';
    if(ad&&adl&&window.fetch)ad.addEventListener('input',function(){clearTimeout(at);var q=ad.value.trim();if(q.length<4||q===aq)return;at=setTimeout(function(){aq=q;
      fetch('https://photon.komoot.io/api/?limit=6&lang=en&bbox=-80.6,38.9,-73.8,42.3&q='+encodeURIComponent(q)).then(function(r){return r.ok?r.json():{features:[]}}).then(function(j){
        if(ad.value.trim()!==q)return;adl.innerHTML='';var seen={};
        (j.features||[]).forEach(function(x){var p=x.properties||{};if(p.state!=='New Jersey'&&p.state!=='Pennsylvania')return;var st=p.housenumber&&p.street?p.housenumber+' '+p.street:(p.street||p.name);if(!st)return;
          var line=[st,p.city||p.town||p.village||p.district,(p.state==='New Jersey'?'NJ':'PA')+(p.postcode?' '+p.postcode:'')].filter(Boolean).join(', ');if(seen[line])return;seen[line]=1;
          var o=document.createElement('option');o.value=line;adl.appendChild(o)})}).catch(function(){})},280)});
    if(mail&&dl)mail.addEventListener('input',function(){var v=mail.value,i=v.indexOf('@');dl.innerHTML='';if(i<1)return;var u=v.slice(0,i),h=v.slice(i+1).toLowerCase();DOMAINS.filter(function(d){return d.indexOf(h)===0&&d!==h}).slice(0,5).forEach(function(d){var o=document.createElement('option');o.value=u+'@'+d;dl.appendChild(o)})});
    function fail(msg,el){if(err){err.textContent=msg;err.hidden=false}if(el){el.setAttribute('aria-invalid','true');el.focus()}}
    f.addEventListener('submit',function(ev){
      ev.preventDefault();
      if(err)err.hidden=true;[].slice.call(f.querySelectorAll('[aria-invalid]')).forEach(function(x){x.removeAttribute('aria-invalid')});
      var addr=f.querySelector('input[name=address]'),first=f.querySelector('input[name=first_name]');
      if(addr&&addr.value.trim().length<6)return fail('Please enter the property address, including the city.',addr);
      if(first&&!first.value.trim())return fail('Please enter your first name.',first);
      if(tel&&!okPhone(tel.value))return fail('Please enter a ten digit phone number so I can reach you.',tel);
      if(mail&&!okMail(mail.value.trim()))return fail('That email address looks incomplete. Please check it, for example name@gmail.com.',mail);
      var data={};new FormData(f).forEach(function(v,k){data[k]=typeof v==='string'?v.trim():v});data.page=location.pathname;
      var done=function(){f.classList.add('sent');var d=f.querySelector('.form-done');if(d){d.setAttribute('tabindex','-1');d.focus()}};
      if(!endpoint){done();return}
      if(endpoint.indexOf('mailto:')===0){var lines=[];Object.keys(data).forEach(function(k){if(k!=='page'&&k.indexOf('cf-')!==0&&k!=='website'&&data[k])lines.push(k.replace(/_/g,' ')+': '+data[k])});location.href=endpoint+'?subject='+encodeURIComponent('Cash offer request: '+(data.address||''))+'&body='+encodeURIComponent(lines.join('\n'));done();return}
      btn.disabled=true;btn.textContent='Sending';
      fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
        .then(function(r){return r.json().catch(function(){return {}}).then(function(j){return {r:r,j:j}})})
        .then(function(x){if(x.r.ok&&x.j.ok){done();return}throw x})
        .catch(function(x){btn.disabled=false;btn.textContent='Send my request';var m=x&&x.j&&x.j.message;fail(m||'Your request did not go through. Please try again, or call '+(document.querySelector('a[href^="tel:"]')||{}).textContent+'.');if(window.turnstile)try{turnstile.reset()}catch(e){}});
    });
  });
})();

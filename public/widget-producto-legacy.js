/* Llega Hoy LEGACY v10.1 — LM + Lumiel, per-store config, WITHOUT NubeSDK. */
(function(){
  'use strict';
  if(window.__llegaHoyLegacyV10)return;
  window.__llegaHoyLegacyV10=true;
  const api='https://llega-hoy-widget.vercel.app/api/widget-config';
  const ALLOWED_STORE_IDS=new Set(['2484130','6397596']);
  // Fail closed: never fetch another merchant's config when store identity is unavailable.
  const currentStoreId=(typeof LS!=='undefined' && LS && LS.store && LS.store.id!=null)?String(LS.store.id):null;
  if(!currentStoreId || !ALLOWED_STORE_IDS.has(currentStoreId)){
    console.warn('[Llega Hoy LEGACY v10.1] tienda no identificada o no autorizada');
    return;
  }
  const storeApi=api+'?store_id='+encodeURIComponent(currentStoreId);
  const TZ='America/Argentina/Buenos_Aires';
  const pad=n=>String(n).padStart(2,'0');
  const dateParts=d=>{
    const x=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:TZ,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).formatToParts(d).filter(p=>p.type!=='literal').map(p=>[p.type,Number(p.value)]));
    const date=`${x.year}-${pad(x.month)}-${pad(x.day)}`;
    const day=new Date(Date.UTC(x.year,x.month-1,x.day)).getUTCDay();
    return {...x,date,day};
  };
  const dateAfter=(key,offset)=>{const [y,m,d]=key.split('-').map(Number);const date=new Date(Date.UTC(y,m-1,d+offset));return {key:date.toISOString().slice(0,10),day:date.getUTCDay(),date};};
  const formatNext=date=>new Intl.DateTimeFormat('es-AR',{weekday:'long',timeZone:'UTC'}).format(date);
  const css=`.lh4{position:relative;padding-top:13px;margin:14px 0 16px;font-family:inherit;box-sizing:border-box;max-width:100%}.lh4 *{box-sizing:border-box}.lh4-badge{position:absolute;top:0;left:16px;z-index:2;padding:5px 10px;border-radius:5px;font:700 10px/1.2 Arial,sans-serif;letter-spacing:.02em;color:white}.lh4-card{display:flex;align-items:center;gap:14px;border:1px solid #bfe8d6;border-radius:12px;min-height:82px;padding:18px 15px 13px;background:#f7fffb}.lh4-icon{width:33px;height:33px;flex-shrink:0}.lh4-copy{flex:1;min-width:0}.lh4-title{display:block;font-weight:800;font-size:17px;line-height:1.3;color:#151b20}.lh4-sub{display:block;font-size:13px;line-height:1.5;margin-top:2px;color:#343b42}.lh4-clock{font-weight:800;font-variant-numeric:tabular-nums;white-space:nowrap}.lh4-arrow{flex-shrink:0;border-left:1px solid #e2e7e5;padding-left:13px;color:#87939b;font-size:26px;line-height:1}.lh4-terms{font-size:11px;color:#66717c;margin:5px 2px 0}.lh4[hidden]{display:none!important}@media(max-width:480px){.lh4-card{gap:10px;padding:16px 11px 12px;min-height:72px}.lh4-icon{width:29px;height:29px}.lh4-title{font-size:15px}.lh4-sub{font-size:12px}.lh4-arrow{padding-left:9px}}
.lh-grid{display:flex;align-items:center;gap:7px;width:max-content;max-width:100%;margin:7px 0 4px;padding:6px 8px;border-radius:7px;background:#effbf6;color:#09934F;font-family:inherit;font-size:11px;line-height:1.15;box-sizing:border-box}
.lh-grid svg{width:16px;height:16px;flex:0 0 16px}
.lh-grid-label{font-weight:800;white-space:nowrap}
.lh-grid-badge{display:inline-flex;align-items:center;justify-content:center;padding:4px 6px;border-radius:5px;background:#191919;color:#fff;font:700 8px/1 Arial,sans-serif;letter-spacing:.01em;white-space:nowrap}
@media(max-width:480px){.lh-grid{gap:5px;padding:5px 6px;font-size:10px}.lh-grid svg{width:14px;height:14px;flex-basis:14px}.lh-grid-badge{font-size:7px;padding:3px 5px}}`;
  const truck='<svg viewBox="0 0 32 32" width="100%" height="100%" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 8h17v16H2M19 13h6l5 6v5H19M2 13h-2M4 18H1M5 5H2"/><circle cx="8" cy="25" r="3" fill="white"/><circle cx="25" cy="25" r="3" fill="white"/></svg>';
  const isProduct=()=>!!document.querySelector('[data-store="product-detail"], [data-store^="product-info-"], [data-store^="product-form-"]');

  const visible=el=>{
    if(!el)return false;
    const st=getComputedStyle(el);
    return st.display!=='none'&&st.visibility!=='hidden'&&el.getClientRects().length>0;
  };

  function priceAnchor(){
    // Exact native Tiendanube price container verified in storefront DOM:
    // <div class="js-price-container product-price" data-store="product-price-...">
    const native=[...document.querySelectorAll('[data-store^="product-price-"]')].find(visible);
    if(native)return native;

    // Conservative fallback for themes that preserve the native class but not data-store.
    return [...document.querySelectorAll('.js-price-container.product-price')].find(visible)||null;
  }

  function locate(){
    const existing=document.querySelector('[data-llega-hoy="auto"]');
    if(existing&&existing.isConnected)return existing;
    if(!isProduct())return null;

    const anchor=priceAnchor();
    if(!anchor||!anchor.parentElement)return null;

    const slot=document.createElement('div');
    slot.setAttribute('data-llega-hoy','auto');
    slot.style.margin='10px 0';
    anchor.insertAdjacentElement('afterend',slot);
    return slot;
  }

  async function boot(){
    console.info('[Llega Hoy LEGACY v10.1] iniciado sin NubeSDK · tienda '+currentStoreId);
    if(!api)return;
    let cfg;try{const r=await fetch(storeApi,{mode:'cors',cache:'no-store'});if(!r.ok)return;cfg=await r.json()}catch(e){console.warn('Llega Hoy: configuración no disponible',e);return}
    if(!cfg.enabled)return;
    if(!document.getElementById('lh4-css')){
      const style=document.createElement('style');
      style.id='lh4-css';
      // The app ships the mobile rules with the existing config request.
      // Older cached responses must still keep the delivery zone inside the card.
      const mobile=currentStoreId==='2484130'
        ? (typeof cfg.gridMobileCss==='string' && cfg.gridMobileCss.trim()
          ? cfg.gridMobileCss
          : '@media(max-width:767px){.lh-grid{flex-wrap:wrap}.lh-grid-label{min-width:0;white-space:normal;overflow-wrap:anywhere}}')
        : '';
      style.textContent=css+'\n'+mobile;
      document.head.appendChild(style);
    }

    const blocked=new Set(String(cfg.blockedDates||'').split(',').map(x=>x.trim()).filter(Boolean));
    const allowed=(day,key)=>Array.isArray(cfg.days)&&cfg.days.includes(day)&&!blocked.has(key);
    let root=null,title=null,sub=null,card=null,icon=null,arrow=null;

    function build(){
      root=document.createElement('div');root.className='lh4';
      const badge=document.createElement('span');badge.className='lh4-badge';badge.textContent=cfg.badge||'SOLO CABA Y GBA';badge.style.background=cfg.badgeBg||'#191919';
      card=document.createElement('div');card.className='lh4-card';icon=document.createElement('div');icon.className='lh4-icon';icon.innerHTML=truck;
      const copy=document.createElement('div');copy.className='lh4-copy';title=document.createElement('strong');title.className='lh4-title';sub=document.createElement('span');sub.className='lh4-sub';copy.append(title,sub);
      arrow=document.createElement('span');arrow.className='lh4-arrow';arrow.textContent='›';arrow.setAttribute('aria-hidden','true');card.append(icon,copy,arrow);root.append(badge,card);
      const terms=document.createElement('div');terms.className='lh4-terms';terms.textContent='Solo zonas habilitadas de CABA y GBA. Consultá cobertura y condiciones.';root.append(terms);
    }

    function render(){
      if(!root)return;
      const now=new Date();const p=dateParts(now);const [h,m]=String(cfg.cutoff||'12:00').split(':').map(Number);
      if(!Number.isInteger(h)||!Number.isInteger(m)||!Array.isArray(cfg.days)||!cfg.days.length){root.hidden=true;return}
      root.hidden=false;
      const currentSec=p.hour*3600+p.minute*60+p.second;const cutoffSec=h*3600+m*60;
      const today=allowed(p.day,p.date)&&currentSec<cutoffSec;
      if(today){
        const seconds=cutoffSec-currentSec;const urgent=seconds<=Number(cfg.threshold||60)*60;
        const color=urgent?(cfg.urgent||'#D92332'):(cfg.accent||'#09934F');
        const timer=seconds>=3600?`${Math.floor(seconds/3600)}h ${pad(Math.floor((seconds%3600)/60))}m`:`${pad(Math.floor(seconds/60))}:${pad(seconds%60)}`;
        title.textContent=freeLabel('Llega hoy',pdpPrice());sub.textContent='Comprando dentro de los próximos ';
        const clock=document.createElement('b');clock.className='lh4-clock';clock.textContent=timer;clock.style.color=color;sub.append(clock);
        card.style.background=cfg.bg||'#F7FFFB';card.style.borderColor=urgent?(cfg.urgent||'#D92332'):(cfg.accent||'#09934F');icon.style.color=cfg.accent||'#09934F';arrow.style.color=cfg.accent||'#09934F';return;
      }
      let next=null;
      for(let i=1;i<=366;i++){const candidate=dateAfter(p.date,i);if(allowed(candidate.day,candidate.key)){next={...candidate,distance:i};break}}
      if(!next){root.hidden=true;return}
      const tomorrow=next.distance===1;
      title.textContent=freeLabel(tomorrow?'Llega mañana':`Llega el ${formatNext(next.date)}`,pdpPrice());
      sub.textContent=tomorrow?'Comprando ahora, tu pedido llega mañana.':`Comprando ahora, tu pedido llega el ${formatNext(next.date)}.`;
      card.style.background=cfg.bg||'#F7FFFB';card.style.borderColor=cfg.accent||'#09934F';icon.style.color=cfg.accent||'#09934F';arrow.style.color=cfg.accent||'#09934F';
    }

    function numericPrice(raw){
      if(raw==null)return null;
      const n=Number(raw);
      return Number.isFinite(n)&&n>=0?n:null;
    }
    function displayedPrice(scope){
      if(!scope)return null;
      // Tiendanube uses cents in data-product-price; this is the active sale price.
      const el=scope.querySelector('[data-product-price]');
      if(el){const cents=numericPrice(el.getAttribute('data-product-price'));if(cents!==null)return cents/100;}
      return null; // Never claim free delivery when the product price cannot be verified.
    }
    function eligibleFree(price){return cfg.free&&Number.isFinite(price)&&price>=Number(cfg.freeMinAmount||0)&&Number(cfg.freeMinAmount)>0;}
    function freeLabel(label,price){return eligibleFree(price)?label.replace(/^Llega /,'Llega gratis '):label;}
    function pdpPrice(){
      const detail=document.querySelector('[data-store="product-detail"]')||document.querySelector('[data-store^="product-info-"]');
      return displayedPrice(detail);
    }

    function gridDeliveryLabel(){
      const now=new Date();const p=dateParts(now);const [h,m]=String(cfg.cutoff||'12:00').split(':').map(Number);
      if(!Number.isInteger(h)||!Number.isInteger(m)||!Array.isArray(cfg.days)||!cfg.days.length)return null;
      const currentSec=p.hour*3600+p.minute*60+p.second;const cutoffSec=h*3600+m*60;
      if(allowed(p.day,p.date)&&currentSec<cutoffSec)return 'Llega hoy';
      for(let i=1;i<=366;i++){
        const candidate=dateAfter(p.date,i);
        if(allowed(candidate.day,candidate.key)){
          if(i===1)return 'Llega mañana';
          return `Llega el ${formatNext(candidate.date)}`;
        }
      }
      return null;
    }

    function gridCards(){
      const selectors=[
        '[data-store="product-item"]',
        '[data-store^="product-item-"]',
        '.js-item-product',
        '.item-product'
      ];
      const set=new Set();
      selectors.forEach(sel=>document.querySelectorAll(sel).forEach(el=>{
        if(!el.closest('[data-store="product-detail"]'))set.add(el);
      }));
      const cards=[...set];
      // Río can expose nested wrappers that both match our card selectors.
      // Keep only the innermost matching wrapper so one visual product = one badge.
      return cards.filter(card=>!cards.some(other=>other!==card&&card.contains(other)));
    }

    function gridPriceAnchor(card){
      const selectors=[
        '[data-store^="product-item-price-"]',
        '.js-item-price-container',
        '.item-price-container',
        '.js-price-container',
        '.item-price'
      ];
      for(const sel of selectors){
        const nodes=[...card.querySelectorAll(sel)].filter(visible);
        if(nodes.length)return nodes[nodes.length-1];
      }
      const price=card.querySelector('.js-price-display,[data-product-price]');
      return price&&visible(price)?price:null;
    }

    function mountGrid(){
      const label=gridDeliveryLabel();
      if(!label)return;

      // Remove duplicates left by an earlier render/version, keeping one per card.
      gridCards().forEach(card=>{
        const existing=[...card.querySelectorAll('[data-llega-hoy-grid="auto"]')];
        existing.slice(1).forEach(el=>el.remove());

        const anchor=gridPriceAnchor(card);
        if(!anchor||!anchor.parentElement)return;

        let badge=existing[0]||null;
        if(!badge){
          badge=document.createElement('div');
          badge.className='lh-grid';
          badge.setAttribute('data-llega-hoy-grid','auto');
          badge.innerHTML=`${truck}<span class="lh-grid-label"></span><span class="lh-grid-badge"></span>`;
        }

        badge.querySelector('.lh-grid-label').textContent=freeLabel(label,displayedPrice(card));
        badge.querySelector('.lh-grid-badge').textContent='CABA Y GBA';

        // Idempotent mount: one badge per product card, never append repeatedly.
        if(!badge.isConnected || badge.previousElementSibling!==anchor){
          anchor.insertAdjacentElement('afterend',badge);
        }
      });
    }

    function mount(){
      if(!isProduct())return;
      let target=document.querySelector('[data-llega-hoy="auto"]');
      if(!target||!target.isConnected)target=locate();
      if(!target)return;
      if(!root)build();
      if(root.parentElement!==target)target.replaceChildren(root);
      const desired=priceAnchor();
      if(desired&&target.previousElementSibling!==desired)desired.insertAdjacentElement('afterend',target);
      render();
    }

    document.querySelectorAll('[data-llega-hoy-grid="auto"]').forEach(el=>el.remove());
    mount();
    mountGrid();
    let timer=0;
    const observer=new MutationObserver(()=>{
      clearTimeout(timer);
      timer=setTimeout(()=>{mount();mountGrid()},150);
    });
    observer.observe(document.body,{childList:true,subtree:true});
    const id=setInterval(()=>{mount();render();mountGrid()},1000);
    window.addEventListener('pagehide',()=>{clearInterval(id);observer.disconnect();clearTimeout(timer)},{once:true});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();

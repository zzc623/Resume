(() => {
  'use strict';
  const bar = document.querySelector('.series-controls');
  if (bar) {
    const tabs = Array.from(bar.querySelectorAll('.series-tab'));
    const panels = tabs.map(t => document.getElementById(t.hash.slice(1)));
    const activate = (index, save = false, focus = false) => {
      tabs.forEach((tab, n) => {
        const selected = index === n;
        tab.setAttribute('aria-selected', String(selected)); tab.tabIndex = selected ? 0 : -1;
        panels[n].hidden = !selected;
      });
      const firstFigure = panels[index].querySelector('.pub-image img');
      if(firstFigure) firstFigure.loading = 'eager';
      if (focus) tabs[index].focus({preventScroll:true});
      if (save && location.hash !== tabs[index].hash) {
        try {history.pushState(null, '', tabs[index].hash);} catch {location.hash = tabs[index].hash;}
      }
    };
    const cross = document.querySelector('#cross-topic');
    const applyTopic = () => {
      const items = [...document.querySelectorAll('#series-interdisciplinary .pub-item')];
      items.forEach(li => li.hidden = cross.value !== 'all' && li.dataset.topic !== cross.value);
      const n=items.filter(li=>!li.hidden).length;
      document.querySelector('#series-interdisciplinary .panel-title span').textContent=`${n} ${n===1?'work':'works'} · Newest first`;
    };
    cross.closest('.topic-filter').hidden=false;cross.addEventListener('change',applyTopic);
    bar.setAttribute('role', 'tablist');
    tabs.forEach((tab, n) => {
      tab.setAttribute('role','tab'); tab.setAttribute('aria-controls',panels[n].id);
      panels[n].setAttribute('role','tabpanel'); panels[n].setAttribute('aria-labelledby',tab.id); panels[n].tabIndex=0;
      tab.addEventListener('click', event => {if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey) return; event.preventDefault();activate(n,true);});
      tab.addEventListener('keydown', event => {
        let next = {ArrowRight:(n+1)%tabs.length, ArrowLeft:(n+tabs.length-1)%tabs.length, Home:0, End:tabs.length-1}[event.key];
        if(next !== undefined || event.key===' ') {event.preventDefault(); activate(next ?? n,true,true);}
      });
    });
    const sync = () => {const index=tabs.findIndex(t=>t.hash===location.hash); if(index!==-1) activate(index); else if(!location.hash) activate(0);};
    activate(0); sync(); window.addEventListener('hashchange',sync);window.addEventListener('popstate',sync);
  }
  const filter=document.querySelector('#filter-subject');
  if(filter){
    const entries=Array.from(document.querySelectorAll('#all-works > li'));
    const apply=()=>{const hash=location.hash.slice(1);filter.value=Array.from(filter.options).some(o=>o.value===hash)?hash:'all';entries.forEach(e=>{e.hidden=filter.value!=='all'&&e.dataset.group!==filter.value;});document.getElementById('filter-count').textContent=`${entries.filter(e=>!e.hidden).length} works · newest first`;};
    filter.addEventListener('change',()=>{const hash=filter.value;try{history.pushState(null,'','#'+hash);}catch{location.hash=hash;}apply();});window.addEventListener('popstate',apply);window.addEventListener('hashchange',apply);apply();filter.closest('.index-filter').classList.add('enabled');
  }
  function revealNote(){const id=location.hash.slice(1),el=id&&document.getElementById(id);if(el && el.closest('.series-notes')){el.closest('.series-notes').open=true;el.scrollIntoView();}}
  revealNote();window.addEventListener('hashchange',revealNote);
})();

(function () {
  'use strict';
  const variantDefaults = {
    progress: { title: 'Прогресс', value: '45', unit: '%', delta: '+3,17 п. п.', footnote: 'Доля завершённых задач' },
    'device-list': { title: 'Устройства', items: [{ label: 'Смартфон', value: 10 }, { label: 'Ноутбук', value: 15 }, { label: 'Консоль', value: 15 }, { label: 'Планшет', value: 10 }, { label: 'Рабочая станция', value: 20 }, { label: 'Компьютер', value: 20 }, { label: 'Smart TV', value: 10 }], unit: '%' },
    performance: { title: 'Результат', subtitle: 'За последние 7 дней', delta: '+58 тыс.', segments: [{ label: 'Поиск', value: 6 }, { label: 'Проба', value: 11 }, { label: 'Запуск', value: 18 }, { label: 'Работа', value: 34 }, { label: 'Резерв', value: 21 }], selectedIndex: 3, mutedIndex: 4, showValues: false },
    gauge: { title: 'Каналы', value: 16, min: 0, max: 40, unit: '' },
    usage: { title: 'Загрузка CPU', value: 3.2, max: 100, unit: '%', footnote: 'В пределах нормы', locale: 'ru-RU' },
    capacity: { title: 'Эффективность', values: [69, 33, 84, 91, 35, 100, 62], labels: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'], max: 100, unit: '%', footnote: 'Динамика за неделю' },
    analytics: { title: 'Аналитика', delta: '17 тыс.+', values: [30, 37, 7, 60, 58, 60, 100], labels: ['Сб', 'Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт'], unit: 'событий', max: 100 },
    quality: { title: 'Качество работы', subtitle: 'За последние 12 месяцев', values: [3.2, 4.9, 2.3, 7.4, 5.5, 8.9, 1.5, 3.9, 2.4, 5.1, 2.4, 1.5], labels: ['Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн', 'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек'], periods: ['I кв.', 'II кв.', 'III кв.', 'IV кв.'], max: 9, unit: 'тыс.' },
    pagination: { totalPages: 4, selectedPage: 3, label: 'Страницы результатов', previousLabel: 'Предыдущая страница', nextLabel: 'Следующая страница' },
    followers: { title: 'Новые подписчики', subtitle: 'За текущую неделю', value: '381', unit: '', footnote: 'Присоединились к сообществу', trend: 'up' },
    online: { title: 'В сети', subtitle: 'Сейчас в приложении', value: '145', unit: '', footnote: 'Активных пользователей', active: true }
  };
  const variants = Object.keys(variantDefaults);
  const sourceNodes = { progress:'2432:7448', 'device-list':'2432:7564', performance:'2432:7506', gauge:'2432:7485', usage:'2432:7620', capacity:'2432:7457', analytics:'2432:7630', quality:'2432:7520', pagination:'2432:7593', followers:'2432:7609', online:'2432:7657' };
  const ratios = {progress:'226.02 / 224.11','device-list':'226.02 / 223.91',performance:'238.72 / 484.60',gauge:'226.02 / 223.91',usage:'226.02 / 224.49',capacity:'363.33 / 348.37',analytics:'351.50 / 348.12',quality:'538.66 / 484.16',pagination:'539.08 / 119.23',followers:'259.40 / 205.32',online:'259.40 / 205.32'};
  const finite = (value, fallback=0) => Number.isFinite(Number(value)) ? Number(value) : fallback;
  const clamp = (value,min,max) => Math.min(max,Math.max(min,finite(value,min)));
  const positive = value => Math.max(0,finite(value));
  const series = values => Array.isArray(values) ? values.slice(0,32).map(positive) : [];
  const number = (value,locale='ru-RU') => { try {return new Intl.NumberFormat(locale,{maximumFractionDigits:2}).format(finite(value));} catch{return String(finite(value));} };
  function title(ctx,d,status=false) {
    const e=ctx.escape;
    return '<header class="studio-header"><div class="studio-heading"><h3>'+ (status?'<span class="studio-status" data-active="'+Boolean(d.active)+'" aria-hidden="true"></span>':'')+e(d.title)+'</h3>'+(d.subtitle?'<p class="studio-subtitle">'+e(d.subtitle)+'</p>':'')+'</div>'+(d.delta?'<span class="studio-badge">'+e(d.delta)+'</span>':'')+'</header>';
  }
  function metric(ctx,d,extra='') {
    return '<div class="studio-metric"><div class="studio-number"><span>'+ctx.escape(d.value)+'</span>'+(d.unit?'<span class="studio-unit">'+ctx.escape(d.unit)+'</span>':'')+extra+'</div>'+(d.footnote?'<p class="studio-footnote">'+ctx.escape(d.footnote)+'</p>':'')+'</div>';
  }
  function summary(ctx,d,values,labels) {
    return ctx.escape((d.title||'График')+': '+values.map((v,i)=>(labels[i]||String(i+1))+' — '+number(v)+' '+(d.unit||'')).join('; '));
  }
  function plot(ctx,d,kind) {
    const values=series(d.values),labels=Array.isArray(d.labels)?d.labels:[];
    if(!values.length)return '<p class="studio-no-data">Нет данных</p>';
    const maximum=Math.max(1,positive(d.max),...values), e=ctx.escape;
    if(kind==='capacity') {
      return '<div class="studio-capacity" role="img" aria-label="'+summary(ctx,d,values,labels)+'">'+values.map((v,i)=>'<span class="studio-bar-track"><span class="studio-bar" style="height:'+Math.max(0,v/maximum*100)+'%"></span><span class="deck-sr-only">'+e(labels[i]||String(i+1))+': '+e(number(v))+'</span></span>').join('')+'</div>';
    }
    if(kind==='analytics') {
      const w=300,h=215,pad=4,points=values.map((v,i)=>({x:values.length===1?w/2:pad+i*(w-2*pad)/(values.length-1),y:h-pad-v/maximum*(h-2*pad)}));
      let path='M '+points[0].x+' '+points[0].y;
      for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i],mid=(a.x+b.x)/2;path+=' C '+mid+' '+a.y+' '+mid+' '+b.y+' '+b.x+' '+b.y;}
      return '<div class="studio-line-chart"><svg viewBox="0 0 '+w+' '+h+'" role="img" aria-label="'+summary(ctx,d,values,labels)+'"><path class="studio-line-path" d="'+path+'"/>'+(values.length===1?'<circle class="studio-line-dot" cx="'+points[0].x+'" cy="'+points[0].y+'" r="4"/>':'')+'</svg><div class="studio-axis-labels">'+values.map((v,i)=>'<span>'+e(labels[i]||String(i+1))+'</span>').join('')+'</div></div>';
    }
    const w=470,h=300,left=35,bottom=5,plotHeight=h-bottom-6,step=(w-left-5)/values.length,bw=Math.min(26,step*.68);
    const ticks=[0,maximum/3,maximum*2/3,maximum];
    const grid=ticks.map(v=>{const y=h-bottom-v/maximum*plotHeight;return '<g><line class="studio-gridline" x1="'+left+'" y1="'+y+'" x2="'+(w-5)+'" y2="'+y+'"/><text class="studio-tick" x="0" y="'+y+'" dy=".3em">'+e(number(v))+'</text></g>';}).join('');
    const bars=values.map((v,i)=>{const bh=v/maximum*plotHeight;return '<rect class="studio-quality-bar" x="'+(left+step*i+(step-bw)/2)+'" y="'+(h-bottom-bh)+'" width="'+bw+'" height="'+bh+'" rx="'+Math.min(bw/2,bh/2)+'"/>';}).join('');
    const periods=Array.isArray(d.periods)?d.periods:[];
    return '<div class="studio-quality-chart"><svg viewBox="0 0 '+w+' '+h+'" role="img" aria-label="'+summary(ctx,d,values,labels)+'">'+grid+bars+'</svg><div class="studio-axis-labels studio-periods">'+periods.map(p=>'<span>'+e(p)+'</span>').join('')+'</div>'+(d.unit?'<span class="studio-chart-unit">'+e(d.unit)+'</span>':'')+'</div>';
  }
  function gauge(ctx,d) {
    const min=finite(d.min),max=Math.max(min+1,finite(d.max,min+1)),value=clamp(d.value,min,max),portion=(value-min)/(max-min),angle=portion*Math.PI;
    const x=120-75*Math.cos(angle),y=120-75*Math.sin(angle);
    return '<div class="studio-gauge"><svg viewBox="0 0 240 150" role="img" aria-label="'+ctx.escape(d.title+': '+number(value)+' '+(d.unit||'')+', от '+number(min)+' до '+number(max))+'"><path class="studio-gauge-track" d="M 25 120 A 95 95 0 0 1 215 120"/><path class="studio-gauge-fill" d="M 25 120 A 95 95 0 0 1 215 120" pathLength="100" stroke-dasharray="'+portion*100+' 100"/><path class="studio-gauge-needle" d="M 120 120 L '+x+' '+y+'"/><circle class="studio-gauge-center" cx="120" cy="120" r="8"/></svg><div class="studio-gauge-labels"><span>'+ctx.escape(number(min))+'</span><strong>'+ctx.escape(number(value)+(d.unit||''))+'</strong><span>'+ctx.escape(number(max))+'</span></div></div>';
  }
  function pagination(ctx,d) {
    const total=Math.round(clamp(d.totalPages,1,20)),selected=Math.round(clamp(d.selectedPage,1,total)),e=ctx.escape;
    const pages=total<=4?Array.from({length:total},(_,i)=>i+1):[...new Set([1,selected,total])].sort((a,b)=>a-b);
    let last=0;
    return '<nav class="studio-pages" aria-label="'+e(d.label)+'"><button type="button" class="studio-page studio-page-arrow" data-page="'+(selected-1)+'" aria-label="'+e(d.previousLabel)+'"'+(selected===1?' disabled':'')+'><span aria-hidden="true">‹</span></button>'+pages.map(page=>{const gap=last&&page-last>1?'<span class="studio-page-gap" aria-hidden="true">…</span>':'';last=page;return gap+'<button type="button" class="studio-page" data-page="'+page+'"'+(page===selected?' aria-current="page"':'')+' aria-label="Страница '+page+'">'+page+'</button>';}).join('')+'<button type="button" class="studio-page studio-page-arrow" data-page="'+(selected+1)+'" aria-label="'+e(d.nextLabel)+'"'+(selected===total?' disabled':'')+'><span aria-hidden="true">›</span></button></nav>';
  }
  function render(ctx) {
    const variant=variants.includes(ctx.variant)?ctx.variant:'progress',d={...variantDefaults[variant],...ctx.data},e=ctx.escape;
    let content=title(ctx,d,variant==='online');
    if(variant==='progress'||variant==='followers'||variant==='online'){
      const trend=variant==='followers'&&d.trend==='up'?'<svg class="studio-trend" viewBox="0 0 24 24" aria-hidden="true"><path d="M 3 17 L 10 11 L 10 19 L 21 9 M 15 8 L 21 9 L 20 15"/></svg>':'';
      content+=metric(ctx,d,trend);
    }else if(variant==='device-list'){
      const items=Array.isArray(d.items)?d.items.slice(0,9):[];
      content+='<dl class="studio-device-list">'+items.map(item=>'<div><dt>'+e(item.label)+'</dt><dd>'+e(number(positive(item.value))+(d.unit||''))+'</dd></div>').join('')+'</dl>';
    }else if(variant==='performance'){
      const segments=Array.isArray(d.segments)?d.segments.slice(0,7).map(s=>({...s,value:positive(s.value)})):[];
      const values=segments.map(s=>s.value),total=values.reduce((a,b)=>a+b,0);
      content+='<div class="studio-stack" role="img" aria-label="'+summary(ctx,d,values,segments.map(s=>s.label))+'">'+segments.map((s,i)=>'<div class="studio-stack-segment'+(i===finite(d.mutedIndex,-1)?' is-muted':'')+(i===finite(d.selectedIndex,-1)?' is-selected':'')+'" style="flex-grow:'+(total?s.value:1)+'">'+(d.showValues?'<span>'+e(number(s.value))+'</span>':'')+'</div>').join('')+'</div>';
    }else if(variant==='gauge')content+=gauge(ctx,d);
    else if(variant==='usage'){
      const value=positive(d.value),max=Math.max(1,positive(d.max),value),display={...d,value:number(value,d.locale)};
      content+='<div class="studio-usage-bottom">'+metric(ctx,{...display,footnote:''})+'<div class="studio-progress-track" role="progressbar" aria-label="'+e(d.title)+'" aria-valuemin="0" aria-valuemax="'+max+'" aria-valuenow="'+value+'"><span style="width:'+value/max*100+'%"></span></div><p class="studio-footnote">'+e(d.footnote)+'</p></div>';
    }else if(variant==='capacity')content+=plot(ctx,d,variant)+'<p class="studio-footnote">'+e(d.footnote)+'</p>';
    else if(variant==='analytics'||variant==='quality')content+=plot(ctx,d,variant);
    else if(variant==='pagination')content=pagination(ctx,d);
    ctx.root.innerHTML='<div class="studio-stage"><article class="studio-card studio-'+variant+'" style="--studio-ratio:'+ratios[variant]+'" data-source-node="'+sourceNodes[variant]+'"><div class="studio-content">'+content+'</div></article></div>';
    if(variant==='pagination')ctx.root.querySelectorAll('button[data-page]').forEach(button=>button.addEventListener('click',()=>{const page=Number(button.dataset.page);ctx.update({selectedPage:page});ctx.emit('page',{page});}));
  }
  const bigNumberDefaults={title:'Задачи доходят до результата',value:'45',unit:'%',description:'Доля завершённых задач выросла за квартал.',delta:'+3,17 п. п.',footnote:'Завершено командой',source:'Демонстрационные данные'};
  function renderBigNumber(ctx){
    const d={...bigNumberDefaults,...ctx.data},e=ctx.escape;
    ctx.root.innerHTML='<section class="studio-big-number"><div class="studio-big-copy"><h2>'+e(d.title)+'</h2>'+(d.description?'<p>'+e(d.description)+'</p>':'')+(d.source?'<small>'+e(d.source)+'</small>':'')+'</div><article class="studio-card studio-progress studio-hero-metric"><div class="studio-content">'+(d.delta?'<div class="studio-hero-top"><span class="studio-badge">'+e(d.delta)+'</span></div>':'')+metric(ctx,d)+'</div></article></section>';
  }
  DeckCanon.register('studio',{defaults:{},variantDefaults,variants,source:{package:'studio-kit-1.0.2',nodes:sourceNodes},render});
  DeckCanon.register('big-number',{defaults:bigNumberDefaults,variants:['metric'],render:renderBigNumber});
})();

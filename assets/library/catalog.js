(function(){
  'use strict';
  const families={
    testimonials:{name:'Отзывы',folder:'SlideTestimonials',module:'testimonials',source:'Testimonials Component · 1.0.2',purpose:'Крупный тезис и истории клиентов. Замена A05.',defaultVariant:'slide'},
    studio:{name:'Studio Cards',folder:'StudioCards',module:'studio',source:'Studio Kit · 1.0.2',purpose:'Одиннадцать карточек: показатели, распределения и графики.',defaultVariant:'quality'},
    'big-number':{name:'Большое число',folder:'SlideBigNumber',module:'studio',source:'Studio Kit → A17',purpose:'Один показатель — главный герой слайда.',defaultVariant:''},
    focus:{name:'Focus Screens',folder:'FocusScreens',module:'focus',source:'Focus App · 1.0.2',purpose:'Пять редактируемых экранов для демонстрации внутри устройств.',defaultVariant:'dashboard'},
    glass:{name:'Liquid Glass',folder:'GlassElements',module:'glass',source:'Liquid Glass · 1.0.2',purpose:'Полупрозрачные поверхности: расписание, переключатели и ввод.',defaultVariant:'collection'},
    terrain:{name:'Terrain Scenes',folder:'TerrainScene',module:'terrain',source:'Moss Terrain Colorways · 1.0.1',purpose:'Четыре фоновые сцены с живым текстом и управляемым кадрированием.',defaultVariant:'forest'}
  };
  const $=id=>document.getElementById(id);
  const variantLabels={
    testimonials:{slide:'Два отзыва',wall:'Стена отзывов · для UI',quote:'Одна цитата'},
    studio:{progress:'Метрика с изменением', 'device-list':'Доли по категориям',performance:'Вертикальное распределение',gauge:'Полукруглая шкала',usage:'Число и заполнение',capacity:'Столбцы ёмкости',analytics:'Недельная динамика',quality:'Годовой график',pagination:'Пагинация · для UI',followers:'Число на мягком фоне',online:'Число и состояние'},
    'big-number':{metric:'Главный показатель'},focus:{splash:'Заставка',registration:'Начало работы',dashboard:'Главная',feature:'Результаты',settings:'Настройки'},
    glass:{collection:'Обзор элементов',calendar:'Расписание дня',composer:'Строка ввода',segmented:'Выбор периода',toggle:'Переключатель',button:'Кнопка'},
    terrain:{forest:'Лесные дюны',teal:'Бирюзовые горы',olive:'Оливковая долина',charcoal:'Тёмное плато'}
  };
  const definitions=Object.fromEntries(DeckCanon.list().map(x=>[x.id,x]));
  let current='testimonials',controller,theme={...DeckCanon.presets.neutral},customData={};
  const drafts={},lastVariants={};let focusDraft=null;
  const labels={scene:'Сцена',ink:'Чернила',muted:'Приглушённый',accent:'Акцент','on-accent':'На акценте',surface:'Поверхность',line:'Линия','on-image':'На изображении','image-muted':'Подпись на фоне'};
  Object.entries(labels).forEach(([key,label])=>{const l=document.createElement('label');const i=document.createElement('input');i.type='color';i.dataset.role=key;i.setAttribute('aria-label',label);l.append(i,document.createTextNode(label));$('color-fields').append(l);i.addEventListener('input',()=>{theme[key]=i.value;if(key==='accent')theme['on-accent']=Number(ratio(i.value,'#000000'))>Number(ratio(i.value,'#ffffff'))?'#000000':'#ffffff';applyTheme();});});
  Object.entries(families).forEach(([id,f])=>{if(!definitions[id])return;const b=document.createElement('button');b.type='button';b.dataset.family=id;b.innerHTML=DeckCanon.escape(f.name)+'<span>'+definitions[id].variants.length+' вариантов</span>';b.addEventListener('click',()=>choose(id));$('families').append(b);});
  function luminance(hex){const nums=hex.match(/[a-f\d]{2}/gi)||['00','00','00'];const [r,g,b]=nums.slice(0,3).map(n=>parseInt(n,16)/255).map(n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4);return .2126*r+.7152*g+.0722*b;}
  function ratio(a,b){const [x,y]=[luminance(a),luminance(b)].sort((a,b)=>b-a);return ((x+.05)/(y+.05)).toFixed(1);}
  function applyTheme(){controller?.setTheme(theme);document.querySelectorAll('[data-role]').forEach(input=>{const value=theme[input.dataset.role]||(input.dataset.role==='on-image'?'#ffffff':'#d6ddd7');if(/^#[a-f\d]{6}$/i.test(value))input.value=value;});$('contrast').textContent='Чернила / сцена: '+ratio(theme.ink,theme.scene)+':1 · На акценте / акцент: '+ratio(theme['on-accent'],theme.accent)+':1. Проверяйте также текст на конкретной поверхности.';updateCode();}
  function remember(){if(!controller)return;const state=controller.getState();drafts[state.component+'/'+state.variant]=state.data;lastVariants[state.component]=state.variant;if(state.component==='focus')focusDraft=state.data;}
  function restoreDraft(){customData=current==='focus'&&focusDraft?focusDraft:drafts[current+'/'+$('variant').value]||{};}
  function choose(id,variant){if(!definitions[id])return;remember();current=id;const f=families[id];$('component-name').textContent=f.name;$('component-source').textContent=f.source;$('component-purpose').textContent=f.purpose;$('component-doc').href='components/'+f.folder+'/README.md';document.querySelectorAll('[data-family]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.family===id)));$('variant').replaceChildren(...definitions[id].variants.map(v=>new Option((variantLabels[id]||{})[v]||v,v)));variant=variant||lastVariants[id];$('variant').value=definitions[id].variants.includes(variant)?variant:definitions[id].variants.includes(f.defaultVariant)?f.defaultVariant:definitions[id].variants[0];restoreDraft();render();}
  function render(){try{
    if(current==='testimonials'&&customData.items!==undefined&&(!Array.isArray(customData.items)||customData.items.some(item=>!item||typeof item!=='object'||Array.isArray(item))))throw new RangeError('items должен быть массивом объектов с полями name, role и quote.');
    const temporary=document.createElement('div');
    const next=DeckCanon.mount(temporary,{component:current,variant:$('variant').value,mode:$('mode').value,theme,data:customData});
    if(controller)controller.destroy();$('mount').replaceChildren(next.root);controller=next;
    document.querySelector('.catalog-preview').classList.toggle('component-mode',$('mode').value==='component');document.querySelector('.catalog-preview').classList.toggle('focus-mode',current==='focus');
    $('data').value=JSON.stringify(controller.getState().data,null,2);$('data').removeAttribute('aria-invalid');$('data-error').textContent='';$('render-status').textContent='';
    history.replaceState(null,'','#'+current+'/'+$('variant').value);remember();applyTheme();
  }catch(error){$('data-error').textContent=(error instanceof TypeError?'Проверьте структуру данных: типы полей и элементы списков.':error.message)+' Предыдущий пример сохранён.';$('data').setAttribute('aria-invalid','true');}}
  function updateCode(){if(!controller)return;const f=families[current],config=controller.getState();const escaped=JSON.stringify(config,null,2).replace(/</g,'\\u003c');$('usage-code').textContent='<link rel="stylesheet" href="assets/theme/tokens.css">\n<link rel="stylesheet" href="assets/library/core.css">\n<link rel="stylesheet" href="assets/library/'+f.module+'.css">\n<div id="component"></div>\n<script src="assets/library/core.js"></script>\n<script src="assets/library/'+f.module+'.js"></script>\n<script>\nconst component = DeckCanon.mount(document.getElementById("component"), '+escaped+');\n</script>';
  }
  $('variant').addEventListener('change',()=>{remember();restoreDraft();render();});$('mode').addEventListener('change',()=>{remember();restoreDraft();render();});
  $('theme').addEventListener('change',()=>{const font=theme.font;const display=theme['display-font'];theme={...DeckCanon.presets[$('theme').value],font:font||$('font').value,'display-font':display||$('font').value};applyTheme();});
  $('font').addEventListener('change',()=>{theme.font=$('font').value;theme['display-font']=$('font').value;applyTheme();});
  $('apply-font').addEventListener('click',()=>{const font=$('custom-font').value.trim();if(font&&CSS.supports('font-family',font)&&!/[;{}]|url\s*\(/i.test(font)){theme.font=font;theme['display-font']=font;applyTheme();$('render-status').textContent='Семейство шрифтов применено.';}else $('render-status').textContent='Введите корректное CSS font-family.';});
  $('apply-data').addEventListener('click',()=>{try{const parsed=JSON.parse($('data').value);if(!parsed||typeof parsed!=='object'||Array.isArray(parsed))throw Error('Данные должны быть JSON-объектом.');customData=parsed;render();}catch(error){$('data-error').textContent=error.message;$('data').setAttribute('aria-invalid','true');}});
  $('reset-data').addEventListener('click',()=>{delete drafts[current+'/'+$('variant').value];if(current==='focus')focusDraft=null;customData={};render();});
  $('copy-code').addEventListener('click',async()=>{try{await navigator.clipboard.writeText($('usage-code').textContent);$('render-status').textContent='Пример скопирован.';}catch{const range=document.createRange();range.selectNodeContents($('usage-code'));const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);$('render-status').textContent='Код выделен — скопируйте его.';}});
  $('download-config').addEventListener('click',()=>{const url=URL.createObjectURL(new Blob([JSON.stringify(controller.getState(),null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='kanon-'+current+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
  ['action','focus-action','page','change','submit'].forEach(type=>$('mount').addEventListener('deck:'+type,event=>{queueMicrotask(()=>{remember();customData=controller.getState().data;if(document.activeElement!==$('data'))$('data').value=JSON.stringify(customData,null,2);updateCode();$('render-status').textContent='Событие компонента: '+type+(event.detail.action?' · '+event.detail.action:'');});}));
  if(window.matchMedia('(max-width:700px)').matches)$('mode').value='component';
  const [initial,variant]=location.hash.slice(1).split('/');choose(definitions[initial]?initial:'testimonials',variant);
})();

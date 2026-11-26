(function(){
  'use strict';
  const defaults={
    title:'За продукт говорят люди.',
    description:'Короткие истории о том, что меняется в работе.',
    eyebrow:'Опыт клиентов',
    cta:null,
    metric:null,
    items:[
      {name:'Первый клиент',role:'Команда продукта',quote:'Теперь весь путь виден в одном месте. Обсуждения стали короче, а решения — понятнее.',avatar:''},
      {name:'Второй клиент',role:'Руководитель проекта',quote:'Мы перестали собирать контекст по разным инструментам и сосредоточились на результате.',avatar:''}
    ]
  };
  DeckCanon.register('testimonials',{
    defaults,variants:['slide','wall','quote'],
    variantDefaults:{quote:{items:[defaults.items[0]]},wall:{items:[...defaults.items,
      {name:'Третий клиент',role:'Дизайн',quote:'Нужные детали всегда рядом. Легче видеть общую картину и следующий шаг.',avatar:''},
      {name:'Четвёртый клиент',role:'Разработка',quote:'Один понятный процесс вместо набора отдельных договорённостей.',avatar:''},
      {name:'Пятый клиент',role:'Операции',quote:'Меньше ручной работы. Больше времени на задачи, которые двигают команду вперёд.',avatar:''},
      {name:'Шестой клиент',role:'Исследования',quote:'Результаты исследований стали частью ежедневной работы команды.',avatar:''}
    ]}},
    render(ctx){
      const {root,data,variant,mode,escape:E}=ctx;
      const items=Array.isArray(data.items)?data.items:[];
      const max=variant==='wall'?8:variant==='quote'?1:2;
      if(items.length>max)throw RangeError('Для '+variant+' допустимо до '+max+' отзывов. Разделите материал на слайды или выберите wall.');
      if(String(data.title||'').length>90)throw RangeError('Заголовок отзыва: до 90 символов.');
      if(items.some(item=>String(item.quote||'').length>280))throw RangeError('Отзыв: до 280 символов; сократите цитату или разделите её.');
      if(!items.length){root.innerHTML='<div class="deck-empty">Добавьте отзыв в data.items.</div>';return;}
      const cards=items.map((item,index)=>{
        const avatar=ctx.safeURL(item.avatar);
        const initials=String(item.name||'Автор').split(/\s+/).filter(Boolean).slice(0,2).map(word=>Array.from(word)[0]).join('');
        return '<figure class="testimonial-card"><figcaption><span class="testimonial-avatar" aria-hidden="true">'+(avatar?'<img src="'+E(avatar)+'" alt="">':E(initials))+'</span><span><strong>'+E(item.name||'Автор')+'</strong>'+(item.role?'<span class="testimonial-role">'+E(item.role)+'</span>':'')+'</span></figcaption><blockquote>'+E(item.quote)+'</blockquote></figure>';
      }).join('');
      const cta=data.cta&&data.cta.label?'<button class="testimonial-cta" type="button">'+E(data.cta.label)+'<span aria-hidden="true">↗</span></button>':'';
      const metric=data.metric&&data.metric.value?'<div class="testimonial-metric"><strong>'+E(data.metric.value)+'</strong><span>'+E(data.metric.label||'')+'</span></div>':'';
      root.innerHTML='<section class="testimonials-stage"><div class="testimonials-plane"><div class="testimonials-lead">'+(data.eyebrow?'<span class="testimonial-eyebrow">'+E(data.eyebrow)+'</span>':'')+'<h2>'+E(data.title)+'</h2>'+(data.description?'<p class="testimonials-description">'+E(data.description)+'</p>':'')+cta+metric+'</div><div class="testimonials-cards">'+cards+'</div></div></section>';
      root.querySelector('.testimonial-cta')?.addEventListener('click',()=>ctx.emit('action',{component:'testimonials',action:data.cta.action||'cta'}));
      root.querySelectorAll('img').forEach(img=>img.addEventListener('error',()=>{img.parentElement.textContent=initialsFor(img.closest('figure').querySelector('strong').textContent);}));
      function initialsFor(value){return value.split(/\s+/).slice(0,2).map(x=>Array.from(x)[0]).join('');}
    }
  });
})();

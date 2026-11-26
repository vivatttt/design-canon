(function(global){
  'use strict';
  const source = document.currentScript.src;
  const base = new URL('../../', source);
  const registry = new Map();
  const themeKeys = ['scene','ink','muted','accent','on-accent','surface','line','font','display-font','radius','on-image','image-muted'];
  const presets = {
    neutral:{scene:'#f3f3f1',ink:'#1b1b19',muted:'#63655f',accent:'#30352b','on-accent':'#ffffff',surface:'#ffffff',line:'#d8dbd3'},
    forest:{scene:'#eff3e9',ink:'#1c2921',muted:'#526451',accent:'#d4e8a5','on-accent':'#25321e',surface:'#ffffff',line:'#cad5c0'},
    dark:{scene:'#141715',ink:'#f3f5f0',muted:'#b0b9ad',accent:'#d4e8a5','on-accent':'#26311f',surface:'#252b26',line:'#495448'},
    violet:{scene:'#f1eff8',ink:'#302441',muted:'#655477',accent:'#72518e','on-accent':'#ffffff',surface:'#ffffff',line:'#d8cde4'}
  };
  function escape(value){ return String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
  function clone(value){ return value===undefined?undefined:JSON.parse(JSON.stringify(value)); }
  function merge(a,b){
    if(!b||typeof b!=='object'||Array.isArray(b))return b===undefined?clone(a):clone(b);
    const out=Object.assign({},a||{});
    for(const [key,value] of Object.entries(b)){
      if(['__proto__','constructor','prototype'].includes(key))continue;
      out[key]=value&&typeof value==='object'&&!Array.isArray(value)?merge(out[key],value):clone(value);
    }
    return out;
  }
  function safeURL(value){
    if(!value)return '';
    try { const url=new URL(String(value),base);return ['http:','https:','file:','data:'].includes(url.protocol)&&(!url.protocol.startsWith('data')||/^data:image\/(png|jpeg|webp|gif);/i.test(value))?url.href:''; } catch {return '';}
  }
  function theme(root,values){
    if(typeof values==='string')values=presets[values]||presets.neutral;
    for(const [key,value] of Object.entries(values||{})){
      if(!themeKeys.includes(key))continue;
      const text=String(value);
      const property=key.includes('font')?'font-family':key==='radius'?'border-radius':'color';
      if(!/url\s*\(|[;{}]/i.test(text)&&CSS.supports(property,text))root.style.setProperty('--deck-'+key,text);
    }
  }
  function register(id,definition){
    if(registry.has(id))throw Error('Component already registered: '+id);
    if(!definition||typeof definition.render!=='function')throw TypeError('Component requires render');
    registry.set(id,definition);
  }
  function mount(container,options){
    if(!(container instanceof Element))throw TypeError('mount requires a DOM element');
    const definition=registry.get(options.component);
    if(!definition)throw Error('Unknown component: '+options.component);
    let overrides=clone(options.data||{});
    let state={...options};
    let cleanup;
    const root=document.createElement('div');
    root.className='deck-root';root.dataset.component=state.component;
    container.replaceChildren(root);
    function draw(){
      if(cleanup)cleanup();cleanup=undefined;
      root.replaceChildren();root.dataset.mode=state.mode||'component';
      const choices=definition.variants||[];
      const variant=choices.includes(state.variant)?state.variant:choices[0]||'default';
      root.dataset.variant=variant;
      state.variant=variant;
      state.data=merge(merge(definition.defaults||{},(definition.variantDefaults||{})[variant]||{}),overrides);
      if(state.theme)theme(root,state.theme);
      const result=definition.render({root,data:clone(state.data),variant,mode:root.dataset.mode,escape,asset:p=>new URL(p,base).href,safeURL,
        emit:(type,detail)=>root.dispatchEvent(new CustomEvent('deck:'+type,{bubbles:true,detail})),
        setData:patch=>{overrides=merge(overrides,patch);state.data=merge(state.data,patch);},
        update:patch=>controller.update({data:patch})});
      if(typeof result==='function')cleanup=result;
    }
    const controller={
      root,
      update(patch={}){overrides=patch.replaceData?clone(patch.data||{}):merge(overrides,patch.data);state={...state,...patch};draw();return controller;},
      setTheme(values){state.theme=typeof values==='string'?{...presets[values]}:merge(typeof state.theme==='string'?presets[state.theme]:state.theme,values);theme(root,state.theme);return controller;},
      getState(){return clone(state);},
      destroy(){if(cleanup)cleanup();root.remove();}
    };
    draw();return controller;
  }
  global.DeckCanon={register,mount,escape,safeURL,presets,themeKeys,list:()=>[...registry].map(([id,v])=>({id,variants:v.variants||[],defaults:clone(v.defaults||{}),variantDefaults:clone(v.variantDefaults||{})}))};
})(window);

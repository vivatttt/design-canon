/* Requires Playwright and an installed Chrome. No runtime downloads. */
const fs=require('node:fs');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
async function main(){
 const [configFile,outputFile,...flags]=process.argv.slice(2);
 if(!configFile||!outputFile)throw Error('Usage: node scripts/render-component.cjs config.json output.png [--width 1280] [--scale 1] [--browser /path/to/chrome]');
 function option(key,fallback){const i=flags.indexOf(key);return i>=0?flags[i+1]:fallback;}
 const config=JSON.parse(fs.readFileSync(configFile,'utf8'));
 const width=Number(option('--width',config.component==='focus'&&config.mode==='component'?402:1280));
 const scale=Number(option('--scale',1));
 if(!Number.isFinite(width)||width<320||width>4096||!Number.isFinite(scale)||scale<1||scale>3)throw Error('Width: 320…4096; scale: 1…3.');
 let chromium;try{({chromium}=require('playwright'));}catch{throw Error('Playwright не найден. Используйте Node runtime с установленным playwright (или NODE_PATH к его node_modules).');}
 const executablePath=option('--browser',null);
 const browser=await chromium.launch({headless:true,...(executablePath?{executablePath}:{channel:'chrome'})});
 try{
  const page=await browser.newPage({viewport:{width,height:Math.round(width*9/16)},deviceScaleFactor:scale});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(pathToFileURL(path.resolve(__dirname,'../render.html')).href);
  await page.evaluate(config=>window.renderComponent(config),config);
  await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(image=>image.decode()));});
  const dimensions=await page.locator('.deck-root').evaluate(root=>({width:root.offsetWidth,height:root.offsetHeight,overflow:root.scrollWidth>root.clientWidth+1}));
  if(errors.length||dimensions.overflow)throw Error('Render failed: '+(errors.join('; ')||'horizontal overflow'));
  await page.locator('.deck-root').screenshot({path:path.resolve(outputFile),omitBackground:true});
  console.log(JSON.stringify({output:path.resolve(outputFile),...dimensions}));
 }finally{await browser.close();}
}
main().catch(error=>{console.error(error.message);process.exitCode=1;});

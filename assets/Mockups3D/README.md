# Mockups3D — объёмные мокапы устройств

Четыре автономных HTML-сцены на WebGL (движок HorizonX на three.js): телефон, телефон в руке, ноутбук, планшет. В каждой можно **подменить изображение экрана, цвет корпуса, позу, свет и фон** — параметрами URL, вызовами из консоли или скриптом рендера в PNG. Модели и нейтральные экраны-заглушки встроены в файлы; снаружи загружается только three.js r180 с cdn.jsdelivr.net.

## Файлы

- `phone.html` — iPhone 17 Pro Max, одиночный, экран 1320 × 2868 (портрет).
- `hand.html` — тот же телефон в руке; три хвата (`Grip`, `Low`, `Scroll`), цвет кожи настраивается.
- `laptop.html` — MacBook Pro 16″, экран 3456 × 2234; угол раскрытия крышки настраивается.
- `tablet.html` — iPad Pro 13″, экран 2752 × 2064; альбомная и портретная ориентация.
- `render-mockup.mjs` — рендер PNG из командной строки (Node 18+, Playwright с Chromium).
- `previews/` — стилы для карточек компонентов (два цветовых варианта на устройство).

## Три способа задать параметры

**1. URL.** Любой ключ конфига — параметром: `phone.html?frameColor=%23dcdcdf&pose=hero&bg=linear-gradient(180deg,%232c2c2a,%230f0f0e)`. Особые ключи окна: `bg` (фон: цвет, градиент или `transparent`), `w` и `h` (размер окна в px), `radius` (скругление окна).

**2. Из страницы.** После загрузки доступен `window.DeckMockup`:

```js
await DeckMockup.setScreen('data:image/png;base64,…');       // или URL с CORS, или mp4/webm
await DeckMockup.set({ frameColor: '#dcdcdf', backColor: '#e9e9ec', pose: 'hero' });
DeckMockup.setBackground('linear-gradient(180deg,#2c2c2a,#0f0f0e)');
const png = await DeckMockup.renderPNG(2400, 3000, { backdrop: false }); // data:URL, прозрачный фон
DeckMockup.downloadPNG(2400, 3000, { backdrop: true, name: 'phone.png' });
```

Клавиша **E** в открытой сцене скачивает PNG с фоном в двойном размере окна, **Shift + E** — прозрачный PNG (устройство и его тень). Сцену можно встроить через `<iframe>` и управлять ею `postMessage({ type: 'deck-mockup', config: {…}, background: '…', size: [w, h] })`.

**3. Скрипт.** Без открытого браузера, с точным размером кадра:

```
node render-mockup.mjs phone.html  --screen shot.png --out phone.png --size 1600x2000
node render-mockup.mjs laptop.html --screen app.png --bg "#f3f3f1" --set frameColor=#d9d9dc --set open=0.8 --out laptop.png --size 2400x1500
node render-mockup.mjs hand.html   --screen shot.png --transparent --set handPose=Scroll --out hand.png --size 1800x2400
node render-mockup.mjs tablet.html --screen shot-portrait.png --set subjectVariant=portrait --out tablet.png --size 1600x2000
```

`--set key=value` принимает любой ключ конфига; `--bg` — фон; `--transparent` — прозрачный PNG; `--three <папка>` — локальная сборка three.js r180, если нет доступа к jsDelivr. Скрипт сам поднимает локальный сервер, поэтому экран можно передавать файлом.

## Ключи конфига

| Группа | Ключи | Значения и смысл |
| --- | --- | --- |
| Экран | `screen`, `screenFit`, `screenScroll`, `screenFill`, `screenBrightness`, `glare`, `glint` | изображение (data:URL, URL с CORS, mp4/webm); `cover` или `contain`; позиция кадрирования 0–1; цвет полей при `contain`; яркость; блик стекла и его полоса (0 — выключено) |
| Корпус | `frameColor`, `frameFinish`, `backColor`, `backFinish`, `island` | цвет рамки и задней панели; отделка рамки `titanium`, `polished`, `matte`; Dynamic Island у телефона |
| Поза | `pose`, `rotateX/Y/Z`, `zoom`, `fov`, `offsetX/Y` | телефон: `standing`, `leaning`, `hero`, `front`, `angled`, `flat`, `side`, `back`; поворот в градусах поверх позы; масштаб; фокусное; сдвиг в кадре |
| Ноутбук, планшет | `poseAngles`, `open`, `subjectVariant` | угол объекта `[x, y, z]`; раскрытие крышки 0–1; ориентация планшета `landscape` / `portrait` |
| Рука | `handPose`, `handColor` | хват `Grip`, `Low`, `Scroll`; цвет кожи (на рендере выходит темнее указанного — берите светлее) |
| Свет | `environment`, `keyAzimuth`, `keyElevation`, `keyIntensity`, `keySoftness`, `keyColor`, `fillIntensity`, `rimIntensity`, `rimColor`, `envIntensity`, `colorBounce`, `bounceColor`, `exposure` | окружение `studio`, `sky`, `sunset`, `dusk`, `noir`, `desert`; ключевой, заполняющий и контровой свет; отражённый от фона цвет |
| Тень | `shadowOpacity`, `shadowSoftness`, `shadowDistance`, `shadowSurface`, `floorReflection` | плотность, мягкость, вынос тени; поверхность `floor` / `wall`; отражение в полу |
| Движение | `motion`, `motionSpeed`, `motionAmount`, `interactive` | `still`, `float`, `sway`, `turntable`, `orbit`, `spin`, `flip`, `tilt`, `pendulum`, `bounce`, `push` — только для живых встраиваний и видео; перетаскивание мышью |
| Окно | `bg`, `w`, `h`, `radius` | фон сцены, размер и скругление окна (не ключи движка — параметры страницы) |

## Как это связано с системой

- `bg` — это `сцена` слайда. Чтобы устройство «стояло» на слайде, фон сцены в мокапе делается таким же, как фон слайда, а `bounceColor` — цветом сцены: тогда корпус подсвечен тем же цветом, что и слайд. Прозрачный PNG кладётся прямо на слайд, и тень падает на сцену.
- Приём «обои = сцена» работает и здесь: фон скриншота в цвет сцены — и в кадре остаются только элементы интерфейса и силуэт устройства.
- Цвет корпуса — под сцену: тёмный на тёмной, светлый на светлой; яркий — только при совпадении с `акцентом`.
- Свет нейтральный: `keyColor` и `rimColor` около белого, `environment: studio`. Тёплые пресеты (`sunset`, `desert`) — только если сцена тёплая.
- Один объёмный мокап на слайд. Для композиций из двух устройств (A13) используются плоские рамки из группы `Devices`.
- Поза и ракурс — сознательный выбор по архетипу: `front`/`standing` для крупного плана, `hero`/`leaning` для обложек и разделителей, рука — для A08.

## Ограничения

- three.js грузится с cdn.jsdelivr.net: нужен доступ в интернет либо `--three` с локальной сборкой r180.
- Скриншот по URL должен отдавать заголовки CORS; надёжнее data:URL или файл через скрипт.
- Портретному планшету нужен портретный скриншот (2064 × 2752); альбомный будет обрезан.
- Рендер в безголовом Chromium идёт программно (SwiftShader): качество чуть ниже, чем на видеокарте, но стабильное.

## Происхождение

Сцены собраны в HorizonX. 3D-модели: «Phone 17 Pro Max» (Ranguel, CC BY 4.0, логотип удалён), «MacBook Pro M3 16-inch 2024» (jackbaeten, CC BY 4.0, риг William Laverty, MIT), «iPad Pro 13in silver M4» (Polyman_3D, CC BY 4.0), рука HorizonX из свободной риггованной модели. По условиям CC BY в публичных материалах указывайте авторов моделей. Демонстрационные экраны исходных файлов заменены нейтральными заглушками; логика движка не менялась — добавлен только слой параметров и экспорта.

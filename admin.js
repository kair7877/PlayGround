/* MUSLIM SHOP preview admin */
(()=>{
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const LS={get:k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}},set:(k,v)=>localStorage.setItem(k,JSON.stringify(v))};
  let catalog=null,session=LS.get('ms_gh'),dirty=false,editId=null;

  function route(){
    if(location.hash.startsWith('#/admin')){showAdmin();document.querySelector('main')?.remove?.();document.querySelector('.topbar')?.remove?.();document.querySelector('.header')?.remove?.();document.querySelector('.whatsapp')?.remove?.();document.getElementById('toast')?.remove?.();}
  }
  async function loadCatalog(){if(catalog)return catalog;catalog=await(await fetch('catalog.json',{cache:'no-cache'})).json();return catalog}
  function shell(){
    if(document.getElementById('admApp'))return;
    document.body.innerHTML=`<main id="admApp" class="adm-app"><header class="adm-header"><div><b>MUSLIM SHOP</b><span>Администрирование preview</span></div><button id="admExit" class="adm-btn">На сайт</button></header><div id="admContent"></div></main>`;
  }
  async function showAdmin(){shell();await loadCatalog();if(session?.t&&session?.o&&session?.r)renderEditor();else renderLogin()}

  function renderLogin(){
    const d=location.hostname.endsWith('.github.io')?[location.hostname.split('.')[0],location.pathname.replace(/^\/(.+?)\/.*$/,'$1').replace(/^\/$/,'')]:['kair8944-ai','kair8944-ai.github.io'];
    document.getElementById('admContent').innerHTML=`<section class="adm-login"><h1>Вход администратора</h1><p>Токен используется только в этой вкладке и не отправляется кроме GitHub API.</p><form id="admLogin"><label>Owner<input name="o" value="${esc(d[0])}" required></label><label>Repository<input name="r" value="${esc(d[1])}" required></label><label>Branch<input name="b" value="main" required></label><label>Personal access token<input name="t" type="password" placeholder="github_pat_..." required></label><button class="adm-btn primary">Войти</button></form></section>`;
    document.getElementById('admLogin').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);session={o:f.get('o').trim(),r:f.get('r').trim(),b:f.get('b').trim(),t:f.get('t').trim()};LS.set('ms_gh',session);renderEditor()};
  }

  function renderEditor(){
    document.getElementById('admContent').innerHTML=`<section class="adm-tools"><button id="admNew" class="adm-btn primary">+ Товар</button><button id="admCat" class="adm-btn">Категории</button><button id="admPublish" class="adm-btn gold">Опубликовать на GitHub</button><button id="admLogout" class="adm-btn">Выйти</button><span id="admStatus"></span></section><div class="adm-list" id="admList"></div>`;
    document.getElementById('admNew').onclick=()=>openProduct(null);
    document.getElementById('admCat').onclick=renderCategories;
    document.getElementById('admPublish').onclick=publish;
    document.getElementById('admLogout').onclick=()=>{localStorage.removeItem('ms_gh');session=null;renderLogin()};
    renderProducts();
  }
  function renderProducts(){
    document.getElementById('admList').innerHTML=catalog.products.map(p=>`<article class="adm-card"><button class="adm-edit" data-id="${esc(p.id)}"><img src="${esc(p.images?.[0]?('/'+p.images[0].replace(/^\/?/,'')): '')}" alt=""><div><b>${esc(p.titleRu)}</b><small>${esc(p.categoryId||'без категории')} · ${Number(p.price)||0} ₸</small></div></button><button class="adm-delete" data-delete="${esc(p.id)}" title="Удалить">×</button></article>`).join('')||'<p>Товаров нет</p>';
    document.querySelectorAll('.adm-edit').forEach(b=>b.onclick=()=>openProduct(b.dataset.id));
    document.querySelectorAll('[data-delete]').forEach(b=>b.onclick=()=>{if(confirm('Удалить товар?')){catalog.products=catalog.products.filter(p=>p.id!==b.dataset.delete);dirty=true;renderProducts();status('Изменения сохранены локально')}});
  }

  function openProduct(id){
    const p=id?catalog.products.find(x=>x.id===id):{id:'',titleRu:'',titleKz:'',categoryId:'',price:'',oldPrice:'',images:[],popular:false,isNew:false,descriptionRu:''};editId=id;
    document.getElementById('admList').innerHTML=`<form id="admForm" class="adm-form"><h2>${id?'Редактирование товара':'Новый товар'}</h2><label>ID<input name="id" value="${esc(p.id)}" ${id?'readonly':''} required></label><label>Название RU<input name="titleRu" value="${esc(p.titleRu)}" required></label><label>Название KZ<input name="titleKz" value="${esc(p.titleKz||'')}"></label><label>Категория<select name="categoryId"><option value="">Без категории</option>${catalog.categories.map(c=>`<option value="${esc(c.id)}" ${p.categoryId===c.id?'selected':''}>${esc(c.titleRu)}</option>`).join('')}</select></label><div class="adm-grid"><label>Цена<input name="price" type="number" value="${esc(p.price||'')}" required></label><label>Старая цена<input name="oldPrice" type="number" value="${esc(p.oldPrice||'')}"></label></div><label>Фото <input name="photo" type="file" accept="image/*" multiple></label><label>Описание<textarea name="descriptionRu">${esc(p.descriptionRu||'')}</textarea></label><label class="adm-check"><input type="checkbox" name="popular" ${p.popular?'checked':''}> Хит продаж</label><label class="adm-check"><input type="checkbox" name="isNew" ${p.isNew?'checked':''}> Новинка</label><div class="adm-actions"><button class="adm-btn primary">Сохранить</button><button type="button" id="admCancel" class="adm-btn">Отмена</button></div></form>`;
    document.getElementById('admCancel').onclick=renderProducts;
    document.getElementById('admForm').onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target);let images=[...(p.images||[])];const files=f.getAll('photo');for(const file of files){if(!file.size)continue;images.push(await fileToDataUrl(file))}const next={...p,id:f.get('id').trim(),titleRu:f.get('titleRu').trim(),titleKz:f.get('titleKz').trim(),categoryId:f.get('categoryId'),price:Number(f.get('price')),oldPrice:f.get('oldPrice')?Number(f.get('oldPrice')):null,images,descriptionRu:f.get('descriptionRu').trim(),popular:f.has('popular'),isNew:f.has('isNew')};if(id){catalog.products=catalog.products.map(x=>x.id===id?next:x)}else{catalog.products.unshift(next)}dirty=true;status('Изменения сохранены локально');renderProducts()};
  }

  function renderCategories(){document.getElementById('admList').innerHTML=`<form id="catForm" class="adm-form"><h2>Категории</h2>${catalog.categories.map((c,i)=>`<div class="cat-row"><input name="id_${i}" value="${esc(c.id)}" aria-label="ID"><input name="ru_${i}" value="${esc(c.titleRu)}" aria-label="Название"><label class="adm-check"><input type="checkbox" name="main_${i}" ${c.main?'checked':''}> Главная</label></div>`).join('')}<div class="adm-actions"><button class="adm-btn primary">Сохранить</button><button type="button" id="catCancel" class="adm-btn">Отмена</button></div></form>`;document.getElementById('catCancel').onclick=renderProducts;document.getElementById('catForm').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);catalog.categories=catalog.categories.map((c,i)=>({...c,id:f.get(`id_${i}`).trim(),titleRu:f.get(`ru_${i}`).trim(),main:f.has(`main_${i}`)}));dirty=true;status('Категории сохранены локально');renderProducts()}}

  const fileToDataUrl=file=>new Promise((resolve,reject)=>{const r=new FileReader;r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(file)});
  function status(s){const e=document.getElementById('admStatus');if(e)e.textContent=s}

  async function gh(method,path,body){const r=await fetch(`https://api.github.com/repos/${encodeURIComponent(session.o)}/${encodeURIComponent(session.r)}/contents/${path.replace(/^\/?/,'')}?ref=${encodeURIComponent(session.b)}`,{headers:{Authorization:`Bearer ${session.t}`,Accept:'application/vnd.github+json','X-GitHub-Version':'2022-11-28'}});if(!r.ok)throw new Error(`GitHub: ${r.status} ${await r.text()}`);const j=await r.json();return j}
  async function publish(){if(!session?.t)return renderLogin();const btn=document.getElementById('admPublish');btn.disabled=true;status('Подготовка публикации…');try{
    const catalogCopy=JSON.parse(JSON.stringify(catalog));catalogCopy.updated=new Date().toISOString();const todo=[];
    for(const p of catalogCopy.products||[])for(let i=0;i<(p.images||[]).length;i++){const s=p.images[i];if(typeof s==='string'&&s.startsWith('data:image/')){const mime=s.slice(5,s.indexOf(';'));const ext=mime.includes('png')?'png':mime.includes('webp')?'webp':'jpg';const name=`img/prod-${p.id}-${Date.now()}-${i}.${ext}`;todo.push({path:name,content:s.split(',')[1],mode:'base64'});p.images[i]=name}}
    const base=await gh('GET','catalog.json');todo.push({path:'catalog.json',content:btoa(unescape(encodeURIComponent(JSON.stringify(catalogCopy)))),mode:'base64'});
    for(const item of todo){const params={method:'PUT',headers:{Authorization:`Bearer ${session.t}`,Accept:'application/vnd.github+json','X-GitHub-Version':'2022-11-28','Content-Type':'application/json'},body:JSON.stringify({message:`Admin: update ${item.path}`,content:item.content,branch:session.b,sha:item.path==='catalog.json'?base.sha:undefined})};const res=await fetch(`https://api.github.com/repos/${encodeURIComponent(session.o)}/${encodeURIComponent(session.r)}/contents/${item.path}`,params);if(!res.ok)throw new Error(`GitHub ${res.status}: ${await res.text()}`)}
    catalog=catalogCopy;dirty=false;status('Опубликовано на GitHub');}catch(e){status(e.message)}finally{btn.disabled=false}}

  window.addEventListener('hashchange',route);document.getElementById('admExit')?.addEventListener('click',()=>{location.hash='';location.reload()});route();
})();
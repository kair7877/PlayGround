const WA='77781754241';
let catalog={categories:[],products:[]};
let activeCategory='all'; let favoriteOnly=false; let cart=[];
const grid=document.getElementById('productGrid');
const categoryGrid=document.getElementById('categoryGrid');
const filters=document.getElementById('filters');
const money=n=>new Intl.NumberFormat('ru-KZ').format(Number(n)||0)+' ₸';
const imageFor=p=>p.images?.[0]?`https://muslimshop.kz/${p.images[0].replace(/^\/?/,'')}`:'https://muslimshop.kz/favicon.png';
const catName=id=>catalog.categories.find(c=>c.id===id)?.titleRu?.replace(/^[^ ]+\s*/,'')||'Каталог';

async function init(){
  try{catalog=await (await fetch('catalog.json',{cache:'no-cache'})).json();}
  catch(e){document.body.classList.add('load-error'); return;}
  renderCategories(); renderFilters(); renderProducts();
}
function renderCategories(){
  const main=catalog.categories.filter(c=>c.main).slice(0,8);
  categoryGrid.innerHTML=main.map((c,i)=>`<button class="category-card tone-${i%4}" data-category="${c.id}"><span class="category-symbol">${c.titleRu.match(/^[^\w\s]/)?.[0]||'◆'}</span><span><b>${c.titleRu.replace(/^[^ ]+\s*/, '')}</b><small>Смотреть товары</small></span></button>`).join('');
}
function renderFilters(){
  const top=catalog.categories.filter(c=>c.main).slice(0,5);
  filters.innerHTML=`<button class="filter active" data-category="all">Все</button>`+top.map(c=>`<button class="filter" data-category="${c.id}">${c.titleRu.replace(/^[^ ]+\s*/, '')}</button>`).join('');
}
function selectedProducts(){
  let list=catalog.products;
  if(activeCategory==='all' && !favoriteOnly) list=list.filter(p=>p.popular||p.featured).length?list.filter(p=>p.popular||p.featured):list;
  else if(activeCategory!=='all') list=list.filter(p=>p.categoryId===activeCategory);
  if(favoriteOnly) list=list.filter(p=>JSON.parse(localStorage.getItem('muslimFavorites')||'[]').includes(p.id));
  const q=document.getElementById('searchInput').value.trim().toLowerCase();
  if(q) list=list.filter(p=>`${p.titleRu} ${p.titleKz||''} ${catName(p.categoryId)}`.toLowerCase().includes(q));
  return list;
}
function renderProducts(){
  const list=selectedProducts();
  document.getElementById('catalogTitle').textContent=activeCategory==='all'?(favoriteOnly?'Избранное':'Хиты продаж'):catName(activeCategory);
  if(!list.length){grid.innerHTML='<div class="empty">Ничего не найдено</div>';return}
  const fav=JSON.parse(localStorage.getItem('muslimFavorites')||'[]');
  grid.innerHTML=list.slice(0,40).map(p=>{const tag=p.popular?'Хит':p.isNew?'Новинка':p.oldPrice?'Акция':'';const image=imageFor(p);return `<article class="product-card">
    <div class="product-image">${tag?`<span class="tag">${tag}</span>`:''}<button class="favorite ${fav.includes(p.id)?'selected':''}" data-id="${p.id}" aria-label="В избранное"><svg viewBox="0 0 24 24"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z"/></svg></button><img src="${image}" alt="${p.titleRu.replaceAll('"','&quot;}')}" loading="lazy"></div>
    <div class="product-info"><p class="product-category">${catName(p.categoryId)}</p><h3>${p.titleRu}</h3><div class="product-bottom"><div>${p.oldPrice?`<span class="old-price">${money(p.oldPrice)}</span>`:''}<b class="price">${money(p.price)}</b></div><button class="add-btn" data-id="${p.id}" aria-label="Заказать">+</button></div></div>
  </article>`}).join('');
}

categoryGrid.addEventListener('click',e=>{const card=e.target.closest('[data-category]');if(!card)return;setCategory(card.dataset.category)});
filters.addEventListener('click',e=>{const btn=e.target.closest('[data-category]');if(!btn)return;setCategory(btn.dataset.category)});
function setCategory(id){activeCategory=id;favoriteOnly=false;document.querySelectorAll('.filter').forAll?.();document.querySelectorAll('.filter').forEach(b=>b.classList.toggle('active',b.dataset.category===id));document.getElementById('catalog').scrollIntoView({behavior:'smooth'});renderProducts()}

document.getElementById('shopNow').onclick=()=>document.getElementById('catalog').scrollIntoView({behavior:'smooth'});
document.getElementById('allProducts').onclick=()=>{activeCategory='all';favoriteOnly=false;document.querySelectorAll('.filter').forEach(b=>b.classList.toggle('active',b.dataset.category==='all'));renderProducts();document.getElementById('catalog').scrollIntoView({behavior:'smooth'})};
document.querySelectorAll('[data-target]').forEach(b=>b.onclick=()=>document.getElementById(b.dataset.target)?.scrollIntoView({behavior:'smooth'}));

document.getElementById('searchBtn').onclick=()=>{const p=document.getElementById('searchPanel');p.classList.toggle('open');if(p.classList.contains('open'))document.getElementById('searchInput').focus()};
document.getElementById('closeSearch').onclick=()=>document.getElementById('searchPanel').classList.remove('open');
document.getElementById('searchInput').oninput=()=>renderProducts();
document.getElementById('favoriteBtn').onclick=()=>{favoriteOnly=!favoriteOnly;activeCategory='all';renderProducts();document.getElementById('catalog').scrollIntoView({behavior:'smooth'})};

grid.addEventListener('click',e=>{
  const fav=e.target.closest('.favorite');if(fav){const id=fav.dataset.id;let a=JSON.parse(localStorage.getItem('muslimFavorites')||'[]');a=a.includes(id)?a.filter(x=>x!==id):[...a,id];localStorage.setItem('muslimFavorites',JSON.stringify(a));fav.classList.toggle('selected');if(favoriteOnly)renderProducts();return}
  const add=e.target.closest('.add-btn');if(add){const p=catalog.products.find(x=>x.id===add.dataset.id);if(!p)return;const text=`Здравствуйте! Хочу заказать: ${p.titleRu} — ${money(p.price)}\nhttps://muslimshop.kz/p/${p.id}.html`;window.open(`https://wa.me/${WA}?text=${encodeURIComponent(text)}`,'_blank','noopener');}
});

document.getElementById('homeBtn').onclick=()=>scrollTo({top:0,behavior:'smooth'});
document.getElementById('cartBtn').onclick=()=>document.getElementById('catalog').scrollIntoView({behavior:'smooth'});
init();

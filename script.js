const products=[
  {name:'Omega-3 1200 mg',brand:'California Gold Nutrition',category:'Витамины',price:'9 490 ₸',old:'10 900 ₸',tag:'Хит',image:'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&w=700&q=85'},
  {name:'Vitamin C 1000 mg',brand:'NOW Foods',category:'Витамины',price:'7 290 ₸',old:'',tag:'Новинка',image:'https://images.unsplash.com/photo-1577401239170-897942555fb3?auto=format&fit=crop&w=700&q=85'},
  {name:'Мёд натуральный 500 г',brand:'Tumar',category:'Мёд',price:'4 890 ₸',old:'5 500 ₸',tag:'-11%',image:'https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&w=700&q=85'},
  {name:'Magnesium Glycinate',brand:'Nutricost',category:'БАДы',price:'8 790 ₸',old:'',tag:'',image:'https://images.unsplash.com/photo-1550572017-edd951aa8f72?auto=format&fit=crop&w=700&q=85'},
  {name:'Vitamin D3 5000 IU',brand:'California Gold Nutrition',category:'Витамины',price:'6 490 ₸',old:'7 200 ₸',tag:'Хит',image:'https://images.unsplash.com/photo-1626716493137-b67fe9501e2c?auto=format&fit=crop&w=700&q=85'},
  {name:'Пчелиная пыльца',brand:'Apitour',category:'Мёд',price:'5 790 ₸',old:'',tag:'Натурально',image:'https://images.unsplash.com/photo-1471943033338-a7cb9f6c3d82?auto=format&fit=crop&w=700&q=85'},
  {name:'Zinc 50 mg',brand:'NOW Foods',category:'БАДы',price:'5 990 ₸',old:'',tag:'',image:'https://images.unsplash.com/photo-1550572017-edd951aa8f72?auto=format&fit=crop&w=700&q=85'},
  {name:'Коллаген с витамином C',brand:'Sports Research',category:'Красота',price:'12 490 ₸',old:'14 000 ₸',tag:'Хит',image:'https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?auto=format&fit=crop&w=700&q=85'}
];

const grid=document.getElementById('productGrid');
const count=document.getElementById('cartCount');
const toast=document.getElementById('toast');
let cart=0;

function render(filter='all'){
  const shown=filter==='all'?products:products.filter(p=>p.category===filter);
  grid.innerHTML=shown.map(p=>`<article class="product-card">
    <div class="product-image">
      ${p.tag?`<span class="tag">${p.tag}</span>`:''}
      <button class="favorite" aria-label="В избранное"><svg viewBox="0 0 24 24"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z"/></svg></button>
      <img src="${p.image}" alt="${p.name}" loading="lazy">
    </div>
    <div class="product-info">
      <div class="product-meta"><div><h3 class="product-name">${p.name}</h3><div class="product-brand">${p.brand}</div></div><div><div class="price">${p.price}</div>${p.old?`<div class="old-price">${p.old}</div>`:''}</div></div>
      <button class="add-btn">В корзину</button>
    </div>
  </article>`).join('');
}

render();

document.querySelectorAll('.filter').forEach(btn=>btn.addEventListener('click',()=>{
  document.querySelectorAll('.filter').forEach(b=>b.classList.remove('active'));
  btn.classList.add('active');
  render(btn.dataset.filter);
}));

document.getElementById('categoryGrid').addEventListener('click',e=>{
  const card=e.target.closest('.category-card');
  if(!card)return;
  const category=card.dataset.category;
  document.querySelectorAll('.filter').forEach(b=>b.classList.toggle('active',b.dataset.filter===category));
  render(['Витамины','БАДы','Мёд','Красота'].includes(category)?category:'all');
  document.getElementById('catalog').scrollIntoView({behavior:'smooth'});
});

document.getElementById('shopNow').addEventListener('click',()=>document.getElementById('catalog').scrollIntoView({behavior:'smooth'}));

grid.addEventListener('click',e=>{
  const favorite=e.target.closest('.favorite');
  if(favorite){favorite.classList.toggle('selected');return}
  const add=e.target.closest('.add-btn');
  if(add){cart++;count.textContent=cart;toast.classList.add('show');setTimeout(()=>toast.classList.remove('show'),1800)}
});

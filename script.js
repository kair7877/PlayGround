const products=[
  {name:'Худи Relaxed',brand:'NOMA',category:'Одежда',price:'4 890 ₽',old:'6 200 ₽',tag:'Хит',image:'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=700&q=85'},
  {name:'Кроссовки Runner',brand:'Balance',category:'Обувь',price:'8 990 ₽',old:'10 500 ₽',tag:'-15%',image:'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=700&q=85'},
  {name:'Сумка Mini Bag',brand:'VERA',category:'Аксессуары',price:'5 490 ₽',old:'',tag:'Новинка',image:'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=700&q=85'},
  {name:'Пальто Wool',brand:'STUDIO 19',category:'Одежда',price:'12 900 ₽',old:'',tag:'',image:'https://images.unsplash.com/photo-1539533018447-63fcce2678e3?auto=format&fit=crop&w=700&q=85'},
  {name:'Кеды Classic',brand:'NOVA',category:'Обувь',price:'6 790 ₽',old:'8 000 ₽',tag:'-10%',image:'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?auto=format&fit=crop&w=700&q=85'},
  {name:'Очки UV Protect',brand:'SOLAR',category:'Аксессуары',price:'3 290 ₽',old:'',tag:'Новинка',image:'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=700&q=85'},
  {name:'Куртка Urban',brand:'NOMA',category:'Одежда',price:'9 490 ₽',old:'11 900 ₽',tag:'Хит',image:'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=700&q=85'},
  {name:'Рюкзак Everyday',brand:'CITYPACK',category:'Аксессуары',price:'4 190 ₽',old:'',tag:'',image:'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=700&q=85'}
];

const grid=document.getElementById('productGrid');
const count=document.getElementById('cartCount');
const toast=document.getElementById('toast');
let cart=0;

function render(filter='all'){
  const shown=filter==='all'?products:products.filter(p=>p.category===filter);
  grid.innerHTML=shown.map((p,i)=>`<article class="product-card">
    <div class="product-image">
      ${p.tag?`<span class="tag">${p.tag}</span>`:''}
      <button class="favorite" aria-label="В избранное"><svg viewBox="0 0 24 24"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z"/></svg></button>
      <img src="${p.image}" alt="${p.name}" loading="lazy">
    </div>
    <div class="product-info">
      <div class="product-meta"><div><h3 class="product-name">${p.name}</h3><div class="product-brand">${p.brand}</div></div><div><div class="price">${p.price}</div>${p.old?`<div class="old-price">${p.old}</div>`:''}</div></div>
      <button class="add-btn" data-name="${p.name}">В корзину</button>
    </div>
  </article>`).join('');
}

render();

document.querySelectorAll('.filter').forEach(btn=>btn.addEventListener('click',()=>{
  document.querySelectorAll('.filter').forEach(b=>b.classList.remove('active'));btn.classList.add('active');render(btn.dataset.filter);
}));

document.getElementById('categoryGrid').addEventListener('click',e=>{
  const card=e.target.closest('.category-card');if(!card)return;
  const category=card.dataset.category;
  document.querySelectorAll('.filter').forEach(b=>b.classList.toggle('active',b.dataset.filter===category));
  render(['Одежда','Обувь','Аксессуары'].includes(category)?category:'all');
  document.getElementById('catalog').scrollIntoView({behavior:'smooth'});
});

document.getElementById('shopNow').addEventListener('click',()=>document.getElementById('catalog').scrollIntoView({behavior:'smooth'}));

grid.addEventListener('click',e=>{
  const favorite=e.target.closest('.favorite');if(favorite){favorite.classList.toggle('selected');return}
  const add=e.target.closest('.add-btn');if(add){cart++;count.textContent=cart;toast.classList.add('show');setTimeout(()=>toast.classList.remove('show'),1800)}
});

(function(){
  var pills=[].slice.call(document.querySelectorAll('.gal-pill'));
  var items=[].slice.call(document.querySelectorAll('.gal-item'));
  var count=document.getElementById('gal-count');
  function show(cat){
    var n=0;
    items.forEach(function(it){var on=cat==='Όλα'||it.getAttribute('data-cat')===cat;it.style.display=on?'':'none';if(on)n++;});
    pills.forEach(function(p){p.setAttribute('aria-pressed',p.getAttribute('data-cat')===cat?'true':'false');});
    count.textContent=n+(n===1?' έργο':' έργα')+', τα νεότερα πρώτα';
  }
  pills.forEach(function(p){p.addEventListener('click',function(){show(p.getAttribute('data-cat'));});});
  var box=document.getElementById('gal-lightbox'),big=document.getElementById('gal-big');
  if(box&&box.showModal){
    [].slice.call(document.querySelectorAll('.gal-open')).forEach(function(a){
      a.addEventListener('click',function(e){e.preventDefault();var img=a.querySelector('img');big.src=a.getAttribute('href');big.alt=img.alt;box.showModal();});
    });
    document.getElementById('gal-close').addEventListener('click',function(){box.close();});
    box.addEventListener('click',function(e){if(e.target===box)box.close();});
  }
})();

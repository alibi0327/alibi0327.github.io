document.querySelectorAll('[data-lang]').forEach(b=>b.addEventListener('click',()=>I18N.set(b.dataset.lang)));I18N.set(I18N.lang);

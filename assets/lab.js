/* Le miniature funzionano solo localmente, senza modificare alcun servizio. */
for(const control of document.querySelectorAll('.mock-control')){
  control.hidden = false;
  control.addEventListener('click', () => {
    const active = control.getAttribute('aria-pressed') !== 'true';
    control.setAttribute('aria-pressed',String(active));
    control.parentElement.classList.toggle('demo-on',active);
  });
}

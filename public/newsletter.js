(() => {
  'use strict'
  const triggers = document.querySelectorAll('[data-newsletter]')
  if (!triggers.length || !window.MB || !window.HTMLDialogElement) return
  const key = 'mb-newsletter-ate'
  const dialog = document.createElement('dialog')
  dialog.className = 'nl'
  dialog.setAttribute('aria-labelledby','nl-title')
  dialog.setAttribute('aria-describedby','nl-description')
  dialog.innerHTML = `<button class="nl-close" type="button" aria-label="Fechar">×</button>
    <p class="eyebrow">My Business · Newsletter grátis</p>
    <h2 id="nl-title">O que muda na IA e nos negócios</h2>
    <p id="nl-description">Uma seleção semanal por e-mail com notícias de tecnologia, empresas e ferramentas para testar.</p>
    <form method="post">
      <label for="nl-name">Nome</label>
      <input id="nl-name" name="name" autocomplete="name" maxlength="100" required placeholder="Seu nome">
      <label for="nl-email">E-mail</label>
      <input id="nl-email" name="email" type="email" autocomplete="email" maxlength="254" required placeholder="voce@empresa.com.br">
      <label for="nl-phone">Celular com DDD <span>(opcional)</span></label>
      <input id="nl-phone" name="mobile" type="tel" inputmode="tel" autocomplete="tel" maxlength="22" placeholder="(82) 99999-9999">
      <label class="nl-opt" hidden><input type="checkbox" name="mobile_consent">Também quero receber notícias do My Business no celular informado.</label>
      <input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
      <p class="consent" id="nl-consent">Ao aceitar, você autoriza o uso do nome e do e-mail para receber a newsletter. Cancele quando quiser. <a href="/privacidade" target="_blank" rel="noopener">Privacidade</a></p>
      <p class="nl-msg" role="alert"></p>
      <button class="btn btn-primary" type="submit" aria-describedby="nl-consent">Aceito acompanhar as notícias</button>
    </form>
    <p role="status" class="nl-ok" tabindex="-1" hidden>Inscrição recebida. Obrigado por acompanhar o My Business!</p>
    <button type="button" class="nl-dismiss">Agora não</button>`
  document.body.append(dialog)
  const form = dialog.querySelector('form')
  const { name, email, mobile, mobile_consent: opt, website } = form.elements
  const msg = dialog.querySelector('.nl-msg')
  const submit = form.querySelector('[type="submit"]')
  const dismiss = dialog.querySelector('.nl-dismiss')
  const done = dialog.querySelector('.nl-ok')
  let accepted = false
  let timer
  function snooze(days) {
    clearTimeout(timer)
    try { localStorage.setItem(key, String(Date.now()+days*86400000)) } catch {}
  }
  function open() {
    clearTimeout(timer)
    if (dialog.open) return
    dialog.showModal()
    dialog.scrollTop=0
    if (accepted) done.focus()
    else name.focus({preventScroll:true})
  }
  for (const button of triggers) {
    button.hidden=false
    button.setAttribute('aria-haspopup','dialog')
    button.addEventListener('click',open)
  }
  dialog.addEventListener('close',()=>{ if(!accepted) snooze(7) })
  dialog.querySelector('.nl-close').onclick=dismiss.onclick=()=>dialog.close()
  dialog.addEventListener('click', e=>{
    if(e.target!==dialog)return
    const r=dialog.getBoundingClientRect()
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) dialog.close()
  })
  mobile.addEventListener('input',()=>{
    const hasPhone=!!mobile.value.trim()
    opt.closest('label').hidden=!hasPhone
    opt.required=hasPhone
    if(!hasPhone)opt.checked=false
    mobile.setCustomValidity('')
  })
  for(const field of [name,email]) field.addEventListener('input',()=>field.setCustomValidity(''))
  function invalid(field,message) {
    field.setCustomValidity(message)
    field.reportValidity()
  }
  form.addEventListener('submit',async event=>{
    event.preventDefault()
    if(submit.disabled||website.value)return
    msg.textContent=''
    const contact = { name:name.value.trim(),email:email.value.trim(),source:'news-popup',consent:true }
    if(!contact.name || /[<>]/.test(contact.name))return invalid(name,'Confira seu nome.')
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(contact.email))return invalid(email,'Confira seu e-mail.')
    if(mobile.value.trim()){
      const number=mobile.value.replace(/[\s().-]/g,'')
      if(!/^(?:\+?55)?[1-9]\d9\d{8}$/.test(number))return invalid(mobile,'Informe um celular brasileiro com DDD e nove dígitos.')
      if(!opt.checked)return
      contact.mobile='+55'+number.slice(-11)
      contact.mobile_consent=true
    }
    const original=submit.textContent
    submit.disabled=true
    submit.textContent='Enviando…'
    const controller=new AbortController()
    const timeout=setTimeout(()=>controller.abort(),15000)
    try {
      const response=await MB.subscribe(contact,controller.signal)
      if(!response.ok)throw new Error('registration')
      accepted=true
      snooze(365)
      form.reset()
      form.hidden=true
      done.hidden=false
      dismiss.textContent='Voltar à leitura'
      if(dialog.open)done.focus()
    } catch {
      msg.textContent='Não foi possível confirmar a inscrição. Confira os dados e tente novamente.'
    } finally {
      clearTimeout(timeout)
      submit.disabled=false
      submit.textContent=original
    }
  })
  document.addEventListener('mb-subscribed',()=>snooze(365))
  try { if(Number(localStorage.getItem(key))>Date.now()) return } catch {}
  timer=setTimeout(()=>{
    if(document.visibilityState==='visible' && document.activeElement===document.body && !document.querySelector('dialog[open]') && !window.getSelection()?.toString()) open()
  },15000)
})()

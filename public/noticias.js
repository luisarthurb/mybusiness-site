'use strict'
for (const box of document.querySelectorAll('[data-calc]')) {
  const fields = [...box.querySelectorAll('input')]
  const result = box.querySelector('output')
  const brl = new Intl.NumberFormat('pt-BR', {style:'currency',currency:'BRL'})
  function recalculate() {
    const [a,b,grams,count] = fields.map(f=>f.valueAsNumber)
    if (fields.some(f=>!f.validity.valid || !Number.isFinite(f.valueAsNumber))) {
      result.value = 'Confira os valores informados.'
    } else if (box.dataset.calc === 'custo') {
      const delta = (b-a)*grams/1000
      result.value = Number.isFinite(delta*count) ? `Variação de ${brl.format(delta)} por prato e ${brl.format(delta*count)} no total.` : 'Confira os valores informados.'
    } else {
      result.value = b>a?'O número de clientes que voltaram não pode superar o total.':`Retorno em 30 dias de ${(b/a).toLocaleString('pt-BR',{style:'percent',maximumFractionDigits:1})}.`
    }
  }
  box.addEventListener('input',recalculate)
  recalculate()
  box.hidden=false
}

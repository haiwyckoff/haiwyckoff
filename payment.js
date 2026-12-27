(() => {
  const cfg=window.BIO
  const asset=path=>window.previewAsset?window.previewAsset(path):path
  const byId=id=>document.getElementById(id)
  const fill=(id,value)=>{byId(id).textContent=value}
  const https=value=>{
    try{return new URL(value).protocol==='https:'}catch{return false}
  }
  const report=cfg.services.find(item=>item.kind==='report')
  const payment=cfg.payment
  byId('logo').src=asset(cfg.logo)
  fill('brand',cfg.name)
  document.title='Thanh toán dịch vụ | '+cfg.name
  for(const [key,label] of Object.entries({terms:'Chính sách dịch vụ',privacy:'Chính sách bảo mật',refund:'Chính sách hoàn tiền'})){
    const href=cfg.policies?.[key]
    if(!https(href))continue
    const a=document.createElement('a')
    a.href=href;a.target='_blank';a.rel='noopener noreferrer';a.textContent=label
    byId('pay-policies').append(a)
    byId('pay-policies').hidden=false
  }
  if(!payment?.enabled||!report||report.visible===false||report.accepting===false){
    byId('paused').hidden=false
    return
  }

  const price=Number(report.price)
  const priced=Number.isSafeInteger(price)&&price>0
  const total=priced?price.toLocaleString('vi-VN')+' VNĐ':'Đang cập nhật'
  const bankReady=priced&&[payment.bank,payment.account,payment.holder].every(s=>String(s??'').trim())
  const prefix=payment.prefix.trim()||'HWBC'
  const support=payment.zalo||cfg.zalo
  const supportReady=Boolean(bankReady&&https(support))
  byId('greeting').hidden=false
  byId('payment').hidden=false
  fill('product',report.title)
  fill('duration',report.duration)
  fill('total',total)
  byId('zalo-logo').src=asset('assets/zalo.svg')

  function notify(text){
    fill('pending-text',text)
    byId('pending').hidden=false
  }
  if(!bankReady){
    notify('Thông tin ngân hàng đang được cập nhật. Bạn vui lòng chờ đến khi có đầy đủ thông tin trước khi chuyển khoản.')
  }else{
    byId('bank-details').hidden=false
    for(const key of ['bank','holder','account'])fill(key,payment[key])
    fill('amount',total)
    if(payment.qrFixed&&Number(payment.qrPrice)!==price){
      if(payment.qr)notify('Mã VietQR đang được cập nhật. Bạn có thể chuyển khoản theo thông tin bên dưới.')
    }else if(payment.qr){
      const qr=byId('qr'),download=byId('qr-download')
      const path=asset(payment.qr)
      const ext=(/^data:image\/(png|jpeg|webp);/i.exec(path)?.[1]||/\.(png|jpe?g|webp)$/i.exec(path)?.[1]||'png')
      download.download='VietQR.'+ext
      download.href=path
      qr.onerror=()=>{
        byId('qr-area').hidden=true
        download.removeAttribute('href')
        notify('Không tải được mã VietQR. Bạn có thể chuyển khoản theo thông tin bên dưới.')
      }
      byId('qr-area').hidden=false
      qr.src=path
    }
  }
  if(supportReady){
    const chat=byId('confirm-zalo')
    chat.href=support
    chat.removeAttribute('aria-disabled')
  }
  byId('support-status').hidden=https(support)
  const message=payment.message?.trim()
  if(message){
    fill('message',message)
    byId('message').hidden=false
  }else byId('copy-message').hidden=true

  // Generate the reference locally. The digits are never submitted or persisted.
  const digits=byId('digits')
  const values={account:String(payment.account||''),amount:String(price),memo:'',message}
  const buttons=[...document.querySelectorAll('[data-copy]')]
  const memoButton=buttons.find(button=>button.dataset.copy==='memo')
  function updateMemo(){
    digits.value=digits.value.replace(/[^0-9]/g,'').slice(0,4)
    values.memo=digits.value.length===4?prefix+' '+digits.value:''
    fill('memo',values.memo||prefix+' ••••')
    memoButton.disabled=!bankReady||!values.memo
  }
  digits.addEventListener('input',updateMemo)
  window.addEventListener('pageshow',updateMemo)
  updateMemo()

  let toastTimer
  const resets=new WeakMap()
  async function copy(button){
    const key=button.dataset.copy
    const value=values[key]
    if(!value||button.disabled)return
    try{await navigator.clipboard.writeText(value)}
    catch{
      const input=document.querySelector('#manual-copy textarea')
      input.value=value
      byId('manual-copy').showModal()
      input.focus()
      input.select()
      return
    }
    const mark=button.querySelector('use')
    mark.setAttribute('href','#check')
    clearTimeout(resets.get(button))
    resets.set(button,setTimeout(()=>mark.setAttribute('href','#copy'),2000))
    const labels={memo:'nội dung chuyển khoản',amount:'số tiền',account:'số tài khoản',message:'mẫu tin nhắn'}
    fill('toast','Đã sao chép '+labels[key])
    clearTimeout(toastTimer)
    toastTimer=setTimeout(()=>fill('toast',''),2100)
  }
  for(const button of buttons){
    if(button!==memoButton)button.disabled=!bankReady||!values[button.dataset.copy]
    button.onclick=()=>copy(button)
  }
})()

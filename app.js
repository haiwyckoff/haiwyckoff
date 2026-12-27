(() => {
 const cfg=window.BIO, $=selector=>document.querySelector(selector)
 const node=(tag,cls='',value='')=>{const e=document.createElement(tag);e.className=cls;e.textContent=value;return e}
 const img=(src,alt='')=>{const e=node('img');e.src=src;e.alt=alt;e.loading='lazy';return e}
 const icon=id=>{
   const e=document.createElementNS('http://www.w3.org/2000/svg','svg')
   e.setAttribute('class',id==='external'?'ico arrow':'ico')
   e.setAttribute('aria-hidden','true')
   const use=document.createElementNS(e.namespaceURI,'use')
   use.setAttribute('href','#'+id)
   e.append(use);return e
 }
 let track=()=>{}
 if(/^G-[A-Z0-9]{5,20}$/.test(cfg.analytics)&&location.protocol==='https:'&&window.top===window.self){
   window.dataLayer=window.dataLayer||[]
   function gtag(){window.dataLayer.push(arguments)}
   gtag('js',new Date());gtag('config',cfg.analytics)
   const js=node('script');js.async=true;js.src='https://www.googletagmanager.com/gtag/js?id='+cfg.analytics
   document.head.append(js)
   track=(id,label)=>gtag('event','bio_click',{link_id:id,link_text:label})
 }
 const notice=$('#notice')
 function show(title,description,manual=''){
   $('#notice h2').textContent=title;$('#notice p').textContent=description
   const field=$('#notice input')
   field.hidden=!manual;field.value=manual;notice.showModal()
   if(manual){field.focus();field.select()}
 }
 notice.addEventListener('click',e=>{if(e.target===notice&&e.clientX!==0&&!document.elementFromPoint(e.clientX,e.clientY)?.closest('form')){const box=notice.getBoundingClientRect();if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)notice.close()}})
 let timer
 async function copy(value,message,duration=2600){
   try{await navigator.clipboard.writeText(value)}
   catch{
     const temp=node('textarea');temp.value=value;temp.readOnly=true
     document.body.append(temp);temp.select()
     let ok=false
     try{ok=document.execCommand('copy')}catch{}
     temp.remove()
     if(!ok)return show('Sao chép','Hãy chọn và sao chép nội dung bên dưới.',value)
   }
   clearTimeout(timer);$('#toast').textContent=message
   timer=setTimeout(()=>$('#toast').textContent='',duration)
   return true
 }
 $('#share').onclick=()=>{
    const address=/^https?:$/.test(location.protocol)?location.href.split(/[?#]/)[0]:cfg.site
    track('share','Chia sẻ')
    copy(address,'Đã sao chép đường dẫn')
 }
 function link(el,url,id,title,empty='Mình đang cập nhật đường dẫn này. Bạn ghé lại sau nhé!'){
    let valid=false
    try{valid=new URL(url).protocol==='https:'}catch{}
    if(valid){
      el.href=url;el.target='_blank';el.rel='noopener noreferrer'+(id.startsWith('account')?' sponsored':'')
      el.onclick=()=>track(id,title)
    }else{
      el.role='button';el.tabIndex=0
      el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();el.click()}}
      el.onclick=()=>show(title,empty)
    }
    return el
 }
 link($('#join'),cfg.group,'community','Cộng đồng Zalo','Mình đang cập nhật lời mời tham gia nhóm Zalo. Bạn ghé lại sau nhé!')
 document.querySelectorAll('.name').forEach(e=>e.textContent=cfg.name)
 const words=cfg.name.trim().split(/\s+/)
 $('h1').replaceChildren(words.shift()+' ',node('span','',words.join(' ')))
 $('#intro').replaceChildren(...cfg.intro.trim().split(/\n+/).map(t=>node('p','',t)))
 document.querySelectorAll('.logo').forEach(e=>e.src=cfg.logo)
 if(cfg.logo!=='assets/hw.svg')$('link[rel=icon]').href=cfg.logo
 if(cfg.portrait!=='assets/portrait.webp'){
   $('#portrait').classList.add('custom');$('#portrait').alt=cfg.name
 }
 $('#portrait').src=cfg.portrait
 $('#signature').hidden=cfg.name.toLowerCase()!=='hải wyckoff'
 const channels=[
 ['zalo','Zalo cá nhân','Trao đổi trực tiếp với mình.'],
 ['youtube','YouTube','Phân tích thị trường và cổ phiếu chuyên sâu.'],
 ['facebook','Facebook','Tin tức và góc nhìn đầu tư mỗi ngày.'],
 ['tiktok','TikTok','Mỗi ngày tìm một mã cổ phiếu để mua.']]
 for(const [id,title,desc] of channels){
   const a=link(node('a','channel card'),cfg[id],id,title)
   const info=node('div');info.append(node('strong','',title),node('p','',desc))
   a.append(img('assets/'+id+'.svg'),info,icon('external'));$('#channels').append(a)
 }
 $('#featured').hidden=!cfg.posts.length
 cfg.posts.forEach(({title,image,link:url},i)=>{
   const a=link(node('a','card post'),url,'post_'+(i+1),title,'Nội dung này chưa có đường dẫn. Bạn ghé lại sau nhé!')
   a.append(img(image||'assets/post0.webp'),node('span','',title),icon('external'));$('#posts').append(a)
 })
 // A saved firm ID keeps its click history when the cards are reordered.
 const firms=cfg.firms.filter(firm=>firm.visible!==false)
 $('#accounts').hidden=!firms.length
 firms.forEach((firm,i)=>{
   const {name,shortName,image,link:url,code,showCode}=firm
   const id=firm.id??cfg.firms.indexOf(firm)
   const title=shortName||name||('Đối tác '+String(i+1).padStart(2,'0'))
   const box=node('article','firm card'),brand=node('div','firm-name'),titles=node('div')
   const logo=node('div','firm-logo')
   logo.append(image?img(image):icon('bank'))
   titles.append(node('h3','',title))
   if(name&&shortName&&name!==shortName)titles.append(node('p','',name))
   if(!name&&!shortName)titles.append(node('p','','Đang cập nhật thông tin'))
   brand.append(logo,titles)
   box.append(brand)
   if(showCode!==false&&code?.trim()){
     const ref=node('div','ref')
     const btn=node('button')
     btn.type='button'
     btn.setAttribute('aria-label','Sao chép mã '+code+' của '+title)
     const mark=icon('copy')
     btn.append(node('span','',code),mark)
     let reset
     btn.onclick=async()=>{
       if(!await copy(code,'Đã sao chép mã giới thiệu',2000))return
       track('copy_'+id,title)
       clearTimeout(reset)
       mark.firstElementChild.setAttribute('href','#check')
       btn.classList.add('copied')
       reset=setTimeout(()=>{
         mark.firstElementChild.setAttribute('href','#copy')
         btn.classList.remove('copied')
       },2000)
     }
     ref.append(node('span','','Mã giới thiệu'),btn)
     box.append(ref)
   }
   const action=link(node('a','pill open-account','Mở tài khoản'),url,'account_'+id,title,'Mình đang cập nhật đường dẫn mở tài khoản cho đối tác này.')
   action.setAttribute('aria-label','Mở tài khoản với '+title)
   action.append(icon('external'))
   box.append(action)
   $('#firms').append(box)
 })
 const support=link($('#account-zalo'),cfg.zalo,'support_zalo','Nhắn tin cho mình qua Zalo','Mình đang cập nhật đường dẫn Zalo cá nhân.')
 support.prepend(img('assets/zalo.svg'))
 // Service settings live alongside the owner's other links in data.js.
 const services=(cfg.services||[]).filter(s=>s.visible!==false)
 const report=services.find(s=>s.kind==='report')
 const course=services.find(s=>s.kind==='course')
 const payment=cfg.payment
 const amount=report?Number(report.price).toLocaleString('vi-VN')+'đ':''
 const period=report?.duration?.trim().replace(/^1\s+/,'')||'tháng'
 const validURL=value=>{try{return new URL(value).protocol==='https:'}catch{return false}}
 $('#benefits').hidden=!services.length
 $('#participation').hidden=!report&&!course

 function jumpTo(section,id,label){
   return event=>{
     track(id,label)
     if(location.href.startsWith('about:srcdoc')){
       event.preventDefault()
       $(section).scrollIntoView({block:'start'})
     }
   }
 }
 function fold(parent,id,title,emblem){
   const group=node('div','fold')
   group.id=id
   const titleBox=node('h4')
   const button=node('button','fold-trigger')
   button.type='button'
   if(emblem)button.append(icon('service-'+emblem))
   button.append(node('span','',title),icon('service-more'))
   button.id=id+'-toggle'
   button.setAttribute('aria-controls',id+'-panel')
   const panel=node('div','fold-panel')
   panel.id=id+'-panel'
   const inside=node('div','fold-inner')
   const content=node('div','fold-content')
   inside.append(content);panel.append(inside);titleBox.append(button)
   group.append(titleBox,panel);parent.append(group)
   function set(open){
     button.setAttribute('aria-expanded',String(open))
     panel.setAttribute('aria-hidden',String(!open))
     panel.toggleAttribute('inert',!open)
     group.classList.toggle('is-open',open)
   }
   set(false)
   button.onclick=()=>set(button.getAttribute('aria-expanded')!=='true')
   return {content}
 }
 function registration(s){
   const label=s.kind==='report'?'Đăng ký nhận báo cáo':'Đăng ký tham gia khóa học'
   const group=node('div','registration')
   if(s.accepting!==false&&validURL(s.form)){
     group.append(link(node('a','pill register',label),s.form,'register_'+s.id,label))
   }else{
     const btn=node('button','pill register',label)
     btn.type='button';btn.disabled=true
     group.append(btn,node('small','form-status',s.accepting===false?'Đang tạm dừng đăng ký.':'Biểu mẫu đang được cập nhật.'))
   }
   return group
 }
 function guide(s,title,steps){
   const result=fold($('#guide-list'),'guide-'+s.kind,title,s.kind)
   const ol=node('ol','steps')
   steps.forEach(([label,body])=>{
     const li=node('li')
     li.append(node('strong','',label))
     if(body)li.append(node('p','',body))
     ol.append(li)
   })
   const actions=node('div','guide-actions')
   result.content.append(ol,actions)
   return {actions}
 }
 if(report){
   const g=guide(report,'Đăng ký nhận báo cáo',[
     ['Điền thông tin','Hoàn thành biểu mẫu đăng ký nhận báo cáo với họ tên, số điện thoại Zalo và email của bạn.'],
     ['Thanh toán','Thanh toán phí dịch vụ '+amount+'/'+period+' thông qua mã QR hoặc chuyển khoản ngân hàng.'],
     ['Xác nhận qua Zalo','Sau khi thanh toán, bạn vui lòng nhắn tin cho mình qua Zalo để xác nhận thông tin.'],
     ['Nhận báo cáo','Sau khi mình kiểm tra và kích hoạt dịch vụ, báo cáo sẽ được gửi đến email bạn đã đăng ký.']
   ])
   g.actions.append(registration(report))
   if(payment.enabled&&report.accepting!==false){
     const pay=node('a','pill service-link','Hướng dẫn thanh toán')
     pay.href='thanh-toan.html'
     pay.onclick=()=>track('payment_guide','Hướng dẫn thanh toán')
     g.actions.append(pay)
   }
 }
 function courseSupport(label,guide=false){
   const help=node('a',guide?'pill service-link':'pill outline course-support')
   if(guide)help.id='service-zalo'
   help.append(img('assets/zalo.svg'),node('span','',label))
   if(!guide)help.setAttribute('aria-label',label+' qua Zalo')
   return link(help,cfg.zalo,guide?'service_zalo':'course_zalo',label,'Mình đang cập nhật đường dẫn Zalo cá nhân.')
 }
 if(course){
   const courseGuide=guide(course,'Đăng ký khóa học Wyckoff',[
     course.access==='referral'
       ?['Kiểm tra điều kiện tham gia','Nếu bạn đã mở tài khoản qua đường dẫn của mình hoặc đã chuyển mã giới thiệu về mình, bạn có thể điền biểu mẫu ngay. Nếu chưa, hãy nhắn mình qua Zalo để được hỗ trợ trước khi đăng ký.']
       :['Kiểm tra điều kiện tham gia',course.condition],
     ['Điền biểu mẫu','Chọn “Đăng ký tham gia khóa học” và điền thông tin của bạn.'],
     ['Xác nhận đăng ký','Mình sẽ đối chiếu thông tin bạn đã gửi với danh sách khách hàng.'],
     ['Nhận lịch học qua Zalo',course.schedule||'Sau khi xác nhận, mình sẽ chủ động nhắn lịch học cho bạn qua Zalo.']
   ])
   if(course.access==='referral'){
     courseGuide.actions.before(node('p','commission-note','Mình có thể nhận hoa hồng từ công ty chứng khoán khi bạn mở tài khoản hoặc chuyển mã giới thiệu về mình.'))
   }
   if(firms.length&&course.access==='referral'){
     const choose=node('a','pill service-link','Chọn công ty chứng khoán')
     choose.href='#accounts'
     choose.onclick=jumpTo('#accounts','service_accounts',choose.textContent)
     courseGuide.actions.append(choose)
   }
   courseGuide.actions.append(courseSupport('Liên hệ hỗ trợ qua Zalo',true))
 }
 const faqs=cfg.faqs.filter(item=>item.visible!==false)
 $('#faq').hidden=!faqs.length
 faqs.forEach((item,i)=>{
   const answer=item.answer.replaceAll('{tan_suat}',()=>report?.frequency||'theo lịch trên thẻ báo cáo')
     .replaceAll('{thoi_han}',()=>report?.duration||'theo thông tin đăng ký')
     .replaceAll('{gia}',()=>amount||'theo thông tin đăng ký')
   fold($('#faq-list'),'question-'+i,item.question).content.append(node('p','',answer))
 })
 for(const [key,label] of Object.entries({terms:'Chính sách dịch vụ',privacy:'Chính sách bảo mật',refund:'Chính sách hoàn tiền'})){
   if(validURL(cfg.policies[key]))$('#service-policies').append(link(node('a','',label),cfg.policies[key],'policy_'+key,label))
 }
 function productHeader(card,s){
   if(s.kind==='report'){
     const price=node('div','product-price')
     const compact=s.price%1000===0?(s.price/1000).toLocaleString('vi-VN')+'K':amount
     const value=node('strong','',compact)
     value.setAttribute('aria-label',amount)
     price.append(value,node('span','','/ '+period))
     card.append(price)
   }else if(s.kind==='course'){
     const badge=node('div','partner-label',s.access==='public'?'Công khai cho mọi người':s.access==='contact'?'Liên hệ để biết thêm thông tin':'Dành cho khách hàng đồng hành')
     badge.prepend(icon('partners'));card.append(badge)
   }
 }
 function productFooter(s){
   const bottom=node('div','service-bottom product-bottom')
   const info=node('div','product-facts')
   if(s.kind==='report'){
     for(const [symbol,text] of [['doc','Định dạng PDF'],['envelope','Nhận qua email'],['service-calendar',s.duration+' kể từ ngày kích hoạt'],['manual','Gia hạn thủ công']]){
       const line=node('div','fact',text)
       line.prepend(icon(symbol));info.append(line)
     }
   }else{
     info.append(node('strong','','Điều kiện tham gia'),node('p','',s.condition))
   }
   if(s.kind==='report'&&s.access!=='contact'){
     info.append(node('p','',s.access==='referral'?'Dành cho khách hàng đồng hành qua mã giới thiệu.':'Mọi người đều có thể đăng ký.'))
   }
   if(s.details)info.append(node('p','',s.details))
   if(s.schedule)info.append(node('p','service-schedule','Lịch tiếp theo · '+s.schedule))
   bottom.append(info,registration(s))
   if(s.kind==='report'&&s.showAction!==false&&validURL(s.link)){
     const sample=link(node('a','service-action',s.actionLabel||'Xem báo cáo mẫu'),s.link,'service_'+s.id,s.title)
     sample.prepend(icon('doc'))
     bottom.append(sample,node('small','sample-note','Bạn có thể xem báo cáo mẫu trước khi quyết định đăng ký.'))
   }
   if(s.kind==='course'&&s.showAction!==false){
     bottom.append(courseSupport(s.actionLabel||'Hỗ trợ mở tài khoản / chuyển mã'))
     if(validURL(s.link))bottom.append(link(node('a','service-action','Thông tin khóa học'),s.link,'course_more',s.title))
   }
   return bottom
 }
 function serviceItems(card,items,index){
   const points=items.filter(item=>item.trim())
   if(!points.length)return
   card.append(node('strong','service-label','Nội dung dự kiến'))
   const list=node('ul','service-items')
   list.id='service-items-'+index
   for(const item of points){
     const row=node('li')
     row.append(icon('check'),node('span','',item))
     list.append(row)
   }
   card.append(list)
   if(points.length<=3)return
   const toggle=node('button','service-toggle'),caption=node('span','','Xem thêm')
   toggle.type='button'
   toggle.setAttribute('aria-controls',list.id)
   toggle.setAttribute('aria-expanded','false')
   toggle.append(caption,icon('service-more'))
   toggle.onclick=()=>{
     const open=list.classList.toggle('expanded')
     toggle.setAttribute('aria-expanded',String(open))
     caption.textContent=open?'Thu gọn':'Xem thêm'
   }
   card.append(toggle)
 }
 function serviceFooter(service,index){
   const {id,access,kind,showAction,actionLabel,link:url,details,schedule}=service
   const footer=node('div','service-bottom')
   const accessText={contact:'Liên hệ để biết thêm thông tin',public:'Công khai cho mọi người',referral:'Dành cho khách hàng đồng hành qua mã giới thiệu'}
   const condition=access==='contact'&&cfg.zalo
     ?link(node('a','service-condition'),cfg.zalo,'enquire_'+id,service.title)
     :node('div','service-condition')
   condition.append(icon(access==='contact'?'service-chat':'service-info'),node('span','',accessText[access]))
   footer.append(condition)
   const hasButton=showAction!==false&&actionLabel?.trim()
   const extra=node('div','service-extra')
   extra.id='service-extra-'+index
   if(details)extra.append(node('p','',details))
   if(schedule)extra.append(node('p','service-schedule','Lịch tiếp theo · '+schedule))
   const inline=extra.childElementCount>0
   if(inline)footer.append(extra)
   if(!hasButton)return footer
   const target='service_'+id
   let action
   if(url){
     action=link(node('a','',actionLabel),url,target,actionLabel)
     action.append(icon('external'))
   }else if(inline){
     action=node('button','',actionLabel)
     extra.hidden=true
     action.type='button'
     action.setAttribute('aria-controls',extra.id)
     action.setAttribute('aria-expanded','false')
     const label=node('span','',actionLabel)
     action.replaceChildren(label,icon('service-more'))
     action.onclick=()=>{
       extra.hidden=!extra.hidden
       action.setAttribute('aria-expanded',String(!extra.hidden))
       label.textContent=extra.hidden?actionLabel:'Thu gọn'
       if(!extra.hidden)track(target,actionLabel)
     }
   }else if(access==='referral'){
     action=node('a','',actionLabel)
     action.href='#accounts'
     action.append(icon('service-more'))
     action.onclick=jumpTo('#accounts',target,actionLabel)
   }else if(access==='contact'&&cfg.zalo){
     action=link(node('a','',actionLabel),cfg.zalo,target,actionLabel)
   }
   if(action){
     action.className='pill service-link service-action'
     footer.append(action)
   }
   return footer
 }
 services.forEach((s,i)=>{
   const card=node('article','card service service-'+s.kind)
   const head=node('div','service-head')
   const emblem=node('div','service-icon')
   emblem.append(icon('service-'+s.icon))
   head.append(emblem)
   if(s.frequency){
     const frequency=node('span','service-frequency',s.frequency)
     frequency.prepend(icon('service-calendar'))
     head.append(frequency)
   }
   card.append(head)
   if(s.image){
     const picture=img(s.image)
     picture.className='service-picture'
     card.append(picture)
   }
   const title=node('h3','',s.title)
   title.id='service-title-'+i
   card.setAttribute('aria-labelledby',title.id)
   if(s.kind==='report'&&s.brand)card.append(node('div','report-brand',s.brand))
   card.append(title)
   productHeader(card,s)
   card.append(node('p','service-description',s.description))
   serviceItems(card,s.items,i)
   card.append(['report','course'].includes(s.kind)?productFooter(s):serviceFooter(s,i))
   $('#services').append(card)
 })
 if('IntersectionObserver' in window){
   const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
     if(entry.isIntersecting){entry.target.classList.add('reveal');observer.unobserve(entry.target)}
   }))
   document.querySelectorAll('.block').forEach(e=>{if(e.getBoundingClientRect().top>window.innerHeight)observer.observe(e)})
 }
})()

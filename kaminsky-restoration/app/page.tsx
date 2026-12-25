'use client';
import {useState, type FormEvent} from 'react';
const services=[
 {id:'wood',title:'Реставрация дерева',detail:'Полы, двери, лестницы, столешницы',image:'/wood-card.webp'},
 {id:'furniture',title:'Реставрация мебели',detail:'Столы, стулья, шкафы, фасады',image:'/furniture-card.webp'},
 {id:'stone',title:'Реставрация камня',detail:'Натуральный и искусственный камень',image:'/stone-card.webp'},
 {id:'tile',title:'Реставрация плитки',detail:'Керамика, керамогранит, сколы',image:'/tile-card.webp'}
];
export default function Home(){
 const [busy,setBusy]=useState(false),[result,setResult]=useState('');
 async function send(e:FormEvent<HTMLFormElement>){
  e.preventDefault();
  setBusy(true);
  setResult('');
  const form=e.currentTarget;
  const data=new FormData(form);
  const name=String(data.get('name')||'').trim();
  const phone=String(data.get('phone')||'').trim();
  const service=String(data.get('service')||'').trim();
  const message=String(data.get('message')||'').trim();
  const photos=(data.getAll('photos') as File[]).filter(file=>file.size>0);
  if(photos.length>5){setResult('Можно приложить не более 5 фотографий.');setBusy(false);return}
  const text=['Здравствуйте! Хочу оставить заявку на реставрацию.','',`Имя: ${name}`,`Телефон: ${phone}`,`Что нужно восстановить: ${service}`,`Описание: ${message||'Не указано'}`,`Фотографий: ${photos.length}`].join('\\n');
  try{
    if(photos.length && typeof navigator.share==='function' && typeof navigator.canShare==='function' && navigator.canShare({files:photos})){
      await navigator.share({title:'Заявка на реставрацию',text,files:photos});
      setResult('Меню отправки открыто. Выберите WhatsApp и отправьте заявку Алексею.');
    }else{
      window.location.href='https://wa.me/79268875516?text='+encodeURIComponent(text);
      setResult(photos.length?'Открылся WhatsApp с текстом заявки. Прикрепите выбранные фотографии в чате и нажмите «Отправить».':'Открылся WhatsApp с заполненной заявкой. Нажмите «Отправить».');
    }
  }catch(error){
    if(error instanceof Error && error.name==='AbortError'){setResult('Отправка отменена. Данные формы сохранены.');}
    else{window.location.href='https://wa.me/79268875516?text='+encodeURIComponent(text);setResult('Открылся WhatsApp. Если фотографии не добавились автоматически, прикрепите их в чате.');}
  }finally{setBusy(false)}
}
 return <main id="top">
  <header className="site-header"><a className="wordmark" href="#top"><span>КАМИНСКИЙ</span><small>Алексей Евгеньевич</small></a><span className="brand-divider"/><span className="brand-description">Реставрация<br/>и восстановление<br/>поверхностей</span><nav><a href="#services">Услуги</a><a href="#works">Портфолио</a><a href="#cost">Стоимость</a><a href="#reviews">Отзывы</a><a href="#master">О мастере</a><a href="#contact">Контакты</a></nav><div className="header-contact"><a className="social-icon" href="https://wa.me/79268875516" aria-label="WhatsApp" target="_blank" rel="noreferrer">➤</a><div><a className="header-tg" href="https://wa.me/79268875516" target="_blank" rel="noreferrer">Написать мастеру</a><small>WhatsApp · Москва и МО</small></div></div></header>
  <section className="hero">
   <div className="hero-copy"><p className="eyebrow">ПРОФЕССИОНАЛЬНАЯ РЕСТАВРАЦИЯ</p><h1>Дерево <i>·</i> Мебель <i>·</i><br/>Камень <i>·</i> Плитка</h1><p className="hero-subtitle">Восстанавливаю внешний вид и функциональность изделий без замены – аккуратно и с вниманием к деталям.</p>
    <div className="hero-benefits"><div><span className="benefit-icon">♧</span><span>Экономия<br/>на полной замене</span></div><div><span className="benefit-icon">♢</span><span>Локальная<br/>реставрация</span></div><div><span className="benefit-icon">◷</span><span>Выезд по Москве<br/>и области</span></div></div>
    <div className="hero-actions"><a className="button button-gold" href="#lead-form"><span>▣</span> Отправить фото на оценку</a><a className="button button-outline" href="tel:+79268875516">Получить консультацию</a></div>
   </div>
   <div className="hero-portrait"><img src="/alexey-kaminsky-v2.webp" alt="Алексей Евгеньевич Каминский, мастер-реставратор"/></div>
   <div className="service-cards" id="services">{services.map(s=><a className="service-card" href={s.id==='wood'?'#doors':'#contact'} key={s.id} style={{backgroundImage:'linear-gradient(0deg,rgba(13,10,7,.88),rgba(13,10,7,.08)),url('+s.image+')'}}><span className="service-card-title">{s.title}</span><span className="service-card-detail">{s.detail}</span><span className="service-arrow">↗</span></a>)}</div>
  </section>

  <section className="doors-section" id="doors"><div className="doors-heading"><span className="doors-kicker">ОТДЕЛЬНОЕ НАПРАВЛЕНИЕ</span><h2>Реставрация<br/><em>дверей</em></h2><p>Помогаю вернуть дверям аккуратный внешний вид, не прибегая к полной замене, если состояние изделия позволяет восстановление.</p><a className="button button-gold" href="#contact">Отправить фото двери на оценку ↗</a></div><div className="doors-content"><h3>Что можно восстановить</h3><ul><li>Царапины, потёртости и следы эксплуатации</li><li>Сколы, небольшие трещины и локальные повреждения</li><li>Повреждения покрытия, потускнение и изменение оттенка</li><li>Отдельные участки деревянного полотна, наличников и коробки</li><li>Внешний вид шпонированных и окрашенных поверхностей – после оценки материала</li></ul><div className="doors-note"><b>Как проходит оценка</b><p>Пришлите фотографии двери целиком и крупным планом повреждённого места. По фото можно предварительно обсудить возможность восстановления, объём работ и ориентир по стоимости. Окончательная оценка – после осмотра.</p></div></div></section>
  <section className="about-strip" id="master"><div className="about-heading"><p className="eyebrow">МАСТЕРСКАЯ КАМИНСКОГО</p><h2>О мастере</h2><span className="gold-rule"/><h3>Каминский Алексей Евгеньевич</h3></div><p className="about-text">Занимаюсь реставрацией и восстановлением поверхностей. Возвращаю вещам аккуратный внешний вид, сохраняя их материал, характер и историю. Каждый объект оцениваю индивидуально – с учётом повреждения и возможности восстановления.</p><div className="about-points"><p><b>◇</b><span>Внимание к деталям</span></p><p><b>▱</b><span>Работа с разными материалами</span></p><p><b>✓</b><span>Аккуратное восстановление</span></p></div></section>
  <section className="detail-section" id="cost"><div><p className="eyebrow">ПОНЯТНАЯ ОЦЕНКА</p><h2>Сколько стоит<br/><em>реставрация?</em></h2></div><div className="detail-copy"><p>Стоимость зависит от материала, размера изделия и характера повреждения. Чтобы предварительно оценить работу, достаточно отправить несколько фотографий и коротко описать задачу.</p><a className="text-link" href="#contact">Отправить фото и узнать стоимость ↗</a></div></section>
  <section className="reviews-section" id="reviews"><p className="eyebrow">ОТЗЫВЫ И РЕЗУЛЬТАТЫ</p><h2>Результат виден<br/><em>в деталях</em></h2><p>Публикации о работах и обратная связь клиентов – в Telegram мастера.</p><a className="button button-dark" href="https://t.me/kaminskyrestores" target="_blank" rel="noreferrer">Смотреть публикации ↗</a></section>
  <section className="portfolio-section" id="works"><div><p className="eyebrow">ПОРТФОЛИО</p><h2>Сохраняем то,<br/><em>что можно восстановить.</em></h2><p>Локальное устранение сколов, царапин, трещин и потёртостей. Подбор оттенка и фактуры – чтобы отремонтированный участок естественно вписывался в поверхность.</p></div><div className="portfolio-tiles">{services.map(s=><div key={s.id} className="portfolio-tile" style={{backgroundImage:'url('+s.image+')'}}><span>{s.title.replace('Реставрация ','')}</span></div>)}</div></section>
  <section className="contact-section" id="contact"><div className="contact-intro"><p className="eyebrow">ОБСУДИМ ВАШУ ЗАДАЧУ</p><h2>Пришлите фото.<br/><em>Оценим восстановление.</em></h2><p>Опишите, что нужно восстановить, и приложите фотографии. Алексей свяжется с вами, чтобы обсудить материал, повреждения и дальнейшие шаги.</p><div className="contact-methods">
    <a className="contact-method" href="tel:+79268875516"><span className="contact-method-icon">☎</span><span className="contact-method-copy"><small>ПОЗВОНИТЬ АЛЕКСЕЮ</small><strong>+7 (926) 887-55-16</strong></span><span className="contact-method-action">Позвонить ↗</span></a>
    <a className="contact-method" href="https://t.me/kaminskyrestores" target="_blank" rel="noreferrer"><span className="contact-method-icon">➤</span><span className="contact-method-copy"><small>TELEGRAM</small><strong>@kaminskyrestores</strong></span><span className="contact-method-action">Открыть ↗</span></a>
    <a className="contact-method" href="https://wa.me/79268875516" target="_blank" rel="noreferrer"><span className="contact-method-icon">◉</span><span className="contact-method-copy"><small>WHATSAPP</small><strong>+7 (926) 887-55-16</strong></span><span className="contact-method-action">Написать ↗</span></a>
   </div></div><form className="lead-form" id="lead-form" onSubmit={send}><label>Ваше имя<input name="name" required placeholder="Как к вам обращаться"/></label><label>Телефон для связи<input name="phone" type="tel" required placeholder="+7 ___ ___-__-__"/></label><label>Что нужно восстановить<select name="service" required defaultValue=""><option value="" disabled>Выберите направление</option>{services.map(s=><option key={s.id}>{s.title}</option>)}<option>Другое</option></select></label><label>Описание задачи<textarea name="message" rows={3} placeholder="Материал, повреждение, размер…"/></label><label className="upload-label">Фотографии повреждения<input name="photos" type="file" accept="image/jpeg,image/png,image/webp" multiple/><small>До 5 фотографий · JPG, PNG или WebP</small></label><label className="consent"><input type="checkbox" name="consent" value="yes" required/>Согласен(на) на обработку персональных данных</label><input className="honeypot" name="website" tabIndex={-1} autoComplete="off"/><button className="button button-gold form-submit" disabled={busy}>{busy?'Отправляем…':'Отправить заявку ↗'}</button>{result&&<p className="form-result" role="status">{result}</p>}</form></section>
  <footer><a className="footer-wordmark" href="#top">КАМИНСКИЙ<small>Алексей Евгеньевич</small></a><span>Реставрация и восстановление поверхностей<br/>Москва и Московская область</span><a href="https://t.me/kaminskyrestores" target="_blank" rel="noreferrer">@kaminskyrestores ↗</a><a href="/privacy">Политика конфиденциальности</a><small>© {new Date().getFullYear()} Алексей Каминский</small></footer>
 </main>
}
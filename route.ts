import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
const MAX_FILE_SIZE = 8 * 1024 * 1024;
const MAX_FILES = 5;
const ALLOWED = new Set(['image/jpeg', 'image/png', 'image/webp']);

export async function POST(request: Request) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID; // For a channel: @public_channel or numeric -100... ID
  if (!token || !chatId) {
    return NextResponse.json({ error: 'Приём заявок временно настраивается. Позвоните мастеру или напишите ему напрямую.' }, { status: 503 });
  }

  try {
    const form = await request.formData();
    // Honeypot field: bots tend to fill hidden fields.
    if (String(form.get('website') || '').trim()) return NextResponse.json({ ok: true });

    const name = String(form.get('name') || '').trim();
    const phone = String(form.get('phone') || '').trim();
    const service = String(form.get('service') || '').trim();
    const message = String(form.get('message') || '').trim();
    if (!name || !phone || !service) return NextResponse.json({ error: 'Заполните имя, телефон и выберите услугу.' }, { status: 400 });
    if (name.length > 100 || phone.length > 30 || service.length > 100 || message.length > 2000) {
      return NextResponse.json({ error: 'Проверьте длину введённых данных.' }, { status: 400 });
    }

    const photos = form.getAll('photos').filter((x): x is File => x instanceof File && x.size > 0);
    if (photos.length > MAX_FILES) return NextResponse.json({ error: `Можно приложить не более ${MAX_FILES} фотографий.` }, { status: 400 });
    for (const photo of photos) {
      if (!ALLOWED.has(photo.type)) return NextResponse.json({ error: 'Принимаются только JPG, PNG или WebP.' }, { status: 400 });
      if (photo.size > MAX_FILE_SIZE) return NextResponse.json({ error: 'Размер каждой фотографии не должен превышать 8 МБ.' }, { status: 400 });
    }

    const text = [
      '🪵 НОВАЯ ЗАЯВКА С САЙТА «КАМИНСКИЙ»',
      '',
      `Имя: ${name}`,
      `Телефон: ${phone}`,
      `Услуга: ${service}`,
      `Описание: ${message || 'Не указано'}`,
      `Фотографий: ${photos.length}`,
    ].join('\n');

    const sendMessage = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text, disable_web_page_preview: true }),
    });
    const messageResult = await sendMessage.json().catch(() => null);
    if (!sendMessage.ok || !messageResult?.ok) throw new Error('Telegram sendMessage failed');

    for (const photo of photos) {
      const body = new FormData();
      body.append('chat_id', chatId);
      body.append('photo', photo, photo.name || 'photo.jpg');
      const sentPhoto = await fetch(`https://api.telegram.org/bot${token}/sendPhoto`, { method: 'POST', body });
      const photoResult = await sentPhoto.json().catch(() => null);
      if (!sentPhoto.ok || !photoResult?.ok) throw new Error('Telegram sendPhoto failed');
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('Lead delivery error:', error);
    return NextResponse.json({ error: 'Не удалось доставить заявку в Telegram. Попробуйте ещё раз или свяжитесь с мастером напрямую.' }, { status: 502 });
  }
}

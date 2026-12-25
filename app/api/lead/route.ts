import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const MAX_FILE_SIZE = 8 * 1024 * 1024;
const MAX_FILES = 5;
const MAX_TOTAL_FILE_SIZE = 25 * 1024 * 1024;
const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

function validSignature(type: string, bytes: Uint8Array) {
  if (type === 'image/jpeg') return bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255;
  if (type === 'image/png') return bytes.slice(0, 8).join(',') === '137,80,78,71,13,10,26,10';
  if (type === 'image/webp') return String.fromCharCode(...bytes.slice(0, 4)) === 'RIFF' && String.fromCharCode(...bytes.slice(8, 12)) === 'WEBP';
  return false;
}

async function telegram(token: string, method: string, body: FormData | Record<string, unknown>) {
  const response = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: 'POST',
    body: body instanceof FormData ? body : JSON.stringify(body),
    headers: body instanceof FormData ? undefined : { 'Content-Type': 'application/json' },
    cache: 'no-store',
    signal: AbortSignal.timeout(20000),
  });
  const result = await response.json().catch(() => null);
  if (!response.ok || !result?.ok) throw new Error(result?.description || `Telegram API error ${response.status}`);
}

export async function POST(request: Request) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return NextResponse.json({ error: 'Приём заявок пока не подключён. Напишите мастеру в Telegram @kaminskyrestores.' }, { status: 503 });

  try {
    const form = await request.formData();
    if (String(form.get('website') || '').trim()) return NextResponse.json({ ok: true });
    const name = String(form.get('name') || '').trim();
    const phone = String(form.get('phone') || '').trim();
    const service = String(form.get('service') || '').trim();
    const message = String(form.get('message') || '').trim();
    if (!name || !phone || !service || String(form.get('consent') || '') !== 'yes') return NextResponse.json({ error: 'Заполните обязательные поля и подтвердите согласие.' }, { status: 400 });
    if (name.length > 100 || phone.length > 30 || message.length > 2000) return NextResponse.json({ error: 'Проверьте длину введённых данных.' }, { status: 400 });

    const photos = form.getAll('photos').filter((x): x is File => x instanceof File && x.size > 0);
    if (photos.length > MAX_FILES || photos.reduce((n, p) => n + p.size, 0) > MAX_TOTAL_FILE_SIZE) return NextResponse.json({ error: 'Можно приложить до 5 фотографий общим размером до 25 МБ.' }, { status: 400 });
    for (const p of photos) {
      if (!ALLOWED_TYPES.has(p.type) || p.size > MAX_FILE_SIZE || !validSignature(p.type, new Uint8Array(await p.slice(0, 12).arrayBuffer()))) return NextResponse.json({ error: 'Принимаются JPG, PNG или WebP до 8 МБ каждый.' }, { status: 400 });
    }

    await telegram(token, 'sendMessage', { chat_id: chatId, text: ['НОВАЯ ЗАЯВКА С САЙТА «КАМИНСКИЙ»', '', `Имя: ${name}`, `Телефон: ${phone}`, `Услуга: ${service}`, `Описание: ${message || 'Не указано'}`, `Фотографий: ${photos.length}`].join('\n') });
    if (photos.length === 1) {
      const body = new FormData();
      body.append('chat_id', chatId);
      body.append('photo', photos[0], photos[0].name || 'photo-1.jpg');
      await telegram(token, 'sendPhoto', body);
    } else if (photos.length > 1) {
      const body = new FormData();
      body.append('chat_id', chatId);
      body.append('media', JSON.stringify(photos.map((photo, index) => ({
        type: 'photo',
        media: `attach://photo${index}`,
      }))));
      photos.forEach((photo, index) => body.append(`photo${index}`, photo, photo.name || `photo-${index + 1}.jpg`));
      await telegram(token, 'sendMediaGroup', body);
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('Telegram lead delivery failed:', error instanceof Error ? error.message : 'unknown');
    return NextResponse.json({ error: 'Не удалось отправить заявку. Попробуйте ещё раз или напишите мастеру в Telegram.' }, { status: 502 });
  }
}
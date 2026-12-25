import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = { title: 'Каминский — реставрация в цвет', description: 'Реставрация дерева, мебели, камня, плитки и дверей в Москве и Московской области. Оценка по фотографии.' };
export default function RootLayout({children}:{children:React.ReactNode}) { return <html lang="ru"><body>{children}</body></html>; }

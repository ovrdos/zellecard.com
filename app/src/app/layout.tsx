import type { Metadata } from 'next';
import './globals.css';
export const metadata:Metadata={title:'Greeting Studio | Make the moment personal',description:'Create thoughtful digital and printable greeting cards.'};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>;}

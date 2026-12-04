import '@/app/globals.scss';
import {
  Inter,
  Instrument_Serif,
  JetBrains_Mono,
  Noto_Sans_JP,
  Space_Grotesk,
} from 'next/font/google';

const inter = Inter({ subsets: ['latin'], variable: '--font-sans' });
const notoSansJp = Noto_Sans_JP({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-jp',
  display: 'swap',
});
const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-display',
});
const instrumentSerif = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  style: 'italic',
  variable: '--font-serif',
});
const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-code',
});

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="ja"
      className={`scroll-smooth ${inter.variable} ${notoSansJp.variable} ${spaceGrotesk.variable} ${instrumentSerif.variable} ${jetbrainsMono.variable}`}
      data-scroll-behavior="smooth"
      // 下の inline script が描画前に `js` クラスを足すため
      suppressHydrationWarning
    >
      <head>
        <script
          // reveal 対象は JS が動く環境でだけ隠す。2.5 秒で起動しなければ全部表示する。
          dangerouslySetInnerHTML={{
            __html:
              "document.documentElement.classList.add('js');setTimeout(function(){if(!window.__pfReady)document.querySelectorAll('[data-reveal]').forEach(function(e){e.classList.add('is-in')})},2500);",
          }}
        />
      </head>
      <body className={inter.className}>
        <div className="min-h-screen">{children}</div>
      </body>
    </html>
  );
}

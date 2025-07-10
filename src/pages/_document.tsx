import { Html, Head, Main, NextScript } from "next/document";

export default function Document() {
  return (
    <Html lang="en">
      <Head>
        {/* Mobile Viewport */}
        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" />
        
        {/* PWA */}
        <link rel="manifest" href="/manifest.json" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="Pierce The Heavens" />
        
        {/* iPhone specific PWA optimizations */}
        <meta name="format-detection" content="telephone=no" />
        <meta name="apple-touch-fullscreen" content="yes" />
        <link rel="apple-touch-startup-image" href="/logo.png" />
        
        {/* Favicon */}
        <link rel="icon" href="/logo.png" type="image/png" />
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="apple-touch-icon" href="/logo.png" />
        <meta name="theme-color" content="#1f2937" />
        
        {/* SEO Meta Tags */}
        <meta name="description" content="Pierce The Heavens - Your Ultimate Workout Tracker. Track workouts, achieve goals, and reach new heights." />
        <meta name="keywords" content="workout, fitness, tracker, exercise, gym, training" />
        <meta name="author" content="Pierce The Heavens" />
        
        {/* Open Graph / Social Media */}
        <meta property="og:type" content="website" />
        <meta property="og:title" content="Pierce The Heavens - Workout Tracker" />
        <meta property="og:description" content="Your Ultimate Workout Tracker. Track workouts, achieve goals, and reach new heights." />
        <meta property="og:image" content="/logo.png" />
        
        {/* Twitter */}
        <meta name="twitter:card" content="summary" />
        <meta name="twitter:title" content="Pierce The Heavens - Workout Tracker" />
        <meta name="twitter:description" content="Your Ultimate Workout Tracker. Track workouts, achieve goals, and reach new heights." />
        <meta name="twitter:image" content="/logo.png" />
      </Head>
      <body className="antialiased">
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}

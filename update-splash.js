const fs = require('fs');
let html = fs.readFileSync('/app/applet/index.html', 'utf8');

html = html.replace(/<style>[\s\S]*?<\/style>/, `<style>
    #app-splash {
      position: fixed; inset: 0; z-index: 9999;
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      gap: 24px;
      background-color: #111;
      font-family: 'Outfit', system-ui, sans-serif;
      transition: opacity 0.5s ease;
      overflow: hidden;
    }
    #app-splash::before {
      content: '';
      position: absolute; inset: -5%; z-index: -1;
      background: linear-gradient(to top, rgba(0, 0, 0, 0.9) 0, rgba(0, 0, 0, 0.5) 50%, rgba(0, 0, 0, 0.9) 100%),
                  url('https://user-images.githubusercontent.com/33485020/108069438-5ee79d80-7089-11eb-8264-08fdda7e0d11.jpg') center/cover no-repeat;
      animation: splashZoom 15s linear infinite alternate;
    }
    @keyframes splashZoom {
      0% { transform: scale(1); }
      100% { transform: scale(1.1); }
    }
    #app-splash.hide { opacity: 0; pointer-events: none; }
    #app-splash .brand {
      font-size: 2.75rem; font-weight: 800; letter-spacing: -0.02em;
      background: linear-gradient(135deg, #ef4444 0%, #f59e0b 100%);
      -webkit-background-clip: text; background-clip: text; color: transparent;
      position: relative; z-index: 1;
    }
    #app-splash .bar {
      width: 220px; height: 3px; background: rgba(255,255,255,0.08);
      border-radius: 999px; overflow: hidden; position: relative;
      z-index: 1;
    }
    #app-splash .bar::after {
      content: ''; position: absolute; inset: 0;
      background: linear-gradient(90deg, transparent, #ef4444, #f59e0b, transparent);
      animation: splashSlide 1.2s infinite ease-in-out;
    }
    @keyframes splashSlide {
      0% { transform: translateX(-100%); }
      100% { transform: translateX(100%); }
    }
  </style>`);

fs.writeFileSync('/app/applet/index.html', html);

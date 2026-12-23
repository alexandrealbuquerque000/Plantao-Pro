import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { registerPwa } from './utils/registerPwa';

createRoot(document.getElementById('root')!).render(<App />);
// PWA offline: registra o service worker só em produção (ver utils/registerPwa).
registerPwa();

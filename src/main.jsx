import { createRoot } from 'react-dom/client';
import '@fontsource-variable/bricolage-grotesque';
import './styles.css';
import App from './App.jsx';
import { DownloadGuideProvider } from './components/DownloadGuide.jsx';

createRoot(document.getElementById('root')).render(
  <DownloadGuideProvider>
    <App />
  </DownloadGuideProvider>
);

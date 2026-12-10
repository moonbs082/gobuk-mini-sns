import React from 'react';
import ReactDOM from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import '@fontsource/roboto/400.css';
import '@fontsource/roboto/500.css';
import '@fontsource/roboto/700.css';
import App from './App.jsx';
import AuthProvider from './components/common/auth-provider.jsx';
import theme from './theme.js';
import './index.css';

/**
 * 사이트에 처음 들어오면(주소에 경로가 없으면) 신체 정보 분석 페이지부터 시작한다.
 * - 앱 안에서 홈('#/')으로 이동하는 것은 막지 않는다. (이 코드는 페이지를 처음 불러올 때만 실행)
 * - '#/posts' 처럼 경로가 있는 링크로 들어오면 그 페이지를 그대로 연다.
 */
if (['', '#', '#/'].includes(window.location.hash)) {
  window.location.replace('#/onboarding');
}

/** GitHub Pages는 서버 라우팅이 없으므로 HashRouter(#/경로)를 사용 */
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ThemeProvider theme={ theme }>
      <CssBaseline />
      <HashRouter>
        <AuthProvider>
          <App />
        </AuthProvider>
      </HashRouter>
    </ThemeProvider>
  </React.StrictMode>,
);

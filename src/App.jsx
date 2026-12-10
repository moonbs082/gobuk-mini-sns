import { Navigate, Route, Routes } from 'react-router-dom';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import AppFooter from './components/common/app-footer.jsx';
import AppHeader from './components/common/app-header.jsx';
import RequireAuth from './components/common/require-auth.jsx';
import { useMiniSnsPathname } from './hooks/use-mini-sns-pathname.js';
import AuthPage from './pages/auth-page.jsx';
import ExerciseDetailPage from './pages/exercise-detail-page.jsx';
import ExerciseListPage from './pages/exercise-list-page.jsx';
import HomePage from './pages/home-page.jsx';
import MyPage from './pages/my-page.jsx';
import OnboardingPage from './pages/onboarding-page.jsx';
import PostCreatePage from './pages/post-create-page.jsx';
import PostDetailPage from './pages/post-detail-page.jsx';
import PostListPage from './pages/post-list-page.jsx';
import WorkoutLogPage from './pages/workout-log-page.jsx';
import { toMiniSnsPath } from './utils/mini-sns-path.js';

/** 헤더 없이 전체 화면으로 보여줄 단계형 화면 */
const FULL_SCREEN_PATHS = ['/onboarding', '/auth'];

/**
 * App 컴포넌트 - mini_sns(AI 스마트 운동) 화면 레이아웃과 페이지 라우팅
 * 사이트에 들어오면 신체 분석(onboarding) 화면부터 시작한다. (main.jsx 참고)
 *
 * Props: 없음
 *
 * Example usage:
 * <App />
 */
function App() {
  const pathname = useMiniSnsPathname();
  const isFullScreen = FULL_SCREEN_PATHS.includes(pathname);
  const isHome = pathname === '/';

  return (
    <>
      { !isFullScreen && <AppHeader isTitleHidden={ isHome } /> }
      <Box sx={{
        width: '100%',
        minHeight: isFullScreen ? '100vh' : 'calc(100vh - 64px)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: isFullScreen ? 'center' : 'flex-start',
        bgcolor: isFullScreen ? 'background.paper' : 'background.default',
        /* 어두운 바탕 위에 바로 놓이는 제목 · 아이콘은 흰색 (카드 안은 카드가 다시 검정 글자로 바꾼다) */
        color: isFullScreen ? 'text.primary' : 'common.white',
        py: { xs: 2, md: 4 },
      }}>
        <Container maxWidth="sm" sx={{ px: { xs: 2, md: 3 } }}>
          <Routes>
            <Route index element={ <HomePage /> } />
            <Route path="onboarding" element={ <OnboardingPage /> } />
            <Route path="auth" element={ <AuthPage /> } />
            <Route path="posts" element={ <PostListPage /> } />
            <Route path="posts/new" element={ <RequireAuth><PostCreatePage /></RequireAuth> } />
            <Route path="posts/:postId" element={ <PostDetailPage /> } />
            <Route path="exercises" element={ <ExerciseListPage /> } />
            <Route path="exercises/:exerciseId" element={ <ExerciseDetailPage /> } />
            <Route path="workout-log" element={ <RequireAuth><WorkoutLogPage /></RequireAuth> } />
            <Route path="me" element={ <RequireAuth><MyPage /></RequireAuth> } />
            <Route path="*" element={ <Navigate to={ toMiniSnsPath('/') } replace /> } />
          </Routes>
        </Container>
      </Box>
      { !isFullScreen && <AppFooter /> }
    </>
  );
}

export default App;

import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from '@/query';
import { useReviewStore } from '@/stores';
import { MainLayout } from '@/components/layout/MainLayout';
import { Home } from '@/pages/Home';
import { Review } from '@/pages/Review';
import { Result } from '@/pages/Result';

function AppContent() {
  const { status } = useReviewStore();

  const getPage = () => {
    switch (status) {
      case 'parsing':
      case 'searching':
      case 'initial':
      case 'final':
        return <Review />;
      case 'completed':
        return <Result />;
      case 'error':
        return <Review />;
      default:
        return <Home />;
    }
  };

  return <MainLayout>{getPage()}</MainLayout>;
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppContent />
    </QueryClientProvider>
  );
}

import { BrowserRouter } from 'react-router-dom';
import AppRouter from './routes/AppRouter';
import { useAuth } from './hooks/useAuth';
import { useInactivity } from './hooks/useInactivity';
import Loader from './components/ui/Loader';

function App() {
  const { loading } = useAuth();

  if (loading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-neutral-100">
        <Loader size="lg" />
      </div>
    );
  }

  return (
    <BrowserRouter>
      <AppRouter />
    </BrowserRouter>
  );
}

export default App;

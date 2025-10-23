// src/pages/index.tsx
import { useEffect } from 'react';
import { useRouter } from 'next/router';

const HomePage = () => {
  const router = useRouter();

  useEffect(() => {
    // Redirect to the /todos page
    router.replace('/todos');
  }, [router]);

  // Render nothing or a loading spinner while redirecting
  return null;
};

export default HomePage;
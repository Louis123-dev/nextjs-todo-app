import Link from 'next/link';

const Custom404 = () => {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '100vh',
      textAlign: 'center'
    }}>
      <h1>404 - Page Not Found</h1>
      <p>Sorry, the page you are looking for does not exist.</p>
      <Link href="/todos" passHref>
        <button style={{ 
            marginTop: '20px', 
            padding: '10px 20px', 
            cursor: 'pointer' 
        }}>
          Go back to your To-Do List
        </button>
      </Link>
    </div>
  );
};

export default Custom404;
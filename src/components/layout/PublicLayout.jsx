import Navbar from './Navbar';
import Footer from './Footer';

/**
 * Layout para las páginas públicas de la tienda
 * Incluye Navbar y Footer
 */
const PublicLayout = ({ children }) => {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1">
        {children}
      </main>
      <Footer />
    </div>
  );
};

export default PublicLayout;


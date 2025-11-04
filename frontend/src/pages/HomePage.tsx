import { Link } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Search, Shield, TrendingUp } from 'lucide-react';

export const HomePage = () => {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-blue-600 to-blue-800 text-white py-20">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-5xl font-bold mb-6">
            Louez ou mettez en location<br/>entre particuliers
          </h1>
          <p className="text-xl mb-8 max-w-2xl mx-auto">
            Des outils, du matériel sportif, des instruments de musique et bien plus encore
          </p>
          <div className="flex justify-center gap-4">
            <Link to="/items">
              <Button size="lg" variant="secondary">
                <Search className="mr-2 h-5 w-5" />
                Explorer
              </Button>
            </Link>
            <Link to="/items/create">
              <Button size="lg" variant="outline" className="text-white border-white hover:bg-white/10">
                Publier une annonce
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">Pourquoi RentalP2P ?</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Paiement sécurisé</h3>
              <p className="text-gray-600">
                Paiements protégés par Stripe avec caution automatique
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <TrendingUp className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Gagnez de l'argent</h3>
              <p className="text-gray-600">
                Rentabilisez vos biens inutilisés facilement
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Search className="h-8 w-8 text-purple-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Large choix</h3>
              <p className="text-gray-600">
                Des milliers d'articles disponibles près de chez vous
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-gray-50 py-16">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">Prêt à commencer ?</h2>
          <p className="text-gray-600 mb-8">Inscrivez-vous gratuitement en 2 minutes</p>
          <Link to="/register">
            <Button size="lg">Créer un compte</Button>
          </Link>
        </div>
      </section>
    </div>
  );
};

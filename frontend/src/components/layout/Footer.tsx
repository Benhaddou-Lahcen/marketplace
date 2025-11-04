export const Footer = () => {
  return (
    <footer className="border-t bg-gray-50 mt-auto">
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3 className="font-semibold mb-4">RentalP2P</h3>
            <p className="text-sm text-gray-600">
              La plateforme de location entre particuliers
            </p>
          </div>
          
          <div>
            <h4 className="font-semibold mb-4">Explorer</h4>
            <ul className="space-y-2 text-sm text-gray-600">
              <li>Outils</li>
              <li>Sport</li>
              <li>Musique</li>
              <li>Électronique</li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-semibold mb-4">Aide</h4>
            <ul className="space-y-2 text-sm text-gray-600">
              <li>Comment ça marche</li>
              <li>FAQ</li>
              <li>Contact</li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-semibold mb-4">Légal</h4>
            <ul className="space-y-2 text-sm text-gray-600">
              <li>CGU</li>
              <li>Confidentialité</li>
            </ul>
          </div>
        </div>
        
        <div className="border-t mt-8 pt-8 text-center text-sm text-gray-600">
          © 2025 RentalP2P. Tous droits réservés.
        </div>
      </div>
    </footer>
  );
};

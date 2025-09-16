import { Link } from 'react-router-dom';
import { TrashIcon } from '@heroicons/react/24/outline';

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Logo et description */}
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center space-x-2 mb-4">
              <TrashIcon className="h-8 w-8 text-primary-500" />
              <span className="text-xl font-bold">SappoDéchet</span>
            </div>
            <p className="text-gray-400 mb-4">
              Plateforme citoyenne pour une ville de Labé plus propre et plus verte. 
              Ensemble, contribuons à un environnement sain pour tous.
            </p>
          </div>

          {/* Liens rapides */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Liens rapides</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/" className="text-gray-400 hover:text-white transition-colors">
                  Accueil
                </Link>
              </li>
              <li>
                <Link to="/signalement" className="text-gray-400 hover:text-white transition-colors">
                  Signalement
                </Link>
              </li>
              <li>
                <Link to="/planning" className="text-gray-400 hover:text-white transition-colors">
                  Planning collecte
                </Link>
              </li>
              <li>
                <Link to="/sensibilisation" className="text-gray-400 hover:text-white transition-colors">
                  Sensibilisation
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Contact</h3>
            <ul className="space-y-2 text-gray-400">
              <li>Mairie de Labé</li>
              <li>République de Guinée</li>
              <li>contact@sappodechet.gn</li>
              <li>+224 XXX XX XX XX</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-8 flex flex-col md:flex-row justify-between items-center">
          <p className="text-gray-400 text-sm">
            © 2025 SappoDéchet – Tous droits réservés
          </p>
          <div className="flex space-x-6 mt-4 md:mt-0">
            <Link to="/privacy" className="text-gray-400 hover:text-white text-sm transition-colors">
              Politique de confidentialité
            </Link>
            <Link to="/terms" className="text-gray-400 hover:text-white text-sm transition-colors">
              Conditions d'utilisation
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
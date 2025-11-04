import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../ui/button';
import { Home, Search, PlusCircle, User, LogOut, Bell, Shield } from 'lucide-react';
import { useState, useEffect } from 'react';
import { notificationService } from '../../services/notificationService';

export const Header = () => {
  const { user, logout } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (user) {
      loadNotifications();
      // Rafraîchir toutes les 30 secondes
      const interval = setInterval(loadNotifications, 30000);
      return () => clearInterval(interval);
    }
  }, [user]);

  const loadNotifications = async () => {
    try {
      const data = await notificationService.getMyNotifications();
      setUnreadCount(data.unreadCount);
    } catch (error) {
      console.error('Failed to load notifications:', error);
    }
  };

  return (
    <header className="border-b bg-white sticky top-0 z-50 shadow-sm">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center space-x-2">
            <Home className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold">RentalP2P</span>
          </Link>

          <nav className="hidden md:flex items-center space-x-6">
            <Link to="/items" className="flex items-center space-x-1 hover:text-primary transition-colors">
              <Search className="h-4 w-4" />
              <span>Explorer</span>
            </Link>
            
            {user && (
              <>
                <Link to="/items/create" className="flex items-center space-x-1 hover:text-primary transition-colors">
                  <PlusCircle className="h-4 w-4" />
                  <span>Publier</span>
                </Link>
                
                <Link to="/reservations" className="hover:text-primary transition-colors">
                  Réservations
                </Link>
                
                <Link to="/notifications" className="hover:text-primary relative transition-colors">
                  <Bell className="h-5 w-5" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                      {unreadCount}
                    </span>
                  )}
                </Link>

                {user.role === 'ADMIN' && (
                  <Link to="/admin" className="flex items-center space-x-1 hover:text-primary transition-colors">
                    <Shield className="h-4 w-4" />
                    <span>Admin</span>
                  </Link>
                )}
              </>
            )}
          </nav>

          <div className="flex items-center space-x-2">
            {user ? (
              <>
                <Link to="/profile">
                  <Button variant="ghost" size="sm">
                    <User className="h-4 w-4 mr-2" />
                    {user.firstName}
                  </Button>
                </Link>
                <Button variant="ghost" size="sm" onClick={logout}>
                  <LogOut className="h-4 w-4" />
                </Button>
              </>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost">Connexion</Button>
                </Link>
                <Link to="/register">
                  <Button>Inscription</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../lib/api';
import { Card, CardContent } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { ItemImage } from '../components/shared/ItemImage';
import { Package, User } from 'lucide-react';
import { formatPrice } from '../lib/utils';
import toast from 'react-hot-toast';

interface Item {
  id: string;
  title: string;
  images: string[];
  pricePerDay: number;
  isActive: boolean;
  category: {
    name: string;
  };
  owner: {
    firstName: string;
    lastName: string;
    email: string;
  };
  _count: {
    reservations: number;
  };
}

export const AdminItemsPage = () => {
  const [items, setItems] = useState<Item[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user?.role !== 'ADMIN') {
      navigate('/');
      return;
    }
    loadItems();
  }, [user, navigate]);

  const loadItems = async () => {
    setIsLoading(true);
    try {
      const response = await api.get('/admin/items', { params: { limit: 50 } });
      setItems(response.data.data);
    } catch (error) {
      console.error('Error loading items:', error);
      toast.error('Erreur lors du chargement');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return <div className="container mx-auto px-4 py-8">Chargement...</div>;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Tous les biens</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {items.map((item) => (
          <Card key={item.id}>
            <div className="aspect-video overflow-hidden rounded-t-lg">
              <ItemImage
                src={item.images[0]}
                alt={item.title}
                className="w-full h-full object-cover"
              />
            </div>
            <CardContent className="p-4">
              <div className="flex items-start justify-between mb-2">
                <Link 
                  to={`/items/${item.id}`}
                  className="font-semibold hover:text-primary flex-1"
                >
                  {item.title}
                </Link>
                <Badge variant={item.isActive ? 'default' : 'secondary'}>
                  {item.isActive ? 'Actif' : 'Inactif'}
                </Badge>
              </div>

              <p className="text-sm text-gray-600 mb-2">{item.category.name}</p>
              
              <div className="text-sm text-gray-600 mb-3">
                <div className="flex items-center gap-1">
                  <User className="h-3 w-3" />
                  <span>
                    {item.owner.firstName} {item.owner.lastName}
                  </span>
                </div>
                <div className="text-xs text-gray-500">{item.owner.email}</div>
              </div>

              <div className="flex items-center justify-between">
                <span className="font-bold text-primary">
                  {formatPrice(item.pricePerDay)}/jour
                </span>
                <div className="flex items-center gap-1 text-sm text-gray-600">
                  <Package className="h-4 w-4" />
                  <span>{item._count.reservations} réservation(s)</span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../lib/api';
import { Card, CardContent } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Calendar, User } from 'lucide-react';
import { formatPrice, formatDate } from '../lib/utils';
import toast from 'react-hot-toast';

interface Reservation {
  id: string;
  startDate: string;
  endDate: string;
  totalPrice: number;
  platformFee: number;
  status: string;
  item: {
    id: string;
    title: string;
    images: string[];
    owner: {
      firstName: string;
      lastName: string;
      email: string;
    };
  };
  renter: {
    firstName: string;
    lastName: string;
    email: string;
  };
}

export const AdminReservationsPage = () => {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<string>('');
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user?.role !== 'ADMIN') {
      navigate('/');
      return;
    }
    loadReservations();
  }, [user, navigate, filter]);

  const loadReservations = async () => {
    setIsLoading(true);
    try {
      const params: any = { limit: 50 };
      if (filter) params.status = filter;
      
      const response = await api.get('/admin/reservations', { params });
      setReservations(response.data.data);
    } catch (error) {
      console.error('Error loading reservations:', error);
      toast.error('Erreur lors du chargement');
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, any> = {
      PENDING: { className: 'bg-yellow-100 text-yellow-800', label: 'En attente' },
      CONFIRMED: { className: 'bg-blue-100 text-blue-800', label: 'Confirmée' },
      COMPLETED: { className: 'bg-green-100 text-green-800', label: 'Terminée' },
      CANCELLED: { className: 'bg-red-100 text-red-800', label: 'Annulée' },
    };
    const config = variants[status] || variants.PENDING;
    return <Badge className={config.className}>{config.label}</Badge>;
  };

  if (isLoading) {
    return <div className="container mx-auto px-4 py-8">Chargement...</div>;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Toutes les réservations</h1>

      {/* Filtres */}
      <div className="flex gap-2 mb-6">
        <Button
          variant={filter === '' ? 'default' : 'outline'}
          onClick={() => setFilter('')}
          size="sm"
        >
          Toutes ({reservations.length})
        </Button>
        <Button
          variant={filter === 'CONFIRMED' ? 'default' : 'outline'}
          onClick={() => setFilter('CONFIRMED')}
          size="sm"
        >
          Confirmées
        </Button>
        <Button
          variant={filter === 'COMPLETED' ? 'default' : 'outline'}
          onClick={() => setFilter('COMPLETED')}
          size="sm"
        >
          Terminées
        </Button>
        <Button
          variant={filter === 'CANCELLED' ? 'default' : 'outline'}
          onClick={() => setFilter('CANCELLED')}
          size="sm"
        >
          Annulées
        </Button>
      </div>

      {reservations.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <Calendar className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-600">Aucune réservation</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {reservations.map((reservation) => (
            <Card key={reservation.id}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Link 
                        to={`/items/${reservation.item.id}`}
                        className="font-semibold text-lg hover:text-primary"
                      >
                        {reservation.item.title}
                      </Link>
                      {getStatusBadge(reservation.status)}
                    </div>
                    <div className="text-sm text-gray-600 space-y-1">
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4" />
                        <span>
                          Propriétaire: {reservation.item.owner.firstName} {reservation.item.owner.lastName}
                          ({reservation.item.owner.email})
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4" />
                        <span>
                          Locataire: {reservation.renter.firstName} {reservation.renter.lastName}
                          ({reservation.renter.email})
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">Dates:</span>
                    <div className="font-medium">
                      {formatDate(reservation.startDate)}<br/>
                      {formatDate(reservation.endDate)}
                    </div>
                  </div>
                  <div>
                    <span className="text-gray-600">Prix location:</span>
                    <div className="font-medium">{formatPrice(reservation.totalPrice)}</div>
                  </div>
                  <div>
                    <span className="text-gray-600">Frais plateforme:</span>
                    <div className="font-medium text-green-600">
                      {formatPrice(reservation.platformFee)}
                    </div>
                  </div>
                  <div>
                    <span className="text-gray-600">Total:</span>
                    <div className="font-bold">
                      {formatPrice(reservation.totalPrice + reservation.platformFee)}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

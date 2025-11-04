import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { reservationService } from '../services/reservationService';
import { Reservation } from '../types';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { ItemImage } from '../components/shared/ItemImage';
import { Calendar, XCircle } from 'lucide-react';
import { formatPrice, formatDate } from '../lib/utils';
import toast from 'react-hot-toast';

export const ReservationsPage = () => {
  const [myReservations, setMyReservations] = useState<Reservation[]>([]);
  const [receivedReservations, setReceivedReservations] = useState<Reservation[]>([]);
  const [activeTab, setActiveTab] = useState<'my' | 'received'>('my');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadReservations();
  }, []);

  const loadReservations = async () => {
    setIsLoading(true);
    try {
      const [my, received] = await Promise.all([
        reservationService.getMyReservations(),
        reservationService.getReservationsForMyItems(),
      ]);
      setMyReservations(my);
      setReceivedReservations(received);
    } catch (error) {
      console.error('Error loading reservations:', error);
      toast.error('Erreur lors du chargement des réservations');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = async (id: string) => {
    if (!confirm('Êtes-vous sûr de vouloir annuler cette réservation ?')) {
      return;
    }

    try {
      await reservationService.cancelReservation(id, 'Annulation par l\'utilisateur');
      toast.success('Réservation annulée');
      loadReservations();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Erreur lors de l\'annulation');
    }
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      PENDING: 'bg-yellow-100 text-yellow-800',
      CONFIRMED: 'bg-blue-100 text-blue-800',
      COMPLETED: 'bg-green-100 text-green-800',
      CANCELLED: 'bg-red-100 text-red-800',
    };

    const labels = {
      PENDING: 'En attente',
      CONFIRMED: 'Confirmée',
      COMPLETED: 'Terminée',
      CANCELLED: 'Annulée',
    };

    return (
      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${styles[status as keyof typeof styles] || styles.PENDING}`}>
        {labels[status as keyof typeof labels] || status}
      </span>
    );
  };

  const renderReservations = (reservations: Reservation[], showCancelButton: boolean = false) => {
    if (reservations.length === 0) {
      return (
        <div className="text-center py-12 text-gray-500">
          Aucune réservation
        </div>
      );
    }

    return (
      <div className="space-y-4">
        {reservations.map((reservation) => {
          // Vérifications de sécurité
          if (!reservation.item) {
            console.warn('Reservation without item:', reservation.id);
            return null;
          }

          const categoryName = reservation.item.category?.name || 'Non catégorisé';
          const itemImage = reservation.item.images?.[0] || '';

          return (
            <Card key={reservation.id}>
              <CardContent className="p-6">
                <div className="flex gap-4">
                  <ItemImage
                    src={itemImage}
                    alt={reservation.item.title}
                    className="w-24 h-24 object-cover rounded"
                  />
                  
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <Link to={`/items/${reservation.item.id}`} className="font-semibold hover:text-primary">
                          {reservation.item.title}
                        </Link>
                        <p className="text-sm text-gray-600">{categoryName}</p>
                      </div>
                      {getStatusBadge(reservation.status)}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm mb-3">
                      <div className="flex items-center text-gray-600">
                        <Calendar className="h-4 w-4 mr-2" />
                        <span>{formatDate(reservation.startDate)} - {formatDate(reservation.endDate)}</span>
                      </div>
                      <div className="font-semibold">
                        Total: {formatPrice(reservation.totalPrice + reservation.platformFee)}
                      </div>
                    </div>

                    <div className="flex gap-2">
                      {showCancelButton && reservation.status === 'CONFIRMED' && new Date(reservation.startDate) > new Date() && (
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleCancel(reservation.id)}
                        >
                          <XCircle className="h-4 w-4 mr-1" />
                          Annuler
                        </Button>
                      )}
                      <Button variant="outline" size="sm" asChild>
                        <Link to={`/items/${reservation.item.id}`}>
                          Voir le bien
                        </Link>
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        }).filter(Boolean)}
      </div>
    );
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Mes réservations</h1>

      {/* Tabs */}
      <div className="flex gap-4 mb-6 border-b">
        <button
          onClick={() => setActiveTab('my')}
          className={`pb-4 px-2 font-medium transition-colors ${
            activeTab === 'my'
              ? 'border-b-2 border-primary text-primary'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          Mes locations ({myReservations.length})
        </button>
        <button
          onClick={() => setActiveTab('received')}
          className={`pb-4 px-2 font-medium transition-colors ${
            activeTab === 'received'
              ? 'border-b-2 border-primary text-primary'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          Réservations reçues ({receivedReservations.length})
        </button>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="text-center py-12">
          <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mx-auto"></div>
          <p className="mt-4 text-gray-600">Chargement...</p>
        </div>
      ) : (
        <>
          {activeTab === 'my' && renderReservations(myReservations, true)}
          {activeTab === 'received' && renderReservations(receivedReservations, false)}
        </>
      )}
    </div>
  );
};

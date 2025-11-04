import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Calendar, User, Mail, Phone, ArrowLeft } from 'lucide-react';
import { formatPrice, formatDate } from '../lib/utils';
import toast from 'react-hot-toast';

interface Reservation {
  id: string;
  startDate: string;
  endDate: string;
  totalPrice: number;
  depositAmount: number;
  platformFee: number;
  status: string;
  createdAt: string;
  renter: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    avatar?: string;
  };
  payment?: {
    status: string;
    paidAt?: string;
  };
}

export const ItemReservationsPage = () => {
  const { id } = useParams<{ id: string }>();
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [itemTitle, setItemTitle] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    loadReservations();
  }, [id]);

  const loadReservations = async () => {
    setIsLoading(true);
    try {
      const response = await api.get(`/items/${id}/reservations`);
      setReservations(response.data.data);
      if (response.data.data.length > 0) {
        setItemTitle(response.data.data[0].item.title);
      }
    } catch (error: any) {
      console.error('Error loading reservations:', error);
      toast.error('Erreur lors du chargement');
      navigate('/items/my');
    } finally {
      setIsLoading(false);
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
      <Badge className={styles[status as keyof typeof styles] || ''}>
        {labels[status as keyof typeof labels] || status}
      </Badge>
    );
  };

  const getPaymentStatusBadge = (status?: string) => {
    if (!status) return null;

    const styles = {
      PENDING: 'bg-gray-100 text-gray-800',
      AUTHORIZED: 'bg-blue-100 text-blue-800',
      CAPTURED: 'bg-green-100 text-green-800',
      REFUNDED: 'bg-orange-100 text-orange-800',
      FAILED: 'bg-red-100 text-red-800',
    };

    const labels = {
      PENDING: 'En attente',
      AUTHORIZED: 'Autorisé',
      CAPTURED: 'Payé',
      REFUNDED: 'Remboursé',
      FAILED: 'Échoué',
    };

    return (
      <Badge className={styles[status as keyof typeof styles] || ''}>
        {labels[status as keyof typeof labels] || status}
      </Badge>
    );
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mx-auto"></div>
          <p className="mt-4">Chargement...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <Button
        variant="ghost"
        onClick={() => navigate('/items/my')}
        className="mb-4"
      >
        <ArrowLeft className="h-4 w-4 mr-2" />
        Retour à mes annonces
      </Button>

      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Réservations</h1>
        {itemTitle && <p className="text-gray-600">Pour : {itemTitle}</p>}
        <p className="text-sm text-gray-500 mt-2">
          Total : {reservations.length} réservation(s)
        </p>
      </div>

      {reservations.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <Calendar className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-600">Aucune réservation pour ce bien</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {reservations.map((reservation) => (
            <Card key={reservation.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">
                    Réservation #{reservation.id.slice(0, 8)}
                  </CardTitle>
                  <div className="flex gap-2">
                    {getStatusBadge(reservation.status)}
                    {getPaymentStatusBadge(reservation.payment?.status)}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-6">
                  {/* Informations locataire */}
                  <div>
                    <h3 className="font-semibold mb-3 flex items-center gap-2">
                      <User className="h-4 w-4" />
                      Locataire
                    </h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4 text-gray-400" />
                        <span>
                          {reservation.renter.firstName} {reservation.renter.lastName}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Mail className="h-4 w-4 text-gray-400" />
                        <a 
                          href={`mailto:${reservation.renter.email}`}
                          className="text-primary hover:underline"
                        >
                          {reservation.renter.email}
                        </a>
                      </div>
                      {reservation.renter.phone && (
                        <div className="flex items-center gap-2">
                          <Phone className="h-4 w-4 text-gray-400" />
                          <a 
                            href={`tel:${reservation.renter.phone}`}
                            className="text-primary hover:underline"
                          >
                            {reservation.renter.phone}
                          </a>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Détails réservation */}
                  <div>
                    <h3 className="font-semibold mb-3 flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      Détails
                    </h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Dates :</span>
                        <span className="font-medium">
                          {formatDate(reservation.startDate)} - {formatDate(reservation.endDate)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Prix location :</span>
                        <span>{formatPrice(reservation.totalPrice)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Frais plateforme :</span>
                        <span>{formatPrice(reservation.platformFee)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Caution :</span>
                        <span>{formatPrice(reservation.depositAmount)}</span>
                      </div>
                      <div className="flex justify-between border-t pt-2">
                        <span className="text-gray-600 font-semibold">Total :</span>
                        <span className="font-bold">
                          {formatPrice(reservation.totalPrice + reservation.platformFee)}
                        </span>
                      </div>
                      <div className="flex justify-between text-xs text-gray-500">
                        <span>Créée le :</span>
                        <span>{formatDate(reservation.createdAt)}</span>
                      </div>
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

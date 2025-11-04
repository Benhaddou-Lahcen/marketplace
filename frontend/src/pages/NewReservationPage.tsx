import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Elements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { itemService } from '../services/itemService';
import { reservationService } from '../services/reservationService';
import { Item } from '../types';
import { Button } from '../components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/card';
import { StripePaymentForm } from '../components/payment/StripePaymentForm';
import { ItemImage } from '../components/shared/ItemImage';
import { Calendar, Info, ArrowLeft } from 'lucide-react';
import { formatPrice } from '../lib/utils';
import toast from 'react-hot-toast';
import { differenceInDays, format } from 'date-fns';

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY || 'pk_test_demo');

export const NewReservationPage = () => {
  const [searchParams] = useSearchParams();
  const itemId = searchParams.get('itemId');
  const [item, setItem] = useState<Item | null>(null);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [showPayment, setShowPayment] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (itemId) {
      loadItem();
    }
  }, [itemId]);

  const loadItem = async () => {
    try {
      const data = await itemService.getItem(itemId!);
      setItem(data);
    } catch (error) {
      toast.error('Erreur lors du chargement du bien');
      navigate('/items');
    }
  };

  const calculateTotal = () => {
    if (!startDate || !endDate || !item) return null;

    const start = new Date(startDate);
    const end = new Date(endDate);
    const days = differenceInDays(end, start) + 1;

    if (days < 1) return null;

    const rentalPrice = item.pricePerDay * days;
    const platformFee = rentalPrice * 0.1;
    const total = rentalPrice + platformFee;

    return {
      days,
      rentalPrice,
      platformFee,
      depositAmount: item.depositAmount,
      total,
    };
  };

  const handleContinueToPayment = () => {
    if (!startDate || !endDate) {
      toast.error('Veuillez sélectionner les dates');
      return;
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (start < new Date()) {
      toast.error('La date de début doit être dans le futur');
      return;
    }

    if (end <= start) {
      toast.error('La date de fin doit être après la date de début');
      return;
    }

    setShowPayment(true);
  };

  const handlePaymentSuccess = async () => {
    setIsLoading(true);

    try {
      const start = new Date(startDate);
      const end = new Date(endDate);

      await reservationService.createReservation({
        itemId: itemId!,
        startDate: start.toISOString(),
        endDate: end.toISOString(),
      });

      toast.success('Réservation créée avec succès !');
      navigate('/reservations');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Erreur lors de la réservation');
    } finally {
      setIsLoading(false);
    }
  };

  const calculation = calculateTotal();
  const minDate = format(new Date(), 'yyyy-MM-dd');
  const minEndDate = startDate ? format(new Date(new Date(startDate).getTime() + 86400000), 'yyyy-MM-dd') : minDate;

  if (!item) {
    return <div className="container mx-auto px-4 py-8">Chargement...</div>;
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      {!showPayment && (
        <Button
          variant="ghost"
          onClick={() => navigate(-1)}
          className="mb-4"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Retour
        </Button>
      )}

      <h1 className="text-3xl font-bold mb-8">
        {showPayment ? 'Paiement' : 'Nouvelle réservation'}
      </h1>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Item Info */}
        <Card>
          <CardHeader>
            <CardTitle>Bien à louer</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4">
              <ItemImage
                src={item.images[0]}
                alt={item.title}
                className="w-24 h-24 object-cover rounded"
              />
              <div>
                <h3 className="font-semibold mb-1">{item.title}</h3>
                <p className="text-sm text-gray-600 mb-2">{item.category.name}</p>
                <p className="font-bold text-primary">{formatPrice(item.pricePerDay)}/jour</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Payment or Booking Form */}
        <Card>
          <CardHeader>
            <CardTitle>
              {showPayment ? 'Informations de paiement' : 'Dates de location'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {!showPayment ? (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Date de début</label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    min={minDate}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Date de fin</label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    min={minEndDate}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    required
                  />
                </div>

                {calculation && (
                  <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>{formatPrice(item.pricePerDay)} × {calculation.days} jours</span>
                      <span>{formatPrice(calculation.rentalPrice)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Frais de service (10%)</span>
                      <span>{formatPrice(calculation.platformFee)}</span>
                    </div>
                    <div className="flex justify-between text-sm border-t pt-2">
                      <span>Sous-total</span>
                      <span className="font-semibold">{formatPrice(calculation.total)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Caution (bloquée)</span>
                      <span className="font-semibold">{formatPrice(calculation.depositAmount)}</span>
                    </div>
                    <div className="flex justify-between text-lg font-bold border-t pt-2">
                      <span>Total autorisé</span>
                      <span className="text-primary">{formatPrice(calculation.total + calculation.depositAmount)}</span>
                    </div>
                  </div>
                )}

                <div className="bg-blue-50 rounded-lg p-4 flex gap-2">
                  <Info className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-blue-900">
                    <p className="font-semibold mb-1">Informations de paiement</p>
                    <ul className="space-y-1 text-xs">
                      <li>• Paiement sécurisé par Stripe</li>
                      <li>• La caution est bloquée (non débitée)</li>
                      <li>• Capture automatique le jour de début</li>
                      <li>• Libération de la caution 48h après la fin</li>
                    </ul>
                  </div>
                </div>

                <Button 
                  onClick={handleContinueToPayment}
                  className="w-full" 
                  size="lg" 
                  disabled={!calculation}
                >
                  <Calendar className="mr-2 h-5 w-5" />
                  Continuer vers le paiement
                </Button>
              </div>
            ) : (
              <Elements stripe={stripePromise}>
                <StripePaymentForm
                  amount={calculation!.total}
                  depositAmount={calculation!.depositAmount}
                  onSuccess={handlePaymentSuccess}
                  onCancel={() => setShowPayment(false)}
                />
              </Elements>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

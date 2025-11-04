import { useState } from 'react';
import { CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { Button } from '../ui/button';
import { Shield, CreditCard, AlertCircle } from 'lucide-react';
import { formatPrice } from '../../lib/utils';

interface StripePaymentFormProps {
  amount: number;
  depositAmount: number;
  onSuccess: () => void;
  onCancel: () => void;
}

export const StripePaymentForm = ({ 
  amount, 
  depositAmount, 
  onSuccess, 
  onCancel 
}: StripePaymentFormProps) => {
  const stripe = useStripe();
  const elements = useElements();
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      setError('Stripe n\'est pas encore chargé');
      return;
    }

    setIsProcessing(true);
    setError(null);

    try {
      const cardElement = elements.getElement(CardElement);
      
      if (!cardElement) {
        throw new Error('Card element not found');
      }

      const { error: stripeError, paymentMethod } = await stripe.createPaymentMethod({
        type: 'card',
        card: cardElement,
      });

      if (stripeError) {
        setError(stripeError.message || 'Erreur de paiement');
        setIsProcessing(false);
        return;
      }

      console.log('Payment Method created:', paymentMethod.id);
      
      // Appeler directement onSuccess
      // La réservation sera créée avec le PaymentIntent dans le backend
      onSuccess();
    } catch (err: any) {
      console.error('Payment error:', err);
      setError(err.message || 'Erreur lors du paiement');
      setIsProcessing(false);
    }
  };

  const cardElementOptions = {
    style: {
      base: {
        fontSize: '16px',
        color: '#424770',
        '::placeholder': {
          color: '#aab7c4',
        },
        fontFamily: 'system-ui, -apple-system, sans-serif',
        padding: '12px',
      },
      invalid: {
        color: '#9e2146',
      },
    },
    hidePostalCode: true,
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="bg-blue-50 rounded-lg p-4">
        <div className="flex items-center gap-2 mb-3">
          <Shield className="h-5 w-5 text-blue-600" />
          <span className="font-semibold text-blue-900">Récapitulatif du paiement</span>
        </div>
        <div className="space-y-2 text-sm text-blue-800">
          <div className="flex justify-between">
            <span>Montant à payer:</span>
            <span className="font-semibold">{formatPrice(amount)}</span>
          </div>
          <div className="flex justify-between">
            <span>Caution (bloquée):</span>
            <span className="font-semibold">{formatPrice(depositAmount)}</span>
          </div>
          <div className="flex justify-between border-t border-blue-200 pt-2">
            <span className="font-semibold">Total autorisé:</span>
            <span className="font-bold text-lg">{formatPrice(amount + depositAmount)}</span>
          </div>
        </div>
      </div>

      <div className="border rounded-lg p-4 bg-white">
        <label className="block text-sm font-medium mb-3">
          <CreditCard className="inline h-4 w-4 mr-2" />
          Informations de carte bancaire
        </label>
        <div className="p-3 border rounded">
          <CardElement options={cardElementOptions} />
        </div>
        <p className="text-xs text-gray-500 mt-2">
          💳 Test: 4242 4242 4242 4242 | Date future | CVC: 123
        </p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-800 rounded-lg p-3 text-sm flex items-start gap-2">
          <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <div className="bg-gray-50 rounded-lg p-4 text-xs text-gray-600">
        <p className="font-semibold mb-2">ℹ️ Informations importantes:</p>
        <ul className="space-y-1">
          <li>• La caution sera bloquée (non débitée) sur votre carte</li>
          <li>• Le paiement sera capturé automatiquement le jour de début</li>
          <li>• La caution sera libérée 48h après la fin de location</li>
          <li>• Paiement 100% sécurisé par Stripe</li>
        </ul>
      </div>

      <div className="flex gap-3">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isProcessing}
          className="flex-1"
        >
          Annuler
        </Button>
        <Button
          type="submit"
          disabled={!stripe || isProcessing}
          className="flex-1"
        >
          {isProcessing ? (
            <>
              <span className="animate-spin mr-2">⏳</span>
              Traitement...
            </>
          ) : (
            <>
              <Shield className="mr-2 h-5 w-5" />
              Confirmer le paiement
            </>
          )}
        </Button>
      </div>
    </form>
  );
};

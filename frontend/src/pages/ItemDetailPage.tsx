import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { itemService } from '../services/itemService';
import { Item } from '../types';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { ItemImage } from '../components/shared/ItemImage';
import { Calendar, Shield, Star, User, AlertCircle, Clock } from 'lucide-react';
import { formatPrice, formatDate } from '../lib/utils';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

interface ItemWithReservations extends Item {
  reservations?: Array<{
    startDate: string;
    endDate: string;
    status: string;
  }>;
}

export const ItemDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const [item, setItem] = useState<ItemWithReservations | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    loadItem();
  }, [id]);

  const loadItem = async () => {
    try {
      const data = await itemService.getItem(id!);
      setItem(data as ItemWithReservations);
    } catch (error) {
      console.error('Failed to load item:', error);
      toast.error('Bien introuvable');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReserve = () => {
    if (!user) {
      toast.error('Veuillez vous connecter pour réserver');
      navigate('/login');
      return;
    }
    
    if (!item?.isActive) {
      toast.error('Ce bien n\'est plus disponible à la réservation');
      return;
    }
    
    navigate(`/reservations/new?itemId=${item?.id}`);
  };

  if (isLoading) {
    return <div className="container mx-auto px-4 py-8">Chargement...</div>;
  }

  if (!item) {
    return <div className="container mx-auto px-4 py-8">Bien non trouvé</div>;
  }

  const avgRating = item.reviews && item.reviews.length > 0
    ? item.reviews.reduce((sum, r) => sum + r.rating, 0) / item.reviews.length
    : 0;

  const activeReservations = item.reservations?.filter(r => 
    r.status === 'CONFIRMED' && new Date(r.endDate) >= new Date()
  ) || [];

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="grid md:grid-cols-2 gap-8">
        {/* Images */}
        <div>
          <div className="aspect-video rounded-lg overflow-hidden mb-4 bg-gray-100">
            <ItemImage
              src={item.images[selectedImage]}
              alt={item.title}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="grid grid-cols-4 gap-2">
            {item.images.map((img, index) => (
              <button
                key={index}
                onClick={() => setSelectedImage(index)}
                className={`aspect-square rounded overflow-hidden border-2 ${
                  selectedImage === index ? 'border-primary' : 'border-transparent'
                }`}
              >
                <ItemImage src={img} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        {/* Details */}
        <div>
          <div className="mb-4">
            <span className="inline-block px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm mb-2">
              {item.category.icon} {item.category.name}
            </span>
            {!item.isActive && (
              <Badge variant="secondary" className="ml-2">
                Non disponible
              </Badge>
            )}
            <h1 className="text-3xl font-bold mb-2">{item.title}</h1>
            <div className="flex items-center gap-2 text-sm text-gray-600">
              {avgRating > 0 && (
                <div className="flex items-center">
                  <Star className="h-4 w-4 fill-yellow-400 text-yellow-400 mr-1" />
                  <span>{avgRating.toFixed(1)}</span>
                  <span className="ml-1">({item.reviews?.length} avis)</span>
                </div>
              )}
            </div>
          </div>

          {/* Dates bloquées */}
          {activeReservations.length > 0 && (
            <Card className="mb-6 border-orange-200 bg-orange-50">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <Clock className="h-5 w-5 text-orange-600 flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <h3 className="font-semibold text-orange-900 mb-2">
                      Dates déjà réservées
                    </h3>
                    <div className="space-y-1 text-sm text-orange-800">
                      {activeReservations.map((reservation, index) => (
                        <div key={index} className="flex items-center gap-2">
                          <Calendar className="h-3 w-3" />
                          <span>
                            Du {format(new Date(reservation.startDate), 'dd/MM/yyyy')} 
                            {' '}au {format(new Date(reservation.endDate), 'dd/MM/yyyy')}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          <Card className="mb-6">
            <CardContent className="p-6">
              <div className="flex items-baseline justify-between mb-4">
                <div>
                  <span className="text-3xl font-bold text-primary">
                    {formatPrice(item.pricePerDay)}
                  </span>
                  <span className="text-gray-600"> / jour</span>
                </div>
                <div className="text-right">
                  <div className="text-sm text-gray-600">Caution</div>
                  <div className="font-semibold">{formatPrice(item.depositAmount)}</div>
                </div>
              </div>

              {item.isActive ? (
                <Button 
                  className="w-full" 
                  size="lg"
                  onClick={handleReserve}
                  disabled={item.ownerId === user?.id}
                >
                  <Calendar className="mr-2 h-5 w-5" />
                  {item.ownerId === user?.id ? 'Votre bien' : 'Réserver'}
                </Button>
              ) : (
                <div className="bg-gray-100 rounded-lg p-4 text-center">
                  <AlertCircle className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                  <p className="text-gray-600 font-medium">Ce bien n'est plus disponible</p>
                  <p className="text-sm text-gray-500 mt-1">
                    Le propriétaire a temporairement désactivé cette annonce
                  </p>
                </div>
              )}

              <div className="mt-4 flex items-center gap-2 text-sm text-gray-600">
                <Shield className="h-4 w-4" />
                <span>Paiement sécurisé avec caution</span>
              </div>
            </CardContent>
          </Card>

          {/* Owner */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-lg">Propriétaire</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center">
                  {item.owner.avatar ? (
                    <ItemImage src={item.owner.avatar} alt="" className="w-full h-full rounded-full" />
                  ) : (
                    <User className="h-6 w-6 text-gray-400" />
                  )}
                </div>
                <div>
                  <div className="font-semibold">
                    {item.owner.firstName} {item.owner.lastName}
                  </div>
                  <div className="text-sm text-gray-600">Membre depuis 2024</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Description */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Description</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700 whitespace-pre-line">{item.description}</p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Reviews */}
      {item.reviews && item.reviews.length > 0 && (
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Avis ({item.reviews.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {item.reviews.map((review) => (
                <div key={review.id} className="border-b pb-4 last:border-0">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="flex">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`h-4 w-4 ${
                            i < review.rating
                              ? 'fill-yellow-400 text-yellow-400'
                              : 'text-gray-300'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="font-semibold">
                      {review.author.firstName} {review.author.lastName}
                    </span>
                  </div>
                  {review.comment && (
                    <p className="text-gray-700">{review.comment}</p>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

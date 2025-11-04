import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { itemService } from '../services/itemService';
import { Item } from '../types';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { ItemImage } from '../components/shared/ItemImage';
import { DeleteItemModal } from '../components/items/DeleteItemModal';
import { Edit, Trash2, PlusCircle, Calendar, Eye, EyeOff } from 'lucide-react';
import { formatPrice } from '../lib/utils';
import toast from 'react-hot-toast';

interface ItemWithCount extends Item {
  _count?: {
    reservations: number;
  };
}

export const MyItemsPage = () => {
  const [items, setItems] = useState<ItemWithCount[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean;
    itemId: string;
    itemTitle: string;
    hasActiveReservations: boolean;
    activeReservationsCount: number;
  }>({
    isOpen: false,
    itemId: '',
    itemTitle: '',
    hasActiveReservations: false,
    activeReservationsCount: 0,
  });
  const navigate = useNavigate();

  useEffect(() => {
    loadItems();
  }, []);

  const loadItems = async () => {
    setIsLoading(true);
    try {
      const data = await itemService.getMyItems();
      setItems(data);
    } catch (error) {
      toast.error('Erreur lors du chargement');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteClick = (item: ItemWithCount) => {
    const activeReservationsCount = item._count?.reservations || 0;
    
    setDeleteModal({
      isOpen: true,
      itemId: item.id,
      itemTitle: item.title,
      hasActiveReservations: activeReservationsCount > 0,
      activeReservationsCount,
    });
  };

  const handleConfirmDelete = async () => {
    try {
      await itemService.deleteItem(deleteModal.itemId);
      toast.success('Annonce supprimée');
      setDeleteModal({ ...deleteModal, isOpen: false });
      loadItems();
    } catch (error: any) {
      const errorData = error.response?.data;
      
      if (errorData?.data?.canHide) {
        // Ouvrir la modal avec les infos correctes
        setDeleteModal({
          ...deleteModal,
          hasActiveReservations: true,
          activeReservationsCount: errorData.data.activeReservationsCount,
        });
        toast.error(errorData.message);
      } else {
        toast.error(error.response?.data?.message || 'Erreur lors de la suppression');
      }
    }
  };

  const handleConfirmHide = async () => {
    try {
      await itemService.toggleStatus(deleteModal.itemId);
      toast.success('Bien masqué avec succès');
      setDeleteModal({ ...deleteModal, isOpen: false });
      loadItems();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Erreur');
    }
  };

  const handleToggleStatus = async (id: string, currentStatus: boolean) => {
    try {
      await itemService.toggleStatus(id);
      toast.success(currentStatus ? 'Bien masqué' : 'Bien activé');
      loadItems();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Erreur');
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">Mes annonces</h1>
        <Link to="/items/create">
          <Button>
            <PlusCircle className="mr-2 h-5 w-5" />
            Nouvelle annonce
          </Button>
        </Link>
      </div>

      {isLoading ? (
        <div className="text-center py-12">Chargement...</div>
      ) : items.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <p className="text-gray-600 mb-4">Vous n'avez pas encore d'annonces</p>
            <Link to="/items/create">
              <Button>Créer ma première annonce</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item) => (
            <Card key={item.id} className={!item.isActive ? 'opacity-75 border-2 border-dashed' : ''}>
              <div className="relative">
                <div className="aspect-video overflow-hidden rounded-t-lg">
                  <ItemImage
                    src={item.images[0]}
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="absolute top-2 right-2 flex gap-2">
                  {!item.isActive && (
                    <Badge variant="secondary" className="bg-gray-800 text-white">
                      Masqué
                    </Badge>
                  )}
                  {item._count && item._count.reservations > 0 && (
                    <Badge variant="default" className="bg-blue-600">
                      {item._count.reservations} réservation(s)
                    </Badge>
                  )}
                </div>
              </div>
              
              <CardContent className="p-4">
                <h3 className="font-semibold mb-2 line-clamp-2">{item.title}</h3>
                <p className="text-lg font-bold text-primary mb-3">
                  {formatPrice(item.pricePerDay)}/jour
                </p>
                
                <div className="space-y-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full"
                    onClick={() => navigate(`/items/${item.id}/reservations`)}
                  >
                    <Calendar className="h-4 w-4 mr-2" />
                    Réservations ({item._count?.reservations || 0})
                  </Button>
                  
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleToggleStatus(item.id, item.isActive)}
                      title={item.isActive ? 'Masquer le bien' : 'Activer le bien'}
                    >
                      {item.isActive ? (
                        <><EyeOff className="h-4 w-4" /></>
                      ) : (
                        <><Eye className="h-4 w-4" /></>
                      )}
                    </Button>
                    <Link to={`/items/${item.id}`}>
                      <Button variant="outline" size="sm" className="w-full">
                        <Edit className="h-4 w-4" />
                      </Button>
                    </Link>
                  </div>

                  <Button
                    variant="destructive"
                    size="sm"
                    className="w-full"
                    onClick={() => handleDeleteClick(item)}
                  >
                    <Trash2 className="h-4 w-4 mr-1" />
                    Supprimer
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <DeleteItemModal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ ...deleteModal, isOpen: false })}
        onConfirmDelete={handleConfirmDelete}
        onConfirmHide={handleConfirmHide}
        hasActiveReservations={deleteModal.hasActiveReservations}
        activeReservationsCount={deleteModal.activeReservationsCount}
        itemTitle={deleteModal.itemTitle}
      />
    </div>
  );
};

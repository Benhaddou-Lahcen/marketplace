import { AlertTriangle } from 'lucide-react';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';

interface DeleteItemModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirmDelete: () => void;
  onConfirmHide: () => void;
  hasActiveReservations: boolean;
  activeReservationsCount?: number;
  itemTitle: string;
}

export const DeleteItemModal = ({
  isOpen,
  onClose,
  onConfirmDelete,
  onConfirmHide,
  hasActiveReservations,
  activeReservationsCount = 0,
  itemTitle,
}: DeleteItemModalProps) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <Card className="max-w-md w-full">
        <CardHeader>
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-6 w-6 text-yellow-600" />
            <CardTitle>
              {hasActiveReservations ? 'Impossible de supprimer' : 'Confirmer la suppression'}
            </CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          {hasActiveReservations ? (
            <div className="space-y-4">
              <p className="text-gray-700">
                Le bien <strong>"{itemTitle}"</strong> a <strong>{activeReservationsCount}</strong> réservation(s) active(s) ou à venir.
              </p>
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <p className="text-sm text-yellow-800 mb-2">
                  <strong>Vous ne pouvez pas supprimer ce bien maintenant.</strong>
                </p>
                <p className="text-sm text-yellow-700">
                  Vous pouvez le <strong>masquer</strong> temporairement. Il ne sera plus visible dans le catalogue mais les réservations existantes continueront.
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  onClick={onConfirmHide}
                  variant="secondary"
                  className="flex-1"
                >
                  🔒 Masquer le bien
                </Button>
                <Button
                  onClick={onClose}
                  variant="outline"
                  className="flex-1"
                >
                  Annuler
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-gray-700">
                Êtes-vous sûr de vouloir supprimer <strong>"{itemTitle}"</strong> ?
              </p>
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <p className="text-sm text-red-800">
                  ⚠️ Cette action est <strong>irréversible</strong>. Le bien et toutes ses données seront définitivement supprimés.
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  onClick={onConfirmDelete}
                  variant="destructive"
                  className="flex-1"
                >
                  Supprimer définitivement
                </Button>
                <Button
                  onClick={onClose}
                  variant="outline"
                  className="flex-1"
                >
                  Annuler
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

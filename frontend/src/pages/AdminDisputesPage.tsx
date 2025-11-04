import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../lib/api';
import { Card, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { AlertTriangle } from 'lucide-react';
import { formatDate } from '../lib/utils';
import toast from 'react-hot-toast';

interface Dispute {
  id: string;
  reason: string;
  description: string;
  status: string;
  createdAt: string;
  reporter: {
    firstName: string;
    lastName: string;
    email: string;
  };
  reservation: {
    item: {
      title: string;
    };
  };
}

export const AdminDisputesPage = () => {
  const [disputes, setDisputes] = useState<Dispute[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user?.role !== 'ADMIN') {
      navigate('/');
      return;
    }
    loadDisputes();
  }, [user, navigate]);

  const loadDisputes = async () => {
    setIsLoading(true);
    try {
      const response = await api.get('/admin/disputes');
      setDisputes(response.data.data);
    } catch (error) {
      console.error('Error loading disputes:', error);
      toast.error('Erreur lors du chargement');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResolve = async (disputeId: string) => {
    const resolution = prompt('Entrez la résolution du litige:');
    if (!resolution) return;

    try {
      await api.put(`/admin/disputes/${disputeId}/resolve`, {
        resolution,
        adminNotes: 'Résolu par admin',
      });
      toast.success('Litige résolu');
      loadDisputes();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Erreur');
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, any> = {
      OPEN: { variant: 'destructive', label: 'Ouvert' },
      IN_PROGRESS: { variant: 'secondary', label: 'En cours' },
      RESOLVED: { variant: 'default', label: 'Résolu' },
    };
    const config = variants[status] || variants.OPEN;
    return <Badge variant={config.variant}>{config.label}</Badge>;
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
      <h1 className="text-3xl font-bold mb-8">Gestion des litiges</h1>

      {disputes.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <AlertTriangle className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-600 mb-2">Aucun litige</p>
            <p className="text-sm text-gray-500">
              Les litiges créés par les utilisateurs apparaîtront ici
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {disputes.map((dispute) => (
            <Card key={dispute.id}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="font-semibold text-lg">{dispute.reason}</h3>
                      {getStatusBadge(dispute.status)}
                    </div>
                    <p className="text-sm text-gray-600 mb-2">
                      Bien: {dispute.reservation.item.title}
                    </p>
                    <p className="text-sm text-gray-600 mb-2">
                      Rapporté par: {dispute.reporter.firstName} {dispute.reporter.lastName} ({dispute.reporter.email})
                    </p>
                    <p className="text-gray-700 mb-2">{dispute.description}</p>
                    <p className="text-xs text-gray-500">{formatDate(dispute.createdAt)}</p>
                  </div>
                </div>

                {dispute.status === 'OPEN' && (
                  <Button onClick={() => handleResolve(dispute.id)} size="sm">
                    Résoudre ce litige
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

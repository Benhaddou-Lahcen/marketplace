import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../lib/api';
import { Card, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { User as UserIcon, Mail, Calendar } from 'lucide-react';
import { formatDate } from '../lib/utils';
import toast from 'react-hot-toast';

interface UserData {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  status: string;
  createdAt: string;
  _count: {
    ownedItems: number;
    reservations: number;
  };
}

export const AdminUsersPage = () => {
  const [users, setUsers] = useState<UserData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user?.role !== 'ADMIN') {
      navigate('/');
      return;
    }
    loadUsers();
  }, [user, navigate]);

  const loadUsers = async () => {
    setIsLoading(true);
    try {
      const response = await api.get('/admin/users');
      setUsers(response.data.data);
    } catch (error) {
      toast.error('Erreur lors du chargement');
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateStatus = async (userId: string, status: string) => {
    if (!confirm(`Êtes-vous sûr de vouloir ${status === 'SUSPENDED' ? 'suspendre' : status === 'BANNED' ? 'bannir' : 'activer'} cet utilisateur ?`)) {
      return;
    }

    try {
      await api.put(`/admin/users/${userId}/status`, { status });
      toast.success('Statut mis à jour');
      loadUsers();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Erreur');
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, any> = {
      ACTIVE: { variant: 'default', label: 'Actif' },
      SUSPENDED: { variant: 'secondary', label: 'Suspendu' },
      BANNED: { variant: 'destructive', label: 'Banni' },
    };
    const config = variants[status] || variants.ACTIVE;
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  if (isLoading) {
    return <div className="container mx-auto px-4 py-8">Chargement...</div>;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Gestion des utilisateurs</h1>

      <div className="space-y-4">
        {users.map((userData) => (
          <Card key={userData.id}>
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center">
                    <UserIcon className="h-6 w-6 text-gray-400" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold">
                        {userData.firstName} {userData.lastName}
                      </h3>
                      {getStatusBadge(userData.status)}
                      {userData.role === 'ADMIN' && (
                        <Badge variant="outline">Admin</Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-4 text-sm text-gray-600">
                      <div className="flex items-center gap-1">
                        <Mail className="h-4 w-4" />
                        {userData.email}
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        {formatDate(userData.createdAt)}
                      </div>
                    </div>
                    <div className="mt-2 text-sm text-gray-600">
                      {userData._count.ownedItems} annonces • {userData._count.reservations} réservations
                    </div>
                  </div>
                </div>

                {userData.role !== 'ADMIN' && (
                  <div className="flex gap-2">
                    {userData.status !== 'ACTIVE' && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleUpdateStatus(userData.id, 'ACTIVE')}
                      >
                        Activer
                      </Button>
                    )}
                    {userData.status !== 'SUSPENDED' && (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => handleUpdateStatus(userData.id, 'SUSPENDED')}
                      >
                        Suspendre
                      </Button>
                    )}
                    {userData.status !== 'BANNED' && (
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleUpdateStatus(userData.id, 'BANNED')}
                      >
                        Bannir
                      </Button>
                    )}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { itemService } from '../services/itemService';
import { categoryService } from '../services/categoryService';
import { Category, Item } from '../types';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/card';
import { ItemImage } from '../components/shared/ItemImage';
import { Upload, X, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../lib/api';

export const EditItemPage = () => {
  const { id } = useParams<{ id: string }>();
  const [categories, setCategories] = useState<Category[]>([]);
  const [item, setItem] = useState<Item | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    pricePerDay: '',
    depositAmount: '',
    categoryId: '',
  });
  const [newImages, setNewImages] = useState<File[]>([]);
  const [newImagePreviews, setNewImagePreviews] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    loadData();
  }, [id]);

  const loadData = async () => {
    try {
      const [itemData, categoriesData] = await Promise.all([
        itemService.getItem(id!),
        categoryService.getCategories(),
      ]);
      
      setItem(itemData);
      setCategories(categoriesData);
      setFormData({
        title: itemData.title,
        description: itemData.description,
        pricePerDay: itemData.pricePerDay.toString(),
        depositAmount: itemData.depositAmount.toString(),
        categoryId: itemData.category.id,
      });
    } catch (error) {
      toast.error('Erreur lors du chargement');
      navigate('/items/my');
    } finally {
      setIsLoadingData(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 5) {
      toast.error('Maximum 5 images');
      return;
    }

    setNewImages(files);
    
    // Create previews
    const previews: string[] = [];
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        previews.push(reader.result as string);
        if (previews.length === files.length) {
          setNewImagePreviews(previews);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleUpdateInfo = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await itemService.updateItem(id!, {
        title: formData.title,
        description: formData.description,
        pricePerDay: parseFloat(formData.pricePerDay),
        depositAmount: parseFloat(formData.depositAmount),
        category: { id: formData.categoryId } as any,
      });
      toast.success('Informations mises à jour');
      loadData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Erreur lors de la mise à jour');
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateImages = async () => {
    if (newImages.length === 0) {
      toast.error('Veuillez sélectionner au moins une image');
      return;
    }

    setIsLoading(true);

    try {
      const formDataToSend = new FormData();
      newImages.forEach((image) => {
        formDataToSend.append('images', image);
      });

      await api.put(`/items/${id}/images`, formDataToSend, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      toast.success('Images mises à jour');
      setNewImages([]);
      setNewImagePreviews([]);
      loadData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Erreur lors de la mise à jour des images');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoadingData) {
    return <div className="container mx-auto px-4 py-8">Chargement...</div>;
  }

  if (!item) {
    return <div className="container mx-auto px-4 py-8">Bien introuvable</div>;
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <Button
        variant="ghost"
        onClick={() => navigate('/items/my')}
        className="mb-4"
      >
        <ArrowLeft className="h-4 w-4 mr-2" />
        Retour
      </Button>

      <h1 className="text-3xl font-bold mb-8">Modifier l'annonce</h1>

      {/* Images actuelles */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Images actuelles</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-5 gap-4 mb-4">
            {item.images.map((img, index) => (
              <div key={index} className="aspect-square">
                <ItemImage
                  src={img}
                  alt=""
                  className="w-full h-full object-cover rounded-lg"
                />
              </div>
            ))}
          </div>

          <div className="border-t pt-4">
            <h3 className="font-semibold mb-3">Remplacer les images</h3>
            <p className="text-sm text-gray-600 mb-3">
              ⚠️ Les anciennes images seront supprimées et remplacées par les nouvelles
            </p>
            
            {newImagePreviews.length > 0 ? (
              <div>
                <div className="grid grid-cols-5 gap-4 mb-4">
                  {newImagePreviews.map((preview, index) => (
                    <div key={index} className="aspect-square relative">
                      <img
                        src={preview}
                        alt=""
                        className="w-full h-full object-cover rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setNewImages([]);
                          setNewImagePreviews([]);
                        }}
                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
                <Button onClick={handleUpdateImages} disabled={isLoading}>
                  {isLoading ? 'Mise à jour...' : 'Confirmer le remplacement'}
                </Button>
              </div>
            ) : (
              <label className="border-2 border-dashed border-gray-300 rounded-lg p-8 flex flex-col items-center justify-center cursor-pointer hover:border-primary">
                <Upload className="h-8 w-8 text-gray-400 mb-2" />
                <span className="text-sm text-gray-600">Cliquez pour sélectionner de nouvelles images</span>
                <span className="text-xs text-gray-500 mt-1">(Maximum 5 images)</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Informations */}
      <Card>
        <CardHeader>
          <CardTitle>Informations du bien</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleUpdateInfo} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Titre</label>
              <Input
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Catégorie</label>
              <select
                name="categoryId"
                value={formData.categoryId}
                onChange={handleChange}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                required
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.icon} {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Description</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={5}
                className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Prix par jour (€)</label>
                <Input
                  type="number"
                  name="pricePerDay"
                  min="1"
                  step="0.01"
                  value={formData.pricePerDay}
                  onChange={handleChange}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Caution (€)</label>
                <Input
                  type="number"
                  name="depositAmount"
                  min="0"
                  step="0.01"
                  value={formData.depositAmount}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? 'Mise à jour...' : 'Enregistrer les modifications'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export interface MenuItem {
  id: number;
  name: string;
  description: string;
  price: number;
  category: string;
  categoryId: number | null;
  image: string;
  vegetarian: boolean;
  spiciness: number;
  rate: number;
  canDelete: boolean;
}

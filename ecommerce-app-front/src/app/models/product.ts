export interface IProductImage {
  url: string;
  public_id: string;
}

export interface IProduct {
  _id: string;
  name: string;
  price: number;
  category: string;
  description: string;
  image: IProductImage;
  keys?: string[];
  createdAt: string;
  updatedAt: string;
  isDeleted?: boolean;
}

export type ProductModel = Omit<IProduct, '_id' | 'createdAt' | 'updatedAt' | 'isDeleted'>;

export type ProductData = Omit<IProduct, '_id' | 'image' | 'createdAt' | 'updatedAt' | 'isDeleted'>;

export type ProductDataImage = ProductData & { image: File };

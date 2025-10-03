'use client';

import DashboardLayout from '@/components/DashboardLayout';
import { useEffect, useState } from 'react';
import apiClient from '@/lib/axios';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';

interface Product {
  _id: string;
  name: string;
  price: number;
  description: string;
  size: string[];
  inStock: number;
  images: string[];
  rating: number;
  reviews: number;
  createdAt: string;
  updatedAt: string;
}

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (params.id) {
      fetchProduct();
    }
  }, [params.id]);

  const fetchProduct = async () => {
    setLoading(true);
    try {
      const response = await apiClient.get(`/products/${params.id}`);
      setProduct(response.data.data || response.data);
    } catch (err) {
      const errorMessage = err instanceof Error && 'response' in err
        ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
        : 'Failed to fetch product';
      setError(errorMessage || 'Failed to fetch product');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this product?')) {
      return;
    }

    try {
      await apiClient.delete(`/products/${params.id}`);
      alert('Product deleted successfully');
      router.push('/dashboard/products');
    } catch (err) {
      const errorMessage = err instanceof Error && 'response' in err
        ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
        : 'Failed to delete product';
      alert(errorMessage || 'Failed to delete product');
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
          <p className="mt-2 text-gray-600">Loading product...</p>
        </div>
      </DashboardLayout>
    );
  }

  if (error || !product) {
    return (
      <DashboardLayout>
        <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded">
          {error || 'Product not found'}
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-900">Product Details</h1>
          <div className="flex space-x-2">
            <Link
              href={`/dashboard/products/edit/${product._id}`}
              className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700"
            >
              Edit
            </Link>
            <button
              onClick={handleDelete}
              className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700"
            >
              Delete
            </button>
          </div>
        </div>

        <div className="bg-white shadow rounded-lg overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6">
            <div>
              {product.images && product.images.length > 0 && (
                <div className="space-y-4">
                  <img
                    src={product.images[0]}
                    alt={product.name}
                    className="w-full rounded-lg"
                  />
                  {product.images.length > 1 && (
                    <div className="grid grid-cols-3 gap-2">
                      {product.images.slice(1).map((img, index) => (
                        <img
                          key={index}
                          src={img}
                          alt={`${product.name} ${index + 2}`}
                          className="w-full h-24 object-cover rounded-md"
                        />
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="space-y-4">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">{product.name}</h2>
                <p className="text-3xl font-bold text-indigo-600 mt-2">
                  ${product.price}
                </p>
              </div>

              <div>
                <h3 className="text-sm font-medium text-gray-700">Description</h3>
                <p className="mt-1 text-gray-600">{product.description}</p>
              </div>

              <div>
                <h3 className="text-sm font-medium text-gray-700">Available Sizes</h3>
                <div className="mt-2 flex flex-wrap gap-2">
                  {product.size.map((s, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-gray-200 text-gray-700 rounded-md text-sm"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-sm font-medium text-gray-700">Stock</h3>
                <p className="mt-1 text-lg font-semibold text-gray-900">
                  {product.inStock} units
                </p>
              </div>

              <div>
                <h3 className="text-sm font-medium text-gray-700">Rating</h3>
                <p className="mt-1 text-gray-600">
                  {product.rating} / 5 ({product.reviews} reviews)
                </p>
              </div>

              <div className="border-t pt-4">
                <div className="text-sm text-gray-500">
                  <p>Created: {new Date(product.createdAt).toLocaleString()}</p>
                  <p>Updated: {new Date(product.updatedAt).toLocaleString()}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex space-x-4">
          <Link
            href="/dashboard/products"
            className="bg-gray-600 text-white px-6 py-2 rounded-md hover:bg-gray-700"
          >
            Back to Products
          </Link>
        </div>
      </div>
    </DashboardLayout>
  );
}

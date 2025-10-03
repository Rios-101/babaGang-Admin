'use client';

import DashboardLayout from '@/components/DashboardLayout';
import { useEffect, useState } from 'react';
import apiClient from '@/lib/axios';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';

interface Product {
  productId: {
    _id: string;
    name: string;
    price: number;
    images: string[];
  };
  quantity: number;
  _id: string;
}

interface DeliveryInfo {
  firstName: string;
  lastName: string;
  address: string;
  cityOrTown: string;
  zipCode: string;
  phone: string;
  email: string;
}

interface Order {
  _id: string;
  products: Product[];
  deliveryInfo: DeliveryInfo;
  deliveryFee: number;
  reference: string;
  paymentStatus: 'PAID' | 'PENDING';
  discount: number;
  vat: number;
  totalAmount: number;
  subTotal: number;
  platform: string;
  createdAt: string;
  updatedAt: string;
}

export default function OrderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (params.id) {
      fetchOrder();
    }
  }, [params.id]);

  const fetchOrder = async () => {
    setLoading(true);
    try {
      const response = await apiClient.get(`/orders/${params.id}`);
      setOrder(response.data.data || response.data);
    } catch (err) {
      const errorMessage = err instanceof Error && 'response' in err
        ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
        : 'Failed to fetch order';
      setError(errorMessage || 'Failed to fetch order');
    } finally {
      setLoading(false);
    }
  };

  const updatePaymentStatus = async (status: 'PAID' | 'PENDING') => {
    if (!confirm(`Are you sure you want to mark this order as ${status}?`)) {
      return;
    }

    setUpdating(true);
    try {
      await apiClient.patch(`/orders/${params.id}/payment-status`, {
        paymentStatus: status,
      });
      alert('Payment status updated successfully');
      fetchOrder(); // Refresh order data
    } catch (err) {
      const errorMessage = err instanceof Error && 'response' in err
        ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
        : 'Failed to update payment status';
      alert(errorMessage || 'Failed to update payment status');
    } finally {
      setUpdating(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PAID':
        return 'bg-green-100 text-green-800';
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
          <p className="mt-2 text-gray-600">Loading order...</p>
        </div>
      </DashboardLayout>
    );
  }

  if (error || !order) {
    return (
      <DashboardLayout>
        <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded">
          {error || 'Order not found'}
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-900">Order Details</h1>
          <Link
            href="/dashboard/orders/list"
            className="bg-gray-600 text-white px-4 py-2 rounded-md hover:bg-gray-700"
          >
            Back to Orders
          </Link>
        </div>

        {/* Order Summary */}
        <div className="bg-white shadow rounded-lg p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Order Information</h2>
              <dl className="space-y-2">
                <div className="flex justify-between">
                  <dt className="text-sm text-gray-600">Reference:</dt>
                  <dd className="text-sm font-medium text-gray-900">{order.reference}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-sm text-gray-600">Status:</dt>
                  <dd>
                    <span
                      className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(
                        order.paymentStatus
                      )}`}
                    >
                      {order.paymentStatus}
                    </span>
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-sm text-gray-600">Platform:</dt>
                  <dd className="text-sm font-medium text-gray-900">{order.platform}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-sm text-gray-600">Created:</dt>
                  <dd className="text-sm font-medium text-gray-900">
                    {new Date(order.createdAt).toLocaleString()}
                  </dd>
                </div>
              </dl>
            </div>

            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Payment Summary</h2>
              <dl className="space-y-2">
                <div className="flex justify-between">
                  <dt className="text-sm text-gray-600">Subtotal:</dt>
                  <dd className="text-sm font-medium text-gray-900">${order.subTotal}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-sm text-gray-600">VAT:</dt>
                  <dd className="text-sm font-medium text-gray-900">${order.vat}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-sm text-gray-600">Delivery Fee:</dt>
                  <dd className="text-sm font-medium text-gray-900">${order.deliveryFee}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-sm text-gray-600">Discount:</dt>
                  <dd className="text-sm font-medium text-gray-900">-${order.discount}</dd>
                </div>
                <div className="flex justify-between border-t pt-2">
                  <dt className="text-base font-semibold text-gray-900">Total:</dt>
                  <dd className="text-base font-bold text-indigo-600">${order.totalAmount}</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>

        {/* Delivery Information */}
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Delivery Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-600">Name</p>
              <p className="text-sm font-medium text-gray-900">
                {order.deliveryInfo.firstName} {order.deliveryInfo.lastName}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Email</p>
              <p className="text-sm font-medium text-gray-900">{order.deliveryInfo.email}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Phone</p>
              <p className="text-sm font-medium text-gray-900">{order.deliveryInfo.phone}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">City/Town</p>
              <p className="text-sm font-medium text-gray-900">{order.deliveryInfo.cityOrTown}</p>
            </div>
            <div className="md:col-span-2">
              <p className="text-sm text-gray-600">Address</p>
              <p className="text-sm font-medium text-gray-900">{order.deliveryInfo.address}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Zip Code</p>
              <p className="text-sm font-medium text-gray-900">{order.deliveryInfo.zipCode}</p>
            </div>
          </div>
        </div>

        {/* Products */}
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Products</h2>
          <div className="space-y-4">
            {order.products.map((product) => (
              <div key={product._id} className="flex items-center space-x-4 border-b pb-4">
                {product.productId?.images?.[0] && (
                  <img
                    src={product.productId.images[0]}
                    alt={product.productId.name}
                    className="w-20 h-20 rounded object-cover"
                  />
                )}
                <div className="flex-1">
                  <h3 className="text-sm font-medium text-gray-900">
                    {product.productId?.name || 'Product Unavailable'}
                  </h3>
                  <p className="text-sm text-gray-500">
                    ${product.productId?.price || 0} × {product.quantity}
                  </p>
                </div>
                <div className="text-sm font-medium text-gray-900">
                  ${(product.productId?.price || 0) * product.quantity}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Update Payment Status */}
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Update Payment Status</h2>
          <div className="flex space-x-4">
            <button
              onClick={() => updatePaymentStatus('PAID')}
              disabled={updating || order.paymentStatus === 'PAID'}
              className="flex-1 bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              Mark as Paid
            </button>
            <button
              onClick={() => updatePaymentStatus('PENDING')}
              disabled={updating || order.paymentStatus === 'PENDING'}
              className="flex-1 bg-yellow-600 text-white py-2 px-4 rounded-md hover:bg-yellow-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              Mark as Pending
            </button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

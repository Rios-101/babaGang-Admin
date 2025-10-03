'use client';

import DashboardLayout from '@/components/DashboardLayout';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useState } from 'react';
import apiClient from '@/lib/axios';

const orderSchema = z.object({
  products: z.array(
    z.object({
      productId: z.string().min(1, 'Product ID is required'),
      quantity: z.number().min(1, 'Quantity must be at least 1'),
    })
  ).min(1, 'At least one product is required'),
  deliveryInfo: z.object({
    firstName: z.string().min(1, 'First name is required'),
    lastName: z.string().min(1, 'Last name is required'),
    address: z.string().min(1, 'Address is required'),
    cityOrTown: z.string().min(1, 'City/Town is required'),
    zipCode: z.string().min(1, 'Zip code is required'),
    phone: z.string().min(1, 'Phone is required'),
    email: z.string().email('Invalid email'),
  }),
});

type OrderFormData = z.infer<typeof orderSchema>;

export default function OrdersPage() {
  interface OrderResponse {
    status: boolean;
    message: string;
    order: {
      _id: string;
      reference: string;
      totalAmount: number;
      paymentStatus: string;
    };
    paymentUrl?: string;
  }

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [orderResponse, setOrderResponse] = useState<OrderResponse | null>(null);

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<OrderFormData>({
    resolver: zodResolver(orderSchema),
    defaultValues: {
      products: [{ productId: '', quantity: 1 }],
      deliveryInfo: {
        firstName: '',
        lastName: '',
        address: '',
        cityOrTown: '',
        zipCode: '',
        phone: '',
        email: '',
      },
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'products',
  });

  const onSubmit = async (data: OrderFormData) => {
    setLoading(true);
    setError('');
    setOrderResponse(null);

    try {
      const response = await apiClient.post('/orders', data);
      setOrderResponse(response.data);
      alert('Order created successfully!');
      reset();
    } catch (err) {
      const errorMessage = err instanceof Error && 'response' in err
        ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
        : 'Failed to create order';
      setError(errorMessage || 'Failed to create order');
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-900">Create Order</h1>

        <div className="bg-white shadow rounded-lg p-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded">
                {error}
              </div>
            )}

            {/* Products Section */}
            <div className="border-b pb-4">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold text-gray-900">Products</h2>
                <button
                  type="button"
                  onClick={() => append({ productId: '', quantity: 1 })}
                  className="bg-green-600 text-white px-3 py-1 rounded-md hover:bg-green-700 text-sm"
                >
                  Add Product
                </button>
              </div>

              <div className="space-y-4">
                {fields.map((field, index) => (
                  <div key={field.id} className="flex gap-4 items-start">
                    <div className="flex-1">
                      <label className="block text-sm font-medium text-gray-700">
                        Product ID
                      </label>
                      <input
                        {...register(`products.${index}.productId`)}
                        type="text"
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                        placeholder="Enter product ID"
                      />
                      {errors.products?.[index]?.productId && (
                        <p className="mt-1 text-sm text-red-600">
                          {errors.products?.[index]?.productId?.message}
                        </p>
                      )}
                    </div>
                    <div className="w-32">
                      <label className="block text-sm font-medium text-gray-700">
                        Quantity
                      </label>
                      <input
                        {...register(`products.${index}.quantity`, {
                          valueAsNumber: true,
                        })}
                        type="number"
                        min="1"
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                      />
                      {errors.products?.[index]?.quantity && (
                        <p className="mt-1 text-sm text-red-600">
                          {errors.products?.[index]?.quantity?.message}
                        </p>
                      )}
                    </div>
                    {fields.length > 1 && (
                      <button
                        type="button"
                        onClick={() => remove(index)}
                        className="mt-6 bg-red-600 text-white px-3 py-2 rounded-md hover:bg-red-700 text-sm"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Delivery Info Section */}
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Delivery Information
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    First Name
                  </label>
                  <input
                    {...register('deliveryInfo.firstName')}
                    type="text"
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                  />
                  {errors.deliveryInfo?.firstName && (
                    <p className="mt-1 text-sm text-red-600">
                      {errors.deliveryInfo.firstName.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Last Name
                  </label>
                  <input
                    {...register('deliveryInfo.lastName')}
                    type="text"
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                  />
                  {errors.deliveryInfo?.lastName && (
                    <p className="mt-1 text-sm text-red-600">
                      {errors.deliveryInfo.lastName.message}
                    </p>
                  )}
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Address
                  </label>
                  <input
                    {...register('deliveryInfo.address')}
                    type="text"
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                  />
                  {errors.deliveryInfo?.address && (
                    <p className="mt-1 text-sm text-red-600">
                      {errors.deliveryInfo.address.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    City/Town
                  </label>
                  <input
                    {...register('deliveryInfo.cityOrTown')}
                    type="text"
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                  />
                  {errors.deliveryInfo?.cityOrTown && (
                    <p className="mt-1 text-sm text-red-600">
                      {errors.deliveryInfo.cityOrTown.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Zip Code
                  </label>
                  <input
                    {...register('deliveryInfo.zipCode')}
                    type="text"
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                  />
                  {errors.deliveryInfo?.zipCode && (
                    <p className="mt-1 text-sm text-red-600">
                      {errors.deliveryInfo.zipCode.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Phone
                  </label>
                  <input
                    {...register('deliveryInfo.phone')}
                    type="text"
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                  />
                  {errors.deliveryInfo?.phone && (
                    <p className="mt-1 text-sm text-red-600">
                      {errors.deliveryInfo.phone.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Email
                  </label>
                  <input
                    {...register('deliveryInfo.email')}
                    type="email"
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                  />
                  {errors.deliveryInfo?.email && (
                    <p className="mt-1 text-sm text-red-600">
                      {errors.deliveryInfo.email.message}
                    </p>
                  )}
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-indigo-600 text-white py-3 px-4 rounded-md hover:bg-indigo-700 disabled:bg-gray-400 font-semibold"
            >
              {loading ? 'Creating Order...' : 'Create Order'}
            </button>
          </form>

          {/* Order Response */}
          {orderResponse && (
            <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
              <h3 className="text-lg font-semibold text-green-900 mb-2">
                Order Created Successfully!
              </h3>
              <div className="space-y-2 text-sm">
                <p>
                  <span className="font-medium">Order ID:</span>{' '}
                  {orderResponse.order._id}
                </p>
                <p>
                  <span className="font-medium">Reference:</span>{' '}
                  {orderResponse.order.reference}
                </p>
                <p>
                  <span className="font-medium">Total Amount:</span> $
                  {orderResponse.order.totalAmount}
                </p>
                <p>
                  <span className="font-medium">Payment Status:</span>{' '}
                  {orderResponse.order.paymentStatus}
                </p>
                {orderResponse.paymentUrl && (
                  <div className="mt-3">
                    <a
                      href={orderResponse.paymentUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700"
                    >
                      Complete Payment
                    </a>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

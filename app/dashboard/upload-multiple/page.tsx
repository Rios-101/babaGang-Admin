'use client';

import DashboardLayout from '@/components/DashboardLayout';
import { useState } from 'react';
import apiClient from '@/lib/axios';

export default function UploadMultiplePage() {
  const [files, setFiles] = useState<FileList | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadedUrls, setUploadedUrls] = useState<string[]>([]);
  const [error, setError] = useState('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFiles(e.target.files);
      setError('');
      setUploadedUrls([]);
    }
  };

  const handleUpload = async () => {
    if (!files || files.length === 0) {
      setError('Please select at least one file');
      return;
    }

    setUploading(true);
    setError('');

    try {
      const formData = new FormData();
      Array.from(files).forEach((file) => {
        formData.append('image', file);
      });

      const response = await apiClient.post('/uploads/multiple', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      setUploadedUrls(response.data);
      setFiles(null);
    } catch (err) {
      const errorMessage = err instanceof Error && 'response' in err
        ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
        : 'Upload failed';
      setError(errorMessage || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const copyToClipboard = (url: string) => {
    navigator.clipboard.writeText(url);
    alert('URL copied to clipboard!');
  };

  const copyAllUrls = () => {
    navigator.clipboard.writeText(JSON.stringify(uploadedUrls, null, 2));
    alert('All URLs copied to clipboard!');
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-900">Upload Multiple Images</h1>

        <div className="bg-white shadow rounded-lg p-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Images
              </label>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleFileChange}
                className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
              />
            </div>

            {files && files.length > 0 && (
              <div className="text-sm text-gray-600">
                Selected {files.length} file(s)
                <ul className="mt-2 space-y-1">
                  {Array.from(files).map((file, index) => (
                    <li key={index}>
                      {file.name} ({(file.size / 1024).toFixed(2)} KB)
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded">
                {error}
              </div>
            )}

            <button
              onClick={handleUpload}
              disabled={!files || files.length === 0 || uploading}
              className="w-full bg-indigo-600 text-white py-2 px-4 rounded-md hover:bg-indigo-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {uploading ? 'Uploading...' : 'Upload Images'}
            </button>

            {uploadedUrls.length > 0 && (
              <div className="mt-6 space-y-4">
                <div className="border-t pt-4">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-medium text-gray-900">
                      Upload Successful! ({uploadedUrls.length} images)
                    </h3>
                    <button
                      onClick={copyAllUrls}
                      className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 text-sm"
                    >
                      Copy All URLs
                    </button>
                  </div>

                  <div className="space-y-4">
                    {uploadedUrls.map((url, index) => (
                      <div key={index} className="bg-gray-50 p-4 rounded-md">
                        <p className="text-sm text-gray-600 mb-2">
                          Image {index + 1} URL:
                        </p>
                        <div className="flex items-center space-x-2 mb-3">
                          <input
                            type="text"
                            value={url}
                            readOnly
                            className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                          />
                          <button
                            onClick={() => copyToClipboard(url)}
                            className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 text-sm"
                          >
                            Copy
                          </button>
                        </div>
                        <img
                          src={url}
                          alt={`Uploaded ${index + 1}`}
                          className="max-w-xs rounded-lg shadow-md"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

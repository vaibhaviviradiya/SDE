import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useDisputeQueries } from '../hooks/useDisputeQueries';

const needsEscrowAttention = (dispute: { orderId?: { paymentStatus?: string } | string }) => {
  const paymentStatus =
    typeof dispute.orderId === 'object'
      ? dispute.orderId?.paymentStatus
      : undefined;

  return paymentStatus?.trim().toLowerCase() === 'escrow_deposited';
};

const DisputesPage: React.FC = () => {
  const navigate = useNavigate();
  const { useGetAllDisputes } = useDisputeQueries();
  const { data: disputes, isLoading } = useGetAllDisputes();

  return (
    <div className="min-h-screen p-6 bg-black">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-white">Disputes</h2>
        <div className="flex items-center gap-3">
          <button
            className="px-4 py-2 border border-gray-700 rounded text-sm text-gray-300 hover:bg-[#111]"
            onClick={() => navigate('/dashboard')}
          >
            Back to Dashboard
          </button>
          <button className="text-sm text-gray-400" onClick={() => navigate(-1)}>Back</button>
        </div>
      </div>

      <div className="bg-black rounded-lg border border-gray-800 overflow-hidden">
        <table className="w-full text-left">
          <thead>
            <tr className="text-[10px] uppercase text-gray-500 border-b border-gray-800">
              <th className="px-4 py-3">Order</th>
              <th className="px-4 py-3">Agreed Price</th>
              <th className="px-4 py-3">Payment Status</th>
              <th className="px-4 py-3">Order Status</th>
              <th className="px-4 py-3">Raised By</th>
              <th className="px-4 py-3">Raised Against</th>
              <th className="px-4 py-3">Reason</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800">
            {isLoading ? (
              <tr><td colSpan={8} className="px-4 py-6 text-gray-500">Loading...</td></tr>
            ) : disputes && disputes.length > 0 ? (
              disputes.map((d) => {
                const needsAttention = needsEscrowAttention(d);

                return (
                  <tr
                    key={d._id}
                    className={`${needsAttention ? 'bg-red-950/40 hover:bg-red-950/60' : 'hover:bg-[#111]'} cursor-pointer`}
                    onClick={() => navigate(`/disputes/${d._id}`)}
                  >
                    <td className={`px-4 py-4 font-bold ${needsAttention ? 'text-red-400' : 'text-white'}`}>{d.orderId?._id ? `#${d.orderId._id.slice(-6)}` : d.orderId || 'N/A'}</td>
                    <td className={`px-4 py-4 ${needsAttention ? 'text-red-300' : 'text-gray-300'}`}>{d.orderId?.agreedPrice ? `₹${d.orderId.agreedPrice}` : '-'}</td>
                    <td className={`px-4 py-4 ${needsAttention ? 'text-red-400' : 'text-gray-300'}`}>{d.orderId?.paymentStatus || '-'}</td>
                    <td className={`px-4 py-4 ${needsAttention ? 'text-red-300' : 'text-gray-300'}`}>{d.orderId?.orderStatus || '-'}</td>
                    <td className={`px-4 py-4 ${needsAttention ? 'text-red-300' : 'text-gray-300'}`}>{d.raisedBy?.ownerName || d.raisedBy?.companyName || 'User'}</td>
                    <td className={`px-4 py-4 ${needsAttention ? 'text-red-300' : 'text-gray-300'}`}>{d.raisedAgainst?.ownerName || d.raisedAgainst?.companyName || 'User'}</td>
                    <td className={`px-4 py-4 text-sm ${needsAttention ? 'text-red-300' : 'text-gray-300'}`}>{d.reason}</td>
                    <td className={`px-4 py-4 text-sm ${needsAttention ? 'text-red-400' : 'text-gray-400'}`}>{d.status || (d.financeNotified ? 'Finance Notified' : 'Open')}</td>
                  </tr>
                );
              })
            ) : (
              <tr><td colSpan={8} className="px-4 py-6 text-gray-500">No disputes found</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default DisputesPage;

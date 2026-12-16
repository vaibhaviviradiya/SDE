import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { DISPUTE_FILES_BASE_URL, useDisputeQueries } from '../hooks/useDisputeQueries';

const getAttachmentUrl = (attachment: string) => {
  if (/^https?:\/\//i.test(attachment)) return attachment;

  const storedPath = attachment
    .replace(/\\/g, '/')
    .replace(/^\.?\//, '');
  const path =
    storedPath.match(/(?:^|\/)public\/(.+)$/i)?.[1] ||
    storedPath.match(/(?:^|\/)(uploads\/.+)$/i)?.[1] ||
    storedPath;
  const encodedPath = path.split('/').map(encodeURIComponent).join('/');

  return `${DISPUTE_FILES_BASE_URL}/${encodedPath}`;
};

const isImageAttachment = (attachment: string) => /\.(jpe?g|png|webp)(?:$|[?#])/i.test(attachment);

const DisputeDetails: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { useGetDisputeById, useMarkFinanceNotified } = useDisputeQueries();
  const { data: dispute, isLoading } = useGetDisputeById(id);
  const markMutation = useMarkFinanceNotified();
  const [locallyNotified, setLocallyNotified] = useState(false);

  if (isLoading) return <div className="p-6 text-gray-400">Loading...</div>;

  if (!dispute) return <div className="p-6 text-gray-400">Dispute not found</div>;

  const orderId =
    typeof dispute.orderId === 'object'
      ? dispute.orderId?._id || dispute.orderId?.orderId
      : dispute.orderId;

  const getNotifiedOrders = (): string[] => {
    try {
      return JSON.parse(localStorage.getItem('notifiedDisputeOrders') || '[]');
    } catch {
      return [];
    }
  };

  const alreadyNotified =
    Boolean(dispute.financeNotified) ||
    locallyNotified ||
    (orderId ? getNotifiedOrders().includes(String(orderId)) : false);

  const handleMarkFinanceNotified = () => {
    if (!id || alreadyNotified) return;

    markMutation.mutate(id, {
      onSuccess: () => {
        if (orderId) {
          const notifiedOrders = getNotifiedOrders();
          const normalizedOrderId = String(orderId);

          if (!notifiedOrders.includes(normalizedOrderId)) {
            localStorage.setItem(
              'notifiedDisputeOrders',
              JSON.stringify([...notifiedOrders, normalizedOrderId]),
            );
          }

          setLocallyNotified(true);
        }
      },
    });
  };

  return (
    <div className="min-h-screen p-6 bg-black">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-bold text-white">Dispute Details</h2>
        <button className="text-sm text-gray-400" onClick={() => navigate(-1)}>Back</button>
      </div>

      <div className="bg-black rounded-lg p-6 border border-gray-800 text-gray-300">
        <p className="text-sm mb-2"><strong>Order:</strong> <span className="text-white">{dispute.orderId?._id || dispute.orderId}</span></p>
        <p className="text-sm mb-2"><strong>Agreed Price:</strong> <span className="text-white">{dispute.orderId?.agreedPrice ? `₹${dispute.orderId.agreedPrice}` : '-'}</span></p>
        <p className="text-sm mb-2"><strong>Payment Status:</strong> <span className="text-white">{dispute.orderId?.paymentStatus || '-'}</span></p>
        <p className="text-sm mb-2"><strong>Order Status:</strong> <span className="text-white">{dispute.orderId?.orderStatus || '-'}</span></p>
        <p className="text-sm mb-2"><strong>Raised By:</strong> <span className="text-white">{dispute.raisedBy?.ownerName || dispute.raisedBy?.companyName || dispute.raisedBy?._id}</span></p>
        <p className="text-sm mb-2"><strong>Raised Against:</strong> <span className="text-white">{dispute.raisedAgainst?.ownerName || dispute.raisedAgainst?.companyName || dispute.raisedAgainst?._id}</span></p>
        <p className="text-sm mb-2"><strong>Reason:</strong> <span className="text-white">{dispute.reason}</span></p>
        <p className="text-sm mb-2"><strong>Details:</strong> <span className="text-white">{dispute.details || '-'}</span></p>
        <p className="text-sm mb-2"><strong>Status:</strong> <span className="text-white">{dispute.status || (dispute.financeNotified ? 'Finance Notified' : 'Open')}</span></p>

        {Array.isArray(dispute.attachments) && dispute.attachments.length > 0 && (
          <div className="mt-4">
            <p className="text-sm font-bold mb-2 text-gray-300">Attachments</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {dispute.attachments.map((attachment, i) => {
                const attachmentUrl = getAttachmentUrl(attachment);

                return (
                  <a
                    key={`${attachment}-${i}`}
                    href={attachmentUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#d4af37] underline"
                  >
                    {isImageAttachment(attachment) ? (
                      <img
                        src={attachmentUrl}
                        alt={`Dispute evidence ${i + 1}`}
                        loading="lazy"
                        className="h-48 w-full rounded border border-gray-800 bg-gray-900 object-contain"
                      />
                    ) : (
                      `Attachment ${i + 1}`
                    )}
                  </a>
                );
              })}
            </div>
          </div>
        )}

        <div className="mt-6 flex gap-3">
          {alreadyNotified ? (
            <div className="px-4 py-2 bg-green-600 text-white font-bold rounded cursor-default">
              ✓ Finance Notified &amp; Funds Frozen
            </div>
          ) : (
            <button
              onClick={handleMarkFinanceNotified}
              disabled={markMutation.isPending}
              className="px-4 py-2 bg-[#d4af37] text-black font-bold rounded disabled:opacity-50"
            >
              {markMutation.isPending ? 'Notifying Finance...' : 'Mark Finance Notified'}
            </button>
          )}
          <button onClick={() => navigate('/disputes')} className="px-4 py-2 border border-gray-700 rounded text-gray-300">Back to list</button>
        </div>
      </div>
    </div>
  );
};

export default DisputeDetails;

import { useEffect, useState } from 'react';
import { Button, Spinner } from 'react-bootstrap';
import { generateReceiptPDF } from '../utils/generateReceiptPDF';
import './receipt.scss';

const fmt = (n) => Number(n).toLocaleString('en-IN', { minimumFractionDigits: 2 });
const fmtDate = (d) => d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' }) : '—';

const ACCENT = '#6B2C91';

export default function MembershipSlip({ subscription, onClose, autoDownload }) {
    const [downloading, setDownloading] = useState(false);

    const rows = [
        ['Member Name', subscription.donorName],
        ['Email', subscription.email],
        ['Phone', subscription.mobile],
        ['Plan', subscription.planName],
        ['Duration', subscription.duration],
        subscription.startDate && ['Start Date', fmtDate(subscription.startDate)],
        ['Valid Till', subscription.endDate ? fmtDate(subscription.endDate) : 'Lifetime'],
        ['Date of Payment', fmtDate(subscription.createdAt)],
        subscription.transactionId && ['Transaction ID', subscription.transactionId],
    ].filter(Boolean);

    const download = async () => {
        setDownloading(true);
        try {
            await generateReceiptPDF({
                receiptNumber: subscription.receiptNumber,
                subtitle: 'Membership Receipt',
                rows,
                amountLabel: 'Amount Paid',
                amount: subscription.amount,
                filename: `Membership-Receipt-${subscription.receiptNumber}`,
            });
        } finally { setDownloading(false); }
    };

    useEffect(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }, []);

    useEffect(() => {
        if (autoDownload && subscription) {
            const t = setTimeout(download, 800);
            return () => clearTimeout(t);
        }
    }, [autoDownload, subscription]);

    return (
        <div className="receipt-wrapper">
            <div className="receipt-actions">
                {onClose && (
                    <Button variant="outline-secondary" size="sm" onClick={onClose}>
                        ← View My Membership
                    </Button>
                )}
                <Button size="sm" style={{ background: ACCENT, border: 'none' }} onClick={download} disabled={downloading}>
                    {downloading ? <><Spinner size="sm" className="me-1" />Generating…</> : '⬇ Download Receipt'}
                </Button>
            </div>

            <div className="receipt-card" style={{ '--receipt-accent': ACCENT }}>
                <div className="receipt-card-header">
                    <img src="/images/wb_logo1.png" alt="Logo" crossOrigin="anonymous" />
                    <h2>Vishwa Geeta Pratishthan</h2>
                    <p>Membership Receipt / सदस्यता रसीद</p>
                </div>

                <div className="receipt-card-body">
                    <div className="receipt-no">
                        <div className="receipt-no-label">Receipt Number</div>
                        <span className="receipt-no-value">{subscription.receiptNumber}</span>
                    </div>

                    <table className="receipt-table">
                        <tbody>
                            {rows.map(([label, value]) => (
                                <tr key={label}>
                                    <td className="receipt-td-label">{label}</td>
                                    <td className="receipt-td-value">{value}</td>
                                </tr>
                            ))}
                            <tr className="receipt-amount-row">
                                <td>Amount Paid</td>
                                <td>₹{fmt(subscription.amount)}</td>
                            </tr>
                        </tbody>
                    </table>

                    <div className="receipt-acknowledgement">
                        We gratefully acknowledge receipt of your contribution.
                    </div>
                </div>

                <div className="receipt-card-footer">
                    <p>This is a computer-generated receipt and does not require a signature.</p>
                </div>
            </div>
        </div>
    );
}

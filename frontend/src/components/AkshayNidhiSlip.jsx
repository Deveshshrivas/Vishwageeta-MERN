import { useEffect, useState } from 'react';
import { Button, Spinner } from 'react-bootstrap';
import { generateReceiptPDF } from '../utils/generateReceiptPDF';
import './receipt.scss';

const fmt = (n) => Number(n).toLocaleString('en-IN', { minimumFractionDigits: 2 });
const fmtDate = (d) => new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' });

const ACCENT = '#b8621a';

export default function AkshayNidhiSlip({ donation, onClose, autoDownload }) {
    const [downloading, setDownloading] = useState(false);

    const rows = [
        ['Donor Name', donation.donorName],
        ['Mobile', donation.mobile],
        donation.panNumber && ['PAN Number', donation.panNumber],
        ['Date', fmtDate(donation.createdAt)],
        donation.transactionId && ['Transaction ID', donation.transactionId],
    ].filter(Boolean);

    const download = async () => {
        setDownloading(true);
        try {
            await generateReceiptPDF({
                receiptNumber: donation.receiptNumber,
                subtitle: 'Akshay Nidhi Receipt',
                rows,
                amountLabel: 'Amount',
                amount: donation.amount,
                filename: `AkshayNidhi-Receipt-${donation.receiptNumber}`,
            });
        } finally { setDownloading(false); }
    };

    useEffect(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }, []);

    useEffect(() => {
        if (autoDownload && donation) {
            const t = setTimeout(download, 800);
            return () => clearTimeout(t);
        }
    }, [autoDownload, donation]);

    return (
        <div className="receipt-wrapper">
            <div className="receipt-actions">
                {onClose && (
                    <Button variant="outline-secondary" size="sm" onClick={onClose}>
                        ← Make Another Samarpan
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
                    <p>Akshay Nidhi Receipt / अक्षयनिधि रसीद</p>
                </div>

                <div className="receipt-card-body">
                    <div className="receipt-no">
                        <div className="receipt-no-label">Receipt Number</div>
                        <span className="receipt-no-value">{donation.receiptNumber}</span>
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
                                <td>Amount</td>
                                <td>₹{fmt(donation.amount)}</td>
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

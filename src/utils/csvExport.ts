import type { Order } from '../types.ts';

function escapeCsvCell(value: string | number): string {
  const str = String(value ?? '');
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function formatDateParts(iso: string): { date: string; time: string } {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) {
    return { date: '', time: '' };
  }
  const year = parsed.getFullYear();
  const month = String(parsed.getMonth() + 1).padStart(2, '0');
  const day = String(parsed.getDate()).padStart(2, '0');
  const hours = String(parsed.getHours()).padStart(2, '0');
  const minutes = String(parsed.getMinutes()).padStart(2, '0');
  return {
    date: `${year}-${month}-${day}`,
    time: `${hours}:${minutes}`,
  };
}

export function buildOrdersCsvContent(orders: Order[]): string {
  const headers = [
    'Order ID',
    'Date',
    'Time',
    'Customer Name',
    'Customer Phone',
    'Delivery Address',
    'Status',
    'Language',
    'Items Ordered',
    'Total Quantity',
    'Total Amount (INR)',
    'Included In Revenue',
    'Order Source',
    'Parse Engine',
    'Customer Input',
    'Order Note / Feedback',
  ];

  const sorted = [...orders].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  const rows = sorted.map((order) => {
    const { date, time } = formatDateParts(order.createdAt);
    const itemsSummary = order.items
      .map((item) => `${item.quantity} x ${item.name} (INR ${item.unitPrice})`)
      .join('; ');
    const totalQty = order.items.reduce((sum, item) => sum + item.quantity, 0);
    const includedInRevenue = order.status === 'Rejected' ? 'No' : 'Yes';
    const orderSource = order.isDemo ? 'Demo Order' : 'Live Customer Order';

    return [
      order.id,
      date,
      time,
      order.customerName,
      order.customerPhone,
      order.customerAddress,
      order.status,
      order.language.toUpperCase(),
      itemsSummary,
      totalQty,
      order.totalAmount,
      includedInRevenue,
      orderSource,
      order.aiMode,
      order.transcript,
      order.customerNote ?? '',
    ]
      .map(escapeCsvCell)
      .join(',');
  });

  // Prefix UTF-8 BOM so Excel preserves Telugu and Hindi characters cleanly
  return `\uFEFF${[headers.map(escapeCsvCell).join(','), ...rows].join('\r\n')}`;
}

export function downloadOrdersCsv(orders: Order[]): void {
  const csvContent = buildOrdersCsvContent(orders);
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const today = new Date();
  const dateStamp = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(
    2,
    '0'
  )}-${String(today.getDate()).padStart(2, '0')}`;

  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `voice-vyapari-orders-${dateStamp}.csv`);
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);
}

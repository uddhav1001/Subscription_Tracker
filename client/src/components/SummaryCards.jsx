import { formatCurrency } from '../utils/format.js';

function SummaryCards({ summary }) {
  const items = [
    {
      label: 'Monthly Spend',
      value: formatCurrency(summary.totalMonthlySpend),
      hint: 'Active subscriptions',
    },
    {
      label: 'Yearly Spend',
      value: formatCurrency(summary.totalYearlySpend),
      hint: 'Projected annual total',
    },
    {
      label: 'Active Subscriptions',
      value: summary.activeCount,
      hint: 'Currently billed',
    },
    {
      label: 'Renewing Soon',
      value: summary.upcomingRenewals.length,
      hint: 'Within the next 7 days',
    },
  ];

  return (
    <section className="summary-grid" aria-label="Subscription summary">
      {items.map((item) => (
        <article className="summary-card" key={item.label}>
          <div className="summary-label">{item.label}</div>
          <div className="summary-value">{item.value}</div>
          <div className="summary-hint">{item.hint}</div>
        </article>
      ))}
    </section>
  );
}

export default SummaryCards;

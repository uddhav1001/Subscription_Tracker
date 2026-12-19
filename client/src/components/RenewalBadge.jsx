function RenewalBadge({ daysUntilRenewal, status = 'active' }) {
  if (status === 'cancelled') {
    return <span className="badge badge-neutral">Cancelled</span>;
  }

  if (daysUntilRenewal < 0) {
    return <span className="badge badge-red">Overdue</span>;
  }

  if (daysUntilRenewal === 0) {
    return <span className="badge badge-red">Renews today</span>;
  }

  if (daysUntilRenewal <= 3) {
    const label = daysUntilRenewal === 1 ? 'Renews in 1 day' : `Renews in ${daysUntilRenewal} days`;
    return <span className="badge badge-orange">{label}</span>;
  }

  if (daysUntilRenewal <= 7) {
    return <span className="badge badge-yellow">Renews in {daysUntilRenewal} days</span>;
  }

  return <span className="badge badge-neutral">In {daysUntilRenewal} days</span>;
}

export default RenewalBadge;

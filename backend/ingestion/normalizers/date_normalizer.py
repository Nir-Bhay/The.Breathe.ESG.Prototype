import datetime
from calendar import monthrange

class DateNormalizer:
    """
    Standardizes dates and handles billing period proration for non-calendar monthly datasets.
    """

    @classmethod
    def prorate_period(cls, start_date, end_date, total_value):
        """
        Prorates a total value across the calendar months it spans.
        E.g. 2025-01-15 to 2025-02-14 with 1200 kWh:
        - January: 17 days -> 680 kWh
        - February: 14 days -> 560 kWh

        Returns a list of dicts: [{'month': '2025-01', 'value': 680.0, 'days': 17}, ...]
        """
        if not isinstance(start_date, datetime.date) or not isinstance(end_date, datetime.date):
            return [{"month": None, "value": total_value, "days": 1}]

        if start_date > end_date:
            raise ValueError("Start date cannot be after end date")

        total_days = (end_date - start_date).days + 1
        if total_days <= 0:
            return [{"month": start_date.strftime("%Y-%m"), "value": total_value, "days": 1}]

        daily_rate = total_value / total_days
        prorated_months = []

        current_date = start_date
        while current_date <= end_date:
            year = current_date.year
            month = current_date.month
            
            # Find the end of the current month, or the end_date if it's earlier
            _, last_day_of_month = monthrange(year, month)
            month_end = datetime.date(year, month, last_day_of_month)
            period_end_for_month = min(month_end, end_date)

            days_in_month_for_period = (period_end_for_month - current_date).days + 1
            month_value = days_in_month_for_period * daily_rate

            prorated_months.append({
                "month": f"{year:04d}-{month:02d}",
                "value": round(month_value, 5),
                "days": days_in_month_for_period,
                "start_date": current_date,
                "end_date": period_end_for_month
            })

            # Move to the first day of the next month
            current_date = period_end_for_month + datetime.timedelta(days=1)

        return prorated_months

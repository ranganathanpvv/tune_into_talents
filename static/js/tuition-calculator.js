export function initTuitionCalculator() {
    const formatSelect = document.getElementById('formatSelect');
    if (!formatSelect) return;

    formatSelect.addEventListener('change', async function () {
        const formatId = this.value;
        const breakdown = document.getElementById('feeBreakdown');

        if (!formatId) {
            breakdown.classList.add('hidden');
            return;
        }

        try {
            const response = await fetch('/api/calculate-fee', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ format_id: formatId })
            });

            if (response.ok) {
                const data = await response.json();
                updateBreakdownUI(
                    data.title,
                    '₹' + data.monthly_fee,
                    '₹' + data.admission_fee,
                    '₹' + data.total_first_month
                );
            } else {
                fallbackCalculator(formatId);
            }
        } catch (error) {
            fallbackCalculator(formatId);
        }
    });
}

function updateBreakdownUI(title, monthly, admission, total) {
    const breakdown = document.getElementById('feeBreakdown');
    document.getElementById('calcTitle').innerText = title;
    document.getElementById('calcMonthly').innerText = monthly;
    document.getElementById('calcAdmission').innerText = admission;
    document.getElementById('calcTotal').innerText = total;
    breakdown.classList.remove('hidden');
}

function fallbackCalculator(id) {
    if (id === "1") {
        updateBreakdownUI("1-on-1 Individual Class", "₹3,500", "₹500", "₹4,000");
    } else if (id === "2") {
        updateBreakdownUI("Duo Batch (2 Students)", "₹2,200", "₹500", "₹2,700");
    }
}
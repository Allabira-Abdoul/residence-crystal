import { Component, computed, inject, signal } from '@angular/core';
import { I18nService } from '../../core/i18n/i18n.service';

interface KpiCard {
  label: string;
  value: string;
  hint: string;
  tone?: 'default' | 'positive' | 'warning';
}

interface AllocationRow {
  night: string;
  date: string;
  week: string;
  amount: string;
  status: string;
  statusKey: 'earned' | 'advance' | 'departure';
}

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent {
  protected readonly i18n = inject(I18nService);
  protected readonly selectedPeriod = signal<'week' | 'month' | 'year'>('week');

  protected readonly periods = computed(() => [
    { id: 'week' as const, label: this.i18n.dict().dashboard.periodWeek },
    { id: 'month' as const, label: this.i18n.dict().dashboard.periodMonth },
    { id: 'year' as const, label: this.i18n.dict().dashboard.periodYear },
  ]);

  protected readonly summaryCards = computed<KpiCard[]>(() => {
    const kpi = this.i18n.dict().dashboard.kpi;
    return [
      { label: kpi.earnedRevenue.label, value: '60 000 XAF', hint: kpi.earnedRevenue.hint, tone: 'positive' },
      { label: kpi.cashReceived.label, value: '90 000 XAF', hint: kpi.cashReceived.hint, tone: 'positive' },
      { label: kpi.expensesIncurred.label, value: '0 XAF', hint: kpi.expensesIncurred.hint },
      { label: kpi.cashPaid.label, value: '0 XAF', hint: kpi.cashPaid.hint },
      { label: kpi.netCashFlow.label, value: '90 000 XAF', hint: kpi.netCashFlow.hint, tone: 'positive' },
      { label: kpi.operatingResult.label, value: '60 000 XAF', hint: kpi.operatingResult.hint },
      { label: kpi.outstandingBalances.label, value: '0 XAF', hint: kpi.outstandingBalances.hint },
      { label: kpi.customerAdvances.label, value: '30 000 XAF', hint: kpi.customerAdvances.hint, tone: 'warning' },
      { label: kpi.outstandingExpenses.label, value: '0 XAF', hint: kpi.outstandingExpenses.hint },
    ];
  });

  protected readonly occupancyMetrics = computed(() => {
    const occ = this.i18n.dict().dashboard.occupancy;
    return [
      { label: occ.availableNights, value: '—' },
      { label: occ.occupiedNights, value: '3' },
      { label: occ.blockedNights, value: '—' },
      { label: occ.occupancyRate, value: '—' },
      { label: occ.averageNightlyRate, value: '30 000 XAF' },
    ];
  });

  // Sample nightly allocation from README.md (Saturday 11 July – Tuesday 14 July)
  protected readonly nightlyAllocationExample = computed<AllocationRow[]>(() => {
    const a = this.i18n.dict().dashboard.allocation;
    const isFr = this.i18n.language() === 'fr';
    return [
      {
        night: a.night1,
        date: isFr ? 'Sam 11 juil. 2026' : 'Sat 11 Jul 2026',
        week: isFr ? '6–12 juil.' : '6–12 Jul',
        amount: '30 000 XAF',
        status: a.statusEarned,
        statusKey: 'earned',
      },
      {
        night: a.night2,
        date: isFr ? 'Dim 12 juil. 2026' : 'Sun 12 Jul 2026',
        week: isFr ? '6–12 juil.' : '6–12 Jul',
        amount: '30 000 XAF',
        status: a.statusEarned,
        statusKey: 'earned',
      },
      {
        night: a.night3,
        date: isFr ? 'Lun 13 juil. 2026' : 'Mon 13 Jul 2026',
        week: isFr ? '13–19 juil.' : '13–19 Jul',
        amount: '30 000 XAF',
        status: a.statusAdvance,
        statusKey: 'advance',
      },
      {
        night: a.checkout,
        date: isFr ? 'Mar 14 juil. 2026' : 'Tue 14 Jul 2026',
        week: a.notBilled,
        amount: '0 XAF',
        status: a.statusDeparture,
        statusKey: 'departure',
      },
    ];
  });

  protected selectPeriod(period: 'week' | 'month' | 'year'): void {
    this.selectedPeriod.set(period);
  }
}

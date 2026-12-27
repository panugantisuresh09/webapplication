import { Component, OnInit, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';
import { selectCommerce } from '../store/commerce.selectors';
import { DataLoader } from '../shared/data-loader';
import { loadDashboardData } from '../store/commerce.actions';

@Component({
  selector: 'app-dashboard-overview',
  imports: [RouterLink, DataLoader],
  template: `
    <section class="workspace-page">
      <app-data-loader
        [loading]="loading()"
        [error]="error()"
        message="Loading dashboard data from the APIs…"
      />
      <div class="workspace-heading">
        <div>
          <span class="workspace-kicker">COMMERCE &amp; SALES MANAGEMENT PLATFORM</span>
          <h1>Dashboard</h1>
          <p>High-level overview of platform performance and pending actions.</p>
        </div>
        <a routerLink="/orders" class="primary-action">Review orders <span>→</span></a>
      </div>
      <div class="overview-cards">
        @for (card of stats(); track card.label) {
          <article class="overview-card">
            <span>{{ card.label }}</span><strong>{{ card.value }}</strong>
            <small
              ><i>{{ card.trend }}</i> {{ card.note }}</small
            ><b class="overview-icon">{{ card.icon }}</b>
          </article>
        }
      </div>
      <div class="dashboard-panels">
        <article class="content-card activity-panel">
          <div class="card-title">
            <div>
              <h2>Recent orders</h2>
              <p>Latest multi-vendor order activity</p>
            </div>
            <a routerLink="/orders">View all</a>
          </div>
          @for (order of recentOrders(); track order.id) {
            <div class="activity-item">
              <span class="activity-mark order-mark">O</span>
              <div>
                <strong>Order {{ order.id }} · {{ order.status }}</strong
                ><small>{{ order.customer }} · {{ order.amount }}</small>
              </div>
              <time>{{ order.time }}</time>
            </div>
          }
        </article>
        <article class="content-card activity-panel">
          <div class="card-title">
            <div>
              <h2>Commission &amp; settlements</h2>
              <p>Latest finance activity</p>
            </div>
            <a routerLink="/finance">View finance</a>
          </div>
          @for (item of financeActivity(); track item.id) {
            <div class="activity-item">
              <span class="activity-mark payment-mark">$</span>
              <div>
                <strong>{{ item.title }}</strong><small
                  >{{ item.detail }} · {{ item.amount }}</small
                >
              </div>
              <time>{{ item.time }}</time>
            </div>
          }
        </article>
      </div>
    </section>
  `,
  styleUrl: './dashboard.css',
})
export class DashboardOverview implements OnInit {
  private readonly store = inject(Store);
  private readonly commerce = this.store.selectSignal(selectCommerce);
  readonly loading = computed(() => this.commerce().loading.dashboard);
  readonly error = computed(() => this.commerce().errors.dashboard);

  ngOnInit(): void {
    this.store.dispatch(loadDashboardData());
  }
  readonly stats = computed(() => {
    const summary = this.commerce().dashboard;
    const currency = summary?.currency ?? 'USD';
    return [
      {
        label: 'Total sales (GMV)',
        value: this.money(summary?.salesGmv ?? 0, currency),
        trend: summary ? `${summary.orders ?? summary.recentOrders.length}` : '—',
        note: 'orders in period',
        icon: '↗',
      },
      {
        label: 'Commission revenue',
        value: this.money(summary?.commissionRevenue ?? 0, currency),
        trend: summary ? `${summary.settlements ?? summary.recentSettlements.length}` : '—',
        note: 'settlements',
        icon: '◈',
      },
      {
        label: 'Active vendors',
        value: `${summary?.activeVendors ?? 0}`,
        trend: summary ? 'Live' : '—',
        note: 'vendor accounts',
        icon: '♙',
      },
      {
        label: 'Catalog products',
        value: `${summary?.catalogProducts ?? 0}`,
        trend: summary ? 'Live' : '—',
        note: 'products',
        icon: '◷',
      },
    ];
  });

  readonly recentOrders = computed(() =>
    (this.commerce().dashboard?.recentOrders ?? []).slice(0, 3).map((order) => ({
      id: order.id,
      customer: order.customerName,
      amount: this.money(order.total, order.currency),
      status: order.status,
      time: new Date(order.createdAt).toLocaleString(),
    })),
  );

  readonly financeActivity = computed(() =>
    (this.commerce().dashboard?.recentSettlements ?? []).slice(0, 3).map((settlement) => ({
      id: settlement.id,
      title: settlement.status,
      detail: settlement.vendorName,
      amount: this.money(settlement.commission, settlement.currency),
      time: new Date(settlement.createdAt).toLocaleString(),
    })),
  );

  private money(value: number, currency: string): string {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(value);
  }
}

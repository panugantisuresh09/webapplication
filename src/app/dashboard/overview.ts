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
  readonly loading = computed(() => Object.values(this.commerce().loading).some(Boolean));
  readonly error = computed(() => Object.values(this.commerce().errors).find(Boolean) ?? null);

  ngOnInit(): void {
    this.store.dispatch(loadDashboardData());
  }
  readonly stats = computed(() => {
    const { orders, vendors, settlements, loading } = this.commerce();
    const sales = orders.reduce((sum, order) => sum + order.total, 0);
    const commission = settlements.reduce((sum, settlement) => sum + settlement.commission, 0);
    return [
      {
        label: 'Total sales (GMV)',
        value: this.money(sales),
        trend: loading ? 'Loading' : `${orders.length}`,
        note: 'cart records loaded',
        icon: '↗',
      },
      {
        label: 'Commission revenue',
        value: this.money(commission),
        trend: loading ? 'Loading' : `${settlements.length}`,
        note: 'estimated settlements',
        icon: '◈',
      },
      {
        label: 'Active vendors',
        value: `${vendors.length}`,
        trend: loading ? 'Loading' : 'Live',
        note: 'user records',
        icon: '♙',
      },
      {
        label: 'Catalog products',
        value: `${this.commerce().products.length}`,
        trend: loading ? 'Loading' : 'Live',
        note: 'product records',
        icon: '◷',
      },
    ];
  });

  readonly recentOrders = computed(() =>
    this.commerce()
      .orders.slice(0, 3)
      .map((order) => ({
        id: order.orderId,
        customer: order.customer,
        amount: this.money(order.total),
        status: order.status,
        time: order.placed,
      })),
  );

  readonly financeActivity = computed(() =>
    this.commerce()
      .settlements.slice(0, 3)
      .map((settlement) => ({
        id: settlement.settlementId,
        title: 'Estimated commission',
        detail: settlement.period,
        amount: this.money(settlement.commission),
        time: 'Live cart data',
      })),
  );

  private money(value: number): string {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
  }
}

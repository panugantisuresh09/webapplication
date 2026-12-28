import { HttpErrorResponse } from '@angular/common/http';
import {
  afterNextRender,
  Component,
  effect,
  ElementRef,
  inject,
  Injector,
  signal,
  ViewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import {
  ApiList,
  DashboardSummary,
  OrderRecord,
  ProductRecord,
  VendorRecord,
} from '../models/api.models';
import { AuthState } from '../auth.guard';
import { CommerceApiService } from '../services/commerce-api.service';

type ChatMessage = {
  role: 'assistant' | 'user';
  text: string;
  action?: { label: string; route: string };
};
type SearchRecord = ProductRecord | VendorRecord | OrderRecord;

@Component({
  selector: 'app-chat-widget',
  imports: [FormsModule, RouterLink],
  templateUrl: './chat-widget.html',
  styleUrl: './chat-widget.css',
})
export class ChatWidget {
  private readonly minimumLoadingMs = 5200;
  private readonly signInFeedbackMs = 2500;
  private readonly api = inject(CommerceApiService);
  private readonly authState = inject(AuthState);
  private readonly injector = inject(Injector);
  readonly authenticated = this.authState.isAuthenticated;
  private pendingQuery: string | null = null;
  private wasAuthenticated = false;
  private loadingStartedAt = 0;
  private responseTimer: ReturnType<typeof setTimeout> | null = null;

  isOpen = false;
  query = '';
  readonly isLoading = signal(false);
  readonly loadingLabel = signal('Searching your workspace…');
  readonly messages = signal<ChatMessage[]>([this.welcomeMessage()]);
  @ViewChild('messageList') private messageList?: ElementRef<HTMLElement>;

  constructor() {
    effect(() => {
      const authenticated = this.authenticated();
      if (authenticated && !this.wasAuthenticated) {
        this.wasAuthenticated = true;
        if (this.pendingQuery) {
          const pendingQuery = this.pendingQuery;
          this.pendingQuery = null;
          this.isOpen = true;
          this.addMessage({
            role: 'assistant',
            text: 'You’re signed in. I’ll continue with the search you asked for.',
          });
          this.search(pendingQuery);
        } else {
          this.isLoading.set(true);
          this.loadingLabel.set('Finishing sign-in…');
          this.responseTimer = setTimeout(() => {
            this.responseTimer = null;
            this.finishReply(
              'You’re signed in. I can now search workspace data and reports for you.',
              undefined,
              true,
            );
          }, this.signInFeedbackMs);
        }
      } else if (!authenticated && this.wasAuthenticated) {
        this.wasAuthenticated = false;
        this.pendingQuery = null;
        if (this.responseTimer) clearTimeout(this.responseTimer);
        this.responseTimer = null;
        this.loadingStartedAt = 0;
        this.isLoading.set(false);
        this.loadingLabel.set('Searching your workspace…');
        this.messages.set([this.welcomeMessage()]);
        this.scheduleScrollToLatest();
      }
    });
  }

  get suggestions(): string[] {
    return this.authenticated()
      ? ['List orders', 'List products', 'Sales summary']
      : ['What can you help with?', 'How do I sign in?'];
  }

  toggle(): void {
    this.isOpen = !this.isOpen;
    if (this.isOpen) this.scheduleScrollToLatest();
  }

  askSuggestion(suggestion: string): void {
    this.query = suggestion;
    this.send();
  }

  send(): void {
    const query = this.query.trim();
    if (!query || this.isLoading()) return;

    this.addMessage({ role: 'user', text: query });
    this.query = '';

    const normalized = query.toLowerCase();
    if (
      /^(hi|hello|hey|hiya|howdy|good morning|good afternoon|good evening)[!.?,\s]*$/i.test(query)
    ) {
      this.reply(
        this.authenticated()
          ? 'Hi! What would you like to look up today?'
          : 'Hi there! How can I help you today?',
      );
      return;
    }

    if (/^(thanks|thank you|thx)[!.?,\s]*$/i.test(query)) {
      this.reply('You’re welcome! Let me know if you need anything else.');
      return;
    }

    if (
      /\b(help|what can you do|what do you do|more details|tell me more|features|about)\b/.test(
        normalized,
      )
    ) {
      this.reply(
        this.authenticated()
          ? 'I can look up orders by ID, customer, or status; find products by name, brand, or SKU; find vendors; and summarize sales, commission revenue, and platform activity. Try “Find order 1042” or “Show sales summary”.'
          : 'I can explain the workspace and help you find your way around. After you sign in, I can search orders, products, and vendors, and summarize sales and commission activity. Your account data is only available after sign-in.',
        this.authenticated() ? undefined : { label: 'Go to sign in', route: '/login' },
      );
      return;
    }

    if (/\b(login|log in|sign in|signin)\b/.test(normalized)) {
      this.reply(
        this.authenticated()
          ? 'You’re already signed in. I can search your workspace data or show a sales summary.'
          : 'To access orders, products, vendors, and reports, please sign in with your Commerce Platform account. I can continue your search automatically after sign-in.',
        this.authenticated()
          ? undefined
          : { label: 'Go to sign in', route: '/login' },
      );
      return;
    }

    if (!this.authenticated()) {
      this.pendingQuery = query;
      this.reply(
        'I can help with that once you’re signed in. Please sign in to securely search workspace data; I’ll continue this request when you return.',
        { label: 'Go to sign in', route: '/login' },
      );
      return;
    }

    this.search(query, normalized);
  }

  private search(query: string, normalized = query.toLowerCase()): void {
    this.loadingStartedAt = Date.now();
    this.loadingLabel.set('Searching your workspace…');
    this.isLoading.set(true);
    this.scheduleScrollToLatest();
    if (/\b(sales|gmv|revenue|summary|overview|metrics|dashboard)\b/.test(normalized)) {
      this.api.getDashboardSummary().subscribe({
        next: (summary) => this.reply(this.dashboardAnswer(summary), undefined, true),
        error: (error: unknown) => this.fail(error, true),
      });
      return;
    }

    if (/\b(vendor|vendors|supplier|suppliers)\b/.test(normalized)) {
      this.api.getVendors({ page: 1, pageSize: 100 }).subscribe({
        next: (result) =>
          this.reply(
            this.searchAnswer(
              result,
              query,
              (record) =>
                [
                  record.name,
                  record.businessName,
                  record.id,
                  record.contact,
                  record.contactName,
                  record.email,
                  record.category,
                  record.region,
                  record.status,
                  record.verification,
                ]
                  .filter(Boolean)
                  .join(' '),
              (record) =>
                `${record.name ?? record.businessName ?? record.id} · ${record.category} · ${record.status} · ${record.region ?? record.address?.region ?? record.address?.country ?? 'Region unknown'}`,
            ),
            undefined,
            true,
          ),
        error: (error: unknown) => this.fail(error, true),
      });
      return;
    }

    if (/\b(order|orders|shipment|shipments|fulfillment|fulfilment)\b/.test(normalized)) {
      this.api.getOrders({ page: 1, pageSize: 100 }).subscribe({
        next: (result) =>
          this.reply(
            this.searchAnswer(
              result,
              query,
              (record) =>
                [record.orderId, record.customer, record.status, record.fulfillment, record.placed]
                  .filter(Boolean)
                  .join(' '),
              (record) =>
                `Order ${record.orderId} · ${record.customer} · ${record.status} · ${this.money(record.total)}`,
            ),
            undefined,
            true,
          ),
        error: (error: unknown) => this.fail(error, true),
      });
      return;
    }

    if (/\b(product|products|catalog|inventory|stock|sku)\b/.test(normalized)) {
      this.api.getProducts({ page: 1, pageSize: 100 }).subscribe({
        next: (result) =>
          this.reply(
            this.searchAnswer(
              result,
              query,
              (record) =>
                [
                  record.id,
                  record.sku,
                  record.product,
                  record.title,
                  record.description,
                  record.category,
                  record.brand,
                  record.status,
                ]
                  .filter(Boolean)
                  .join(' '),
              (record) =>
                `${record.product ?? record.title ?? record.sku} · SKU ${record.sku} · ${this.money(record.price, record.currency)} · ${record.inventory} in stock`,
            ),
            undefined,
            true,
          ),
        error: (error: unknown) => this.fail(error, true),
      });
      return;
    }

    this.searchAll(query);
  }

  private searchAll(query: string): void {
    forkJoin({
      vendors: this.api.getVendors({ page: 1, pageSize: 100 }),
      products: this.api.getProducts({ page: 1, pageSize: 100 }),
      orders: this.api.getOrders({ page: 1, pageSize: 100 }),
    }).subscribe({
      next: ({ vendors, products, orders }) => {
        const result: ApiList<SearchRecord> = {
          data: [...products.data, ...vendors.data, ...orders.data],
          page: 1,
          pageSize: products.data.length + vendors.data.length + orders.data.length,
          total: products.total + vendors.total + orders.total,
        };
        this.reply(
          this.searchAnswer(
            result,
            query,
            (record) => {
              if ('orderId' in record) {
                return [record.orderId, record.customer, record.status, record.fulfillment].join(
                  ' ',
                );
              }
              if ('sku' in record) {
                return [
                  record.id,
                  record.sku,
                  record.product,
                  record.title,
                  record.description,
                  record.category,
                  record.brand,
                  record.status,
                ]
                  .filter(Boolean)
                  .join(' ');
              }
              return [
                record.name,
                record.businessName,
                record.id,
                record.contact,
                record.contactName,
                record.email,
                record.category,
                record.region,
                record.status,
              ]
                .filter(Boolean)
                .join(' ');
            },
            (record) => {
              if ('orderId' in record) {
                return `Order ${record.orderId} · ${record.customer} · ${record.status} · ${this.money(record.total)}`;
              }
              if ('sku' in record) {
                return `${record.product ?? record.title ?? record.sku} · SKU ${record.sku} · ${this.money(record.price, record.currency)} · ${record.inventory} in stock`;
              }
              return `${record.name ?? record.businessName ?? record.id} · ${record.category} · ${record.status}`;
            },
          ),
          undefined,
          true,
        );
      },
      error: (error: unknown) => this.fail(error, true),
    });
  }

  private searchAnswer<T extends SearchRecord>(
    result: ApiList<T>,
    query: string,
    searchableText: (record: T) => string,
    formatRecord: (record: T) => string,
  ): string {
    const terms = this.searchTerms(query);
    const matches = result.data
      .map((record) => {
        const text = searchableText(record).toLowerCase();
        return { record, score: terms.filter((term) => text.includes(term)).length };
      })
      .filter(({ score }) => terms.length === 0 || score > 0)
      .sort((left, right) => right.score - left.score)
      .slice(0, 5);

    if (matches.length === 0) {
      return `I couldn't find a match in the first ${result.data.length} records returned by the API. Try a different name, ID, or keyword.`;
    }

    const lines = matches.map(({ record }) => `• ${formatRecord(record)}`);
    if (terms.length === 0) {
      return `Here are ${matches.length} records from the API:\n${lines.join('\n')}`;
    }
    return `I found ${matches.length} match${matches.length === 1 ? '' : 'es'} in the latest records:\n${lines.join('\n')}`;
  }

  private dashboardAnswer(summary: DashboardSummary): string {
    return [
      'Here is the current dashboard summary:',
      `• Sales (GMV): ${this.money(summary.salesGmv, summary.currency)}`,
      `• Commission revenue: ${this.money(summary.commissionRevenue, summary.currency)}`,
      `• Active vendors: ${summary.activeVendors}`,
      `• Catalog products: ${summary.catalogProducts}`,
      `• Orders: ${summary.orders ?? summary.recentOrders.length}`,
    ].join('\n');
  }

  private searchTerms(query: string): string[] {
    const ignored = new Set([
      'a',
      'an',
      'and',
      'are',
      'find',
      'for',
      'give',
      'help',
      'i',
      'in',
      'is',
      'list',
      'me',
      'order',
      'orders',
      'of',
      'please',
      'product',
      'products',
      'search',
      'show',
      'sku',
      'stock',
      'supplier',
      'suppliers',
      'the',
      'to',
      'vendor',
      'vendors',
      'what',
      'where',
      'with',
    ]);
    return [
      ...new Set(
        query
          .toLowerCase()
          .match(/[\p{L}\p{N}-]+/gu)
          ?.filter((term) => !ignored.has(term) && term.length > 1) ?? [],
      ),
    ];
  }

  private money(value: number, currency = 'USD'): string {
    try {
      return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(value);
    } catch {
      return `${currency} ${value.toFixed(2)}`;
    }
  }

  private reply(text: string, action?: ChatMessage['action'], requiresAuthentication = false): void {
    if (requiresAuthentication && !this.authenticated()) return;
    const remainingLoadingMs =
      this.minimumLoadingMs - (Date.now() - this.loadingStartedAt);
    if (requiresAuthentication && remainingLoadingMs > 0) {
      this.responseTimer = setTimeout(() => {
        this.responseTimer = null;
        this.finishReply(text, action, true);
      }, remainingLoadingMs);
      return;
    }
    this.finishReply(text, action, requiresAuthentication);
  }

  private finishReply(
    text: string,
    action?: ChatMessage['action'],
    requiresAuthentication = false,
  ): void {
    if (requiresAuthentication && !this.authenticated()) return;
    this.addMessage({ role: 'assistant', text, action });
    this.isLoading.set(false);
    this.loadingLabel.set('Searching your workspace…');
    this.loadingStartedAt = 0;
  }

  private addMessage(message: ChatMessage): void {
    this.messages.update((messages) => [...messages, message]);
    this.scheduleScrollToLatest();
  }

  private scheduleScrollToLatest(): void {
    afterNextRender(
      () => {
        const element = this.messageList?.nativeElement;
        if (element) element.scrollTop = element.scrollHeight;
      },
      { injector: this.injector },
    );
  }

  private fail(error: unknown, requiresAuthentication = false): void {
    const body =
      error instanceof HttpErrorResponse
        ? (error.error as { error?: { message?: string }; message?: string } | null)
        : null;
    const message =
      body?.error?.message ??
      body?.message ??
      (error instanceof HttpErrorResponse && error.status === 0
        ? 'Cannot connect to the API at localhost:3000.'
        : error instanceof Error
          ? error.message
          : 'The API request failed.');
    this.reply(`I couldn't complete that search. ${message}`, undefined, requiresAuthentication);
  }

  private welcomeMessage(): ChatMessage {
    return {
      role: 'assistant',
      text: this.authenticated()
        ? 'Welcome back! I can search your orders, products, and vendors, or summarize sales. What would you like to do?'
        : 'Hi! I’m your Commerce Platform assistant. I can answer questions about the workspace. Sign in when you’re ready to search private orders, products, vendors, or reports.',
    };
  }
}

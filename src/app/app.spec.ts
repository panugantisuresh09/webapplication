import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideHttpClient(), provideRouter([])],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should open the assistant and respond to a greeting while signed out', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    compiled.querySelector<HTMLButtonElement>('.chat-launcher')?.click();
    fixture.detectChanges();

    const input = compiled.querySelector<HTMLInputElement>('.chat-form input');
    expect(input).toBeTruthy();
    input!.value = 'hi';
    input!.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    compiled.querySelector<HTMLFormElement>('.chat-form')?.dispatchEvent(
      new Event('submit', { bubbles: true, cancelable: true }),
    );
    fixture.detectChanges();

    expect(compiled.querySelector('.chat-message:last-of-type')?.textContent).toContain(
      'Hi there!',
    );

    input!.value = 'more details please';
    input!.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    compiled.querySelector<HTMLFormElement>('.chat-form')?.dispatchEvent(
      new Event('submit', { bubbles: true, cancelable: true }),
    );
    fixture.detectChanges();

    expect(compiled.querySelector('.chat-action')?.textContent).toContain('Go to sign in');
  });
});

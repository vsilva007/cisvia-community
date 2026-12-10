import {provideHttpClient} from '@angular/common/http';
import {provideHttpClientTesting} from '@angular/common/http/testing';
import {TestBed} from '@angular/core/testing';
import {provideRouter, RouterOutlet} from '@angular/router';
import {TranslateModule} from '@ngx-translate/core';
import {AppComponent} from './app.component';
import {AuthorizationService} from './services/authorization.service';

describe('AppComponent', () => {
  it('renders the route outlet with the configured language', async () => {
    await TestBed.configureTestingModule({
      declarations: [AppComponent],
      imports: [RouterOutlet, TranslateModule.forRoot()],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([]), {provide: AuthorizationService, useValue: {getLanguage: () => 'es'}}]
    }).compileComponents();
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('router-outlet')).toBeTruthy();
  });
});

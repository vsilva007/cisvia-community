import {Injectable} from '@angular/core';
import {Router} from '@angular/router';
import {Session} from '../model/session.model';
import {User} from '../model/user.model';
import {Role} from '../model/role.model';
import {HttpClient} from '@angular/common/http';
import {environment} from '../../environments/environment';

@Injectable()
export class AuthorizationService {

  private readonly DEFAULT_LANG: string = 'es';

  private localStorageService;
  private currentSession: Session = null;
  private FCMToken: string = null;
  private language: string = null;

  constructor(private router: Router, private http: HttpClient) {
    this.localStorageService = localStorage;
    this.currentSession = this.loadSessionData();
    this.FCMToken = this.loadFCMToken();
    this.language = this.loadLanguage();
  }

  setCurrentSession(session: Session): void {
    this.currentSession = session;
    this.localStorageService.setItem('currentUser', JSON.stringify(session));
  }

  loadSessionData(): Session | null {
    const sessionStr = this.localStorageService.getItem('currentUser');
    if (!sessionStr) return null;
    try {
      const session = JSON.parse(sessionStr);
      if (session?.user?.id && session.user.role && Array.isArray(session.user.role.permissions)) {
        return session;
      }
    } catch {
      // An obsolete or incomplete saved session must not prevent Angular from starting.
    }
    this.localStorageService.removeItem('currentUser');
    return null;
  }

  getCurrentSession(): Session {
    return this.currentSession;
  }

  removeCurrentSession(): void {
    this.localStorageService.removeItem('currentUser');
    this.currentSession = null;
  }

  getCurrentUser(): User {
    const session: Session = this.getCurrentSession();
    return (session && session.user) ? session.user : null;
  }

  isAuthenticated(): boolean {
    const session: Session = this.getCurrentSession();
    return !!session?.user?.id;
  }

  setFCMToken(token: string): void {
    this.FCMToken = token;
    this.localStorageService.setItem('fcmToken', token);
  }

  loadFCMToken(): string {
    const token = this.localStorageService.getItem('fcmToken');
    return (token) ? token : null;
  }

  getFCMToken(): string {
    return this.FCMToken;
  }

  getUserRoles(): Role {
    return this.currentSession.user.role;
  }

  setLanguage(language: string): void {
    this.language = language;
    this.localStorageService.setItem('language', language);
  }

  loadLanguage(): string {
    const language = this.localStorageService.getItem('language');
    return ['es', 'en', 'fr', 'ca'].includes(language) ? language : this.DEFAULT_LANG;
  }

  getLanguage(): string {
    return this.language;
  }

  logout(): void {
    this.http.post(environment.basePath + 'logout', {}, {withCredentials: true}).subscribe({error: () => {}});
    this.removeCurrentSession();
    this.router.navigate(['/login']);
  }
}

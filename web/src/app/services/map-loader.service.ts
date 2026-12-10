import {Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {BehaviorSubject, Subject, firstValueFrom} from 'rxjs';
import {environment} from '../../environments/environment';
import {Constants} from '../common/constants';

@Injectable({providedIn: 'root'})
export class MapLoaderService {
  readonly quota = new BehaviorSubject<any>(null);
  readonly googleErrors = new Subject<any>();
  private googleAuthFailed = false;
  private rejectGoogleLoad?: () => void;
  private loads = new Map<string, Promise<void>>();
  private callbackId = 0;
  private configuration?: Promise<{bing: string; google: boolean}>;

  constructor(private http: HttpClient) {}

  getConfiguration(): Promise<{bing: string; google: boolean}> {
    if (!this.configuration) {
      this.configuration = firstValueFrom(this.http.get<{bing: string; google: boolean}>(environment.basePath + 'configuration/maps'))
        .then(keys => {
          Constants.BING_KEY = keys.bing?.trim() || '';
          return {bing: Constants.BING_KEY, google: !!keys.google};
        }).catch(error => { this.configuration = undefined; throw error; });
    }
    return this.configuration;
  }

  async loadBing(): Promise<void> {
    const keys = await this.getConfiguration();
    if (!keys.bing) throw new Error('Bing Maps is not configured');
    return this.load('bing', BING_URL + '&key=' + encodeURIComponent(keys.bing), () => !!(window as any).Microsoft?.Maps?.Map);
  }

  async refreshQuota() {
    const usage = await firstValueFrom(this.http.get(environment.basePath + 'maps/google/usage', {withCredentials: true}));
    this.quota.next(usage);
    return usage;
  }

  async reserveGoogle(operation: 'map' | 'geocode'): Promise<any> {
    try {
      const result: any = await firstValueFrom(this.http.post(environment.basePath + 'maps/google/reserve', {operation}, {withCredentials: true}));
      const {browserKey, ...usage} = result;
      this.quota.next(usage);
      if (!result.allowed || !browserKey) throw {error: {error: 'MAP_LOAD_ERROR'}};
      return browserKey;
    } catch (error) {
      if (error.status === 429) this.quota.next(error.error);
      throw error;
    }
  }

  async loadGoogle(key: string): Promise<any> {
    const globals = window as any;
    globals.gm_authFailure = () => {
      this.googleAuthFailed = true;
      this.rejectGoogleLoad?.();
      this.googleErrors.next({error: {error: 'MAP_API_NOT_AUTHORIZED'}});
    };
    if (this.googleAuthFailed) throw {error: {error: 'MAP_API_NOT_AUTHORIZED'}};
    try { await this.load('google', 'https://maps.googleapis.com/maps/api/js?loading=async&v=quarterly&key=' + encodeURIComponent(key) + '&language=' + encodeURIComponent(localStorage.getItem('language') || 'es'), () => !!globals.google?.maps?.Map);
    } catch (error) {
      if (this.googleAuthFailed) throw {error: {error: 'MAP_API_NOT_AUTHORIZED'}};
      throw error;
    }
    return globals.google.maps;
  }

  async googleGeocode(parameters: {address?: string; latitude?: number; longitude?: number}): Promise<any> {
    const key = await this.reserveGoogle('geocode');
    const maps = await this.loadGoogle(key);
    const request = parameters.address ? {address: parameters.address} : {location: {lat: parameters.latitude, lng: parameters.longitude}};
    return new Promise((resolve, reject) => new maps.Geocoder().geocode(request, (results, status) => {
      if (status === 'OK' || status === 'ZERO_RESULTS') {
        resolve({status, results: (results || []).map(place => ({...place, geometry: {...place.geometry, location: {lat: place.geometry.location.lat(), lng: place.geometry.location.lng()}}}))});
      } else reject({error: {error: status === 'REQUEST_DENIED' ? 'MAP_API_NOT_AUTHORIZED' : status === 'OVER_QUERY_LIMIT' ? 'MAP_PROVIDER_QUOTA' : 'MAP_LOAD_ERROR'}});
    }));
  }

  private load(provider: string, url: string, ready: () => boolean): Promise<void> {
    if (ready()) return Promise.resolve();
    const pending = this.loads.get(provider);
    if (pending) return pending;
    const callback = '__cisviaMapReady' + this.callbackId++;
    const globals = window as any;
    const script = document.createElement('script');
    const request = new Promise<void>((resolve, reject) => {
      const cleanup = () => {
        clearTimeout(timer);
        script.onerror = null;
        // A late SDK response may still invoke its callback after a timeout.
        globals[callback] = () => {};
      };
      const fail = () => {
        cleanup();
        script.remove();
        reject(new Error('Map service could not be loaded'));
      };
      const timer = setTimeout(fail, 15000);
      globals[callback] = () => {
        cleanup();
        if (ready()) resolve();
        else reject(new Error('Map service is unavailable'));
      };
      if (provider === 'google') this.rejectGoogleLoad = fail;
      script.async = true;
      script.src = url + '&callback=' + callback;
      script.onerror = fail;
      document.head.appendChild(script);
    }).catch(error => {
      this.loads.delete(provider);
      throw error;
    });
    this.loads.set(provider, request);
    return request;
  }
}

const BING_URL = 'https://www.bing.com/api/maps/mapcontrol?branch=release';

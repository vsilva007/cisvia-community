import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {AfterViewInit, Component, DestroyRef, ElementRef, NgZone, ViewChild, inject, Inject, Optional} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material/dialog';
import {MapLoaderService} from '../../services/map-loader.service';

declare const Microsoft: any;

@Component({standalone: false, selector: 'app-find-location', templateUrl: './find-location.component.html', styleUrls: ['./find-location.component.css']})
export class FindLocationComponent implements AfterViewInit {
  @ViewChild('bingMap', {static: true}) bingMap: ElementRef;
  @ViewChild('googleMap', {static: true}) googleMap: ElementRef;
  keys = {bing: '', google: false};
  selectedIndex = 0;
  loading = true;
  mapError = false;
  address = '';
  query = '';
  latitude: number;
  longitude: number;
  private maps: any[] = [];
  quota: any;
  private googleMarker: any;
  googleZoom = 12;
  googleCenter = {latitude: 41.3987, longitude: 2.0292};
  quotaReached = false;
  mapErrorKey = 'MAP_LOAD_ERROR';
  private searchManager: any;
  private suggestManager: any;
  private generation = 0;
  private destroyRef = inject(DestroyRef);

  constructor(@Optional() @Inject(MAT_DIALOG_DATA) private initial: any, private loader: MapLoaderService, private zone: NgZone, private dialog: MatDialogRef<FindLocationComponent>) {
    this.loader.googleErrors.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(error => this.zone.run(() => this.googleError(error)));
    this.loader.quota.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(quota => this.zone.run(() => {
      this.quota = quota;
      this.quotaReached = !!quota?.enabled && quota.remaining <= 0;
      this.maps[1]?.setOptions({gestureHandling: this.quotaReached ? 'none' : 'auto', zoomControl: !this.quotaReached});
      if (this.quotaReached && this.selectedIndex === 1) { this.mapError = true; this.mapErrorKey = 'MAP_QUOTA_EXCEEDED'; }
    }));
    this.destroyRef.onDestroy(() => {
      this.generation++;
      this.suggestManager?.dispose();
      this.maps[0]?.dispose();
      if (this.maps[1]) (window as any).google?.maps?.event?.clearInstanceListeners(this.maps[1]);
      this.googleMarker?.setMap(null);
    });
  }

  async ngAfterViewInit() {
    try {
      const [keys, center] = await Promise.all([this.loader.getConfiguration(), this.initialCenter()]);
      this.keys = keys;
      this.googleCenter = center;
      if (this.destroyRef.destroyed) return;
      if (this.keys.google) await this.loader.refreshQuota();
      this.selectedIndex = this.keys.bing ? 0 : 1;
      await this.selectProvider(this.selectedIndex);
    } catch { this.mapError = true; }
    finally { this.loading = false; }
  }

  private initialCenter(): Promise<{latitude: number; longitude: number}> {
    if (this.initial?.latitude !== '' && this.initial?.longitude !== '' &&
        this.initial?.latitude != null && this.initial?.longitude != null &&
        Number.isFinite(+this.initial.latitude) && Number.isFinite(+this.initial.longitude)) {
      return Promise.resolve({latitude: +this.initial.latitude, longitude: +this.initial.longitude});
    }
    return new Promise(resolve => {
      const fallback = () => resolve(this.googleCenter);
      if (!navigator.geolocation) { fallback(); return; }
      const timer = setTimeout(fallback, 3500);
      navigator.geolocation.getCurrentPosition(position => {
        clearTimeout(timer);
        resolve({latitude: position.coords.latitude, longitude: position.coords.longitude});
      }, () => { clearTimeout(timer); fallback(); }, {timeout: 3000, maximumAge: 300000});
    });
  }

  async selectProvider(index: number) {
    this.selectedIndex = index;
    this.mapError = false;
    this.mapErrorKey = 'MAP_LOAD_ERROR';
    this.generation++;
    if (index === 1 && this.quotaReached) { this.mapError = true; this.mapErrorKey = 'MAP_QUOTA_EXCEEDED'; return; }
    if (!(index === 0 ? this.keys.bing : this.keys.google) || this.maps[index]) return;
    this.loading = true;
    try {
      if (index === 0) {
        await this.loader.loadBing();
        if (this.destroyRef.destroyed) return;
        this.maps[0] = new Microsoft.Maps.Map(this.bingMap.nativeElement, {
          credentials: this.keys.bing, center: new Microsoft.Maps.Location(this.googleCenter.latitude, this.googleCenter.longitude), zoom: 12
        });
        await new Promise<void>((resolve, reject) => {
          const timeout = setTimeout(() => reject(new Error('Map search unavailable')), 15000);
          Microsoft.Maps.loadModule(['Microsoft.Maps.Search', 'Microsoft.Maps.AutoSuggest'], () => {
            clearTimeout(timeout); resolve();
          });
        });
        if (this.destroyRef.destroyed) return;
        this.searchManager = new Microsoft.Maps.Search.SearchManager(this.maps[0]);
        this.suggestManager = new Microsoft.Maps.AutosuggestManager({map: this.maps[0], maxResults: 8});
        this.suggestManager.attachAutosuggest('#location-query-bing', '#location-search-bing', result => this.zone.run(() => {
          this.query = result.formattedSuggestion;
          this.search();
        }));
        Microsoft.Maps.Events.addHandler(this.maps[0], 'click', event => {
          if (event.targetType === 'map') this.zone.run(() => this.choose(event.location.latitude, event.location.longitude));
        });
      } else {
        const key = await this.loader.reserveGoogle('map');
        const maps = await this.loader.loadGoogle(key);
        if (this.destroyRef.destroyed) return;
        this.maps[1] = new maps.Map(this.googleMap.nativeElement, {
          center: {lat: this.googleCenter.latitude, lng: this.googleCenter.longitude}, zoom: 12,
          mapTypeControl: false, streetViewControl: false, fullscreenControl: true,
          gestureHandling: this.quotaReached ? 'none' : 'auto', zoomControl: !this.quotaReached
        });
        this.googleMarker = new maps.Circle({map: this.maps[1], radius: 25, strokeColor: '#087f75', fillColor: '#087f75', fillOpacity: .6});
        this.maps[1].addListener('click', event => {
          if (event.latLng) this.zone.run(() => this.choose(event.latLng.lat(), event.latLng.lng()));
        });
      }
    } catch (error) {
      if (index === 1) this.googleError(error);
      this.maps[index]?.dispose?.();
      this.maps[index] = undefined;
      this.mapError = true;
    } finally { this.loading = false; }
  }

  search() {
    if (!this.query.trim() || this.loading || (this.selectedIndex === 1 && this.quotaReached)) return;
    this.mapError = false;
    const generation = ++this.generation;
    const complete = (lat: number, lng: number, address: string) => this.zone.run(() => {
      if (!this.destroyRef.destroyed && generation === this.generation) this.showLocation(lat, lng, address);
    });
    const failed = () => this.zone.run(() => { if (generation === this.generation) this.mapError = true; });
    if (this.selectedIndex === 0 && this.searchManager) {
      this.searchManager.geocode({where: this.query, callback: result => {
        const place = result.results?.[0];
        if (place) complete(place.location.latitude, place.location.longitude, place.address?.formattedAddress || place.name);
        else failed();
      }, errorCallback: failed});
    } else if (this.maps[1]) {
      this.loader.googleGeocode({address: this.query}).then(result => {
        const place = result.results?.[0];
        if (result.status === 'OK' && place) complete(place.geometry.location.lat, place.geometry.location.lng, place.formatted_address);
        else failed();
      }).catch(error => this.zone.run(() => this.googleError(error)));
    }
  }

  choose(lat: number, lng: number) {
    if (!this.maps[this.selectedIndex] || this.loading || (this.selectedIndex === 1 && this.quotaReached)) return;
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) return;
    this.showLocation(lat, lng, `${lat.toFixed(6)}, ${lng.toFixed(6)}`);
    const generation = ++this.generation;
    const complete = (address: string) => this.zone.run(() => {
      if (!this.destroyRef.destroyed && generation === this.generation && address) this.address = address;
    });
    if (this.selectedIndex === 0 && this.searchManager) {
      this.searchManager.reverseGeocode({location: new Microsoft.Maps.Location(lat, lng), callback: result => complete(result.address?.formattedAddress)});
    } else if (this.maps[1]) {
      this.loader.googleGeocode({latitude: lat, longitude: lng}).then(result => {
        if (result.status === 'OK' && result.results?.[0]) complete(result.results[0].formatted_address);
      }).catch(error => this.zone.run(() => this.googleError(error)));
    }
  }

  private showLocation(lat: number, lng: number, address: string) {
    this.latitude = lat; this.longitude = lng; this.address = address;
    if (this.selectedIndex === 0) {
      const point = new Microsoft.Maps.Location(lat, lng);
      this.maps[0].entities.clear();
      this.maps[0].entities.push(new Microsoft.Maps.Pushpin(point));
      this.maps[0].setView({center: point, zoom: 15});
    } else {
      this.googleCenter = {latitude: lat, longitude: lng};
      this.googleZoom = 15;
      this.maps[1].setCenter({lat, lng});
      this.maps[1].setZoom(15);
      this.googleMarker.setCenter({lat, lng});
    }
  }

  private googleError(error: any) {
    this.quotaReached = this.quotaReached || error?.status === 429;
    if (this.selectedIndex === 1) {
      this.mapError = true;
      this.mapErrorKey = this.quotaReached ? 'MAP_QUOTA_EXCEEDED' : ['MAP_API_NOT_AUTHORIZED', 'MAP_BILLING_REQUIRED', 'MAP_PROVIDER_QUOTA', 'MAP_PROVIDER_UNAVAILABLE', 'MAP_NOT_CONFIGURED'].includes(error.error?.error) ? error.error.error : 'MAP_LOAD_ERROR';
    }
  }

  get valid(): boolean {
    return !!this.address && Number.isFinite(this.latitude) && Number.isFinite(this.longitude);
  }

  confirm() {
    if (this.valid) this.dialog.close({name: this.address, latitude: this.latitude, longitude: this.longitude});
  }
}

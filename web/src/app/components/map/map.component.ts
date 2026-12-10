import {MapLoaderService} from '../../services/map-loader.service';
import {DestroyRef, inject} from '@angular/core';
import {Component, OnInit, ViewChild} from '@angular/core';
import {Router} from '@angular/router';
import {Constants} from '../../common/constants';
import {TranslateService} from '@ngx-translate/core';
import {AuthorizationService} from '../../services/authorization.service';

declare var Microsoft: any;

@Component({
  standalone: false,
  selector: 'app-map',
  templateUrl: './map.component.html',
  styleUrls: ['./map.component.css']
})
export class MapComponent implements OnInit {
  mapError = false;
  private mapLoader = inject(MapLoaderService);
  private destroyRef = inject(DestroyRef);
  @ViewChild('myMap', { static: true }) myMap;

  constructor(
    private translate: TranslateService,
    private authorizationService: AuthorizationService,
    private router: Router
  ) {
    this.translate.setDefaultLang(this.authorizationService.getLanguage());
  }

  async ngOnInit(): Promise<void> {
    try {
      await this.mapLoader.loadBing();
      if (this.destroyRef.destroyed) return;
      var map = new Microsoft.Maps.Map(this.myMap.nativeElement, {
        credentials: Constants.BING_KEY
      });
      var pushpin = new Microsoft.Maps.Pushpin(map.getCenter(), null);
      var layer = new Microsoft.Maps.Layer();
      layer.add(pushpin);
      map.layers.insert(layer);
    } catch (e) {
      this.mapError = true;
    }
  }
}

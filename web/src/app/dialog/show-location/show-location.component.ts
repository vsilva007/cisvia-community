import {MapLoaderService} from '../../services/map-loader.service';
import {DestroyRef, inject} from '@angular/core';
import {Component, Inject, OnInit, ViewChild, ViewContainerRef} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material/dialog';
import {FindLocationComponent} from '../find-location/find-location.component';
import {Constants} from '../../common/constants';
import {Coordonate} from '../../model/coordonate.model';
import {DataService} from '../../services/data.service';
import {ToastrService} from 'ngx-toastr';

declare var Microsoft: any;

@Component({
  standalone: false,
  selector: 'app-show-location',
  templateUrl: './show-location.component.html',
  styleUrls: ['./show-location.component.css']
})
export class ShowLocationComponent implements OnInit {
  mapError = false;
  private mapLoader = inject(MapLoaderService);
  private destroyRef = inject(DestroyRef);

  @ViewChild('myMap', { static: true }) myMap;
  map: any;
  coords: Coordonate[];
  knowLocations: any[] = [];

  constructor(
    private dialogRef: MatDialogRef<FindLocationComponent>,
    @Inject(MAT_DIALOG_DATA) data,
    private toastr: ToastrService, vcr: ViewContainerRef,
    public dataService: DataService
  ) {
    //this.toastr.setRootViewContainerRef(vcr);
    this.coords = data.coordonates;
  }

  async ngOnInit(): Promise<void> {
    try {
      await this.mapLoader.loadBing();
      if (this.destroyRef.destroyed) return;
      this.initializeMap();
    } catch {
      this.mapError = true;
    }
  }

  private initializeMap(): void {
    this.map = new Microsoft.Maps.Map(this.myMap.nativeElement, {
      credentials: Constants.BING_KEY,
      showMapTypeSelector: true,
      mapTypeId: Microsoft.Maps.MapTypeId.aerial,
      center: new Microsoft.Maps.Location(this.coords[0].latitude, this.coords[0].longitude),
      zoom: 15
    });

    var layer = new Microsoft.Maps.Layer();
    // if (this.coords && this.coords.length === 1) {
    //   this.coords.forEach(c => {
    //     this.dataService.getNearAxLocations({id: c.id}).subscribe( data => {
    //       this.knowLocations.push(data);
    //         this.knowLocations.forEach(location => {
    //           location.forEach(ax => {
    //             var pushpin = new Microsoft.Maps.Pushpin(new Microsoft.Maps.Location(ax.latitude, ax.longitude),
    //               {title: ax.codCliente, subTitle: ax.nombreCliente, icon: 'assets/img/headquarter.png'} );
    //             layer.add(pushpin);
    //             this.map.layers.insert(layer);
    //           })
    //         });
    //     });
    //   });
    // }

    this.coords.forEach(coord => {
      var pushpin = new Microsoft.Maps.Pushpin(new Microsoft.Maps.Location(coord.latitude, coord.longitude),
        {title: coord.title, subTitle: coord.subTitle});
      // icon: 'assets/img/pin.png'
      layer.add(pushpin);
      this.map.layers.insert(layer);
      Microsoft.Maps.Events.addHandler(pushpin, 'click', this.pushpinClicked.bind(this, coord.title));
    });
  }

  private pushpinClicked(e) {
    // var dt = new clipboard.DT();
    // dt.setData("text/plain", e);
    // clipboard.write(dt);
    // this.toastr.info('Matricula '+e+' copiada')
  }
}

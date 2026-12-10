import {AfterViewChecked, Component, OnInit, ViewChild, ViewContainerRef} from '@angular/core';
import {UploadService} from '../../../services/upload.service';
import {forkJoin} from 'rxjs';
import {Observable} from 'rxjs';
import {HttpResponse} from '@angular/common/http';
import {ToastrService} from 'ngx-toastr';
import {ThemePreloaderService} from '../../../services/themePreloader.service';
import {Data} from '../../../model/data.model';
import {Constants} from '../../../common/constants';
import {CommonUtils} from '../../../common/common.utils';
import {LockService} from '../../../services/lock.service';
import {Lock} from '../../../model/lock.model';
import {TranslateService} from '@ngx-translate/core';
import {AuthorizationService} from '../../../services/authorization.service';
import {MatDialog, MatDialogConfig} from '@angular/material/dialog';
import {AppendOrRestartComponent} from '../../../dialog/append-or-restart/append-or-restart.component';

@Component({
  standalone: false,
  selector: 'app-upload-data',
  templateUrl: './upload-data.component.html',
  styleUrls: ['./upload-data.component.css']
})
export class UploadDataComponent implements OnInit, AfterViewChecked {

  formatTimestampToDateTime = CommonUtils.formatTimestampToDateTime;
  constants = Constants;
  loading = false;
  batchSize = 100;

  public heptanData: Data;
  public veosatData: Data;
  public heptanFile: File;
  public veosatFile: File;
  private locks: Lock[];

  reprocess = false;

  constructor(
    private translate: TranslateService,
    private authorizationService: AuthorizationService,
    private toastr: ToastrService, vcr: ViewContainerRef,
    private dialog: MatDialog,
    private preloaderService: ThemePreloaderService,
    private uploadService: UploadService,
    private lockService: LockService
  ) {
    this.translate.setDefaultLang(this.authorizationService.getLanguage());
    //this.toastr.setRootViewContainerRef(vcr);
  }

  ngOnInit() {
    this.preloaderService.show();
    this.loading = true;
    this.reprocess = false;
    this.getData();
  }

  private getData() {
    forkJoin(
      this.uploadService.get('data/heptan'),
      this.uploadService.get('data/veosat'),
      this.lockService.get()
    ).subscribe(data => {
      this.heptanData = data[0];
      this.veosatData = data[1];
      this.locks = data[2];
      this.loading = false;
    });
  }

  ngAfterViewChecked(): void {
    // hide spinner once all loaders are completed
    if (this.preloaderService.displayed()) {
      this.preloaderService.hide();
    }
  }


  uploadFile(name: string) {
    if (name === 'heptan' && this.heptanData.count > 0) {
      this.openAppendOrRestartDialog(CommonUtils.getTranslation(this.translate, 'HEPTAN_DATA_EXIST')).subscribe(res => {
        this.processFileUpload(name, res.status);
      });
    } else if (name === 'heptan' && this.heptanData.count === 0) {
      this.processFileUpload(name, false);
    } else if (name === 'veosat' && this.veosatData.count > 0) {
      this.openAppendOrRestartDialog(CommonUtils.getTranslation(this.translate, 'VEOSAT_DATA_EXIST')).subscribe(res => {
        this.processFileUpload(name, res.status);
      });
    } else if (name === 'veosat' && this.veosatData.count === 0) {
      this.processFileUpload(name, false);
    }
  }

  private processFileUpload(name: string, append: boolean) {
    let file: File;
    file = this.getFile(name);
    this.loading = true;
    this.uploadService.upload(name, file, append).subscribe(
      data => {
        if (data.status instanceof HttpResponse) {
          this.loading = false;
          if (data.status.body === 'error') {
            this.toastr.error(CommonUtils.getTranslation(this.translate, 'ERROR_FILE'));
          } else {
            this.toastr.success(CommonUtils.getTranslation(this.translate, 'PROCESSED_FILE'));
            this.getData();
          }
          this.unsetFile(name);
        }
      }, error => {
        this.unsetFile(name);
        this.loading = false;
        this.toastr.error(CommonUtils.getTranslation(this.translate, 'ERROR_FILE'));
      }
    );
  }

  private getFile(name: string) {
    let file: File;
    switch (name) {
      case 'heptan':
        file = this.heptanFile;
        break;
      case 'veosat':
        file = this.veosatFile;
        break;
    }
    return file;
  }

  fileChange(event: any, name: string) {
    const fileList: FileList = event.target.files;
    if (fileList.length > 0) {
      this.setFile(name, fileList);
    }
  }

  private setFile(name: string, fileList: FileList) {
    switch (name) {
      case 'heptan':
        this.heptanFile = fileList[0];
        break;
      case 'veosat':
        this.veosatFile = fileList[0];
        break;
    }
  }

  private unsetFile(name: string) {
    switch (name) {
      case 'heptan':
        this.heptanFile = undefined;
        break;
      case 'veosat':
        this.veosatFile = undefined;
        break;
    }
  }

  processData() {
    this.uploadService.process(this.batchSize, this.reprocess ? 1 : 0).subscribe(
      res => {
        this.toastr.success(CommonUtils.getTranslation(this.translate, 'PROCESSED_DATA'));
        this.getData();
      });

    this.locks.push(new Lock('', Constants.LOCK_DATA_PROCESS));
    this.toastr.info(CommonUtils.getTranslation(this.translate, 'START_PROCESS_DATA'));
  }

  lockExist(name: string): boolean {
    if (!this.locks) {
      return false;
    }
    const x: number = this.locks.findIndex(l => l.name === name);
    return x >= 0;
  }

  openAppendOrRestartDialog(message: string): Observable<any> {
    return new Observable((observer) => {
      const dialogConfig = new MatDialogConfig();
      dialogConfig.disableClose = false;
      dialogConfig.autoFocus = true;
      dialogConfig.width = '35em';

      dialogConfig.data = {
        message: message,
      };

      const reference = this.dialog.open(AppendOrRestartComponent, dialogConfig);

      reference.afterClosed().subscribe(
        result => {
          observer.next({status: result});
        }
      );
    });
  }
}


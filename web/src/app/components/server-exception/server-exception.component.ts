import {Component, Input, OnInit, ViewEncapsulation} from '@angular/core';

@Component({
  standalone: false,
  selector: 'server-exception',
  templateUrl: 'server-exception.component.html',
  styleUrls: ['server-exception.component.css'],
  encapsulation: ViewEncapsulation.None
})

export class ServerExceptionComponent implements OnInit {

  @Input() public error: any;

  constructor() {
  }

  ngOnInit() {
  }
}

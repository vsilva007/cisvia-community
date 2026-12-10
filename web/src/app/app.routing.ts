import {RouterModule, Routes} from '@angular/router';
import {PageNotAuthorizedComponent} from './components/page-not-authorized/page-not-authorized.component';

const appRoutes: Routes = [
  {path: 'unauthorized', component: PageNotAuthorizedComponent},
  {path: '', redirectTo: 'home', pathMatch: 'full'},
  {path: '**', redirectTo: 'home'}
];

export const routing = RouterModule.forRoot(appRoutes, {useHash: true});

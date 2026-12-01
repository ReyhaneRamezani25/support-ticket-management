import { Injectable,signal } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class DashboardFilter {
  selectedFilter = signal<string>('all');
  selectedPriority = signal<string>('all');

  resetFilters(){
    this.selectedFilter.set('all');
    this.selectedPriority.set('all');
  }
}

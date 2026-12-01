import { TestBed } from '@angular/core/testing';

import { DashboardFilter } from './dashboard-filter';

describe('DashboardFilter', () => {
  let service: DashboardFilter;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DashboardFilter);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

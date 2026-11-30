import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DetailUserModal } from './detail-user-modal';

describe('DetailUserModal', () => {
  let component: DetailUserModal;
  let fixture: ComponentFixture<DetailUserModal>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DetailUserModal]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DetailUserModal);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

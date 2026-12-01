import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OffersManagement } from './offers-management';

describe('OffersManagement', () => {
  let component: OffersManagement;
  let fixture: ComponentFixture<OffersManagement>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OffersManagement]
    })
      .compileComponents();

    fixture = TestBed.createComponent(OffersManagement);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

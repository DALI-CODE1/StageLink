import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CompaniesManagement } from './companies-management';

describe('CompaniesManagement', () => {
  let component: CompaniesManagement;
  let fixture: ComponentFixture<CompaniesManagement>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CompaniesManagement]
    })
      .compileComponents();

    fixture = TestBed.createComponent(CompaniesManagement);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AccountsCompetencesComponent } from './accounts-competences.component';

describe('AccountsCompetencesComponent', () => {
  let component: AccountsCompetencesComponent;
  let fixture: ComponentFixture<AccountsCompetencesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AccountsCompetencesComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AccountsCompetencesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

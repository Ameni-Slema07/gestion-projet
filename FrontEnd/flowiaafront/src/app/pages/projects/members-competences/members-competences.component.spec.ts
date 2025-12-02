import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MembersCompetencesComponent } from './members-competences.component';

describe('MembersCompetencesComponent', () => {
  let component: MembersCompetencesComponent;
  let fixture: ComponentFixture<MembersCompetencesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MembersCompetencesComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MembersCompetencesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

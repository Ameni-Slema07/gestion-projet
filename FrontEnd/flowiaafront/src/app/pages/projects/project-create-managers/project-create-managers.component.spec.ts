import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProjectCreateManagersComponent } from './project-create-managers.component';

describe('ProjectCreateManagersComponent', () => {
  let component: ProjectCreateManagersComponent;
  let fixture: ComponentFixture<ProjectCreateManagersComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProjectCreateManagersComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProjectCreateManagersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

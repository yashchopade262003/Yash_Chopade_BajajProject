import { Component, inject, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { UserProfile } from '../../core/models';
import { errMsg } from '../../core/util';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [FormsModule, DatePipe],
  template: `
    <div class="page-head"><h2>My profile</h2></div>
    @if (error) { <div class="alert alert-danger">{{ error }}</div> }
    @if (success) { <div class="alert alert-success">{{ success }}</div> }
    @if (profile; as p) {
      <div class="row g-4">
        <div class="col-lg-4">
          <div class="card text-center p-4">
            <div class="avatar mx-auto mb-3" style="width:72px;height:72px;font-size:1.8rem">{{ p.fullName.charAt(0).toUpperCase() }}</div>
            <div class="fw-bold text-navy fs-5">{{ p.fullName }}</div>
            <div class="text-muted-2">{{ p.email }}</div>
            <span class="badge bg-light text-navy border mt-2 align-self-center">{{ p.role }}</span>
            <div class="small text-muted-2 mt-3">Member since {{ p.createdAt | date:'MMM yyyy' }}</div>
          </div>
        </div>
        <div class="col-lg-8">
          <div class="card"><div class="card-header">Personal details</div><div class="card-body">
            <form #f="ngForm" (ngSubmit)="save(f.valid === true)" novalidate>
              <div class="mb-3"><label class="form-label">Full name</label><input class="form-control" name="fn" [(ngModel)]="form.fullName" required maxlength="100"></div>
              <div class="mb-3"><label class="form-label">Email</label><input class="form-control" [value]="p.email" disabled></div>
              <div class="mb-3"><label class="form-label">Phone</label><input class="form-control" name="ph" [(ngModel)]="form.phone" pattern="^[0-9+\\- ]{7,15}$"></div>
              <div class="mb-3"><label class="form-label">Address</label><textarea class="form-control" rows="2" name="ad" [(ngModel)]="form.address" maxlength="255"></textarea></div>
              <button class="btn btn-navy" [disabled]="saving">{{ saving ? 'Saving…' : 'Save changes' }}</button>
            </form>
          </div></div>
        </div>
      </div>
    }
  `
})
export class ProfileComponent implements OnInit {
  private api = inject(ApiService);
  private auth = inject(AuthService);
  profile?: UserProfile;
  form = { fullName: '', phone: '', address: '' };
  error = '';
  success = '';
  saving = false;

  ngOnInit() {
    this.api.getProfile().subscribe({
      next: p => { this.profile = p; this.form = { fullName: p.fullName, phone: p.phone ?? '', address: p.address ?? '' }; },
      error: e => (this.error = errMsg(e))
    });
  }

  save(valid: boolean) {
    this.error = ''; this.success = '';
    if (!valid) { this.error = 'Please correct the highlighted fields.'; return; }
    this.saving = true;
    this.api.updateProfile(this.form).subscribe({
      next: p => { this.saving = false; this.profile = p; this.auth.updateName(p.fullName); this.success = 'Profile updated.'; },
      error: e => { this.saving = false; this.error = errMsg(e); }
    });
  }
}

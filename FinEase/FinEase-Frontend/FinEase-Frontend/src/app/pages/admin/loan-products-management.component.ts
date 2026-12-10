import { Component, inject, OnInit } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { LoanProduct, LoanProductRequest } from '../../core/models';
import { errMsg } from '../../core/util';

const blank = (): LoanProductRequest => ({
  name: '', loanType: '', description: '', minAmount: 50000, maxAmount: 1000000,
  minTenure: 6, maxTenure: 60, interestRate: 10, active: true
});

@Component({
  selector: 'app-loan-products-management',
  standalone: true,
  imports: [CurrencyPipe, FormsModule],
  template: `
    <div class="page-head"><h2>Loan products</h2><button class="btn btn-navy" (click)="startNew()"><i class="bi bi-plus-lg me-1"></i>New product</button></div>
    @if (error) { <div class="alert alert-danger">{{ error }}</div> }
    @if (success) { <div class="alert alert-success">{{ success }}</div> }

    @if (editing) {
      <div class="card mb-4"><div class="card-header">{{ editId ? 'Edit product' : 'New product' }}</div><div class="card-body">
        <form #f="ngForm" (ngSubmit)="save(f.valid === true)" novalidate>
          <div class="row">
            <div class="col-md-4 mb-3"><label class="form-label">Name</label><input class="form-control" name="name" [(ngModel)]="form.name" required></div>
            <div class="col-md-4 mb-3"><label class="form-label">Loan type code</label><input class="form-control" name="type" [(ngModel)]="form.loanType" required placeholder="e.g. HOME"></div>
            <div class="col-md-4 mb-3"><label class="form-label">Interest rate (% p.a.)</label><input class="form-control" type="number" step="0.01" name="rate" [(ngModel)]="form.interestRate" required min="0.1" max="50"></div>
          </div>
          <div class="mb-3"><label class="form-label">Description</label><input class="form-control" name="desc" [(ngModel)]="form.description" maxlength="500"></div>
          <div class="row">
            <div class="col-6 col-md-3 mb-3"><label class="form-label">Min amount (₹)</label><input class="form-control" type="number" name="min" [(ngModel)]="form.minAmount" required min="1000"></div>
            <div class="col-6 col-md-3 mb-3"><label class="form-label">Max amount (₹)</label><input class="form-control" type="number" name="max" [(ngModel)]="form.maxAmount" required min="1000"></div>
            <div class="col-6 col-md-3 mb-3"><label class="form-label">Min tenure (months)</label><input class="form-control" type="number" name="mint" [(ngModel)]="form.minTenure" required min="1"></div>
            <div class="col-6 col-md-3 mb-3"><label class="form-label">Max tenure (months)</label><input class="form-control" type="number" name="maxt" [(ngModel)]="form.maxTenure" required min="1"></div>
          </div>
          <div class="form-check form-switch mb-3"><input class="form-check-input" type="checkbox" role="switch" id="act" name="active" [(ngModel)]="form.active"><label class="form-check-label" for="act">Visible to customers</label></div>
          <button class="btn btn-navy me-2">Save product</button>
          <button type="button" class="btn btn-outline-navy" (click)="editing = false">Cancel</button>
        </form>
      </div></div>
    }

    <div class="card"><div class="table-responsive">
      <table class="table table-hover mb-0">
        <thead><tr><th>Product</th><th>Type</th><th>Rate</th><th>Amount range</th><th>Tenure</th><th>Status</th><th></th></tr></thead>
        <tbody>
          @for (p of products; track p.id) {
            <tr>
              <td class="fw-semibold">{{ p.name }}</td><td>{{ p.loanType }}</td><td>{{ p.interestRate }}%</td>
              <td>{{ p.minAmount | currency:'INR':'symbol':'1.0-0' }} – {{ p.maxAmount | currency:'INR':'symbol':'1.0-0' }}</td>
              <td>{{ p.minTenure }} – {{ p.maxTenure }} m</td>
              <td><span class="badge rounded-pill" [class.bg-success]="p.active" [class.bg-secondary]="!p.active">{{ p.active ? 'ACTIVE' : 'HIDDEN' }}</span></td>
              <td class="text-end text-nowrap">
                <button class="btn btn-sm btn-outline-navy me-1" (click)="edit(p)">Edit</button>
                @if (p.active) { <button class="btn btn-sm btn-outline-danger" (click)="hide(p)">Hide</button> }
              </td>
            </tr>
          } @empty { <tr><td colspan="7"><div class="empty">No products yet.</div></td></tr> }
        </tbody>
      </table>
    </div></div>
  `
})
export class LoanProductsManagementComponent implements OnInit {
  private api = inject(ApiService);
  products: LoanProduct[] = [];
  form: LoanProductRequest = blank();
  editing = false;
  editId: number | null = null;
  error = '';
  success = '';

  ngOnInit() { this.load(); }
  load() { this.api.adminProducts().subscribe({ next: p => (this.products = p), error: e => (this.error = errMsg(e)) }); }

  startNew() { this.form = blank(); this.editId = null; this.editing = true; this.error = ''; this.success = ''; }
  edit(p: LoanProduct) {
    const { id, ...rest } = p;
    this.form = { ...rest };
    this.editId = id; this.editing = true; this.error = ''; this.success = '';
  }

  save(valid: boolean) {
    this.error = ''; this.success = '';
    if (!valid) { this.error = 'Please fill in all required fields.'; return; }
    const call = this.editId ? this.api.updateProduct(this.editId, this.form) : this.api.createProduct(this.form);
    call.subscribe({
      next: () => { this.editing = false; this.success = 'Product saved.'; this.load(); },
      error: e => (this.error = errMsg(e))
    });
  }

  hide(p: LoanProduct) {
    if (!confirm(`Hide "${p.name}" from customers?`)) return;
    this.api.deactivateProduct(p.id).subscribe({
      next: () => { this.success = 'Product hidden.'; this.load(); },
      error: e => (this.error = errMsg(e))
    });
  }
}

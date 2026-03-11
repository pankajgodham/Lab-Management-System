import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { PatientService } from 'src/app/core/services/patient.service';
import Swal from 'sweetalert2';
import { Router } from '@angular/router';
import { Location } from '@angular/common';

@Component({
  selector: 'app-add-patient',
  templateUrl: './add-patient.component.html'
})
export class AddPatientComponent implements OnInit {

  form!: FormGroup;
  submitting = false;

  constructor(
    private fb: FormBuilder,
    private patientService: PatientService,
    private router: Router,         
    private location: Location,
 
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      name: ['', Validators.required],
      age: ['', Validators.required],
      gender: ['', Validators.required],
      phone: ['', Validators.required]
    });
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting = true;

    this.patientService.create(this.form.value).subscribe({
      next: () => {
        this.submitting = false;

        Swal.fire({
          toast: true,
          position: 'top-end',
          icon: 'success',
          title: 'Patient added successfully',
          showConfirmButton: false,
          timer: 3000,
          timerProgressBar: true
        });

        this.form.reset();

      
        setTimeout(() => {
          this.router.navigate(['/dashboard']);
        }, 1000);
      },
      error: (err) => {
        this.submitting = false;

        Swal.fire({
          icon: 'error',
          title: 'Failed',
          text: 'Unable to add patient'
        });

        console.error(err);
      }
    });
  }


  goBack(): void {
    this.location.back();
  }
}

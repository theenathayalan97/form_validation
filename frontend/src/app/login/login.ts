import { Component, inject } from '@angular/core';
// import { FormsModule } from '@angular/forms';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { required } from '@angular/forms/signals';
import { Router } from '@angular/router';
import { Auth } from '../service/auth';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})


export class Login {
  // private data = inject(FormBuilder);
  constructor(private data:FormBuilder, private router: Router, private auth: Auth){}
  loginAddForm!:any

  ngOnInit():void{
    this.loginform();
  }

  loginform(){
    this.loginAddForm = this.data.group({
      username:["",Validators.required],
      password:["",Validators.required]
    })
  }

  login(){
    if(this.loginAddForm.invalid){
      return;
    }
    
    this.auth.login(this.loginAddForm.value).subscribe({
      next: (res)=>{
        this.router.navigate(["/profile"])
      },
      error : (err)=>{
      console.log(err);
      alert('Login failed');
    }
    })
    
    // this.router.navigate(["/profile"])
  }
}


import { inject, PLATFORM_ID } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { isPlatformBrowser } from '@angular/common';

export const authGuard: CanActivateFn = (route, state) => {

  let _Router =  inject(Router)
   let _auth = inject(AuthService)
   


   const _PLATFORM_ID = inject(PLATFORM_ID)
 
  
    
    if(localStorage.getItem('token')!==null){
      _auth.saveduser()
      return true;
       
      
    }
     else{
       _Router.navigate(['/login'])
       return false;
     }
  
 

 
};

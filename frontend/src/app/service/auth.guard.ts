import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { Auth } from './auth';

// Allows the route only if the backend confirms the stored token is valid.
export const authGuard: CanActivateFn = () => {
  const auth = inject(Auth);
  const router = inject(Router);
  const toLogin = router.createUrlTree(['/login']);

  if (!auth.isLoggedIn()) return toLogin;

  return auth.verify().pipe(
    map((res) => (res.success ? true : toLogin)),
    catchError(() => {
      auth.logout();
      return of(toLogin);
    }),
  );
};

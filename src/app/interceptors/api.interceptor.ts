import { HttpInterceptorFn } from '@angular/common/http';
import { environment } from '../../environments/environment';

export const apiInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith(environment.apiUrl)) return next(req);
  let headers = req.headers;
  if (environment.stepApiKey) headers = headers.set('X-STEP-KEY', environment.stepApiKey);
  const token = sessionStorage.getItem('maison_access_token');
  if (token) headers = headers.set('Authorization', `Bearer ${token}`);
  return next(req.clone({ headers }));
};

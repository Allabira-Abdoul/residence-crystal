import { inject } from '@angular/core';
import { HttpInterceptorFn } from '@angular/common/http';

import { API_BASE_URL } from '../config/api-url.token';

export const credentialsInterceptor: HttpInterceptorFn = (
  req,
  next
) => {
  const apiBaseUrl = inject(API_BASE_URL);

  const apiUrl = new URL(apiBaseUrl);
  const requestUrl = new URL(req.url, apiUrl);

  const basePath = apiUrl.pathname.replace(/\/+$/, '');

  const isApiRequest =
    requestUrl.origin === apiUrl.origin &&
    (
      requestUrl.pathname === basePath ||
      requestUrl.pathname.startsWith(`${basePath}/`)
    );

  if (!isApiRequest) {
    return next(req);
  }

  const authRequest = req.clone({
    withCredentials: true
  });

  return next(authRequest);
};
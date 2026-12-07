import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Observable, map } from 'rxjs';

export interface ApiEnvelope<T> {
  data: T;
  meta?: unknown;
}
export interface EditUserRequest {
  firstName: string;
  lastName: string;
  phoneNumber: string;
  address: string;
  age: number | null;
  picture?: string | null;
}
export interface ProductDto {
  id: number;
  name: string | null;
  description: string | null;
  vegeterian?: boolean;
  vegetarian?: boolean;
  spiciness: number;
  rate: number;
  price: number;
  image: string | null;
  canDelete?: boolean;
}
export interface PagedProductsDto { products: ProductDto[] | null; hasMore: boolean; }
export interface CategoryDto { id: number; name: string | null; canDelete?: boolean; }
export interface ProductPayload {
  name: string; description: string; vegetarian: boolean; spiciness: number;
  price: number; image: string; method: string; ingredients: string[]; categoryId: number;
}
export interface ProductFilters {
  Query?: string; Vegetarian?: boolean; Spiciness?: number; Rate?: number;
  MinPrice?: number; MaxPrice?: number; CategoryId?: number; Take?: number; Page?: number;
}
export interface LoginRequest { email: string; password: string; }
export interface RegisterRequest { firstName: string; lastName: string; email: string; password: string; }
export interface LoginResponse { accessToken: string | null; refreshToken: string | null; isVerified: boolean; }
export interface RegisterResponse { token: string | null; }
export interface VerifyEmailRequest { email: string; code: string; }
export interface ProfileDto {
  id: number; firstName: string | null; lastName: string | null; email: string | null;
  phoneNumber: string | null; picture: string | null; address: string | null; age: number | null;
}
export interface CartItemDto { id: number; quantity: number; product: ProductDto; }
export interface CartDto { totalItems: number; totalPrice: number; items: CartItemDto[] | null; }
export interface ApiResult { isSuccess: boolean; error?: { message?: string | null; statusCode?: number } | null; }

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  readonly baseUrl = environment.apiUrl;

  
  getProducts(filters: ProductFilters = {}): Observable<PagedProductsDto> {
    let params = new HttpParams();

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
      params = params.set(key, String(value));
      }
    });

   return this.http
    .get<PagedProductsDto | ApiEnvelope<PagedProductsDto>>(
      `${this.baseUrl}/products/filter`,
      { params }
    )
    .pipe(
      map(response => {
        const result = 'data' in response ? response.data : response;

        return {
          products: Array.isArray(result?.products)
            ? result.products
            : [],
          hasMore: result?.hasMore ?? false
        };
      })
    );
}

  getProduct(id: number): Observable<ProductDto> { return this.http.get<ProductDto>(`${this.baseUrl}/products/${id}`); }
  createProduct(payload: ProductPayload): Observable<ProductDto> { return this.http.post<ProductDto>(`${this.baseUrl}/products`, payload); }
  updateProduct(id: number, payload: Partial<ProductPayload>): Observable<ApiResult> { return this.http.put<ApiResult>(`${this.baseUrl}/products/${id}`, payload); }
  deleteProduct(id: number): Observable<ApiResult> { return this.http.delete<ApiResult>(`${this.baseUrl}/products/${id}`); }

  
getCategories(): Observable<CategoryDto[]> {
  return this.http
    .get<CategoryDto[] | ApiEnvelope<CategoryDto[]>>(
      `${this.baseUrl}/categories`
    )
    .pipe(
      map(response => {
        const categories = Array.isArray(response)
          ? response
          : response?.data;

        return Array.isArray(categories) ? categories : [];
      })
    );
}

  createCategory(name: string): Observable<CategoryDto> { return this.http.post<CategoryDto>(`${this.baseUrl}/categories`, { name }); }
  updateCategory(id: number, name: string): Observable<ApiResult> { return this.http.put<ApiResult>(`${this.baseUrl}/categories/${id}`, { name }); }
  deleteCategory(id: number): Observable<ApiResult> { return this.http.delete<ApiResult>(`${this.baseUrl}/categories/${id}`); }

  
register(payload: RegisterRequest): Observable<RegisterResponse> {
  return this.http
    .post<ApiEnvelope<RegisterResponse>>(
      `${this.baseUrl}/auth/register`,
      payload
    )
    .pipe(map(response => response.data));
}

login(payload: LoginRequest): Observable<LoginResponse> {
  return this.http
    .post<ApiEnvelope<LoginResponse>>(
      `${this.baseUrl}/auth/login`,
      payload
    )
    .pipe(map(response => response.data));
}

verifyEmail(payload: VerifyEmailRequest): Observable<LoginResponse> {
  return this.http
    .put<ApiEnvelope<LoginResponse>>(
      `${this.baseUrl}/auth/verify-email`,
      payload
    )
    .pipe(map(response => response.data));
}

  resendVerification(email: string): Observable<unknown> { return this.http.post(`${this.baseUrl}/auth/resend-email-verification/${encodeURIComponent(email)}`, {}); }
  refreshAccessToken(token: string): Observable<LoginResponse> { return this.http.post<LoginResponse>(`${this.baseUrl}/auth/refresh-access-token/${encodeURIComponent(token)}`, {}); }
  forgotPassword(email: string): Observable<string> { return this.http.post(`${this.baseUrl}/auth/forgot-password/${encodeURIComponent(email)}`, {}, { responseType: 'text' }); }
  resetPassword(token: string, newPassword: string): Observable<unknown> { return this.http.put(`${this.baseUrl}/auth/reset-password`, { token, newPassword }); }

  getProfile(): Observable<ProfileDto> {
  return this.http
    .get<ProfileDto | ApiEnvelope<ProfileDto>>(
      `${this.baseUrl}/users/profile`
    )
    .pipe(
      map(response =>
        'data' in response ? response.data : response
      )
    );
}

updateProfile(payload: Partial<EditUserRequest>): Observable<ApiResult> {
  return this.http
    .put<ApiResult | ApiEnvelope<ApiResult>>(
      `${this.baseUrl}/users/edit`,
      payload
    )
    .pipe(
      map(response =>
        'data' in response ? response.data : response
      )
    );
}
 
  getCart(): Observable<CartDto> {
  return this.http
    .get<CartDto | ApiEnvelope<CartDto>>(`${this.baseUrl}/cart`)
    .pipe(
      map(response => {
        return 'data' in response ? response.data : response;
      })
    );
}

  addToCart(productId: number, quantity = 1): Observable<ApiResult> { return this.http.post<ApiResult>(`${this.baseUrl}/cart/add-to-cart`, { productId, quantity }); }
  updateCartQuantity(itemId: number, quantity: number): Observable<ApiResult> { return this.http.put<ApiResult>(`${this.baseUrl}/cart/edit-quantity`, { itemId, quantity }); }
  removeFromCart(itemId: number): Observable<ApiResult> { return this.http.delete<ApiResult>(`${this.baseUrl}/cart/remove-from-cart/${itemId}`); }
  checkout(take?: number, page?: number): Observable<unknown> {
    let params = new HttpParams();
    if (take !== undefined) params = params.set('Take', take);
    if (page !== undefined) params = params.set('Page', page);
    return this.http.post(`${this.baseUrl}/cart/checkout`, {}, { params });
  }
}

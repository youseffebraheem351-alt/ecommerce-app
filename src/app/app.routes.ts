import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { guestGuard } from './core/guards/guest.guard';
import { AuthComponent } from './layout/auth/auth.component';
import { MainComponent } from './layout/main/main.component';
import { HomeComponent } from './components/home/home.component';
import { ProductComponent } from './components/product/product.component';
import { ProuductdetailsComponent } from './components/prouductdetails/prouductdetails.component';
import { CategoriesComponent } from './components/categories/categories.component';
import { CategoryDetailsComponent } from './components/category-details/category-details.component';
import { SubcategoriesComponent } from './components/subcategories/subcategories.component';
import { BrandComponent } from './components/brand/brand.component';
import { BrandDetailsComponent } from './components/brand-details/brand-details.component';
import { WishlistComponent } from './components/wishlist/wishlist.component';
import { CartComponent } from './components/cart/cart.component';
import { CheckoutComponent } from './components/checkout/checkout.component';
import { AllordersComponent } from './components/allorders/allorders.component';
import { OrderSuccessComponent } from './components/order-success/order-success.component';
import { AccountComponent } from './components/account/account.component';
import { LoginComponent } from './components/login/login.component';
import { RegisterComponent } from './components/register/register.component';
import { ForgotPasswordComponent } from './components/forgot-password/forgot-password.component';
import { NotfoundComponent } from './components/notfound/notfound.component';

// The shop comes first so opening the site shows it; the auth pages are matched after it.
export const routes: Routes = [
  // Browsing is public: home, listings, categories, subcategories and brands need no account.
  {
    path: '',
    component: MainComponent,
    children: [
      { path: '', redirectTo: 'home', pathMatch: 'full' },
      { path: 'home', component: HomeComponent, title: 'FreshCart | Home' },
      { path: 'product', component: ProductComponent, title: 'FreshCart | Products' },
      { path: 'categories', component: CategoriesComponent, title: 'FreshCart | Categories' },
      { path: 'categories/:id', component: CategoryDetailsComponent, title: 'FreshCart | Category' },
      { path: 'subcategories', component: SubcategoriesComponent, title: 'FreshCart | Subcategories' },
      { path: 'brand', component: BrandComponent, title: 'FreshCart | Brands' },
      { path: 'brand/:id', component: BrandDetailsComponent, title: 'FreshCart | Brand' },
      // Opening a product is where an account starts, so a guest lands on the sign-up page.
      {
        path: 'productdetails/:id',
        component: ProuductdetailsComponent,
        title: 'FreshCart | Product',
        canActivate: [authGuard],
        data: { redirectTo: '/Register' },
      },
      // Everything below stays behind the sign-in wall.
      { path: 'wishlist', component: WishlistComponent, title: 'FreshCart | Wishlist', canActivate: [authGuard] },
      { path: 'cart', component: CartComponent, title: 'FreshCart | Cart', canActivate: [authGuard] },
      { path: 'checkout/:cart_id', component: CheckoutComponent, title: 'FreshCart | Checkout', canActivate: [authGuard] },
      { path: 'allorders', component: AllordersComponent, title: 'FreshCart | My orders', canActivate: [authGuard] },
      { path: 'order-success/:id', component: OrderSuccessComponent, title: 'FreshCart | Order placed', canActivate: [authGuard] },
      { path: 'account', component: AccountComponent, title: 'FreshCart | My account', canActivate: [authGuard] },
    ],
  },
  {
    path: '',
    component: AuthComponent,
    children: [
      { path: '', redirectTo: 'login', pathMatch: 'full' },
      { path: 'login', component: LoginComponent, title: 'FreshCart | Sign in', canActivate: [guestGuard] },
      { path: 'Register', component: RegisterComponent, title: 'FreshCart | Sign up', canActivate: [guestGuard] },
      { path: 'forgot-password', component: ForgotPasswordComponent, title: 'FreshCart | Reset password' },
    ],
  },
  // Old product links keep working: the misspelled path forwards to the real one.
  { path: 'Prouductdetails/:p-id', redirectTo: 'productdetails/:p-id' },
  { path: '**', component: NotfoundComponent, title: 'FreshCart | Not found' },
];

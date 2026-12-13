// lib/api.ts
// کلاینت کوچک API بک‌اند عمده‌راه (Go)؛ آدرس پایه از NEXT_PUBLIC_API_URL خوانده می‌شود.

import demoData from "./demo-data.json";

/** آدرس پایه بک‌اند؛ اسلش انتهایی حذف می‌شود تا مسیرها یکدست بمانند */
export const API_BASE_URL = (
  (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080").trim() || "http://localhost:8080"
).replace(/\/+$/, "");

/** کلید ذخیره توکن دسترسی در localStorage */
export const TOKEN_STORAGE_KEY = "omderah_token";

/** پاکت پاسخ همه فهرست‌های API */
export type ListEnvelope<T> = {
  items: T[];
  total: number;
  page: number;
  per_page: number;
  total_pages: number;
};

/** دسته‌بندی صفحه اصلی؛ GET /api/categories بدون پاکت و به ترتیب نمایش برمی‌گردد */
export type ApiCategory = {
  id: number;
  slug: string;
  title: string;
  product_count: number;
};

export type ApiProductStatus = "pending" | "approved" | "hidden";

/** یک کالای عمده؛ GET /api/products و GET /api/products/{id} */
export type ApiProduct = {
  id: number;
  title: string;
  supplier_name: string;
  supplier_location: string;
  province: string;
  /** عنوان دسته از GET /api/categories؛ کالای بدون دسته رشته خالی دارد */
  category: string;
  min_order_value: number;
  min_order_label: string;
  price_from: number;
  unit: string;
  badge: string;
  badge_variant: string;
  image_url: string;
  rating_value: number;
  ready_to_ship: boolean;
  created_by: number | null;
  status?: ApiProductStatus;
};

/** یک قلم شمارش زنده کاتالوگ؛ GET /api/products/facets */
export type ApiFacetCount = {
  name: string;
  count: number;
};

/** GET /api/products/facets: شمارش زنده استان‌ها و دسته‌های جدول کالاها */
export type ApiProductFacets = {
  provinces: ApiFacetCount[];
  categories: ApiFacetCount[];
};

/** یک کالای ذخیره‌شده خریدار؛ کالا به‌همراه زمان ذخیره در ثانیه یونیکس */
export type ApiSavedProduct = ApiProduct & {
  saved_at: number;
};

/** یک تأمین‌کننده؛ GET /api/suppliers و GET /api/suppliers/{id} */
export type ApiSupplier = {
  id: number;
  name: string;
  description: string;
  response_time: string;
  experience: string;
  products_count: number;
  rating: number;
  image_url: string;
  province: string;
  city: string;
};

/** GET /api/suppliers/{id}: تأمین‌کننده به‌همراه کالاهایش در همان فروشگاه */
export type ApiSupplierDetail = ApiSupplier & {
  products: ApiProduct[];
};

/** نقش حساب؛ «supplier» فقط نام تب فرم ورود است و API همیشه seller برمی‌گرداند */
export type AccountRole = "buyer" | "seller" | "admin";

export type AuthUser = {
  id: number;
  phone: string;
  email?: string;
  email_verified?: boolean;
  has_password?: boolean;
  is_active?: boolean;
  role: AccountRole;
};

export type SendOtpResponse = {
  phone: string;
  role: AccountRole;
  /** فقط برای محیط توسعه؛ با اتصال سرویس پیامک حذف می‌شود */
  dev_code?: string;
  expires_in_seconds: number;
};

export type VerifyOtpResponse = {
  token: string;
  user: AuthUser;
};

export type AuthMessageResponse = {
  message: string;
};

export type SendEmailVerificationResponse = {
  email: string;
  expires_in_seconds: number;
  /** فقط در حالت توسعه (EMAIL_PROVIDER=console) برگردانده می‌شود */
  dev_token?: string;
};

export type VerifyEmailResponse = {
  message: string;
  user: AuthUser;
};

/** درخواست خرید؛ GET /api/buy-requests (عمومی) و GET /api/buyer/requests (خریدار) */
export type ApiBuyRequest = {
  id: number;
  buyer_id: number;
  title: string;
  category: string;
  amount_label: string;
  city: string;
  status: string;
  is_urgent: boolean;
  offers_count: number;
  created_at: number;
};

/** بدنه POST /api/buyer/requests؛ وضعیت و تعداد پیشنهاد را سرور می‌سازد */
export type ApiBuyRequestInput = {
  title: string;
  amount_label: string;
  city: string;
  category?: string;
  is_urgent: boolean;
};

/** چهار مرحله تحویل سفارش؛ همان statusType صفحه سفارش‌های خریدار */
export type ApiOrderStatus = "producing" | "loaded" | "transit" | "delivered";

/** یک سفارش؛ GET /api/buyer/orders و GET /api/seller/orders یک شکل دارند */
export type ApiOrder = {
  id: number;
  order_number: string;
  buyer_id: number;
  /** شناسه مذاکره‌ای که سفارش از آن ثبت شده؛ ردیف‌های seed آن را ندارند */
  negotiation_id: number | null;
  product_id: number | null;
  product_title: string;
  unit_price: number;
  image_url: string;
  supplier_name: string;
  supplier_location: string;
  quantity_label: string;
  total_price: number;
  status: ApiOrderStatus;
  created_at: number;
};

/** بدنه POST /api/buyer/orders؛ بقیه فیلدهای سفارش را سرور از مذاکره می‌سازد */
export type ApiBuyerOrderInput = {
  negotiation_id: number;
};

export type ApiNegotiationStatus = "negotiating" | "agreed" | "expired";

export type ApiProposalStatus = "pending" | "accepted" | "rejected";

/** یک پیام گفتگو؛ sender_role جای from و created_at جای time می‌نشیند */
export type ApiNegotiationMessage = {
  id: number;
  negotiation_id: number;
  sender_role: AccountRole;
  sender_name: string;
  body: string;
  created_at: number;
};

/** یک پیشنهاد قیمت؛ price تومان هر کیلو و quantity_label متن مقدار است */
export type ApiNegotiationProposal = {
  id: number;
  negotiation_id: number;
  offered_by: AccountRole;
  price: number;
  quantity_label: string;
  status: ApiProposalStatus;
  created_at: number;
};

/** فیلدهای InvoicePreviewModal؛ همه مبالغ همان مقادیر ذخیره‌شده بک‌اند هستند */
export type ApiNegotiationInvoice = {
  negotiation_id: number;
  invoice_code: string;
  code: string;
  title: string;
  supplier: string;
  rep_name: string;
  location: string;
  unit_weight: string;
  bags_text: string;
  last_offer: number;
  base_price: number;
  discount_percent: string;
  savings_amount: number;
  goods_total: number;
  shipping_cost: number;
  final_amount: number;
  status: ApiNegotiationStatus;
  status_label: string;
  issued_at: number;
};

/** یک مذاکره؛ فهرست بدون messages/proposals/invoice برمی‌گردد */
export type ApiNegotiation = {
  id: number;
  code: string;
  invoice_code: string;
  category_group: "active" | "archived";
  buyer_id: number;
  seller_id: number | null;
  product_id: number | null;
  product_title: string;
  supplier_name: string;
  rep_name: string;
  location: string;
  base_price: number;
  last_offer_price: number;
  unit_weight_label: string;
  bags_text: string;
  status: ApiNegotiationStatus;
  status_label: string;
  discount_percent: string;
  savings_amount: number;
  goods_total: number;
  shipping_cost: number;
  final_amount: number;
  image_url: string;
  is_archived: boolean;
  created_at: number;
  updated_at: number;
};

/** GET /api/buyer/negotiations/{id}: گفتگو، پیشنهادها، پیش‌فاکتور و سفارش پرونده */
export type ApiNegotiationDetail = ApiNegotiation & {
  messages: ApiNegotiationMessage[];
  proposals: ApiNegotiationProposal[];
  invoice: ApiNegotiationInvoice;
  /** سفارشی که از این توافق ثبت شده؛ تا ثبت نشود null است */
  order: ApiOrder | null;
};

/** بدنه POST /api/buyer/negotiations؛ رشته گفتگو را برای همین کالا باز می‌کند */
export type ApiBuyerNegotiationInput = {
  product_id: number;
};

/* ——— بخش فروشنده ——— */

/** یک کارت شاخص داشبورد فروشنده؛ مقدارها همان رشته‌های نمایشی ذخیره‌شده‌اند */
export type ApiSellerStat = {
  key: string;
  label: string;
  value: string;
  unit: string;
  delta: string;
  footnote: string;
};

/** یک نقطه نمودار حجم فروش؛ x/y مختصات SVG صفحه و بقیه متن تولتیپ هستند */
export type ApiSellerChartPoint = {
  day: string;
  x: number;
  mehr_y: number;
  shahrivar_y: number;
  mehr_ton: string;
  shahrivar_ton: string;
  growth: string;
};

/** یک پله قیف «از دیده‌شدن تا معامله» */
export type ApiSellerFunnelStep = {
  label: string;
  value: string;
  width: number;
};

/** GET /api/seller/dashboard: بلوک‌های نمایشی seed به‌همراه شمارش زنده حساب */
export type ApiSellerDashboard = {
  stats: ApiSellerStat[];
  chart: ApiSellerChartPoint[];
  funnel: ApiSellerFunnelStep[];
  open_negotiations: number;
  total_products: number;
  total_orders: number;
};

/** بدنه POST /api/seller/products؛ سه ورودی مودال الزامی‌اند و بقیه اختیاری */
export type ApiSellerProductInput = {
  title: string;
  min_order_value: number;
  price_from: number;
  unit?: string;
  badge?: string;
  image_url?: string;
  category?: string;
};

/* ——— ثبت‌نام تأمین‌کننده ——— */

/** وضعیت پرونده؛ فقط draft قابل ویرایش و ارسال است */
export type ApiRegistrationStatus =
  | "draft"
  | "submitted"
  | "under_review"
  | "approved"
  | "rejected"
  | "suspended";

/** دو جایگاه بارگذاری مدارک مرحله ۲ */
export type ApiRegistrationDocType = "business_license" | "national_id_card";

/** یک مدرک بارگذاری‌شده؛ file_path همان مسیر ذخیره‌شده در سرور است */
export type ApiRegistrationDocument = {
  id: number;
  registration_id: number;
  doc_type: ApiRegistrationDocType;
  file_path: string;
  original_name: string;
  uploaded_at: number;
};

/** پرونده تأمین‌کننده؛ پاسخ POST و همه PATCHهای ویزارد */
export type ApiSupplierRegistration = {
  id: number;
  user_id: number;
  status: ApiRegistrationStatus;
  legal_name: string;
  business_type: string;
  national_id: string;
  economic_code: string;
  chamber_reg_no: string;
  activity_field: string;
  representative_name: string;
  representative_role: string;
  representative_mobile: string;
  landline: string;
  owner_name: string;
  owner_national_code: string;
  province: string;
  city: string;
  address: string;
  warehouse_name: string;
  postal_code: string;
  warehouse_lat: number | null;
  warehouse_lng: number | null;
  /** کد پیگیری که سرور هنگام ارسال می‌سازد؛ روی پیش‌نویس رشته خالی است */
  tracking_code: string;
  status_reason?: string;
  reviewed_at?: number | null;
  reviewed_by?: number | null;
  submitted_at: number | null;
  created_at: number;
  updated_at: number;
  documents: ApiRegistrationDocument[];
};

/* ——— پنل مدیریت (Admin) ——— */

export type ApiAdminDashboardStats = {
  total_users: number;
  total_buyers: number;
  total_sellers: number;
  total_admins: number;
  pending_supplier_verifications: number;
  total_products: number;
  total_orders: number;
  total_buy_requests: number;
  recent_users_7d: number;
  recent_orders_7d: number;
  recent_buy_requests_7d: number;
};

export type ApiAdminSupplierRegistration = Omit<ApiSupplierRegistration, "documents"> & {
  documents?: ApiRegistrationDocument[];
};

export type ApiAdminCategoryInput = {
  slug: string;
  title: string;
  sort_order?: number;
};

/** بدنه POST /api/supplier-registrations و PATCH …/step1 */
export type ApiRegistrationStep1Input = {
  legal_name: string;
  business_type: string;
  national_id: string;
  economic_code: string;
  chamber_reg_no: string;
  activity_field: string;
  representative_name: string;
  representative_role: string;
  representative_mobile: string;
  landline: string;
};

/** بدنه PATCH …/step2؛ فایل‌ها از مسیر documents می‌روند */
export type ApiRegistrationStep2Input = {
  owner_name: string;
  owner_national_code: string;
};

/** بدنه PATCH …/step3؛ مختصات نقشه هم همین‌جا ذخیره می‌شود */
export type ApiRegistrationStep3Input = {
  province: string;
  city: string;
  address: string;
  warehouse_name: string;
  postal_code: string;
  warehouse_lat: number | null;
  warehouse_lng: number | null;
};

export type ApiBadgeVariant = "success" | "warning" | "info" | "danger" | "neutral";

/** نگاشت badge_variant بک‌اند به واریانت‌های Badge؛ مقدار ناشناخته یعنی بدون نشان */
export const badgeVariantOf = (value: string): ApiBadgeVariant | undefined => {
  switch (value) {
    case "success":
    case "warning":
    case "info":
    case "danger":
    case "neutral":
      return value;
    default:
      return undefined;
  }
};

/** خطای API؛ status صفر یعنی درخواست به سرور نرسید (قطعی شبکه یا خاموش بودن بک‌اند) */
export class ApiError extends Error {
  readonly status: number;
  /** خطاهای فیلد به فیلد پاسخ ۴۰۰: {"error":"validation failed","fields":{…}} */
  readonly fields: Record<string, string>;
  /** فهرست موارد ناقص پاسخ ۴۲۲ ارسال پرونده تأمین‌کننده */
  readonly missing: string[];

  constructor(status: number, message: string, payload?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;

    const body = payload && typeof payload === "object" ? (payload as Record<string, unknown>) : {};
    this.fields =
      body.fields && typeof body.fields === "object"
        ? Object.fromEntries(
            Object.entries(body.fields as Record<string, unknown>).map(([key, value]) => [
              key,
              String(value),
            ])
          )
        : {};
    this.missing = Array.isArray(body.missing) ? body.missing.map((item) => String(item)) : [];
  }
}

/** پیام فارسی خطا برای نمایش در UI؛ پیام‌های بک‌اند انگلیسی‌اند */
export const apiErrorMessage = (
  error: unknown,
  fallback = "دریافت اطلاعات از سرور ممکن نشد."
): string => {
  if (error instanceof ApiError) {
    switch (error.status) {
      case 0:
        return "ارتباط با سرور برقرار نشد؛ از اجرای بک‌اند مطمئن شوید.";
      case 401:
        return "کد تأیید نادرست است.";
      case 410:
        return "کد تأیید منقضی شده است؛ دوباره کد بگیرید.";
      case 429:
        return "تعداد درخواست‌ها بیش از حد مجاز است؛ کمی بعد دوباره تلاش کنید.";
      default:
        return fallback;
    }
  }

  return fallback;
};

/** پیام فارسی خطای بخش خریدار؛ 401 یعنی توکنی برای این حساب وجود ندارد */
export const buyerErrorMessage = (
  error: unknown,
  fallback = "دریافت اطلاعات از سرور ممکن نشد."
): string =>
  error instanceof ApiError && error.status === 401
    ? "برای دسترسی به این بخش با حساب خریدار وارد شوید."
    : apiErrorMessage(error, fallback);

/** پیام فارسی خطای بخش فروشنده؛ 401/403 یعنی این حساب به پنل فروشنده دسترسی ندارد */
export const sellerErrorMessage = (
  error: unknown,
  fallback = "دریافت اطلاعات از سرور ممکن نشد."
): string => {
  if (error instanceof ApiError) {
    if (error.status === 401) return "برای دسترسی به این بخش با حساب فروشنده وارد شوید.";
    if (error.status === 403) return "این بخش فقط برای حساب فروشنده است.";
    if (error.status === 409) return "این پرونده پیش‌نویس نیست و قابل ویرایش یا ارسال دوباره نیست.";
  }

  return apiErrorMessage(error, fallback);
};

/** خطاهای فیلد به فیلد یک خطای API؛ برای خطاهای دیگر شیء خالی برمی‌گردد */
export const apiErrorFields = (error: unknown): Record<string, string> =>
  error instanceof ApiError ? error.fields : {};

/** توکن ذخیره‌شده؛ در سمت سرور و پیش از mount مقدار null دارد */
export const getToken = (): string | null => {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_STORAGE_KEY);
};

export const setToken = (token: string): void => {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
};

/** خروج سمت کلاینت: توکن پاک می‌شود (JWT ها stateless هستند) */
export const clearToken = (): void => {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(TOKEN_STORAGE_KEY);
};

type RequestOptions = {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
  headers?: Record<string, string>;
  /** هدر Authorization: Bearer را از localStorage اضافه می‌کند */
  withToken?: boolean;
};

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = "GET", body, headers, withToken = false } = options;

  const requestHeaders: Record<string, string> = {
    Accept: "application/json",
    ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
    ...headers,
  };

  if (withToken) {
    const token = getToken();
    if (token) requestHeaders.Authorization = `Bearer ${token}`;
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: requestHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      cache: "no-store",
    });
  } catch {
    throw new ApiError(0, "network request failed");
  }

  return readResponse<T>(response);
}

/** بدنه پاسخ را می‌خواند و خطای API را با پیک پاسخ (fields/missing) می‌سازد */
async function readResponse<T>(response: Response): Promise<T> {
  const isJson = response.headers.get("content-type")?.includes("application/json") ?? false;
  const payload: unknown = isJson ? await response.json().catch(() => null) : null;

  if (!response.ok) {
    const message =
      payload && typeof payload === "object" && "error" in payload
        ? String((payload as { error: unknown }).error)
        : `request failed with status ${response.status}`;
    throw new ApiError(response.status, message, payload);
  }

  return payload as T;
}

/**
 * داده نمونه داخلی برای دمو: وقتی بک‌اند در دسترس نیست، مسیرهای عمومی
 * کاتالوگ از داده seed ذخیره‌شده پاسخ می‌گیرند تا سایت همیشه قابل نمایش باشد.
 */
function demoFallback<T>(path: string): T | undefined {
  const [pathname, query = ""] = path.split("?");
  const params = new URLSearchParams(query);
  const perPage = Number(params.get("per_page")) || undefined;
  const page = <U,>(envelope: { items: U[]; total: number }) => ({
    items: perPage ? envelope.items.slice(0, perPage) : envelope.items,
    total: envelope.total,
    page: 1,
    per_page: perPage ?? envelope.items.length,
    total_pages: 1,
  });

  if (pathname === "/api/categories") return demoData.categories as T;
  if (pathname === "/api/products/facets") return demoData.facets as T;
  if (pathname === "/api/products") return page(demoData.products) as T;
  if (pathname === "/api/buy-requests") return page(demoData.buyRequests) as T;
  if (pathname === "/api/suppliers") return page(demoData.suppliers) as T;

  const productMatch = /^\/api\/products\/(\d+)$/.exec(pathname);
  if (productMatch) {
    return demoData.products.items.find(
      (item) => item.id === Number(productMatch[1])
    ) as T | undefined;
  }

  const supplierMatch = /^\/api\/suppliers\/(\d+)$/.exec(pathname);
  if (supplierMatch) {
    const details = demoData.supplierDetails as Record<string, unknown>;
    return details[supplierMatch[1]] as T | undefined;
  }

  return undefined;
}

/** GET عمومی برای مسیرهای بدون احراز هویت؛ در نبود بک‌اند، داده نمونه دمو */
export const getJSON = async <T>(
  path: string,
  options: Omit<RequestOptions, "method" | "body"> = {}
): Promise<T> => {
  try {
    return await request<T>(path, { ...options, method: "GET" });
  } catch (error) {
    const fallback = demoFallback<T>(path);
    if (fallback !== undefined) return fallback;
    throw error;
  }
};

/** POST با بدنه JSON */
export const postJSON = <T>(
  path: string,
  body: unknown,
  options: Omit<RequestOptions, "method" | "body"> = {}
): Promise<T> => request<T>(path, { ...options, method: "POST", body });

/** درخواست دارای توکن Bearer برای مسیرهای محافظت‌شده */
export const authFetch = <T>(
  path: string,
  options: Omit<RequestOptions, "withToken"> = {}
): Promise<T> => request<T>(path, { ...options, withToken: true });

/**
 * POST با multipart/form-data برای بارگذاری مدارک؛ هدر Content-Type را مرورگر
 * همراه boundary می‌سازد، پس نباید دستی تنظیم شود.
 */
export const authUpload = async <T>(path: string, formData: FormData): Promise<T> => {
  const headers: Record<string, string> = { Accept: "application/json" };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method: "POST",
      headers,
      body: formData,
      cache: "no-store",
    });
  } catch {
    throw new ApiError(0, "network request failed");
  }

  return readResponse<T>(response);
};

/**
 * دانلود فایل محافظت‌شده با هدر Bearer (مثل گزارش CSV فروشنده)؛ پاسخ ناموفق
 * مثل بقیه درخواست‌ها ApiError می‌سازد و نام فایل از Content-Disposition می‌آید.
 */
export const authDownload = async (path: string, fallbackFileName: string): Promise<void> => {
  const headers: Record<string, string> = {};
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, { headers, cache: "no-store" });
  } catch {
    throw new ApiError(0, "network request failed");
  }

  if (!response.ok) {
    await readResponse<unknown>(response);
    return;
  }

  const disposition = response.headers.get("content-disposition") ?? "";
  const fileName = /filename="?([^";]+)"?/i.exec(disposition)?.[1]?.trim() || fallbackFileName;

  const objectUrl = URL.createObjectURL(await response.blob());
  const link = document.createElement("a");
  link.href = objectUrl;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(objectUrl);
};

/** کلید ذخیره موقت ویزارد ثبت‌نام تأمین‌کننده در sessionStorage */
export const SUPPLIER_REGISTRATION_STORAGE_KEY = "omdeh-supplier-reg";

/**
 * شناسه پرونده تأمین‌کننده که ویزارد بین مراحل نگه می‌دارد؛ اگر ذخیره‌سازی
 * مرورگر در دسترس نباشد، پرونده از /api/supplier-registrations/me خوانده
 * می‌شود. null یعنی این حساب هنوز پرونده‌ای ندارد.
 */
export const resolveRegistrationId = async (): Promise<number | null> => {
  if (typeof window !== "undefined") {
    try {
      const raw = window.sessionStorage.getItem(SUPPLIER_REGISTRATION_STORAGE_KEY);
      const stored = raw ? (JSON.parse(raw) as { registrationId?: number }) : null;
      const id = Number(stored?.registrationId);
      if (Number.isInteger(id) && id > 0) return id;
    } catch {
      // ذخیره‌سازی موقت در دسترس نیست؛ پرونده از سرور خوانده می‌شود
    }
  }

  try {
    const registration = await authFetch<ApiSupplierRegistration>("/api/supplier-registrations/me");
    return registration.id;
  } catch {
    return null;
  }
};

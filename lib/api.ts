// lib/api.ts
// کلاینت کوچک API بک‌اند عمده‌راه (Go)؛ آدرس پایه از NEXT_PUBLIC_API_URL خوانده می‌شود.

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

/** یک کالای عمده؛ GET /api/products و GET /api/products/{id} */
export type ApiProduct = {
  id: number;
  title: string;
  supplier_name: string;
  supplier_location: string;
  province: string;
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
};

/** نقش حساب؛ «supplier» فقط نام تب فرم ورود است و API همیشه seller برمی‌گرداند */
export type AccountRole = "buyer" | "seller";

export type AuthUser = {
  id: number;
  phone: string;
  role: AccountRole;
};

export type SendOtpResponse = {
  phone: string;
  role: AccountRole;
  /** فقط برای محیط توسعه؛ با اتصال سرویس پیامک حذف می‌شود */
  dev_code: string;
  expires_in_seconds: number;
};

export type VerifyOtpResponse = {
  token: string;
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

/** یک سفارش؛ GET /api/buyer/orders و GET /api/buyer/orders/{id} */
export type ApiOrder = {
  id: number;
  order_number: string;
  buyer_id: number;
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

/** GET /api/buyer/negotiations/{id}: گفتگو، پیشنهادها و پیش‌فاکتور یک پرونده */
export type ApiNegotiationDetail = ApiNegotiation & {
  messages: ApiNegotiationMessage[];
  proposals: ApiNegotiationProposal[];
  invoice: ApiNegotiationInvoice;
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

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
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

  const isJson = response.headers.get("content-type")?.includes("application/json") ?? false;
  const payload: unknown = isJson ? await response.json().catch(() => null) : null;

  if (!response.ok) {
    const message =
      payload && typeof payload === "object" && "error" in payload
        ? String((payload as { error: unknown }).error)
        : `request failed with status ${response.status}`;
    throw new ApiError(response.status, message);
  }

  return payload as T;
}

/** GET عمومی برای مسیرهای بدون احراز هویت */
export const getJSON = <T>(
  path: string,
  options: Omit<RequestOptions, "method" | "body"> = {}
): Promise<T> => request<T>(path, { ...options, method: "GET" });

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

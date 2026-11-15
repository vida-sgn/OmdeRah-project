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

import {
  type BrowserContext,
  type Cookie,
  expect,
  type Locator,
  type Page,
  type PageAssertionsToHaveScreenshotOptions,
  type Request,
  type Response,
  type Route,
} from "@playwright/test"
import { isPlainObject } from "es-toolkit"
import { isMatch } from "es-toolkit/compat"

export const HTTP_METHODS = ["GET", "POST", "PATCH", "PUT", "DELETE"] as const
export type RequestMethod = (typeof HTTP_METHODS)[number]

type AddCookie = Parameters<BrowserContext["addCookies"]>[0][number]
type FulfillOptions = NonNullable<Parameters<Route["fulfill"]>[0]>
type RouteOptions = NonNullable<Parameters<Page["route"]>[2]>
type WaitForRequestOptions = NonNullable<Parameters<Page["waitForRequest"]>[1]>
type WaitForResponseOptions = NonNullable<Parameters<Page["waitForResponse"]>[1]>

const ESCAPE_REGEXP = /[.*+?^${}()|[\]\\]/g
const DEFAULT_VIEWPORT_WIDTH = 420

const getRouteRegexp = (pattern: string, isExact = false): RegExp => {
  const source = pattern
    .replace(ESCAPE_REGEXP, "\\$&")
    .replace(/:[\w.-]+/g, "[^/?#]+")
    .replace(/\\\*/g, ".*")
  return new RegExp(`${isExact ? "^" : ""}${source}$`)
}

const serializeStorageValue = (value: unknown): string => {
  return typeof value === "string" ? value : JSON.stringify(value)
}

const toLowerKeys = (headers: Record<string, string>): Record<string, string> => {
  return Object.fromEntries(
    Object.entries(headers).map(([key, value]) => [key.toLowerCase(), value]),
  )
}

export const cookie = {
  getItem: async (page: Page, key: string): Promise<Cookie | undefined> => {
    const cookies = await page.context().cookies()
    return cookies.find((item) => item.name === key)
  },
  getItemValue: async (page: Page, key: string): Promise<string | undefined> => {
    const item = await cookie.getItem(page, key)
    return item?.value
  },
  getAll: (page: Page): Promise<Cookie[]> => page.context().cookies(),
  setItem: (
    page: Page,
    key: string,
    value: string,
    options: Omit<AddCookie, "name" | "value"> = {},
  ): Promise<void> => {
    const hasTarget = "url" in options || "domain" in options
    return page.context().addCookies([
      {
        name: key,
        value,
        ...(hasTarget ? {} : { url: page.url() }),
        ...options,
      },
    ])
  },
  removeItem: (page: Page, key: string): Promise<void> => {
    return page.context().clearCookies({ name: key })
  },
  clear: (page: Page): Promise<void> => page.context().clearCookies(),
}

export interface ForceLoadLazyImagesOptions {
  shouldWait?: boolean
}

export const forceLoadLazyImages = (
  page: Page,
  { shouldWait = true }: ForceLoadLazyImagesOptions = {},
): Promise<void> => {
  return page.evaluate(async (shouldDecode) => {
    const images = document.querySelectorAll('img[loading="lazy"]')
    images.forEach((image) => image.setAttribute("loading", "eager"))
    if (!shouldDecode) return
    await Promise.all(
      Array.from(images, (image) => {
        if (!(image instanceof HTMLImageElement) || image.complete) {
          return Promise.resolve()
        }
        return image.decode().catch(() => undefined)
      }),
    )
  }, shouldWait)
}

export const localStorage = {
  getItem: (page: Page, key: string): Promise<string | undefined> => {
    return page.evaluate((storageKey) => window.localStorage.getItem(storageKey) ?? undefined, key)
  },
  getAll: (page: Page): Promise<Record<string, string>> => {
    return page.evaluate(() => Object.fromEntries(Object.entries(window.localStorage)))
  },
  setItem: (page: Page, key: string, value: unknown): Promise<void> => {
    return page.evaluate(
      (entry) => {
        window.localStorage.setItem(entry.key, entry.value)
      },
      { key, value: serializeStorageValue(value) },
    )
  },
  removeItem: (page: Page, key: string): Promise<void> => {
    return page.evaluate((storageKey) => {
      window.localStorage.removeItem(storageKey)
    }, key)
  },
  clear: (page: Page): Promise<void> => {
    return page.evaluate(() => {
      window.localStorage.clear()
    })
  },
  getOriginItem: async (
    context: BrowserContext,
    { origin, key }: { origin: string; key: string },
  ): Promise<string | undefined> => {
    const { origins } = await context.storageState()
    return origins
      .find((info) => info.origin === origin)
      ?.localStorage.find((item) => item.name === key)?.value
  },
}

export interface MockResponseOptions<Body = unknown> extends Omit<
  FulfillOptions,
  "body" | "json" | "path"
> {
  body?: Body
  path: RegExp | string
}

export const mockResponse = <Body = unknown>(
  page: Page,
  { path, body, contentType, ...fulfill }: MockResponseOptions<Body>,
  options?: RouteOptions,
) => {
  const isJson = isPlainObject(body) || Array.isArray(body)
  const resolvedBody = body === undefined ? undefined : isJson ? JSON.stringify(body) : String(body)

  return page.route(
    typeof path === "string" ? getRouteRegexp(path) : path,
    (route) => {
      return route.fulfill({
        status: 200,
        ...fulfill,
        ...(resolvedBody !== undefined ? { body: resolvedBody } : {}),
        contentType: contentType ?? (isJson ? "application/json" : undefined),
      })
    },
    options,
  )
}

export interface SnapshotOptions extends PageAssertionsToHaveScreenshotOptions {
  locator?: Locator | string
}

export const snapshot = async (
  page: Page,
  name: string,
  { locator, animations = "disabled", ...options }: SnapshotOptions = {},
): Promise<void> => {
  const target = typeof locator === "string" ? page.locator(locator) : (locator ?? page)
  const width = page.viewportSize()?.width ?? DEFAULT_VIEWPORT_WIDTH
  await expect(target).toHaveScreenshot([name, `${width}.png`], {
    animations,
    ...options,
  })
}

export interface TrackRequestsOptions {
  isExact?: boolean
  methods?: RequestMethod[]
  path: RegExp | string
}

export const trackRequests = (
  page: Page,
  { path, methods = [...HTTP_METHODS], isExact = false }: TrackRequestsOptions,
): Request[] => {
  const matcher = typeof path === "string" ? getRouteRegexp(path, isExact) : path
  const sentRequests: Request[] = []

  page.on("request", (request) => {
    if (!methods.includes(request.method() as RequestMethod)) return
    if (matcher.test(request.url())) {
      sentRequests.push(request)
    }
  })

  return sentRequests
}

export interface WaitRequestOptions<Body = unknown> {
  body?: Body
  headers?: Record<string, string>
  isExact?: boolean
  method?: RequestMethod
  path: RegExp | string
  query?: Record<string, number | string>
}

export const waitRequest = <Body = unknown>(
  page: Page,
  { path, method, body, headers, query, isExact = false }: WaitRequestOptions<Body>,
  options?: WaitForRequestOptions,
): Promise<Request> => {
  const matcher = typeof path === "string" ? getRouteRegexp(path, isExact) : path

  return page.waitForRequest((request) => {
    if (!matcher.test(request.url())) return false
    if (method !== undefined && request.method() !== method) return false
    if (body !== undefined && body !== null) {
      try {
        if (!isMatch(request.postDataJSON() as object, body)) return false
      } catch {
        return false
      }
    }
    if (headers !== undefined && !isMatch(request.headers(), toLowerKeys(headers))) {
      return false
    }
    if (query !== undefined) {
      const params = Object.fromEntries(new URL(request.url()).searchParams)
      const normalizedQuery = Object.fromEntries(
        Object.entries(query).map(([key, value]) => [key, String(value)]),
      )
      if (!isMatch(params, normalizedQuery)) return false
    }
    return true
  }, options)
}

export interface WaitResponseOptions<Body = unknown> {
  body?: Body
  isExact?: boolean
  method?: RequestMethod
  path: RegExp | string
  status?: number
}

export const waitResponse = <Body = unknown>(
  page: Page,
  { path, status, method, body, isExact = false }: WaitResponseOptions<Body>,
  options?: WaitForResponseOptions,
): Promise<Response> => {
  const matcher = typeof path === "string" ? getRouteRegexp(path, isExact) : path

  return page.waitForResponse(async (response) => {
    if (!matcher.test(response.url())) return false
    if (status !== undefined && response.status() !== status) return false
    if (method !== undefined && response.request().method() !== method) return false
    if (body !== undefined && body !== null) {
      try {
        if (!isMatch((await response.json()) as object, body)) return false
      } catch {
        return false
      }
    }
    return true
  }, options)
}

import { computed, toRef, isRef, ref } from 'vue';
import { a as useNuxtApp, n as navigateTo } from './server.mjs';
import { E as destr, F as klona, G as parse, H as getRequestHeader, I as isEqual, J as setCookie, K as getCookie, L as deleteCookie } from '../nitro/nitro.mjs';

const useStateKeyPrefix = "$s";
function useState(...args) {
  const autoKey = typeof args[args.length - 1] === "string" ? args.pop() : void 0;
  if (typeof args[0] !== "string") {
    args.unshift(autoKey);
  }
  const [_key, init] = args;
  if (!_key || typeof _key !== "string") {
    throw new TypeError("[nuxt] [useState] key must be a string: " + _key);
  }
  if (init !== void 0 && typeof init !== "function") {
    throw new Error("[nuxt] [useState] init must be a function: " + init);
  }
  const key = useStateKeyPrefix + _key;
  const nuxtApp = useNuxtApp();
  const state = toRef(nuxtApp.payload.state, key);
  if (state.value === void 0 && init) {
    const initialValue = init();
    if (isRef(initialValue)) {
      nuxtApp.payload.state[key] = initialValue;
      return initialValue;
    }
    state.value = initialValue;
  }
  return state;
}
function useRequestEvent(nuxtApp) {
  var _a;
  nuxtApp || (nuxtApp = useNuxtApp());
  return (_a = nuxtApp.ssrContext) == null ? void 0 : _a.event;
}
const CookieDefaults = {
  path: "/",
  watch: true,
  decode: (val) => destr(decodeURIComponent(val)),
  encode: (val) => encodeURIComponent(typeof val === "string" ? val : JSON.stringify(val))
};
function useCookie(name, _opts) {
  var _a, _b, _c;
  const opts = { ...CookieDefaults, ..._opts };
  (_a = opts.filter) != null ? _a : opts.filter = (key) => key === name;
  const cookies = readRawCookies(opts) || {};
  let delay;
  if (opts.maxAge !== void 0) {
    delay = opts.maxAge * 1e3;
  } else if (opts.expires) {
    delay = opts.expires.getTime() - Date.now();
  }
  const hasExpired = delay !== void 0 && delay <= 0;
  const cookieValue = klona(hasExpired ? void 0 : (_c = cookies[name]) != null ? _c : (_b = opts.default) == null ? void 0 : _b.call(opts));
  const cookie = ref(cookieValue);
  {
    const nuxtApp = useNuxtApp();
    const writeFinalCookieValue = () => {
      if (opts.readonly || isEqual(cookie.value, cookies[name])) {
        return;
      }
      nuxtApp._cookies || (nuxtApp._cookies = {});
      if (name in nuxtApp._cookies) {
        if (isEqual(cookie.value, nuxtApp._cookies[name])) {
          return;
        }
      }
      nuxtApp._cookies[name] = cookie.value;
      writeServerCookie(useRequestEvent(nuxtApp), name, cookie.value, opts);
    };
    const unhook = nuxtApp.hooks.hookOnce("app:rendered", writeFinalCookieValue);
    nuxtApp.hooks.hookOnce("app:error", () => {
      unhook();
      return writeFinalCookieValue();
    });
  }
  return cookie;
}
function readRawCookies(opts = {}) {
  {
    return parse(getRequestHeader(useRequestEvent(), "cookie") || "", opts);
  }
}
function writeServerCookie(event, name, value, opts = {}) {
  if (event) {
    if (value !== null && value !== void 0) {
      return setCookie(event, name, value, opts);
    }
    if (getCookie(event, name) !== void 0) {
      return deleteCookie(event, name, opts);
    }
  }
}
function useAuth() {
  const user = useState("auth-user", () => null);
  const token = useCookie("auth-token", {
    maxAge: 60 * 60 * 24 * 60,
    // 60 days
    sameSite: "lax"
  });
  const isLoggedIn = computed(() => !!user.value && !!token.value);
  async function initAuth(forceRefresh = false) {
    if (token.value && (!user.value || forceRefresh)) {
      try {
        const userData = await $fetch("/api/auth/me", {
          headers: { Authorization: `Token ${token.value}` }
        });
        user.value = userData;
      } catch {
        token.value = null;
        user.value = null;
      }
    }
  }
  async function login(email, password) {
    var _a;
    try {
      const response = await $fetch("/api/auth/login", {
        method: "POST",
        body: { email, password }
      });
      token.value = response.token;
      user.value = {
        _id: response._id,
        email: response.email,
        name: response.name,
        username: response.username,
        avatarUrl: response.avatarUrl,
        settings: response.settings,
        organizations: response.organizations
      };
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: ((_a = error.data) == null ? void 0 : _a.message) || "Login failed"
      };
    }
  }
  async function register(email, password, name) {
    var _a;
    try {
      const response = await $fetch("/api/auth/register", {
        method: "POST",
        body: { email, password, name }
      });
      token.value = response.token;
      user.value = {
        _id: response._id,
        email: response.email,
        name: response.name,
        username: response.username,
        avatarUrl: response.avatarUrl,
        settings: response.settings,
        organizations: response.organizations || []
      };
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: ((_a = error.data) == null ? void 0 : _a.message) || "Registration failed"
      };
    }
  }
  function logout() {
    token.value = null;
    user.value = null;
    navigateTo("/login");
  }
  function getAuthHeader() {
    return token.value ? { Authorization: `Token ${token.value}` } : {};
  }
  return {
    user,
    token,
    isLoggedIn,
    initAuth,
    login,
    register,
    logout,
    getAuthHeader
  };
}

export { useCookie as a, useAuth as u };
//# sourceMappingURL=useAuth-BMgSZGIL.mjs.map

var Gt = Object.defineProperty;
var Xt = (r, t, e) => t in r ? Gt(r, t, { enumerable: !0, configurable: !0, writable: !0, value: e }) : r[t] = e;
var d = (r, t, e) => (Xt(r, typeof t != "symbol" ? t + "" : t, e), e);
import { whenever as te } from "@vueuse/core";
import { unref as $, isRef as it, ref as B, readonly as yt, inject as Ut, reactive as at, computed as gt, watch as ee, onScopeDispose as re, effectScope as ne, watchEffect as se } from "vue";
import jt from "clone-deep";
import ie from "md5";
import V from "is-empty";
import { useRoute as ae, useRouter as oe, onBeforeRouteUpdate as ue } from "vue-router";
import { URI as ot, QueryString as lt } from "psr7-js";
import { createPinia as ce, defineStore as fe } from "pinia";
import { v4 as le } from "uuid";
import he from "mitt";
import de from "uri-templates";
class me extends Error {
  constructor(t) {
    super(t.statusText), this.response = t, this.statusCode = parseInt(this.response.status);
  }
  isStatusCode(t) {
    const e = (n) => parseInt(n) === this.statusCode;
    for (let n of arguments)
      if (e(n))
        return !0;
    return !1;
  }
  isClientError() {
    return this.statusCode >= 400 && this.statusCode < 500;
  }
  isServerError() {
    return this.statusCode >= 500;
  }
  static guard(t) {
    if (t.status >= 400)
      throw new this(t);
    return t;
  }
}
class ye extends Error {
  constructor(t) {
    super(), this.name = "AbortError", this.reason = t;
  }
}
const wt = (r) => {
  if (!(r instanceof Headers))
    return r;
  const t = {};
  for (let e of r.keys())
    t[e] = r.get(e);
  return t;
}, Et = (...r) => {
  const t = {};
  for (const e of r) {
    const n = wt(e) ?? {};
    for (const s of Object.keys(n)) {
      for (const i of Object.keys(t))
        i.toLowerCase() === s.toLowerCase() && delete t[i];
      t[s] = n[s];
    }
  }
  return t;
}, ge = {
  Accept: "application/ld+json, application/json"
}, pe = async (r) => {
  try {
    const t = await r.text();
    try {
      r.data = JSON.parse(t), r.json = () => new Promise((e) => e(r.data));
    } catch {
      r.data = t, r.json = () => new Promise((n) => n(r.data));
    }
  } catch {
  }
  return r;
}, ht = /* @__PURE__ */ new WeakMap(), pt = (r) => (ht.has(r) || ht.set(r, pe(r)), ht.get(r));
class vr {
  constructor({ baseUri: t = "", options: e = {}, fetcher: n } = {}) {
    d(this, "baseUri");
    d(this, "options");
    d(this, "fetch");
    var s;
    this.baseUri = t, this.options = e, n = n ?? ((s = window.fetch) == null ? void 0 : s.bind(window)), this.fetch = async (i, a) => n(i, a).then(pt);
  }
  resolve(t) {
    return new URL(t, this.baseUri).toString();
  }
  mergeOptions(t) {
    let e = { ...this.options };
    Object.keys(e).includes("headers") && (e.headers = wt(e.headers));
    for (let n of arguments) {
      let s = { ...n };
      Object.keys(s).includes("headers") && (s.headers = Et(e.headers, s.headers)), e = { ...jt(e), ...jt(s) };
    }
    return e;
  }
  async request(t, e, n) {
    e = `${$(e)}`, n = this.mergeOptions({ method: t }, n), Object.keys(n).includes("headers") && (n.headers = new Headers(Et(ge, n.headers)));
    let s = () => {
    };
    try {
      if (it(n == null ? void 0 : n.isLoading) && (n.isLoading.value = !0), it(n == null ? void 0 : n.aborted)) {
        const i = new AbortController(), { signal: a } = i;
        n.signal = a, s = te(n.aborted, () => i.abort(), { immediate: !0 });
      }
      try {
        const i = await this.fetch(e, n);
        return me.guard(i);
      } catch (i) {
        throw i.name === "AbortError" ? new ye(i.reason) : i;
      }
    } finally {
      s(), it(n == null ? void 0 : n.isLoading) && (n.isLoading.value = !1);
    }
  }
  async get(t, e = {}) {
    return await this.request("GET", this.resolve(t), this.mergeOptions(e));
  }
  async post(t, e, n = {}) {
    return await this.request("POST", this.resolve(t), this.mergeOptions(
      {
        body: JSON.stringify($(e)),
        headers: {
          "Content-Type": "application/json"
        }
      },
      n
    ));
  }
  async put(t, e, n = {}) {
    return await this.request("PUT", this.resolve(t), this.mergeOptions(
      {
        body: JSON.stringify($(e)),
        headers: {
          "Content-Type": "application/json"
        }
      },
      n
    ));
  }
  async delete(t, e = {}) {
    return await this.request("DELETE", this.resolve(t), this.mergeOptions(e));
  }
}
const be = (r) => (r == null ? void 0 : r.signal) == null && ((r == null ? void 0 : r.body) == null || typeof r.body == "string"), ve = (r, t) => {
  const e = wt(t == null ? void 0 : t.headers) ?? {}, n = Object.keys(e).map((s) => [s.toLowerCase(), `${e[s]}`]).sort(([s], [i]) => s < i ? -1 : s > i ? 1 : 0);
  return ie(JSON.stringify({
    method: t == null ? void 0 : t.method,
    url: `${r}`,
    body: t == null ? void 0 : t.body,
    headers: n,
    credentials: t == null ? void 0 : t.credentials,
    mode: t == null ? void 0 : t.mode,
    cache: t == null ? void 0 : t.cache,
    redirect: t == null ? void 0 : t.redirect
  }));
};
class $e {
  constructor(t = ((e) => (e = window.fetch) == null ? void 0 : e.bind(window))()) {
    d(this, "fetch");
    d(this, "pendingRequests", []);
    return this.fetch = t, (n, s) => {
      if (!be(s))
        return this.fetch(n, s).then(pt);
      const i = ve(n, s), a = this.pendingRequests.findIndex((h) => i === h.hash);
      if (a >= 0)
        return this.pendingRequests[a].promise;
      const f = this.fetch(n, s).then(pt);
      return this.pendingRequests.push({ hash: i, promise: f }), f.then(
        (h) => (this.removePendingRequest(i), h),
        (h) => {
          throw this.removePendingRequest(i), h;
        }
      );
    };
  }
  removePendingRequest(t) {
    const e = this.pendingRequests.findIndex((n) => t === n.hash);
    e >= 0 && this.pendingRequests.splice(e, 1);
  }
}
function $r(r = void 0) {
  return new $e(r);
}
const we = {
  Date: Date.prototype.getTime,
  RegExp: Object.getOwnPropertyDescriptor(RegExp.prototype, "source").get,
  Map: Map.prototype.has,
  Set: Set.prototype.has
};
function et(r, t) {
  if (!(r instanceof t))
    return !1;
  try {
    return we[t.name].call(r), !0;
  } catch {
    return !1;
  }
}
function Se(r) {
  if (et(r, Date))
    return new Date(r.getTime());
  if (et(r, RegExp)) {
    const t = new RegExp(r.source, r.flags);
    return t.lastIndex = r.lastIndex, t;
  }
  return et(r, Map) ? /* @__PURE__ */ new Map() : et(r, Set) ? /* @__PURE__ */ new Set() : null;
}
function Te(r) {
  const t = Se(r);
  return t == null ? Object.create(Object.getPrototypeOf(r)) : Object.setPrototypeOf(t, Object.getPrototypeOf(r));
}
const Q = (r, t = !0, e = []) => {
  if (typeof r != "object" || r == null)
    return r;
  const n = e.find((a) => a.orig === r);
  if (n != null)
    return n.cloned;
  let s = Object.assign(Te(r), r);
  Array.isArray(r) && (s = Object.values(s)), e.push({ orig: r, cloned: s });
  const i = (a) => t ? Q(a, t, e) : a;
  if (et(r, Map) && r.forEach((a, f) => s.set(i(f), i(a))), et(r, Set) && r.forEach((a) => s.add(i(a))), t)
    for (const a in s)
      typeof s[a] == "object" && s[a] != null && (s[a] = Q(s[a], t, e));
  return "__clone" in s && typeof s.__clone == "function" && s.__clone(), s;
};
class W {
  normalize() {
    throw Error("This method is meant to be overriden.");
  }
  async denormalize(t) {
    throw Error("This method is meant to be overriden.");
  }
}
class wr extends W {
  constructor(e = []) {
    super();
    d(this, "values");
    this.values = e;
  }
  normalize() {
    return this.values;
  }
  async denormalize(e) {
    if (typeof e == "string" && (e = e.trim()), [void 0, null, ""].includes(e)) {
      this.values = [];
      return;
    }
    Array.isArray(e) || (e = [e]), this.values = e;
  }
}
var St = typeof globalThis < "u" ? globalThis : typeof window < "u" ? window : typeof global < "u" ? global : typeof self < "u" ? self : {};
function Tt(r) {
  return r && r.__esModule && Object.prototype.hasOwnProperty.call(r, "default") ? r.default : r;
}
var kt = { exports: {} };
(function(r, t) {
  (function(e, n) {
    r.exports = n();
  })(St, function() {
    var e = 1e3, n = 6e4, s = 36e5, i = "millisecond", a = "second", f = "minute", h = "hour", w = "day", z = "week", O = "month", D = "quarter", j = "year", v = "date", o = "Invalid Date", y = /^(\d{4})[-/]?(\d{1,2})?[-/]?(\d{0,2})[Tt\s]*(\d{1,2})?:?(\d{1,2})?:?(\d{1,2})?[.:]?(\d+)?$/, T = /\[([^\]]+)]|YYYY|YY|M{1,4}|D{1,2}|d{1,4}|H{1,2}|h{1,2}|a|A|m{1,2}|s{1,2}|Z{1,2}|SSS/g, E = { name: "en", weekdays: "Sunday_Monday_Tuesday_Wednesday_Thursday_Friday_Saturday".split("_"), months: "January_February_March_April_May_June_July_August_September_October_November_December".split("_"), ordinal: function(g) {
      var l = ["th", "st", "nd", "rd"], u = g % 100;
      return "[" + g + (l[(u - 20) % 10] || l[u] || l[0]) + "]";
    } }, M = function(g, l, u) {
      var m = String(g);
      return !m || m.length >= l ? g : "" + Array(l + 1 - m.length).join(u) + g;
    }, N = { s: M, z: function(g) {
      var l = -g.utcOffset(), u = Math.abs(l), m = Math.floor(u / 60), c = u % 60;
      return (l <= 0 ? "+" : "-") + M(m, 2, "0") + ":" + M(c, 2, "0");
    }, m: function g(l, u) {
      if (l.date() < u.date())
        return -g(u, l);
      var m = 12 * (u.year() - l.year()) + (u.month() - l.month()), c = l.clone().add(m, O), p = u - c < 0, b = l.clone().add(m + (p ? -1 : 1), O);
      return +(-(m + (u - c) / (p ? c - b : b - c)) || 0);
    }, a: function(g) {
      return g < 0 ? Math.ceil(g) || 0 : Math.floor(g);
    }, p: function(g) {
      return { M: O, y: j, w: z, d: w, D: v, h, m: f, s: a, ms: i, Q: D }[g] || String(g || "").toLowerCase().replace(/s$/, "");
    }, u: function(g) {
      return g === void 0;
    } }, _ = "en", U = {};
    U[_] = E;
    var F = "$isDayjsObject", q = function(g) {
      return g instanceof Z || !(!g || !g[F]);
    }, H = function g(l, u, m) {
      var c;
      if (!l)
        return _;
      if (typeof l == "string") {
        var p = l.toLowerCase();
        U[p] && (c = p), u && (U[p] = u, c = p);
        var b = l.split("-");
        if (!c && b.length > 1)
          return g(b[0]);
      } else {
        var x = l.name;
        U[x] = l, c = x;
      }
      return !m && c && (_ = c), c || !m && _;
    }, P = function(g, l) {
      if (q(g))
        return g.clone();
      var u = typeof l == "object" ? l : {};
      return u.date = g, u.args = arguments, new Z(u);
    }, S = N;
    S.l = H, S.i = q, S.w = function(g, l) {
      return P(g, { locale: l.$L, utc: l.$u, x: l.$x, $offset: l.$offset });
    };
    var Z = function() {
      function g(u) {
        this.$L = H(u.locale, null, !0), this.parse(u), this.$x = this.$x || u.x || {}, this[F] = !0;
      }
      var l = g.prototype;
      return l.parse = function(u) {
        this.$d = function(m) {
          var c = m.date, p = m.utc;
          if (c === null)
            return /* @__PURE__ */ new Date(NaN);
          if (S.u(c))
            return /* @__PURE__ */ new Date();
          if (c instanceof Date)
            return new Date(c);
          if (typeof c == "string" && !/Z$/i.test(c)) {
            var b = c.match(y);
            if (b) {
              var x = b[2] - 1 || 0, I = (b[7] || "0").substring(0, 3);
              return p ? new Date(Date.UTC(b[1], x, b[3] || 1, b[4] || 0, b[5] || 0, b[6] || 0, I)) : new Date(b[1], x, b[3] || 1, b[4] || 0, b[5] || 0, b[6] || 0, I);
            }
          }
          return new Date(c);
        }(u), this.init();
      }, l.init = function() {
        var u = this.$d;
        this.$y = u.getFullYear(), this.$M = u.getMonth(), this.$D = u.getDate(), this.$W = u.getDay(), this.$H = u.getHours(), this.$m = u.getMinutes(), this.$s = u.getSeconds(), this.$ms = u.getMilliseconds();
      }, l.$utils = function() {
        return S;
      }, l.isValid = function() {
        return this.$d.toString() !== o;
      }, l.isSame = function(u, m) {
        var c = P(u);
        return this.startOf(m) <= c && c <= this.endOf(m);
      }, l.isAfter = function(u, m) {
        return P(u) < this.startOf(m);
      }, l.isBefore = function(u, m) {
        return this.endOf(m) < P(u);
      }, l.$g = function(u, m, c) {
        return S.u(u) ? this[m] : this.set(c, u);
      }, l.unix = function() {
        return Math.floor(this.valueOf() / 1e3);
      }, l.valueOf = function() {
        return this.$d.getTime();
      }, l.startOf = function(u, m) {
        var c = this, p = !!S.u(m) || m, b = S.p(u), x = function(G, k) {
          var J = S.w(c.$u ? Date.UTC(c.$y, k, G) : new Date(c.$y, k, G), c);
          return p ? J : J.endOf(w);
        }, I = function(G, k) {
          return S.w(c.toDate()[G].apply(c.toDate("s"), (p ? [0, 0, 0, 0] : [23, 59, 59, 999]).slice(k)), c);
        }, C = this.$W, R = this.$M, L = this.$D, tt = "set" + (this.$u ? "UTC" : "");
        switch (b) {
          case j:
            return p ? x(1, 0) : x(31, 11);
          case O:
            return p ? x(1, R) : x(0, R + 1);
          case z:
            var K = this.$locale().weekStart || 0, nt = (C < K ? C + 7 : C) - K;
            return x(p ? L - nt : L + (6 - nt), R);
          case w:
          case v:
            return I(tt + "Hours", 0);
          case h:
            return I(tt + "Minutes", 1);
          case f:
            return I(tt + "Seconds", 2);
          case a:
            return I(tt + "Milliseconds", 3);
          default:
            return this.clone();
        }
      }, l.endOf = function(u) {
        return this.startOf(u, !1);
      }, l.$set = function(u, m) {
        var c, p = S.p(u), b = "set" + (this.$u ? "UTC" : ""), x = (c = {}, c[w] = b + "Date", c[v] = b + "Date", c[O] = b + "Month", c[j] = b + "FullYear", c[h] = b + "Hours", c[f] = b + "Minutes", c[a] = b + "Seconds", c[i] = b + "Milliseconds", c)[p], I = p === w ? this.$D + (m - this.$W) : m;
        if (p === O || p === j) {
          var C = this.clone().set(v, 1);
          C.$d[x](I), C.init(), this.$d = C.set(v, Math.min(this.$D, C.daysInMonth())).$d;
        } else
          x && this.$d[x](I);
        return this.init(), this;
      }, l.set = function(u, m) {
        return this.clone().$set(u, m);
      }, l.get = function(u) {
        return this[S.p(u)]();
      }, l.add = function(u, m) {
        var c, p = this;
        u = Number(u);
        var b = S.p(m), x = function(R) {
          var L = P(p);
          return S.w(L.date(L.date() + Math.round(R * u)), p);
        };
        if (b === O)
          return this.set(O, this.$M + u);
        if (b === j)
          return this.set(j, this.$y + u);
        if (b === w)
          return x(1);
        if (b === z)
          return x(7);
        var I = (c = {}, c[f] = n, c[h] = s, c[a] = e, c)[b] || 1, C = this.$d.getTime() + u * I;
        return S.w(C, this);
      }, l.subtract = function(u, m) {
        return this.add(-1 * u, m);
      }, l.format = function(u) {
        var m = this, c = this.$locale();
        if (!this.isValid())
          return c.invalidDate || o;
        var p = u || "YYYY-MM-DDTHH:mm:ssZ", b = S.z(this), x = this.$H, I = this.$m, C = this.$M, R = c.weekdays, L = c.months, tt = c.meridiem, K = function(k, J, st, ft) {
          return k && (k[J] || k(m, p)) || st[J].slice(0, ft);
        }, nt = function(k) {
          return S.s(x % 12 || 12, k, "0");
        }, G = tt || function(k, J, st) {
          var ft = k < 12 ? "AM" : "PM";
          return st ? ft.toLowerCase() : ft;
        };
        return p.replace(T, function(k, J) {
          return J || function(st) {
            switch (st) {
              case "YY":
                return String(m.$y).slice(-2);
              case "YYYY":
                return S.s(m.$y, 4, "0");
              case "M":
                return C + 1;
              case "MM":
                return S.s(C + 1, 2, "0");
              case "MMM":
                return K(c.monthsShort, C, L, 3);
              case "MMMM":
                return K(L, C);
              case "D":
                return m.$D;
              case "DD":
                return S.s(m.$D, 2, "0");
              case "d":
                return String(m.$W);
              case "dd":
                return K(c.weekdaysMin, m.$W, R, 2);
              case "ddd":
                return K(c.weekdaysShort, m.$W, R, 3);
              case "dddd":
                return R[m.$W];
              case "H":
                return String(x);
              case "HH":
                return S.s(x, 2, "0");
              case "h":
                return nt(1);
              case "hh":
                return nt(2);
              case "a":
                return G(x, I, !0);
              case "A":
                return G(x, I, !1);
              case "m":
                return String(I);
              case "mm":
                return S.s(I, 2, "0");
              case "s":
                return String(m.$s);
              case "ss":
                return S.s(m.$s, 2, "0");
              case "SSS":
                return S.s(m.$ms, 3, "0");
              case "Z":
                return b;
            }
            return null;
          }(k) || b.replace(":", "");
        });
      }, l.utcOffset = function() {
        return 15 * -Math.round(this.$d.getTimezoneOffset() / 15);
      }, l.diff = function(u, m, c) {
        var p, b = this, x = S.p(m), I = P(u), C = (I.utcOffset() - this.utcOffset()) * n, R = this - I, L = function() {
          return S.m(b, I);
        };
        switch (x) {
          case j:
            p = L() / 12;
            break;
          case O:
            p = L();
            break;
          case D:
            p = L() / 3;
            break;
          case z:
            p = (R - C) / 6048e5;
            break;
          case w:
            p = (R - C) / 864e5;
            break;
          case h:
            p = R / s;
            break;
          case f:
            p = R / n;
            break;
          case a:
            p = R / e;
            break;
          default:
            p = R;
        }
        return c ? p : S.a(p);
      }, l.daysInMonth = function() {
        return this.endOf(O).$D;
      }, l.$locale = function() {
        return U[this.$L];
      }, l.locale = function(u, m) {
        if (!u)
          return this.$L;
        var c = this.clone(), p = H(u, m, !0);
        return p && (c.$L = p), c;
      }, l.clone = function() {
        return S.w(this.$d, this);
      }, l.toDate = function() {
        return new Date(this.valueOf());
      }, l.toJSON = function() {
        return this.isValid() ? this.toISOString() : null;
      }, l.toISOString = function() {
        return this.$d.toISOString();
      }, l.toString = function() {
        return this.$d.toUTCString();
      }, g;
    }(), X = Z.prototype;
    return P.prototype = X, [["$ms", i], ["$s", a], ["$m", f], ["$H", h], ["$W", w], ["$M", O], ["$y", j], ["$D", v]].forEach(function(g) {
      X[g[1]] = function(l) {
        return this.$g(l, g[0], g[1]);
      };
    }), P.extend = function(g, l) {
      return g.$i || (g(l, Z, P), g.$i = !0), P;
    }, P.locale = H, P.isDayjs = q, P.unix = function(g) {
      return P(1e3 * g);
    }, P.en = U[_], P.Ls = U, P.p = {}, P;
  });
})(kt);
var Oe = kt.exports;
const A = /* @__PURE__ */ Tt(Oe);
var Nt = { exports: {} };
(function(r, t) {
  (function(e, n) {
    r.exports = n();
  })(St, function() {
    var e = "minute", n = /[+-]\d\d(?::?\d\d)?/g, s = /([+-]|\d\d)/g;
    return function(i, a, f) {
      var h = a.prototype;
      f.utc = function(o) {
        var y = { date: o, utc: !0, args: arguments };
        return new a(y);
      }, h.utc = function(o) {
        var y = f(this.toDate(), { locale: this.$L, utc: !0 });
        return o ? y.add(this.utcOffset(), e) : y;
      }, h.local = function() {
        return f(this.toDate(), { locale: this.$L, utc: !1 });
      };
      var w = h.parse;
      h.parse = function(o) {
        o.utc && (this.$u = !0), this.$utils().u(o.$offset) || (this.$offset = o.$offset), w.call(this, o);
      };
      var z = h.init;
      h.init = function() {
        if (this.$u) {
          var o = this.$d;
          this.$y = o.getUTCFullYear(), this.$M = o.getUTCMonth(), this.$D = o.getUTCDate(), this.$W = o.getUTCDay(), this.$H = o.getUTCHours(), this.$m = o.getUTCMinutes(), this.$s = o.getUTCSeconds(), this.$ms = o.getUTCMilliseconds();
        } else
          z.call(this);
      };
      var O = h.utcOffset;
      h.utcOffset = function(o, y) {
        var T = this.$utils().u;
        if (T(o))
          return this.$u ? 0 : T(this.$offset) ? O.call(this) : this.$offset;
        if (typeof o == "string" && (o = function(_) {
          _ === void 0 && (_ = "");
          var U = _.match(n);
          if (!U)
            return null;
          var F = ("" + U[0]).match(s) || ["-", 0, 0], q = F[0], H = 60 * +F[1] + +F[2];
          return H === 0 ? 0 : q === "+" ? H : -H;
        }(o), o === null))
          return this;
        var E = Math.abs(o) <= 16 ? 60 * o : o;
        if (E === 0)
          return this.utc(y);
        var M = this.clone();
        if (y)
          return M.$offset = E, M.$u = !1, M;
        var N = this.$u ? this.toDate().getTimezoneOffset() : -1 * this.utcOffset();
        return (M = this.local().add(E + N, e)).$offset = E, M.$x.$localOffset = N, M;
      };
      var D = h.format;
      h.format = function(o) {
        var y = o || (this.$u ? "YYYY-MM-DDTHH:mm:ss[Z]" : "");
        return D.call(this, y);
      }, h.valueOf = function() {
        var o = this.$utils().u(this.$offset) ? 0 : this.$offset + (this.$x.$localOffset || this.$d.getTimezoneOffset());
        return this.$d.valueOf() - 6e4 * o;
      }, h.isUTC = function() {
        return !!this.$u;
      }, h.toISOString = function() {
        return this.toDate().toISOString();
      }, h.toString = function() {
        return this.toDate().toUTCString();
      };
      var j = h.toDate;
      h.toDate = function(o) {
        return o === "s" && this.$offset ? f(this.format("YYYY-MM-DD HH:mm:ss:SSS")).toDate() : j.call(this);
      };
      var v = h.diff;
      h.diff = function(o, y, T) {
        if (o && this.$u === o.$u)
          return v.call(this, o, y, T);
        var E = this.local(), M = f(o).local();
        return v.call(E, M, y, T);
      };
    };
  });
})(Nt);
var ze = Nt.exports;
const Ht = /* @__PURE__ */ Tt(ze);
var Lt = { exports: {} };
(function(r, t) {
  (function(e, n) {
    r.exports = n();
  })(St, function() {
    var e = { year: 0, month: 1, day: 2, hour: 3, minute: 4, second: 5 }, n = {};
    return function(s, i, a) {
      var f, h = function(D, j, v) {
        v === void 0 && (v = {});
        var o = new Date(D), y = function(T, E) {
          E === void 0 && (E = {});
          var M = E.timeZoneName || "short", N = T + "|" + M, _ = n[N];
          return _ || (_ = new Intl.DateTimeFormat("en-US", { hour12: !1, timeZone: T, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", timeZoneName: M }), n[N] = _), _;
        }(j, v);
        return y.formatToParts(o);
      }, w = function(D, j) {
        for (var v = h(D, j), o = [], y = 0; y < v.length; y += 1) {
          var T = v[y], E = T.type, M = T.value, N = e[E];
          N >= 0 && (o[N] = parseInt(M, 10));
        }
        var _ = o[3], U = _ === 24 ? 0 : _, F = o[0] + "-" + o[1] + "-" + o[2] + " " + U + ":" + o[4] + ":" + o[5] + ":000", q = +D;
        return (a.utc(F).valueOf() - (q -= q % 1e3)) / 6e4;
      }, z = i.prototype;
      z.tz = function(D, j) {
        if (D === void 0 && (D = f), !this.isValid())
          return this;
        var v, o = this.utcOffset(), y = this.toDate(), T = y.toLocaleString("en-US", { timeZone: D }), E = w(+y, D);
        if (!Number(E))
          v = this.utcOffset(0, j);
        else if (v = a(T, { locale: this.$L }).$set("millisecond", this.$ms).utcOffset(E, !0), j) {
          var M = v.utcOffset();
          v = v.add(o - M, "minute");
        }
        return v.$x.$timezone = D, v;
      }, z.offsetName = function(D) {
        var j = this.$x.$timezone || a.tz.guess(), v = h(this.valueOf(), j, { timeZoneName: D }).find(function(o) {
          return o.type.toLowerCase() === "timezonename";
        });
        return v && v.value;
      };
      var O = z.startOf;
      z.startOf = function(D, j) {
        if (!this.$x || !this.$x.$timezone)
          return O.call(this, D, j);
        var v = a(this.format("YYYY-MM-DD HH:mm:ss:SSS"), { locale: this.$L });
        return O.call(v, D, j).tz(this.$x.$timezone, !0);
      }, a.tz = function(D, j, v) {
        var o = v && j, y = v || j || f, T = w(+a(), y);
        if (typeof D != "string")
          return a(D).tz(y);
        var E = a.utc(D, o).valueOf();
        if (Number.isNaN(E)) {
          var M = a(NaN);
          return M.$x.$timezone = y, M;
        }
        var N = function(q, H, P) {
          var S = q - 60 * H * 1e3, Z = w(S, P);
          if (H === Z)
            return [S, H];
          var X = w(S -= 60 * (Z - H) * 1e3, P);
          return Z === X ? [S, Z] : [q - 60 * Math.min(Z, X) * 1e3, Math.max(Z, X)];
        }(E, T, y), _ = N[0], U = N[1], F = a(_).utcOffset(U);
        return F.$x.$timezone = y, F;
      }, a.tz.guess = function() {
        return Intl.DateTimeFormat().resolvedOptions().timeZone;
      }, a.tz.setDefault = function(D) {
        f = D;
      };
    };
  });
})(Lt);
var De = Lt.exports;
const Vt = /* @__PURE__ */ Tt(De);
A.extend(Ht);
A.extend(Vt);
class je extends W {
  constructor({ after: e = null, before: n = null } = {}, { withTime: s = !0, useUserTimezone: i = !0 } = {}) {
    super();
    d(this, "after");
    d(this, "before");
    d(this, "normalizedFormat");
    d(this, "useUserTimezone");
    d(this, "withTime");
    this.after = e, this.before = n, this.normalizedFormat = s ? "YYYY-MM-DD[T]HH:mm:ss[Z]" : "YYYY-MM-DD", this.useUserTimezone = i, this.withTime = s;
  }
  normalize() {
    this.constructor.ensureTimezoneIsSet();
    const e = this.useUserTimezone ? this.constructor.userTimezone : "UTC";
    let n = null, s = null;
    return this.withTime ? (V(this.after) || (n = A.tz(this.after, e).hour(0).minute(0).second(0).tz("UTC").format(this.normalizedFormat)), V(this.before) || (s = A.tz(this.before, e).hour(0).minute(0).second(0).add(1, "day").subtract(1, "second").tz("UTC").format(this.normalizedFormat)), { after: n, before: s }) : (V(this.after) || (n = A.tz(this.after, e).format(this.normalizedFormat)), V(this.before) || (s = A.tz(this.before, e).format(this.normalizedFormat)), { after: n, before: s });
  }
  async denormalize(e) {
    this.constructor.ensureTimezoneIsSet();
    const n = this.useUserTimezone && this.withTime;
    this.after = null, this.before = null, V(e.after) || (this.after = n ? A.tz(e.after, "UTC").tz(this.constructor.userTimezone) : A.tz(e.after, "UTC"), this.after = this.after.hour(0).minute(0).second(0).format("YYYY-MM-DD")), V(e.before) || (this.before = n ? A.tz(e.before, "UTC").tz(this.constructor.userTimezone) : A.tz(e.before, "UTC"), this.before = this.before.hour(0).minute(0).second(0).add(1, "day").subtract(1, "second").format("YYYY-MM-DD"));
  }
  static ensureTimezoneIsSet() {
    this.constructor.userTimezone = this.constructor.userTimezone ?? (A.tz.guess() || "UTC");
  }
}
d(je, "userTimezone");
A.extend(Ht);
A.extend(Vt);
class Ee extends W {
  constructor({ after: e = null, before: n = null } = {}) {
    super();
    d(this, "after");
    d(this, "before");
    this.after = e, this.before = n;
  }
  normalize() {
    this.constructor.ensureTimezoneIsSet();
    let e = null, n = null;
    return V(this.after) || (e = A.tz(this.after, this.constructor.userTimezone).tz("UTC").format("YYYY-MM-DD[T]HH:mm:ss[Z]")), V(this.before) || (n = A.tz(this.before, this.constructor.userTimezone).tz("UTC").format("YYYY-MM-DD[T]HH:mm:ss[Z]")), { after: e, before: n };
  }
  async denormalize(e) {
    this.constructor.ensureTimezoneIsSet(), this.after = null, this.before = null, V(e.after) || (this.after = A.tz(e.after, "UTC").tz(this.constructor.userTimezone).format("YYYY-MM-DD[T]HH:mm:ss[Z]")), V(e.before) || (this.before = A.tz(e.before, "UTC").tz(this.constructor.userTimezone).format("YYYY-MM-DD[T]HH:mm:ss[Z]"));
  }
  static ensureTimezoneIsSet() {
    this.constructor.userTimezone = this.constructor.userTimezone ?? (A.tz.guess() || "UTC");
  }
}
d(Ee, "userTimezone");
function xe(r) {
  return r == null ? !0 : typeof r == "string" ? r.trim().length === 0 : typeof r == "function" || Array.isArray(r) ? r.length === 0 : r instanceof Object ? Object.keys(r).length === 0 : !1;
}
function bt(r) {
  if (!(r instanceof Object))
    return r;
  if (Array.isArray(r))
    return r.map(bt);
  const t = { ...r };
  return Object.keys(t).forEach((e) => {
    t[e] instanceof Object && (t[e] = bt(t[e])), xe(t[e]) && delete t[e];
  }), t;
}
function Me(r) {
  if (typeof r != "object" || r == null)
    return !1;
  const t = Object.getPrototypeOf(r);
  return t == null || Object.prototype === t;
}
function Pe(r) {
  return Me(r) && Object.values(r).every((t) => typeof t != "function");
}
function xt(r) {
  const t = {};
  return Object.keys(r).forEach((e) => {
    const n = r[e];
    Array.isArray(n) ? t[e] = [...n] : Pe(n) ? t[e] = { ...n } : t[e] = n;
  }), t;
}
function Ft(r, t) {
  Object.defineProperty(r, "_initialStates", {
    value: t,
    writable: !0,
    configurable: !0,
    enumerable: !1
  });
}
class Sr {
  constructor(t = {}) {
    d(this, "_filters", []);
    if (!(t instanceof Object))
      throw Error("A FilterCollection expects an object.");
    Ft(this, {}), Object.keys(t).forEach((e) => {
      if (!(t[e] instanceof W))
        throw Error(`Filter ${e} doesn't extend the Filter class.`);
      this[e] = t[e], this._filters.push(e), this._initialStates[e] = xt(t[e]);
    });
  }
  normalize() {
    const t = {};
    return this._filters.forEach((e) => {
      const n = this[e];
      t[e] = n.normalize();
    }), bt(t);
  }
  async denormalize(t) {
    var n;
    const e = [];
    for (const s of this._filters) {
      const i = this[s];
      i instanceof W && (typeof t[s] < "u" ? e.push(i.denormalize(t[s])) : ((n = this._initialStates) == null ? void 0 : n[s]) != null && Object.assign(i, xt(this._initialStates[s])));
    }
    return e.length > 0 && await Promise.all(e), this;
  }
}
async function Tr(r = {}, t = {
  preserveQuery: !1,
  targetRoute: void 0
}) {
  if (typeof r != "function")
    throw Error("initialState should be provided as a function.");
  const e = ae(), n = oe(), s = B(r());
  async function i(w) {
    Ft($(s), r()._initialStates), Object.assign($(s), await $(s).denormalize(w.query));
  }
  function a() {
    s.value = Q(r());
  }
  function f(w = {}) {
    const z = {};
    return t.preserveQuery === !0 && Object.assign(z, e.query), Object.assign(z, $(s).normalize(), w);
  }
  async function h(w = {}) {
    const z = $(t.targetRoute) ?? e;
    await n.push(Object.assign({ ...z }, { query: f(w) }));
  }
  return ue((w) => i(w)), await i(e), {
    filters: s,
    buildQueryParams: f,
    submit: h,
    clear: a
  };
}
const Ie = ["name", "state", "use", "reconciliate", "install"], _e = ["endpoint", "factory", "getItemsByType"], Ce = (r) => r != null && typeof r == "object" && !("$id" in r) && [Object.prototype, null].includes(Object.getPrototypeOf(r)), Or = async ({ state: r = {}, methods: t = {}, name: e = "store", pinia: n, trackActions: s = !0 } = {}) => {
  const i = typeof s == "function" ? s : (o) => s && !_e.includes(o), a = n == null;
  if (n = n ?? ce(), n.state.value[e] !== void 0)
    throw new Error(`A store named "${e}" already exists in this Pinia instance.`);
  n.state.value[e] = r;
  let f;
  const w = fe(e, (o) => (f = o.action, Object.keys(t).reduce(function(y, T) {
    const E = t[T];
    return y[T] = function() {
      return E(r, ...arguments);
    }, y;
  }, {})))(n);
  r = w.$state;
  const z = [], O = /* @__PURE__ */ new WeakSet(), D = (o, y, T) => {
    const E = o[y];
    if (typeof E != "function" || O.has(E) || !i(T))
      return;
    const M = f(E.bind(o), T);
    O.add(M), o[y] = M;
  }, j = (o) => {
    if (s !== !1) {
      for (const y of Object.keys(o))
        if (!Ie.includes(y)) {
          if (Ce(o[y])) {
            for (const T of Object.keys(o[y]))
              D(o[y], T, `${y}.${T}`);
            continue;
          }
          D(o, y, y);
        }
    }
  }, v = {
    name: e,
    state: r,
    ...Object.keys(t).reduce(function(o, y) {
      return o[y] = function() {
        return w[y](...arguments);
      }, O.add(o[y]), o;
    }, {}),
    async use(o) {
      return z.push(o), await o.install(this), j(this), this;
    },
    async reconciliate(o = !1) {
      const y = z.filter(({ reconciliate: T }) => typeof T == "function");
      if (o === !1)
        return Promise.all(y.map((T) => T.reconciliate(this)));
      for (const T of y)
        await T.reconciliate(this);
    }
  };
  return v.reconciliate = f(v.reconciliate.bind(v), "reconciliate"), Object.defineProperty(v, "pinia", { value: w, enumerable: !1 }), v.install = (o) => {
    a && o.use(n), o.provide(e, { ...v, state: yt(r) });
  }, v;
}, qt = (r = "store") => Ut(r);
class Ae {
  constructor(t) {
    Object.keys(t).forEach((e) => {
      this[e] = new Ot(t[e]);
    });
  }
  for(t) {
    if (typeof t == "string" && Object.keys(this).includes(t))
      return this[t];
    if (!Object.keys(this).includes(t["@type"]))
      throw Error(`Endpoint not found for item ${t["@type"]}.`);
    return this[t["@type"]];
  }
}
class Ot {
  constructor(t) {
    d(this, "endpoint");
    this.endpoint = t;
  }
  toString() {
    return this.endpoint;
  }
  toJSON() {
    return this.endpoint;
  }
  buildIri(t) {
    let e = new ot(this.endpoint);
    return e = e.withPath(`${e.getPath()}/${t}`), e.toString();
  }
  withQuery(t) {
    const e = new ot(this.endpoint), n = new lt(e).withParams(t);
    return new Ot(e.withQuery(n.toString()).toString());
  }
  paginated(t, e = !1) {
    t = $(t), e = $(e);
    const n = {
      pagination: t === !1 ? 0 : 1,
      partial: e === !1 ? void 0 : 1,
      itemsPerPage: void 0
    };
    return t !== !1 && (n.itemsPerPage = t), this.withQuery(n);
  }
  synchronize(t = window.location.href) {
    return this.withQuery(new lt(new ot(t)).getParams());
  }
}
const zr = (r, t) => qt(t).state.endpoints[r];
function ut(r) {
  return r = $(r), r == null ? !1 : Object.keys(r).includes("@id") && r["@id"] != null;
}
function Y(r) {
  return r = $(r), r === null ? null : typeof r == "string" ? r : (zt(r), r["@id"]);
}
function Ye(r) {
  const t = Y(r);
  return t.substring(t.lastIndexOf("/") + 1);
}
function Dr(r) {
  return r.map(Y);
}
function jr(r) {
  return r.map(Ye);
}
function zt(r, t = null) {
  if (typeof r != "object" || !("@id" in r))
    throw Error("Invalid item.");
  if (t !== null) {
    if (typeof t == "string" && t !== r["@type"])
      throw Error(`Expected item of type "${t}", got "${r["@type"]}".`);
    if (Array.isArray(t) && t.includes(r["@type"]) === !1)
      throw Error(`Expected item of any "${t.join("|")}", got "${r["@type"]}".`);
  }
}
function ct(r, t) {
  return Y(r) === Y(t);
}
function Re(r, t) {
  if (r = $(r), r = Array.from(r).map($), t = $(t), Array.isArray(t)) {
    const e = t;
    for (const n of e)
      if (Re(r, n))
        return !0;
    return !1;
  }
  for (const e of r)
    if (ct(e, t))
      return !0;
  return !1;
}
function Er(r, t) {
  const e = r.findIndex((n) => ct(n, t));
  return e >= 0 && r.splice(e, 1), r;
}
function xr(r, t) {
  const e = r.find((n) => ct(n, t));
  return typeof e > "u" ? null : e;
}
function Mr(r, t) {
  return r.findIndex((e) => ct(e, t));
}
function Pr(r, t) {
  return r.filter((e) => e["@type"] === t);
}
function Ir(r) {
  Object.assign(r, r.map((t) => Y(t)));
}
function _r(r, t) {
  return r = $(r), zt(r), Object.assign({ "@id": r["@id"], "@type": r["@type"] }, t);
}
const rt = (r, t, e) => {
  const n = `hydra:${t}`;
  Object.prototype.hasOwnProperty.call(r, n) || (r[n] = e);
};
class vt extends Error {
  constructor() {
    super(...arguments);
    d(this, "statusCode");
  }
  get title() {
    return this["hydra:title"];
  }
  set title(e) {
    rt(this, "title", e);
  }
  get description() {
    return this["hydra:description"];
  }
  set description(e) {
    rt(this, "description", e);
  }
}
class Ue {
  constructor() {
    d(this, "id");
    d(this, "propertyPath");
    d(this, "message");
    d(this, "code");
    this.id = le();
  }
}
class Mt extends vt {
  constructor(e) {
    super();
    d(this, "_violations", []);
    Object.assign(
      this,
      {
        *[Symbol.iterator]() {
          yield* this.violations;
        }
      }
    ), Object.assign(this, e);
  }
  /**
   * @returns Array<Violation>
   */
  get violations() {
    return this._violations;
  }
  set violations(e) {
    this._violations = e.map((n) => Object.assign(new Ue(), n));
  }
  getPropertyPaths() {
    return [...new Set(this.violations.map(({ propertyPath: e }) => e))];
  }
  getViolations(e) {
    const n = Array.from(arguments);
    return n.length === 0 ? this.violations : V(n[0]) ? this.violations.filter((s) => V(s.propertyPath)) : this.violations.filter((s) => e === s.propertyPath);
  }
}
class Pt {
  constructor(t = {}) {
    Object.assign(
      this,
      {
        ...t,
        *[Symbol.iterator]() {
          yield* this["hydra:member"] || [];
        }
      }
    );
  }
  get length() {
    return this.items.length;
  }
  get totalItems() {
    return this["hydra:totalItems"] || 0;
  }
  set totalItems(t) {
    rt(this, "totalItems", t);
  }
  get member() {
    return this["hydra:member"];
  }
  set member(t) {
    rt(this, "member", t);
  }
  get view() {
    return this["hydra:view"];
  }
  set view(t) {
    rt(this, "view", t);
  }
  get search() {
    return this["hydra:search"];
  }
  set search(t) {
    rt(this, "search", t);
  }
  get items() {
    return this["hydra:member"] || [];
  }
  forEach(t) {
    return (this["hydra:member"] || []).forEach(t);
  }
  map(t) {
    return (this["hydra:member"] || []).map(t);
  }
  filter(t) {
    return (this["hydra:member"] || []).filter(t);
  }
  find(t) {
    return (this["hydra:member"] || []).find(t);
  }
  findIndex(t) {
    return (this["hydra:member"] || []).findIndex(t);
  }
}
function ke(r) {
  if (typeof r != "object" || r == null)
    throw Error("Invalid object.");
  return Object.keys(r).forEach((t) => delete r[t]), r;
}
function It(r) {
  return ut(r) ? Y(r) : r;
}
function Ne(r) {
  const t = Q(r), e = Object.keys(t);
  for (const n of e) {
    const s = t[n];
    Array.isArray(s) ? t[n] = s.map((i) => It(i)) : typeof s == "object" && s != null && (t[n] = It(s));
  }
  return t;
}
function _t(r, t) {
  return r = ke(r), Object.assign(r, t);
}
function Cr(r) {
  const t = qt(), e = B($(r)), n = at(Q($(r))), s = gt(() => !ut($(n))), i = B(!1);
  let a;
  it(r) && ee(r, () => a = void 0, { deep: !0, flush: "sync" });
  const f = gt(() => JSON.stringify($(n)) !== JSON.stringify($(e)));
  return { item: n, isUnsavedDraft: f, isCreationMode: s, isSubmitting: i, reset: (z) => _t(n, Q($(z ?? a ?? r))), submit: async (z) => {
    it(z) && (z = $(z));
    try {
      i.value = !0;
      const O = await t.upsertItem(Ne(z ?? n));
      return O === void 0 ? void 0 : (e.value = O, a = O, _t(n, Q(O)), O);
    } finally {
      i.value = !1;
    }
  } };
}
function Ar() {
  const r = B([]), t = (i) => {
    i = $(i), i.querySelectorAll("[name]").forEach(function(a) {
      a.setCustomValidity("");
    }), r.value = [];
  }, e = (i, a = !0) => {
    i = $(i);
    const f = i.checkValidity();
    return !f && a && i.reportValidity(), f;
  }, n = (i, a) => {
    t(i), Array.from(a).forEach((f) => s(i, f)), e(i);
  }, s = (i, { propertyPath: a, message: f }) => {
    i = $(i);
    const h = i.querySelector(`[name='${a}']`);
    h == null || h.setCustomValidity(f), h || r.value.push({ propertyPath: a, message: f });
  };
  return { resetValidity: t, bindViolations: n, unmappedViolations: r, validate: e };
}
let $t;
const He = 1, Le = 2;
class Ve {
  constructor(t, e) {
    d(this, "readyState", He);
    d(this, "url");
    d(this, "withCredentials");
    this.url = t, this.withCredentials = (e == null ? void 0 : e.withCredentials) ?? !1, setTimeout(() => this.onopen(), 10);
  }
  onerror() {
  }
  onmessage() {
  }
  onopen() {
  }
  close() {
    this.readyState = Le;
  }
  triggerEvent(t) {
    this.onmessage(t);
  }
  triggerError(t) {
    this.onerror(t);
  }
}
const Fe = () => {
  var r, t, e;
  return typeof process < "u" && ((r = process == null ? void 0 : process.env) == null ? void 0 : r.NODE_ENV) === "test" || ((e = (t = import.meta) == null ? void 0 : t.env) == null ? void 0 : e.NODE_ENV) === "test";
};
Fe() ? $t = Ve : $t = window.EventSource;
const qe = $t, Yr = (r, t) => {
  const e = new Qe(r, t);
  return Object.assign(e, {
    install(n) {
      n.provide("mercure", e);
    }
  });
}, Ze = () => Ut("mercure"), We = 3e4;
function Ct(r, t) {
  return r.length === t.length && r.every((e) => t.includes(e));
}
function At(r) {
  return r.includes("*") ? ["*"] : r;
}
class Qe {
  constructor(t, e = {}) {
    d(this, "hub");
    d(this, "options");
    d(this, "connection");
    d(this, "subscribedTopics");
    d(this, "endpoint");
    d(this, "emitter");
    d(this, "lastEventId");
    d(this, "_reconnectTimer");
    d(this, "_connectedTopics");
    d(this, "_failedReconnections", 0);
    Object.assign(this, { hub: t, options: at(e) }), this.lastEventId = B(), this.subscribedTopics = B([]), this.endpoint = gt(() => {
      const n = new URL(this.hub), s = $(this.subscribedTopics);
      return s.includes("*") ? n.searchParams.append("topic", "*") : s.forEach((i) => n.searchParams.append("topic", i)), $(this.lastEventId) && n.searchParams.append("Last-Event-ID", $(this.lastEventId)), n.toString();
    }), this.emitter = he();
  }
  subscribe(t = ["*"], e = !0) {
    Array.isArray(t) || (t = [t]);
    const n = Array.from($(this.subscribedTopics)), s = [.../* @__PURE__ */ new Set([...$(this.subscribedTopics), ...t])];
    this.subscribedTopics.value = s, !Ct(n, s) && (this.connection ? this._updateConnectionTopics() : e && this.listen());
  }
  unsubscribe(t) {
    Array.isArray(t) || (t = [t]), this.subscribedTopics.value = this.subscribedTopics.value.filter((e) => !t.includes(e)), this.connection && (this.listen(), this._updateConnectionTopics());
  }
  /*
   * The topic changes of one synchronous run reconnect once, at the end of the run, and only if the
   * effective topics differ from those of the open connection.
   */
  _updateConnectionTopics() {
    Promise.resolve().then(() => {
      if (!this.connection)
        return;
      const t = At(this._connectedTopics);
      Ct(t, At($(this.subscribedTopics))) || this.connect();
    });
  }
  addListener(t) {
    return this.emitter.on("message", t);
  }
  removeListener(t) {
    return this.emitter.off("message", t);
  }
  listen() {
    if ($(this.subscribedTopics).length === 0) {
      this.stop();
      return;
    }
    this.connection || this.connect();
  }
  connect() {
    this.stop();
    const t = new qe($(this.endpoint), this.options);
    this.connection = t, this._connectedTopics = Array.from($(this.subscribedTopics)), this.connection.onopen = () => {
      t === this.connection && (this._failedReconnections = 0), this.emitter.emit("open", { endpoint: $(this.endpoint) });
    }, this.connection.onmessage = (e) => (this.lastEventId.value = e.lastEventId, this.emitter.emit("message", e)), this.connection.onerror = (e) => {
      typeof this.options.reconnectInterval == "number" && (this.stop(), this._reconnectTimer = setTimeout(() => this._reconnect(), this._reconnectDelay())), this.emitter.emit("error", e);
    };
  }
  /*
   * The first retry waits the reconnection interval, and each consecutive failure doubles it, up to
   * 30 seconds (or the reconnection interval if it is longer).
   */
  _reconnectDelay() {
    const { reconnectInterval: t } = this.options, e = Math.min(
      t * 2 ** this._failedReconnections,
      Math.max(We, t)
    );
    return this._failedReconnections++, e;
  }
  _reconnect() {
    this._reconnectTimer = void 0, 0 < $(this.subscribedTopics).length && this.connect();
  }
  stop() {
    var t;
    clearTimeout(this._reconnectTimer), this._reconnectTimer = void 0, (t = this.connection) == null || t.close(), this.connection = void 0;
  }
}
const Zt = (r, t) => Object.assign(t, r), Wt = () => {
}, dt = /* @__PURE__ */ new WeakMap();
function Qt(r) {
  if (!dt.has(r)) {
    let e;
    try {
      e = { data: JSON.parse(r.data) };
    } catch (n) {
      e = { error: n };
    }
    dt.set(r, e);
  }
  const t = dt.get(r);
  if ("error" in t)
    throw t.error;
  return t.data;
}
function Je(r, t, e = ["*"], n = Zt, s = Wt) {
  Array.isArray(e) || (e = [e]);
  const i = (a) => {
    try {
      const f = Qt(a);
      if (!ut(f))
        return;
      if (Object.keys(f).length === 1) {
        s(Y(f));
        return;
      }
      let h = $(t);
      Array.isArray(h) || (h = [h]);
      for (const w of h)
        ct(Y(f), w) && n(Q(f), $(w));
    } catch (f) {
      console.debug(f);
    }
  };
  return r.addListener(i), r.subscribe(e), i;
}
const Be = (r, t, e) => {
  Array.isArray(t) || (t = [t]);
  const n = (s) => {
    let i;
    try {
      i = Qt(s);
    } catch (a) {
      console.debug(a);
      return;
    }
    if (typeof i != "object") {
      console.debug("Received an event which is not an object.");
      return;
    }
    try {
      for (const a of t)
        if (typeof de(a).fromUri(Y(i)) < "u") {
          e(Q(i));
          break;
        }
    } catch (a) {
      console.error(a);
    }
  };
  return r.addListener(n), r.subscribe(t), n;
}, Rr = (r, { removeListenersOnUnmount: t = !0 } = {}) => {
  r = r ?? Ze();
  const e = [];
  return t && re(() => {
    for (const s of e)
      r.removeListener(s);
  }), {
    synchronize: (s, i = ["*"], a = Zt, f = Wt) => {
      const h = Je(r, s, i, a, f);
      return e.push(h), h;
    },
    on(s, i) {
      const a = Be(r, s, i);
      return e.push(a), a;
    }
  };
}, Ke = {
  "hydra:Collection": Pt,
  "hydra:Error": vt,
  ConstraintViolationList: Mt,
  // The types API Platform 4 sends by default
  Collection: Pt,
  Error: vt,
  ConstraintViolation: Mt
};
class Yt {
  constructor() {
    Object.assign(
      this,
      {
        *[Symbol.iterator]() {
          yield* Object.values(this);
        }
      }
    );
  }
  get length() {
    return Array.from(this).length;
  }
  forEach(t) {
    return Array.from(this).forEach(t);
  }
  map(t) {
    return Array.from(this).map(t);
  }
  filter(t) {
    return Array.from(this).filter(t);
  }
  find(t) {
    return Array.from(this).find(t);
  }
  findIndex(t) {
    return Array.from(this).findIndex(t);
  }
}
const Jt = (r, t) => t in r && Object.prototype.hasOwnProperty.call(r, t), mt = (r, t) => Jt(r, t) ? r[t] : null, Rt = (r, t, e) => new Promise((n, s) => {
  const i = ne(), a = B();
  let f = 0, h = !1;
  i.run(() => se(async () => {
    const w = ++f, z = r();
    if (!t(z))
      try {
        const O = await e(z);
        if (w !== f)
          return;
        a.value = O, h || (h = !0, n(a));
      } catch (O) {
        w === f && !h && (h = !0, i.stop(), s(O));
      }
  }));
}), Ge = function(r) {
  throw r;
};
class Ur {
  constructor(t, e = {}) {
    d(this, "api");
    d(this, "endpoints");
    d(this, "classmap");
    this.api = t;
    const { endpoints: n, classmap: s } = e;
    this.endpoints = new Ae(n ?? {}), this.classmap = { ...Ke, ...s }, this.errorHandler = e.errorHandler ?? Ge;
  }
  factory(t, e) {
    for (const n in this.classmap)
      if (n === (t["@type"] ?? t)) {
        const s = this.classmap[n];
        return t instanceof s ? t : (t = Object.assign(new s(), t), e && Object.assign(t, { statusCode: e }), at(t));
      }
    return t;
  }
  storeItem({ state: t }, e) {
    const n = Y(e);
    return Jt(t.items, n) ? Object.assign(t.items[n], e) : t.items[n] = B(e), t.items[n];
  }
  removeItem({ state: t }, e) {
    const n = Y(e);
    delete t.items[n];
  }
  async clearItems({ state: t }) {
    t.items = at(new Yt());
  }
  async handle(t, { errorHandler: e = this.errorHandler } = {}) {
    var n, s, i, a;
    try {
      const { data: f } = await t();
      return this.factory(f);
    } catch (f) {
      typeof ((n = f.response) == null ? void 0 : n.data) == "object" && ((s = f.response) == null ? void 0 : s.data) != null && (f = this.factory(f.response.data, (i = f.response) == null ? void 0 : i.status)), f.statusCode = f.statusCode ?? ((a = f.response) == null ? void 0 : a.status), e(f);
    }
  }
  async fetchItem({ state: t }, e, n) {
    let s = new ot(Y(e));
    n != null && n.groups && (s = s.withQuery(`${new lt(s.getQuery()).withParam("groups", n.groups)}`));
    let i = await this.handle(() => this.api.get(`${s}`, n), n);
    return i === void 0 ? void 0 : (i = this.factory(i), (n == null ? void 0 : n.store) ?? !0 ? this.storeItem({ state: t }, i) : i);
  }
  async getItem({ state: t }, e, n) {
    if (e === null)
      return null;
    const s = Y(e), i = mt(t.items, s);
    return i ?? await this.fetchItem({ state: t }, s, n);
  }
  async fetchCollection({ state: t }, e, n) {
    let s = new ot(`${e}`);
    n != null && n.groups && (s = s.withQuery(`${new lt(s.getQuery()).withParam("groups", n.groups)}`));
    const i = await this.handle(() => this.api.get(`${s}`, n), n);
    if (i === void 0)
      return;
    i["hydra:member"] = i["hydra:member"].map((h) => this.factory(h));
    const a = this.factory(i);
    if ((n == null ? void 0 : n.store) ?? !1)
      for (const h of a["hydra:member"])
        this.storeItem({ state: t }, h);
    return a;
  }
  async createItem({ state: t }, e, n) {
    const s = this.endpoints.for(e);
    return e = await this.handle(() => this.api.post(s, e, n), n), e === void 0 ? void 0 : (n == null ? void 0 : n.store) ?? !0 ? this.storeItem({ state: t }, e) : e;
  }
  async updateItem({ state: t }, e, n) {
    return zt(e), e = await this.handle(() => this.api.put(Y(e), e, n), n), e === void 0 ? void 0 : (n == null ? void 0 : n.store) ?? !0 ? this.storeItem({ state: t }, e) : e;
  }
  async upsertItem({ state: t }, e, n) {
    return ut(e) ? this.updateItem({ state: t }, e, n) : this.createItem({ state: t }, e, n);
  }
  async deleteItem({ state: t }, e, n) {
    const s = Y(e);
    await this.handle(() => this.api.delete(s, n), n), e = mt(t.items, s), e !== null && this.removeItem({ state: t }, e);
  }
  async getRelation({ state: t }, e, n = {}) {
    if (e === null)
      return null;
    if (typeof e == "function")
      return Rt(e, (i) => i === void 0, (i) => this.getRelation({ state: t }, i, n));
    const s = (n.useExisting ?? !0) !== !1;
    if (s && (typeof $(e) == "string" || ut(e))) {
      const i = mt(t.items, Y(e));
      if (i != null)
        return i;
    }
    if (typeof e == "object" && (n.force ?? !1) === !1 && s) {
      const i = this.factory(e);
      return (n == null ? void 0 : n.store) ?? !1 ? this.storeItem({ state: t }, i) : i;
    }
    return await this.getItem({ state: t }, e, n);
  }
  async getRelations({ state: t }, e, n) {
    return typeof e == "function" ? Rt(e, (s) => s == null, (s) => this.getRelations({ state: t }, s, n)) : Promise.all(e.map((s) => this.getRelation({ state: t }, s, n)));
  }
  async install(t) {
    t.state.items = at(new Yt()), t.state.endpoints = yt(this.endpoints), t.state.classmap = yt(this.classmap), t.storeItem = (e) => this.storeItem(t, e), t.removeItem = (e) => this.removeItem(t, e), t.clearItems = () => this.clearItems(t), t.getItem = (e, n) => this.getItem(t, e, n), t.fetchItem = (e, n) => this.fetchItem(t, e, n), t.fetchCollection = (e, n) => this.fetchCollection(t, e, n), t.createItem = (e, n) => this.createItem(t, e, n), t.updateItem = (e, n) => this.updateItem(t, e, n), t.upsertItem = (e, n) => this.upsertItem(t, e, n), t.deleteItem = (e, n) => this.deleteItem(t, e, n), t.getRelation = (e, n) => this.getRelation(t, e, n), t.getRelations = (e, n) => this.getRelations(t, e, n), t.endpoint = (e) => t.state.endpoints[e], t.getItemsByType = (e) => t.state.items.filter((n) => e === n["@type"]), t.factory = (e, n) => (n = n ?? e, typeof e == "string" && (n["@type"] = e), this.factory(n));
  }
}
function Bt(r) {
  if (typeof r == "string")
    return r;
  try {
    return Y(r);
  } catch {
    return null;
  }
}
function Xe(r) {
  return r.map((t) => Bt(t));
}
async function Kt(r, t) {
  try {
    return await t.getItem(r);
  } catch {
    return null;
  }
}
async function tr(r, t) {
  return Promise.all(r.map((e) => Kt(e, t)));
}
class kr extends W {
  constructor(e, { store: n, multiple: s = !1 }) {
    super();
    d(this, "items", []);
    d(this, "multiple");
    d(this, "store");
    this.items = Array.isArray(e) ? e : [e], this.store = n, this.multiple = s;
  }
  get item() {
    return this.items[0] ?? null;
  }
  set item(e) {
    this.items = [e], this.multiple = !1;
  }
  normalize() {
    return this.multiple || this.items.length > 1 ? Xe(this.items) : Bt(this.item);
  }
  async denormalize(e) {
    if (Array.isArray(e)) {
      this.items = await tr(e, this.store);
      return;
    }
    this.items = [await Kt(e, this.store)];
  }
}
const er = {
  asc: "desc",
  desc: "asc"
};
class Nr extends W {
  constructor(e = {}) {
    super();
    d(this, "order");
    this.order = e;
  }
  revert() {
    const e = {};
    for (const n in this.order) {
      const s = this.order[n];
      e[n] = er[s] ?? s;
    }
    return this.order = e, this;
  }
  normalize() {
    return this.order;
  }
  async denormalize(e) {
    this.order = {}, typeof e == "object" && e != null && (this.order = e);
  }
}
class Hr extends W {
  constructor(t, e, n = !0, s = !0) {
    super(), this.left = t, this.right = e, this.includeLeft = n, this.includeRight = s;
  }
  normalize() {
    const t = {};
    return this.left != null && (t[this.includeLeft ? "gte" : "gt"] = `${this.left}`), this.right != null && (t[this.includeRight ? "lte" : "lt"] = `${this.right}`), Object.keys(t).length > 0 ? t : void 0;
  }
  async denormalize(t) {
    t == null || typeof t != "object" || (Object.keys(t).includes("gt") && (this.left = parseFloat(t.gt), this.includeLeft = !1), Object.keys(t).includes("gte") && (this.left = parseFloat(t.gte), this.includeLeft = !0), Object.keys(t).includes("lt") && (this.right = parseFloat(t.lt), this.includeRight = !1), Object.keys(t).includes("lte") && (this.right = parseFloat(t.lte), this.includeRight = !0));
  }
}
class Lr extends W {
  constructor(e = null) {
    super();
    d(this, "_value");
    this.value = e;
  }
  get value() {
    return this._value;
  }
  set value(e) {
    this._value = e && e.toString();
  }
  normalize() {
    var e;
    return [void 0, null, ""].includes((e = this.value) == null ? void 0 : e.trim()) ? null : this.value.trim();
  }
  async denormalize(e) {
    if (typeof e == "string" && (e = e.trim()), [void 0, null, ""].includes(e)) {
      this.value = null;
      return;
    }
    this.value = e;
  }
}
class Vr extends W {
  constructor(e = null) {
    super();
    d(this, "value");
    this.value = e;
  }
  normalize() {
    return this.value == null ? null : this.value ? "true" : "false";
  }
  async denormalize(e) {
    if (e == null) {
      this.value = null;
      return;
    }
    e = `${e}`.trim(), this.value = ["true", "on", "yes", "1"].includes(e.toLowerCase());
  }
}
function Fr({ itemsPerPage: r, currentPage: t, totalItems: e }) {
  return e == null ? new sr({ itemsPerPage: r, currentPage: t }) : new nr({ itemsPerPage: r, currentPage: t, totalItems: e });
}
function rr(r) {
  return Array.from({ length: r }, (t, e) => e + 1);
}
class Dt {
  constructor({ itemsPerPage: t, currentPage: e }) {
    d(this, "itemsPerPage");
    d(this, "totalItems");
    d(this, "currentPage");
    d(this, "previousPage");
    d(this, "nextPage");
    d(this, "lastPage");
    d(this, "offset");
    d(this, "_pages");
    this.itemsPerPage = parseInt(t), this.currentPage = parseInt(e), this.offset = Math.max(0, e * t - t), this.previousPage = Math.max(1, this.currentPage - 1);
  }
  get pages() {
    return this._pages === void 0 && (this._pages = rr(this.lastPage)), this._pages;
  }
  isPartial() {
    return this.totalItems == null;
  }
  isFirstPage(t = void 0) {
    return parseInt(t ?? this.currentPage) === 1;
  }
  isPreviousPage(t) {
    return parseInt(t) === this.previousPage;
  }
  isCurrentPage(t) {
    return parseInt(t) === this.currentPage;
  }
  isNextPage(t) {
    return parseInt(t) === this.nextPage;
  }
  isLastPage(t = void 0) {
    return parseInt(t ?? this.currentPage) === this.lastPage;
  }
  *[Symbol.iterator]() {
    yield* this.pages;
  }
  truncate(t, e = !1) {
    return new ir(this, t, e);
  }
}
class nr extends Dt {
  constructor({ itemsPerPage: t, currentPage: e, totalItems: n }) {
    super({ itemsPerPage: t, currentPage: e }), this.totalItems = parseInt(n), this.lastPage = Math.max(1, Math.ceil(this.totalItems / Math.max(1, this.itemsPerPage))), this.nextPage = Math.min(this.lastPage, this.currentPage + 1);
  }
}
class sr extends Dt {
  constructor({ itemsPerPage: t, currentPage: e, totalItems: n }) {
    super({ itemsPerPage: t, currentPage: e, totalItems: n }), this.nextPage = this.lastPage = this.currentPage + 1;
  }
}
class ir extends Dt {
  constructor(t, e, n = !1) {
    super(t), Object.assign(this, t);
    const s = [];
    n && s.push(1);
    for (let i = 1; i <= this.lastPage; i++)
      i === this.currentPage && s.push(i), i < this.currentPage && i >= this.currentPage - e && s.push(i), i > this.currentPage && i <= this.currentPage + e && s.push(i);
    n && s.push(this.lastPage), this._pages = [...new Set(s)];
  }
}
class ar {
  constructor() {
    d(this, "fields");
    d(this, "preload");
  }
  get headers() {
    var e, n;
    const t = {};
    return (((e = this.preload) == null ? void 0 : e.length) ?? 0) !== 0 && (t.preload = [...new Set(this.preload)].map((s) => `"${s}"`).join(", ")), (((n = this.fields) == null ? void 0 : n.length) ?? 0) !== 0 && (t.fields = [.../* @__PURE__ */ new Set([...this.fields, ...this.preload ?? []])].map((s) => `"${s}"`).join(", ")), t;
  }
}
function qr({ fields: r, preload: t } = {}) {
  return Object.assign(new ar(), { fields: r }, { preload: t }).headers;
}
export {
  ye as AbortError,
  vr as ApiClient,
  wr as ArrayFilter,
  Mt as ConstraintViolationList,
  je as DateRangeFilter,
  Ee as DatetimeRangeFilter,
  Ve as FakeEventSource,
  Sr as FilterCollection,
  me as HttpError,
  Pt as HydraCollection,
  Ot as HydraEndpoint,
  Ae as HydraEndpoints,
  vt as HydraError,
  Ur as HydraPlugin,
  kr as ItemFilter,
  Qe as Mercure,
  Nr as OrderFilter,
  Hr as RangeFilter,
  Lr as TextFilter,
  Vr as TruthyFilter,
  _e as UNTRACKED,
  Ue as Violation,
  ct as areSameIris,
  zt as checkValidItem,
  Q as clone,
  Re as containsIri,
  Yr as createMercure,
  Fr as createPager,
  Or as createStore,
  Ye as getId,
  jr as getIds,
  Y as getIri,
  Dr as getIris,
  xr as getItemByIri,
  Mr as getItemIndexByIri,
  Pr as getItemsByType,
  ut as hasIri,
  Je as mercureSync,
  Ir as normalizeIris,
  Ne as normalizeItemRelations,
  Be as on,
  _r as partialItem,
  zr as useEndpoint,
  Tr as useFilters,
  Ar as useFormValidation,
  Cr as useItemForm,
  Ze as useMercure,
  Rr as useMercureSync,
  qt as useStore,
  qr as vulcain,
  $r as withoutDuplicates,
  Er as withoutIri
};

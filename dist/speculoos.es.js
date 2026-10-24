var Kt = Object.defineProperty;
var Xt = (r, t, e) => t in r ? Kt(r, t, { enumerable: !0, configurable: !0, writable: !0, value: e }) : r[t] = e;
var m = (r, t, e) => (Xt(r, typeof t != "symbol" ? t + "" : t, e), e);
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
}, xt = (...r) => {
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
class br {
  constructor({ baseUri: t = "", options: e = {}, fetcher: n } = {}) {
    m(this, "baseUri");
    m(this, "options");
    m(this, "fetch");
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
      Object.keys(s).includes("headers") && (s.headers = xt(e.headers, s.headers)), e = { ...jt(e), ...jt(s) };
    }
    return e;
  }
  async request(t, e, n) {
    e = `${$(e)}`, n = this.mergeOptions({ method: t }, n), Object.keys(n).includes("headers") && (n.headers = new Headers(xt(ge, n.headers)));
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
    m(this, "fetch");
    m(this, "pendingRequests", []);
    return this.fetch = t, (n, s) => {
      if (!be(s))
        return this.fetch(n, s).then(pt);
      const i = ve(n, s), a = this.pendingRequests.findIndex((l) => i === l.hash);
      if (a >= 0)
        return this.pendingRequests[a].promise;
      const h = this.fetch(n, s).then(pt);
      return this.pendingRequests.push({ hash: i, promise: h }), h.then(
        (l) => (this.removePendingRequest(i), l),
        (l) => {
          throw this.removePendingRequest(i), l;
        }
      );
    };
  }
  removePendingRequest(t) {
    const e = this.pendingRequests.findIndex((n) => t === n.hash);
    e >= 0 && this.pendingRequests.splice(e, 1);
  }
}
function vr(r = void 0) {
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
  if (et(r, Map) && r.forEach((a, h) => s.set(i(h), i(a))), et(r, Set) && r.forEach((a) => s.add(i(a))), t)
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
class $r extends W {
  constructor(e = []) {
    super();
    m(this, "values");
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
    var e = 1e3, n = 6e4, s = 36e5, i = "millisecond", a = "second", h = "minute", l = "hour", w = "day", O = "week", z = "month", D = "quarter", S = "year", d = "date", o = "Invalid Date", p = /^(\d{4})[-/]?(\d{1,2})?[-/]?(\d{0,2})[Tt\s]*(\d{1,2})?:?(\d{1,2})?:?(\d{1,2})?[.:]?(\d+)?$/, x = /\[([^\]]+)]|YYYY|YY|M{1,4}|D{1,2}|d{1,4}|H{1,2}|h{1,2}|a|A|m{1,2}|s{1,2}|Z{1,2}|SSS/g, E = { name: "en", weekdays: "Sunday_Monday_Tuesday_Wednesday_Thursday_Friday_Saturday".split("_"), months: "January_February_March_April_May_June_July_August_September_October_November_December".split("_"), ordinal: function(g) {
      var f = ["th", "st", "nd", "rd"], u = g % 100;
      return "[" + g + (f[(u - 20) % 10] || f[u] || f[0]) + "]";
    } }, M = function(g, f, u) {
      var y = String(g);
      return !y || y.length >= f ? g : "" + Array(f + 1 - y.length).join(u) + g;
    }, N = { s: M, z: function(g) {
      var f = -g.utcOffset(), u = Math.abs(f), y = Math.floor(u / 60), c = u % 60;
      return (f <= 0 ? "+" : "-") + M(y, 2, "0") + ":" + M(c, 2, "0");
    }, m: function g(f, u) {
      if (f.date() < u.date())
        return -g(u, f);
      var y = 12 * (u.year() - f.year()) + (u.month() - f.month()), c = f.clone().add(y, z), b = u - c < 0, v = f.clone().add(y + (b ? -1 : 1), z);
      return +(-(y + (u - c) / (b ? c - v : v - c)) || 0);
    }, a: function(g) {
      return g < 0 ? Math.ceil(g) || 0 : Math.floor(g);
    }, p: function(g) {
      return { M: z, y: S, w: O, d: w, D: d, h: l, m: h, s: a, ms: i, Q: D }[g] || String(g || "").toLowerCase().replace(/s$/, "");
    }, u: function(g) {
      return g === void 0;
    } }, _ = "en", U = {};
    U[_] = E;
    var F = "$isDayjsObject", q = function(g) {
      return g instanceof Z || !(!g || !g[F]);
    }, H = function g(f, u, y) {
      var c;
      if (!f)
        return _;
      if (typeof f == "string") {
        var b = f.toLowerCase();
        U[b] && (c = b), u && (U[b] = u, c = b);
        var v = f.split("-");
        if (!c && v.length > 1)
          return g(v[0]);
      } else {
        var j = f.name;
        U[j] = f, c = j;
      }
      return !y && c && (_ = c), c || !y && _;
    }, P = function(g, f) {
      if (q(g))
        return g.clone();
      var u = typeof f == "object" ? f : {};
      return u.date = g, u.args = arguments, new Z(u);
    }, T = N;
    T.l = H, T.i = q, T.w = function(g, f) {
      return P(g, { locale: f.$L, utc: f.$u, x: f.$x, $offset: f.$offset });
    };
    var Z = function() {
      function g(u) {
        this.$L = H(u.locale, null, !0), this.parse(u), this.$x = this.$x || u.x || {}, this[F] = !0;
      }
      var f = g.prototype;
      return f.parse = function(u) {
        this.$d = function(y) {
          var c = y.date, b = y.utc;
          if (c === null)
            return /* @__PURE__ */ new Date(NaN);
          if (T.u(c))
            return /* @__PURE__ */ new Date();
          if (c instanceof Date)
            return new Date(c);
          if (typeof c == "string" && !/Z$/i.test(c)) {
            var v = c.match(p);
            if (v) {
              var j = v[2] - 1 || 0, I = (v[7] || "0").substring(0, 3);
              return b ? new Date(Date.UTC(v[1], j, v[3] || 1, v[4] || 0, v[5] || 0, v[6] || 0, I)) : new Date(v[1], j, v[3] || 1, v[4] || 0, v[5] || 0, v[6] || 0, I);
            }
          }
          return new Date(c);
        }(u), this.init();
      }, f.init = function() {
        var u = this.$d;
        this.$y = u.getFullYear(), this.$M = u.getMonth(), this.$D = u.getDate(), this.$W = u.getDay(), this.$H = u.getHours(), this.$m = u.getMinutes(), this.$s = u.getSeconds(), this.$ms = u.getMilliseconds();
      }, f.$utils = function() {
        return T;
      }, f.isValid = function() {
        return this.$d.toString() !== o;
      }, f.isSame = function(u, y) {
        var c = P(u);
        return this.startOf(y) <= c && c <= this.endOf(y);
      }, f.isAfter = function(u, y) {
        return P(u) < this.startOf(y);
      }, f.isBefore = function(u, y) {
        return this.endOf(y) < P(u);
      }, f.$g = function(u, y, c) {
        return T.u(u) ? this[y] : this.set(c, u);
      }, f.unix = function() {
        return Math.floor(this.valueOf() / 1e3);
      }, f.valueOf = function() {
        return this.$d.getTime();
      }, f.startOf = function(u, y) {
        var c = this, b = !!T.u(y) || y, v = T.p(u), j = function(K, k) {
          var J = T.w(c.$u ? Date.UTC(c.$y, k, K) : new Date(c.$y, k, K), c);
          return b ? J : J.endOf(w);
        }, I = function(K, k) {
          return T.w(c.toDate()[K].apply(c.toDate("s"), (b ? [0, 0, 0, 0] : [23, 59, 59, 999]).slice(k)), c);
        }, C = this.$W, R = this.$M, L = this.$D, tt = "set" + (this.$u ? "UTC" : "");
        switch (v) {
          case S:
            return b ? j(1, 0) : j(31, 11);
          case z:
            return b ? j(1, R) : j(0, R + 1);
          case O:
            var G = this.$locale().weekStart || 0, nt = (C < G ? C + 7 : C) - G;
            return j(b ? L - nt : L + (6 - nt), R);
          case w:
          case d:
            return I(tt + "Hours", 0);
          case l:
            return I(tt + "Minutes", 1);
          case h:
            return I(tt + "Seconds", 2);
          case a:
            return I(tt + "Milliseconds", 3);
          default:
            return this.clone();
        }
      }, f.endOf = function(u) {
        return this.startOf(u, !1);
      }, f.$set = function(u, y) {
        var c, b = T.p(u), v = "set" + (this.$u ? "UTC" : ""), j = (c = {}, c[w] = v + "Date", c[d] = v + "Date", c[z] = v + "Month", c[S] = v + "FullYear", c[l] = v + "Hours", c[h] = v + "Minutes", c[a] = v + "Seconds", c[i] = v + "Milliseconds", c)[b], I = b === w ? this.$D + (y - this.$W) : y;
        if (b === z || b === S) {
          var C = this.clone().set(d, 1);
          C.$d[j](I), C.init(), this.$d = C.set(d, Math.min(this.$D, C.daysInMonth())).$d;
        } else
          j && this.$d[j](I);
        return this.init(), this;
      }, f.set = function(u, y) {
        return this.clone().$set(u, y);
      }, f.get = function(u) {
        return this[T.p(u)]();
      }, f.add = function(u, y) {
        var c, b = this;
        u = Number(u);
        var v = T.p(y), j = function(R) {
          var L = P(b);
          return T.w(L.date(L.date() + Math.round(R * u)), b);
        };
        if (v === z)
          return this.set(z, this.$M + u);
        if (v === S)
          return this.set(S, this.$y + u);
        if (v === w)
          return j(1);
        if (v === O)
          return j(7);
        var I = (c = {}, c[h] = n, c[l] = s, c[a] = e, c)[v] || 1, C = this.$d.getTime() + u * I;
        return T.w(C, this);
      }, f.subtract = function(u, y) {
        return this.add(-1 * u, y);
      }, f.format = function(u) {
        var y = this, c = this.$locale();
        if (!this.isValid())
          return c.invalidDate || o;
        var b = u || "YYYY-MM-DDTHH:mm:ssZ", v = T.z(this), j = this.$H, I = this.$m, C = this.$M, R = c.weekdays, L = c.months, tt = c.meridiem, G = function(k, J, st, ft) {
          return k && (k[J] || k(y, b)) || st[J].slice(0, ft);
        }, nt = function(k) {
          return T.s(j % 12 || 12, k, "0");
        }, K = tt || function(k, J, st) {
          var ft = k < 12 ? "AM" : "PM";
          return st ? ft.toLowerCase() : ft;
        };
        return b.replace(x, function(k, J) {
          return J || function(st) {
            switch (st) {
              case "YY":
                return String(y.$y).slice(-2);
              case "YYYY":
                return T.s(y.$y, 4, "0");
              case "M":
                return C + 1;
              case "MM":
                return T.s(C + 1, 2, "0");
              case "MMM":
                return G(c.monthsShort, C, L, 3);
              case "MMMM":
                return G(L, C);
              case "D":
                return y.$D;
              case "DD":
                return T.s(y.$D, 2, "0");
              case "d":
                return String(y.$W);
              case "dd":
                return G(c.weekdaysMin, y.$W, R, 2);
              case "ddd":
                return G(c.weekdaysShort, y.$W, R, 3);
              case "dddd":
                return R[y.$W];
              case "H":
                return String(j);
              case "HH":
                return T.s(j, 2, "0");
              case "h":
                return nt(1);
              case "hh":
                return nt(2);
              case "a":
                return K(j, I, !0);
              case "A":
                return K(j, I, !1);
              case "m":
                return String(I);
              case "mm":
                return T.s(I, 2, "0");
              case "s":
                return String(y.$s);
              case "ss":
                return T.s(y.$s, 2, "0");
              case "SSS":
                return T.s(y.$ms, 3, "0");
              case "Z":
                return v;
            }
            return null;
          }(k) || v.replace(":", "");
        });
      }, f.utcOffset = function() {
        return 15 * -Math.round(this.$d.getTimezoneOffset() / 15);
      }, f.diff = function(u, y, c) {
        var b, v = this, j = T.p(y), I = P(u), C = (I.utcOffset() - this.utcOffset()) * n, R = this - I, L = function() {
          return T.m(v, I);
        };
        switch (j) {
          case S:
            b = L() / 12;
            break;
          case z:
            b = L();
            break;
          case D:
            b = L() / 3;
            break;
          case O:
            b = (R - C) / 6048e5;
            break;
          case w:
            b = (R - C) / 864e5;
            break;
          case l:
            b = R / s;
            break;
          case h:
            b = R / n;
            break;
          case a:
            b = R / e;
            break;
          default:
            b = R;
        }
        return c ? b : T.a(b);
      }, f.daysInMonth = function() {
        return this.endOf(z).$D;
      }, f.$locale = function() {
        return U[this.$L];
      }, f.locale = function(u, y) {
        if (!u)
          return this.$L;
        var c = this.clone(), b = H(u, y, !0);
        return b && (c.$L = b), c;
      }, f.clone = function() {
        return T.w(this.$d, this);
      }, f.toDate = function() {
        return new Date(this.valueOf());
      }, f.toJSON = function() {
        return this.isValid() ? this.toISOString() : null;
      }, f.toISOString = function() {
        return this.$d.toISOString();
      }, f.toString = function() {
        return this.$d.toUTCString();
      }, g;
    }(), X = Z.prototype;
    return P.prototype = X, [["$ms", i], ["$s", a], ["$m", h], ["$H", l], ["$W", w], ["$M", z], ["$y", S], ["$D", d]].forEach(function(g) {
      X[g[1]] = function(f) {
        return this.$g(f, g[0], g[1]);
      };
    }), P.extend = function(g, f) {
      return g.$i || (g(f, Z, P), g.$i = !0), P;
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
    return function(i, a, h) {
      var l = a.prototype;
      h.utc = function(o) {
        var p = { date: o, utc: !0, args: arguments };
        return new a(p);
      }, l.utc = function(o) {
        var p = h(this.toDate(), { locale: this.$L, utc: !0 });
        return o ? p.add(this.utcOffset(), e) : p;
      }, l.local = function() {
        return h(this.toDate(), { locale: this.$L, utc: !1 });
      };
      var w = l.parse;
      l.parse = function(o) {
        o.utc && (this.$u = !0), this.$utils().u(o.$offset) || (this.$offset = o.$offset), w.call(this, o);
      };
      var O = l.init;
      l.init = function() {
        if (this.$u) {
          var o = this.$d;
          this.$y = o.getUTCFullYear(), this.$M = o.getUTCMonth(), this.$D = o.getUTCDate(), this.$W = o.getUTCDay(), this.$H = o.getUTCHours(), this.$m = o.getUTCMinutes(), this.$s = o.getUTCSeconds(), this.$ms = o.getUTCMilliseconds();
        } else
          O.call(this);
      };
      var z = l.utcOffset;
      l.utcOffset = function(o, p) {
        var x = this.$utils().u;
        if (x(o))
          return this.$u ? 0 : x(this.$offset) ? z.call(this) : this.$offset;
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
          return this.utc(p);
        var M = this.clone();
        if (p)
          return M.$offset = E, M.$u = !1, M;
        var N = this.$u ? this.toDate().getTimezoneOffset() : -1 * this.utcOffset();
        return (M = this.local().add(E + N, e)).$offset = E, M.$x.$localOffset = N, M;
      };
      var D = l.format;
      l.format = function(o) {
        var p = o || (this.$u ? "YYYY-MM-DDTHH:mm:ss[Z]" : "");
        return D.call(this, p);
      }, l.valueOf = function() {
        var o = this.$utils().u(this.$offset) ? 0 : this.$offset + (this.$x.$localOffset || this.$d.getTimezoneOffset());
        return this.$d.valueOf() - 6e4 * o;
      }, l.isUTC = function() {
        return !!this.$u;
      }, l.toISOString = function() {
        return this.toDate().toISOString();
      }, l.toString = function() {
        return this.toDate().toUTCString();
      };
      var S = l.toDate;
      l.toDate = function(o) {
        return o === "s" && this.$offset ? h(this.format("YYYY-MM-DD HH:mm:ss:SSS")).toDate() : S.call(this);
      };
      var d = l.diff;
      l.diff = function(o, p, x) {
        if (o && this.$u === o.$u)
          return d.call(this, o, p, x);
        var E = this.local(), M = h(o).local();
        return d.call(E, M, p, x);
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
      var h, l = function(D, S, d) {
        d === void 0 && (d = {});
        var o = new Date(D), p = function(x, E) {
          E === void 0 && (E = {});
          var M = E.timeZoneName || "short", N = x + "|" + M, _ = n[N];
          return _ || (_ = new Intl.DateTimeFormat("en-US", { hour12: !1, timeZone: x, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", timeZoneName: M }), n[N] = _), _;
        }(S, d);
        return p.formatToParts(o);
      }, w = function(D, S) {
        for (var d = l(D, S), o = [], p = 0; p < d.length; p += 1) {
          var x = d[p], E = x.type, M = x.value, N = e[E];
          N >= 0 && (o[N] = parseInt(M, 10));
        }
        var _ = o[3], U = _ === 24 ? 0 : _, F = o[0] + "-" + o[1] + "-" + o[2] + " " + U + ":" + o[4] + ":" + o[5] + ":000", q = +D;
        return (a.utc(F).valueOf() - (q -= q % 1e3)) / 6e4;
      }, O = i.prototype;
      O.tz = function(D, S) {
        if (D === void 0 && (D = h), !this.isValid())
          return this;
        var d, o = this.utcOffset(), p = this.toDate(), x = p.toLocaleString("en-US", { timeZone: D }), E = w(+p, D);
        if (!Number(E))
          d = this.utcOffset(0, S);
        else if (d = a(x, { locale: this.$L }).$set("millisecond", this.$ms).utcOffset(E, !0), S) {
          var M = d.utcOffset();
          d = d.add(o - M, "minute");
        }
        return d.$x.$timezone = D, d;
      }, O.offsetName = function(D) {
        var S = this.$x.$timezone || a.tz.guess(), d = l(this.valueOf(), S, { timeZoneName: D }).find(function(o) {
          return o.type.toLowerCase() === "timezonename";
        });
        return d && d.value;
      };
      var z = O.startOf;
      O.startOf = function(D, S) {
        if (!this.$x || !this.$x.$timezone)
          return z.call(this, D, S);
        var d = a(this.format("YYYY-MM-DD HH:mm:ss:SSS"), { locale: this.$L });
        return z.call(d, D, S).tz(this.$x.$timezone, !0);
      }, a.tz = function(D, S, d) {
        var o = d && S, p = d || S || h, x = w(+a(), p);
        if (typeof D != "string")
          return a(D).tz(p);
        var E = a.utc(D, o).valueOf();
        if (Number.isNaN(E)) {
          var M = a(NaN);
          return M.$x.$timezone = p, M;
        }
        var N = function(q, H, P) {
          var T = q - 60 * H * 1e3, Z = w(T, P);
          if (H === Z)
            return [T, H];
          var X = w(T -= 60 * (Z - H) * 1e3, P);
          return Z === X ? [T, Z] : [q - 60 * Math.min(Z, X) * 1e3, Math.max(Z, X)];
        }(E, x, p), _ = N[0], U = N[1], F = a(_).utcOffset(U);
        return F.$x.$timezone = p, F;
      }, a.tz.guess = function() {
        return Intl.DateTimeFormat().resolvedOptions().timeZone;
      }, a.tz.setDefault = function(D) {
        h = D;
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
    m(this, "after");
    m(this, "before");
    m(this, "normalizedFormat");
    m(this, "useUserTimezone");
    m(this, "withTime");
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
m(je, "userTimezone");
A.extend(Ht);
A.extend(Vt);
class xe extends W {
  constructor({ after: e = null, before: n = null } = {}) {
    super();
    m(this, "after");
    m(this, "before");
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
m(xe, "userTimezone");
function Ee(r) {
  return r == null ? !0 : typeof r == "string" ? r.trim().length === 0 : typeof r == "function" || Array.isArray(r) ? r.length === 0 : r instanceof Object ? Object.keys(r).length === 0 : !1;
}
function bt(r) {
  if (!(r instanceof Object))
    return r;
  if (Array.isArray(r))
    return r.map(bt);
  const t = { ...r };
  return Object.keys(t).forEach((e) => {
    t[e] instanceof Object && (t[e] = bt(t[e])), Ee(t[e]) && delete t[e];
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
function Et(r) {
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
class wr {
  constructor(t = {}) {
    m(this, "_filters", []);
    if (!(t instanceof Object))
      throw Error("A FilterCollection expects an object.");
    Ft(this, {}), Object.keys(t).forEach((e) => {
      if (!(t[e] instanceof W))
        throw Error(`Filter ${e} doesn't extend the Filter class.`);
      this[e] = t[e], this._filters.push(e), this._initialStates[e] = Et(t[e]);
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
      i instanceof W && (typeof t[s] < "u" ? e.push(i.denormalize(t[s])) : ((n = this._initialStates) == null ? void 0 : n[s]) != null && Object.assign(i, Et(this._initialStates[s])));
    }
    return e.length > 0 && await Promise.all(e), this;
  }
}
async function Sr(r = {}, t = {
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
  function h(w = {}) {
    const O = {};
    return t.preserveQuery === !0 && Object.assign(O, e.query), Object.assign(O, $(s).normalize(), w);
  }
  async function l(w = {}) {
    const O = $(t.targetRoute) ?? e;
    await n.push(Object.assign({ ...O }, { query: h(w) }));
  }
  return ue((w) => i(w)), await i(e), {
    filters: s,
    buildQueryParams: h,
    submit: l,
    clear: a
  };
}
const Ie = ["name", "state", "use", "reconciliate", "install"], _e = (r) => r != null && typeof r == "object" && [Object.prototype, null].includes(Object.getPrototypeOf(r)), Tr = async ({ state: r = {}, methods: t = {}, name: e = "store", pinia: n, trackActions: s = !0 } = {}) => {
  const i = n == null;
  if (n = n ?? ce(), n.state.value[e] !== void 0)
    throw new Error(`A store named "${e}" already exists in this Pinia instance.`);
  n.state.value[e] = r;
  let a;
  const l = fe(e, (d) => (a = d.action, Object.keys(t).reduce(function(o, p) {
    const x = t[p];
    return o[p] = function() {
      return x(r, ...arguments);
    }, o;
  }, {})))(n);
  r = l.$state;
  const w = [], O = /* @__PURE__ */ new WeakSet(), z = (d, o, p) => {
    const x = d[o];
    if (typeof x != "function" || O.has(x))
      return;
    const E = a(x.bind(d), p);
    O.add(E), d[o] = E;
  }, D = (d) => {
    if (s) {
      for (const o of Object.keys(d))
        if (!Ie.includes(o)) {
          if (_e(d[o])) {
            for (const p of Object.keys(d[o]))
              z(d[o], p, `${o}.${p}`);
            continue;
          }
          z(d, o, o);
        }
    }
  }, S = {
    name: e,
    state: r,
    ...Object.keys(t).reduce(function(d, o) {
      return d[o] = function() {
        return l[o](...arguments);
      }, O.add(d[o]), d;
    }, {}),
    async use(d) {
      return w.push(d), await d.install(this), D(this), this;
    },
    async reconciliate(d = !1) {
      const o = w.filter(({ reconciliate: p }) => typeof p == "function");
      if (d === !1)
        return Promise.all(o.map((p) => p.reconciliate(this)));
      for (const p of o)
        await p.reconciliate(this);
    }
  };
  return S.reconciliate = a(S.reconciliate.bind(S), "reconciliate"), Object.defineProperty(S, "pinia", { value: l, enumerable: !1 }), S.install = (d) => {
    i && d.use(n), d.provide(e, { ...S, state: yt(r) });
  }, S;
}, qt = (r = "store") => Ut(r);
class Ce {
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
    m(this, "endpoint");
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
const Or = (r, t) => qt(t).state.endpoints[r];
function ut(r) {
  return r = $(r), r == null ? !1 : Object.keys(r).includes("@id") && r["@id"] != null;
}
function Y(r) {
  return r = $(r), r === null ? null : typeof r == "string" ? r : (zt(r), r["@id"]);
}
function Ae(r) {
  const t = Y(r);
  return t.substring(t.lastIndexOf("/") + 1);
}
function zr(r) {
  return r.map(Y);
}
function Dr(r) {
  return r.map(Ae);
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
function Ye(r, t) {
  if (r = $(r), r = Array.from(r).map($), t = $(t), Array.isArray(t)) {
    const e = t;
    for (const n of e)
      if (Ye(r, n))
        return !0;
    return !1;
  }
  for (const e of r)
    if (ct(e, t))
      return !0;
  return !1;
}
function jr(r, t) {
  const e = r.findIndex((n) => ct(n, t));
  return e >= 0 && r.splice(e, 1), r;
}
function xr(r, t) {
  const e = r.find((n) => ct(n, t));
  return typeof e > "u" ? null : e;
}
function Er(r, t) {
  return r.findIndex((e) => ct(e, t));
}
function Mr(r, t) {
  return r.filter((e) => e["@type"] === t);
}
function Pr(r) {
  Object.assign(r, r.map((t) => Y(t)));
}
function Ir(r, t) {
  return r = $(r), zt(r), Object.assign({ "@id": r["@id"], "@type": r["@type"] }, t);
}
const rt = (r, t, e) => {
  const n = `hydra:${t}`;
  Object.prototype.hasOwnProperty.call(r, n) || (r[n] = e);
};
class vt extends Error {
  constructor() {
    super(...arguments);
    m(this, "statusCode");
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
class Re {
  constructor() {
    m(this, "id");
    m(this, "propertyPath");
    m(this, "message");
    m(this, "code");
    this.id = le();
  }
}
class Mt extends vt {
  constructor(e) {
    super();
    m(this, "_violations", []);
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
    this._violations = e.map((n) => Object.assign(new Re(), n));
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
function Ue(r) {
  if (typeof r != "object" || r == null)
    throw Error("Invalid object.");
  return Object.keys(r).forEach((t) => delete r[t]), r;
}
function It(r) {
  return ut(r) ? Y(r) : r;
}
function ke(r) {
  const t = Q(r), e = Object.keys(t);
  for (const n of e) {
    const s = t[n];
    Array.isArray(s) ? t[n] = s.map((i) => It(i)) : typeof s == "object" && s != null && (t[n] = It(s));
  }
  return t;
}
function _t(r, t) {
  return r = Ue(r), Object.assign(r, t);
}
function _r(r) {
  const t = qt(), e = B($(r)), n = at(Q($(r))), s = gt(() => !ut($(n))), i = B(!1);
  let a;
  it(r) && ee(r, () => a = void 0, { deep: !0, flush: "sync" });
  const h = gt(() => JSON.stringify($(n)) !== JSON.stringify($(e)));
  return { item: n, isUnsavedDraft: h, isCreationMode: s, isSubmitting: i, reset: (O) => _t(n, Q($(O ?? a ?? r))), submit: async (O) => {
    it(O) && (O = $(O));
    try {
      i.value = !0;
      const z = await t.upsertItem(ke(O ?? n));
      return z === void 0 ? void 0 : (e.value = z, a = z, _t(n, Q(z)), z);
    } finally {
      i.value = !1;
    }
  } };
}
function Cr() {
  const r = B([]), t = (i) => {
    i = $(i), i.querySelectorAll("[name]").forEach(function(a) {
      a.setCustomValidity("");
    }), r.value = [];
  }, e = (i, a = !0) => {
    i = $(i);
    const h = i.checkValidity();
    return !h && a && i.reportValidity(), h;
  }, n = (i, a) => {
    t(i), Array.from(a).forEach((h) => s(i, h)), e(i);
  }, s = (i, { propertyPath: a, message: h }) => {
    i = $(i);
    const l = i.querySelector(`[name='${a}']`);
    l == null || l.setCustomValidity(h), l || r.value.push({ propertyPath: a, message: h });
  };
  return { resetValidity: t, bindViolations: n, unmappedViolations: r, validate: e };
}
let $t;
const Ne = 1, He = 2;
class Le {
  constructor(t, e) {
    m(this, "readyState", Ne);
    m(this, "url");
    m(this, "withCredentials");
    this.url = t, this.withCredentials = (e == null ? void 0 : e.withCredentials) ?? !1, setTimeout(() => this.onopen(), 10);
  }
  onerror() {
  }
  onmessage() {
  }
  onopen() {
  }
  close() {
    this.readyState = He;
  }
  triggerEvent(t) {
    this.onmessage(t);
  }
  triggerError(t) {
    this.onerror(t);
  }
}
const Ve = () => {
  var r, t, e;
  return typeof process < "u" && ((r = process == null ? void 0 : process.env) == null ? void 0 : r.NODE_ENV) === "test" || ((e = (t = import.meta) == null ? void 0 : t.env) == null ? void 0 : e.NODE_ENV) === "test";
};
Ve() ? $t = Le : $t = window.EventSource;
const Fe = $t, Ar = (r, t) => {
  const e = new We(r, t);
  return Object.assign(e, {
    install(n) {
      n.provide("mercure", e);
    }
  });
}, qe = () => Ut("mercure"), Ze = 3e4;
function Ct(r, t) {
  return r.length === t.length && r.every((e) => t.includes(e));
}
function At(r) {
  return r.includes("*") ? ["*"] : r;
}
class We {
  constructor(t, e = {}) {
    m(this, "hub");
    m(this, "options");
    m(this, "connection");
    m(this, "subscribedTopics");
    m(this, "endpoint");
    m(this, "emitter");
    m(this, "lastEventId");
    m(this, "_reconnectTimer");
    m(this, "_connectedTopics");
    m(this, "_failedReconnections", 0);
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
    const t = new Fe($(this.endpoint), this.options);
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
      Math.max(Ze, t)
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
function Qe(r, t, e = ["*"], n = Zt, s = Wt) {
  Array.isArray(e) || (e = [e]);
  const i = (a) => {
    try {
      const h = Qt(a);
      if (!ut(h))
        return;
      if (Object.keys(h).length === 1) {
        s(Y(h));
        return;
      }
      let l = $(t);
      Array.isArray(l) || (l = [l]);
      for (const w of l)
        ct(Y(h), w) && n(Q(h), $(w));
    } catch (h) {
      console.debug(h);
    }
  };
  return r.addListener(i), r.subscribe(e), i;
}
const Je = (r, t, e) => {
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
}, Yr = (r, { removeListenersOnUnmount: t = !0 } = {}) => {
  r = r ?? qe();
  const e = [];
  return t && re(() => {
    for (const s of e)
      r.removeListener(s);
  }), {
    synchronize: (s, i = ["*"], a = Zt, h = Wt) => {
      const l = Qe(r, s, i, a, h);
      return e.push(l), l;
    },
    on(s, i) {
      const a = Je(r, s, i);
      return e.push(a), a;
    }
  };
}, Be = {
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
  let h = 0, l = !1;
  i.run(() => se(async () => {
    const w = ++h, O = r();
    if (!t(O))
      try {
        const z = await e(O);
        if (w !== h)
          return;
        a.value = z, l || (l = !0, n(a));
      } catch (z) {
        w === h && !l && (l = !0, i.stop(), s(z));
      }
  }));
}), Ge = function(r) {
  throw r;
};
class Rr {
  constructor(t, e = {}) {
    m(this, "api");
    m(this, "endpoints");
    m(this, "classmap");
    this.api = t;
    const { endpoints: n, classmap: s } = e;
    this.endpoints = new Ce(n ?? {}), this.classmap = { ...Be, ...s }, this.errorHandler = e.errorHandler ?? Ge;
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
      const { data: h } = await t();
      return this.factory(h);
    } catch (h) {
      typeof ((n = h.response) == null ? void 0 : n.data) == "object" && ((s = h.response) == null ? void 0 : s.data) != null && (h = this.factory(h.response.data, (i = h.response) == null ? void 0 : i.status)), h.statusCode = h.statusCode ?? ((a = h.response) == null ? void 0 : a.status), e(h);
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
    i["hydra:member"] = i["hydra:member"].map((l) => this.factory(l));
    const a = this.factory(i);
    if ((n == null ? void 0 : n.store) ?? !1)
      for (const l of a["hydra:member"])
        this.storeItem({ state: t }, l);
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
function Ke(r) {
  return r.map((t) => Bt(t));
}
async function Gt(r, t) {
  try {
    return await t.getItem(r);
  } catch {
    return null;
  }
}
async function Xe(r, t) {
  return Promise.all(r.map((e) => Gt(e, t)));
}
class Ur extends W {
  constructor(e, { store: n, multiple: s = !1 }) {
    super();
    m(this, "items", []);
    m(this, "multiple");
    m(this, "store");
    this.items = Array.isArray(e) ? e : [e], this.store = n, this.multiple = s;
  }
  get item() {
    return this.items[0] ?? null;
  }
  set item(e) {
    this.items = [e], this.multiple = !1;
  }
  normalize() {
    return this.multiple || this.items.length > 1 ? Ke(this.items) : Bt(this.item);
  }
  async denormalize(e) {
    if (Array.isArray(e)) {
      this.items = await Xe(e, this.store);
      return;
    }
    this.items = [await Gt(e, this.store)];
  }
}
const tr = {
  asc: "desc",
  desc: "asc"
};
class kr extends W {
  constructor(e = {}) {
    super();
    m(this, "order");
    this.order = e;
  }
  revert() {
    const e = {};
    for (const n in this.order) {
      const s = this.order[n];
      e[n] = tr[s] ?? s;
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
class Nr extends W {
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
class Hr extends W {
  constructor(e = null) {
    super();
    m(this, "_value");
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
class Lr extends W {
  constructor(e = null) {
    super();
    m(this, "value");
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
function Vr({ itemsPerPage: r, currentPage: t, totalItems: e }) {
  return e == null ? new nr({ itemsPerPage: r, currentPage: t }) : new rr({ itemsPerPage: r, currentPage: t, totalItems: e });
}
function er(r) {
  return Array.from({ length: r }, (t, e) => e + 1);
}
class Dt {
  constructor({ itemsPerPage: t, currentPage: e }) {
    m(this, "itemsPerPage");
    m(this, "totalItems");
    m(this, "currentPage");
    m(this, "previousPage");
    m(this, "nextPage");
    m(this, "lastPage");
    m(this, "offset");
    m(this, "_pages");
    this.itemsPerPage = parseInt(t), this.currentPage = parseInt(e), this.offset = Math.max(0, e * t - t), this.previousPage = Math.max(1, this.currentPage - 1);
  }
  get pages() {
    return this._pages === void 0 && (this._pages = er(this.lastPage)), this._pages;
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
    return new sr(this, t, e);
  }
}
class rr extends Dt {
  constructor({ itemsPerPage: t, currentPage: e, totalItems: n }) {
    super({ itemsPerPage: t, currentPage: e }), this.totalItems = parseInt(n), this.lastPage = Math.max(1, Math.ceil(this.totalItems / Math.max(1, this.itemsPerPage))), this.nextPage = Math.min(this.lastPage, this.currentPage + 1);
  }
}
class nr extends Dt {
  constructor({ itemsPerPage: t, currentPage: e, totalItems: n }) {
    super({ itemsPerPage: t, currentPage: e, totalItems: n }), this.nextPage = this.lastPage = this.currentPage + 1;
  }
}
class sr extends Dt {
  constructor(t, e, n = !1) {
    super(t), Object.assign(this, t);
    const s = [];
    n && s.push(1);
    for (let i = 1; i <= this.lastPage; i++)
      i === this.currentPage && s.push(i), i < this.currentPage && i >= this.currentPage - e && s.push(i), i > this.currentPage && i <= this.currentPage + e && s.push(i);
    n && s.push(this.lastPage), this._pages = [...new Set(s)];
  }
}
class ir {
  constructor() {
    m(this, "fields");
    m(this, "preload");
  }
  get headers() {
    var e, n;
    const t = {};
    return (((e = this.preload) == null ? void 0 : e.length) ?? 0) !== 0 && (t.preload = [...new Set(this.preload)].map((s) => `"${s}"`).join(", ")), (((n = this.fields) == null ? void 0 : n.length) ?? 0) !== 0 && (t.fields = [.../* @__PURE__ */ new Set([...this.fields, ...this.preload ?? []])].map((s) => `"${s}"`).join(", ")), t;
  }
}
function Fr({ fields: r, preload: t } = {}) {
  return Object.assign(new ir(), { fields: r }, { preload: t }).headers;
}
export {
  ye as AbortError,
  br as ApiClient,
  $r as ArrayFilter,
  Mt as ConstraintViolationList,
  je as DateRangeFilter,
  xe as DatetimeRangeFilter,
  Le as FakeEventSource,
  wr as FilterCollection,
  me as HttpError,
  Pt as HydraCollection,
  Ot as HydraEndpoint,
  Ce as HydraEndpoints,
  vt as HydraError,
  Rr as HydraPlugin,
  Ur as ItemFilter,
  We as Mercure,
  kr as OrderFilter,
  Nr as RangeFilter,
  Hr as TextFilter,
  Lr as TruthyFilter,
  Re as Violation,
  ct as areSameIris,
  zt as checkValidItem,
  Q as clone,
  Ye as containsIri,
  Ar as createMercure,
  Vr as createPager,
  Tr as createStore,
  Ae as getId,
  Dr as getIds,
  Y as getIri,
  zr as getIris,
  xr as getItemByIri,
  Er as getItemIndexByIri,
  Mr as getItemsByType,
  ut as hasIri,
  Qe as mercureSync,
  Pr as normalizeIris,
  ke as normalizeItemRelations,
  Je as on,
  Ir as partialItem,
  Or as useEndpoint,
  Sr as useFilters,
  Cr as useFormValidation,
  _r as useItemForm,
  qe as useMercure,
  Yr as useMercureSync,
  qt as useStore,
  Fr as vulcain,
  vr as withoutDuplicates,
  jr as withoutIri
};

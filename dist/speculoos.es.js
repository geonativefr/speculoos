var Jt = Object.defineProperty;
var Bt = (r, t, e) => t in r ? Jt(r, t, { enumerable: !0, configurable: !0, writable: !0, value: e }) : r[t] = e;
var d = (r, t, e) => (Bt(r, typeof t != "symbol" ? t + "" : t, e), e);
import { whenever as Gt } from "@vueuse/core";
import { unref as b, isRef as it, ref as B, reactive as rt, readonly as mt, inject as Ct, computed as yt, watch as Xt, onScopeDispose as Kt, effectScope as te, watchEffect as ee } from "vue";
import Ot from "clone-deep";
import re from "md5";
import F from "is-empty";
import { useRoute as ne, useRouter as se, onBeforeRouteUpdate as ie } from "vue-router";
import { URI as at, QueryString as ft } from "psr7-js";
import { v4 as ae } from "uuid";
import oe from "mitt";
import ue from "uri-templates";
class ce extends Error {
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
class fe extends Error {
  constructor(t) {
    super(), this.name = "AbortError", this.reason = t;
  }
}
const vt = (r) => {
  if (!(r instanceof Headers))
    return r;
  const t = {};
  for (let e of r.keys())
    t[e] = r.get(e);
  return t;
}, Dt = (...r) => {
  const t = {};
  for (const e of r) {
    const n = vt(e) ?? {};
    for (const s of Object.keys(n)) {
      for (const i of Object.keys(t))
        i.toLowerCase() === s.toLowerCase() && delete t[i];
      t[s] = n[s];
    }
  }
  return t;
}, le = {
  Accept: "application/ld+json, application/json"
}, he = async (r) => {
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
}, lt = /* @__PURE__ */ new WeakMap(), gt = (r) => (lt.has(r) || lt.set(r, he(r)), lt.get(r));
class hr {
  constructor({ baseUri: t = "", options: e = {}, fetcher: n } = {}) {
    d(this, "baseUri");
    d(this, "options");
    d(this, "fetch");
    var s;
    this.baseUri = t, this.options = e, n = n ?? ((s = window.fetch) == null ? void 0 : s.bind(window)), this.fetch = async (i, a) => n(i, a).then(gt);
  }
  resolve(t) {
    return new URL(t, this.baseUri).toString();
  }
  mergeOptions(t) {
    let e = { ...this.options };
    Object.keys(e).includes("headers") && (e.headers = vt(e.headers));
    for (let n of arguments) {
      let s = { ...n };
      Object.keys(s).includes("headers") && (s.headers = Dt(e.headers, s.headers)), e = { ...Ot(e), ...Ot(s) };
    }
    return e;
  }
  async request(t, e, n) {
    e = `${b(e)}`, n = this.mergeOptions({ method: t }, n), Object.keys(n).includes("headers") && (n.headers = new Headers(Dt(le, n.headers)));
    let s = () => {
    };
    try {
      if (it(n == null ? void 0 : n.isLoading) && (n.isLoading.value = !0), it(n == null ? void 0 : n.aborted)) {
        const i = new AbortController(), { signal: a } = i;
        n.signal = a, s = Gt(n.aborted, () => i.abort(), { immediate: !0 });
      }
      try {
        const i = await this.fetch(e, n);
        return ce.guard(i);
      } catch (i) {
        throw i.name === "AbortError" ? new fe(i.reason) : i;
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
        body: JSON.stringify(b(e)),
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
        body: JSON.stringify(b(e)),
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
const de = (r) => (r == null ? void 0 : r.signal) == null && ((r == null ? void 0 : r.body) == null || typeof r.body == "string"), me = (r, t) => {
  const e = vt(t == null ? void 0 : t.headers) ?? {}, n = Object.keys(e).map((s) => [s.toLowerCase(), `${e[s]}`]).sort(([s], [i]) => s < i ? -1 : s > i ? 1 : 0);
  return re(JSON.stringify({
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
class ye {
  constructor(t = ((e) => (e = window.fetch) == null ? void 0 : e.bind(window))()) {
    d(this, "fetch");
    d(this, "pendingRequests", []);
    return this.fetch = t, (n, s) => {
      if (!de(s))
        return this.fetch(n, s).then(gt);
      const i = me(n, s), a = this.pendingRequests.findIndex((l) => i === l.hash);
      if (a >= 0)
        return this.pendingRequests[a].promise;
      const u = this.fetch(n, s).then(gt);
      return this.pendingRequests.push({ hash: i, promise: u }), u.then(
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
function dr(r = void 0) {
  return new ye(r);
}
const ge = {
  Date: Date.prototype.getTime,
  RegExp: Object.getOwnPropertyDescriptor(RegExp.prototype, "source").get,
  Map: Map.prototype.has,
  Set: Set.prototype.has
};
function et(r, t) {
  if (!(r instanceof t))
    return !1;
  try {
    return ge[t.name].call(r), !0;
  } catch {
    return !1;
  }
}
function pe(r) {
  if (et(r, Date))
    return new Date(r.getTime());
  if (et(r, RegExp)) {
    const t = new RegExp(r.source, r.flags);
    return t.lastIndex = r.lastIndex, t;
  }
  return et(r, Map) ? /* @__PURE__ */ new Map() : et(r, Set) ? /* @__PURE__ */ new Set() : null;
}
function be(r) {
  const t = pe(r);
  return t == null ? Object.create(Object.getPrototypeOf(r)) : Object.setPrototypeOf(t, Object.getPrototypeOf(r));
}
const W = (r, t = !0, e = []) => {
  if (typeof r != "object" || r == null)
    return r;
  const n = e.find((a) => a.orig === r);
  if (n != null)
    return n.cloned;
  let s = Object.assign(be(r), r);
  Array.isArray(r) && (s = Object.values(s)), e.push({ orig: r, cloned: s });
  const i = (a) => t ? W(a, t, e) : a;
  if (et(r, Map) && r.forEach((a, u) => s.set(i(u), i(a))), et(r, Set) && r.forEach((a) => s.add(i(a))), t)
    for (const a in s)
      typeof s[a] == "object" && s[a] != null && (s[a] = W(s[a], t, e));
  return "__clone" in s && typeof s.__clone == "function" && s.__clone(), s;
};
class Q {
  normalize() {
    throw Error("This method is meant to be overriden.");
  }
  async denormalize(t) {
    throw Error("This method is meant to be overriden.");
  }
}
class mr extends Q {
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
var $t = typeof globalThis < "u" ? globalThis : typeof window < "u" ? window : typeof global < "u" ? global : typeof self < "u" ? self : {};
function wt(r) {
  return r && r.__esModule && Object.prototype.hasOwnProperty.call(r, "default") ? r.default : r;
}
var At = { exports: {} };
(function(r, t) {
  (function(e, n) {
    r.exports = n();
  })($t, function() {
    var e = 1e3, n = 6e4, s = 36e5, i = "millisecond", a = "second", u = "minute", l = "hour", w = "day", T = "week", z = "month", O = "quarter", M = "year", $ = "date", h = "Invalid Date", S = /^(\d{4})[-/]?(\d{1,2})?[-/]?(\d{0,2})[Tt\s]*(\d{1,2})?:?(\d{1,2})?:?(\d{1,2})?[.:]?(\d+)?$/, A = /\[([^\]]+)]|YYYY|YY|M{1,4}|D{1,2}|d{1,4}|H{1,2}|h{1,2}|a|A|m{1,2}|s{1,2}|Z{1,2}|SSS/g, I = { name: "en", weekdays: "Sunday_Monday_Tuesday_Wednesday_Thursday_Friday_Saturday".split("_"), months: "January_February_March_April_May_June_July_August_September_October_November_December".split("_"), ordinal: function(y) {
      var f = ["th", "st", "nd", "rd"], o = y % 100;
      return "[" + y + (f[(o - 20) % 10] || f[o] || f[0]) + "]";
    } }, x = function(y, f, o) {
      var m = String(y);
      return !m || m.length >= f ? y : "" + Array(f + 1 - m.length).join(o) + y;
    }, H = { s: x, z: function(y) {
      var f = -y.utcOffset(), o = Math.abs(f), m = Math.floor(o / 60), c = o % 60;
      return (f <= 0 ? "+" : "-") + x(m, 2, "0") + ":" + x(c, 2, "0");
    }, m: function y(f, o) {
      if (f.date() < o.date())
        return -y(o, f);
      var m = 12 * (o.year() - f.year()) + (o.month() - f.month()), c = f.clone().add(m, z), g = o - c < 0, p = f.clone().add(m + (g ? -1 : 1), z);
      return +(-(m + (o - c) / (g ? c - p : p - c)) || 0);
    }, a: function(y) {
      return y < 0 ? Math.ceil(y) || 0 : Math.floor(y);
    }, p: function(y) {
      return { M: z, y: M, w: T, d: w, D: $, h: l, m: u, s: a, ms: i, Q: O }[y] || String(y || "").toLowerCase().replace(/s$/, "");
    }, u: function(y) {
      return y === void 0;
    } }, P = "en", U = {};
    U[P] = I;
    var V = "$isDayjsObject", q = function(y) {
      return y instanceof Z || !(!y || !y[V]);
    }, L = function y(f, o, m) {
      var c;
      if (!f)
        return P;
      if (typeof f == "string") {
        var g = f.toLowerCase();
        U[g] && (c = g), o && (U[g] = o, c = g);
        var p = f.split("-");
        if (!c && p.length > 1)
          return y(p[0]);
      } else {
        var D = f.name;
        U[D] = f, c = D;
      }
      return !m && c && (P = c), c || !m && P;
    }, E = function(y, f) {
      if (q(y))
        return y.clone();
      var o = typeof f == "object" ? f : {};
      return o.date = y, o.args = arguments, new Z(o);
    }, v = H;
    v.l = L, v.i = q, v.w = function(y, f) {
      return E(y, { locale: f.$L, utc: f.$u, x: f.$x, $offset: f.$offset });
    };
    var Z = function() {
      function y(o) {
        this.$L = L(o.locale, null, !0), this.parse(o), this.$x = this.$x || o.x || {}, this[V] = !0;
      }
      var f = y.prototype;
      return f.parse = function(o) {
        this.$d = function(m) {
          var c = m.date, g = m.utc;
          if (c === null)
            return /* @__PURE__ */ new Date(NaN);
          if (v.u(c))
            return /* @__PURE__ */ new Date();
          if (c instanceof Date)
            return new Date(c);
          if (typeof c == "string" && !/Z$/i.test(c)) {
            var p = c.match(S);
            if (p) {
              var D = p[2] - 1 || 0, j = (p[7] || "0").substring(0, 3);
              return g ? new Date(Date.UTC(p[1], D, p[3] || 1, p[4] || 0, p[5] || 0, p[6] || 0, j)) : new Date(p[1], D, p[3] || 1, p[4] || 0, p[5] || 0, p[6] || 0, j);
            }
          }
          return new Date(c);
        }(o), this.init();
      }, f.init = function() {
        var o = this.$d;
        this.$y = o.getFullYear(), this.$M = o.getMonth(), this.$D = o.getDate(), this.$W = o.getDay(), this.$H = o.getHours(), this.$m = o.getMinutes(), this.$s = o.getSeconds(), this.$ms = o.getMilliseconds();
      }, f.$utils = function() {
        return v;
      }, f.isValid = function() {
        return this.$d.toString() !== h;
      }, f.isSame = function(o, m) {
        var c = E(o);
        return this.startOf(m) <= c && c <= this.endOf(m);
      }, f.isAfter = function(o, m) {
        return E(o) < this.startOf(m);
      }, f.isBefore = function(o, m) {
        return this.endOf(m) < E(o);
      }, f.$g = function(o, m, c) {
        return v.u(o) ? this[m] : this.set(c, o);
      }, f.unix = function() {
        return Math.floor(this.valueOf() / 1e3);
      }, f.valueOf = function() {
        return this.$d.getTime();
      }, f.startOf = function(o, m) {
        var c = this, g = !!v.u(m) || m, p = v.p(o), D = function(X, N) {
          var J = v.w(c.$u ? Date.UTC(c.$y, N, X) : new Date(c.$y, N, X), c);
          return g ? J : J.endOf(w);
        }, j = function(X, N) {
          return v.w(c.toDate()[X].apply(c.toDate("s"), (g ? [0, 0, 0, 0] : [23, 59, 59, 999]).slice(N)), c);
        }, _ = this.$W, R = this.$M, k = this.$D, tt = "set" + (this.$u ? "UTC" : "");
        switch (p) {
          case M:
            return g ? D(1, 0) : D(31, 11);
          case z:
            return g ? D(1, R) : D(0, R + 1);
          case T:
            var G = this.$locale().weekStart || 0, nt = (_ < G ? _ + 7 : _) - G;
            return D(g ? k - nt : k + (6 - nt), R);
          case w:
          case $:
            return j(tt + "Hours", 0);
          case l:
            return j(tt + "Minutes", 1);
          case u:
            return j(tt + "Seconds", 2);
          case a:
            return j(tt + "Milliseconds", 3);
          default:
            return this.clone();
        }
      }, f.endOf = function(o) {
        return this.startOf(o, !1);
      }, f.$set = function(o, m) {
        var c, g = v.p(o), p = "set" + (this.$u ? "UTC" : ""), D = (c = {}, c[w] = p + "Date", c[$] = p + "Date", c[z] = p + "Month", c[M] = p + "FullYear", c[l] = p + "Hours", c[u] = p + "Minutes", c[a] = p + "Seconds", c[i] = p + "Milliseconds", c)[g], j = g === w ? this.$D + (m - this.$W) : m;
        if (g === z || g === M) {
          var _ = this.clone().set($, 1);
          _.$d[D](j), _.init(), this.$d = _.set($, Math.min(this.$D, _.daysInMonth())).$d;
        } else
          D && this.$d[D](j);
        return this.init(), this;
      }, f.set = function(o, m) {
        return this.clone().$set(o, m);
      }, f.get = function(o) {
        return this[v.p(o)]();
      }, f.add = function(o, m) {
        var c, g = this;
        o = Number(o);
        var p = v.p(m), D = function(R) {
          var k = E(g);
          return v.w(k.date(k.date() + Math.round(R * o)), g);
        };
        if (p === z)
          return this.set(z, this.$M + o);
        if (p === M)
          return this.set(M, this.$y + o);
        if (p === w)
          return D(1);
        if (p === T)
          return D(7);
        var j = (c = {}, c[u] = n, c[l] = s, c[a] = e, c)[p] || 1, _ = this.$d.getTime() + o * j;
        return v.w(_, this);
      }, f.subtract = function(o, m) {
        return this.add(-1 * o, m);
      }, f.format = function(o) {
        var m = this, c = this.$locale();
        if (!this.isValid())
          return c.invalidDate || h;
        var g = o || "YYYY-MM-DDTHH:mm:ssZ", p = v.z(this), D = this.$H, j = this.$m, _ = this.$M, R = c.weekdays, k = c.months, tt = c.meridiem, G = function(N, J, st, ct) {
          return N && (N[J] || N(m, g)) || st[J].slice(0, ct);
        }, nt = function(N) {
          return v.s(D % 12 || 12, N, "0");
        }, X = tt || function(N, J, st) {
          var ct = N < 12 ? "AM" : "PM";
          return st ? ct.toLowerCase() : ct;
        };
        return g.replace(A, function(N, J) {
          return J || function(st) {
            switch (st) {
              case "YY":
                return String(m.$y).slice(-2);
              case "YYYY":
                return v.s(m.$y, 4, "0");
              case "M":
                return _ + 1;
              case "MM":
                return v.s(_ + 1, 2, "0");
              case "MMM":
                return G(c.monthsShort, _, k, 3);
              case "MMMM":
                return G(k, _);
              case "D":
                return m.$D;
              case "DD":
                return v.s(m.$D, 2, "0");
              case "d":
                return String(m.$W);
              case "dd":
                return G(c.weekdaysMin, m.$W, R, 2);
              case "ddd":
                return G(c.weekdaysShort, m.$W, R, 3);
              case "dddd":
                return R[m.$W];
              case "H":
                return String(D);
              case "HH":
                return v.s(D, 2, "0");
              case "h":
                return nt(1);
              case "hh":
                return nt(2);
              case "a":
                return X(D, j, !0);
              case "A":
                return X(D, j, !1);
              case "m":
                return String(j);
              case "mm":
                return v.s(j, 2, "0");
              case "s":
                return String(m.$s);
              case "ss":
                return v.s(m.$s, 2, "0");
              case "SSS":
                return v.s(m.$ms, 3, "0");
              case "Z":
                return p;
            }
            return null;
          }(N) || p.replace(":", "");
        });
      }, f.utcOffset = function() {
        return 15 * -Math.round(this.$d.getTimezoneOffset() / 15);
      }, f.diff = function(o, m, c) {
        var g, p = this, D = v.p(m), j = E(o), _ = (j.utcOffset() - this.utcOffset()) * n, R = this - j, k = function() {
          return v.m(p, j);
        };
        switch (D) {
          case M:
            g = k() / 12;
            break;
          case z:
            g = k();
            break;
          case O:
            g = k() / 3;
            break;
          case T:
            g = (R - _) / 6048e5;
            break;
          case w:
            g = (R - _) / 864e5;
            break;
          case l:
            g = R / s;
            break;
          case u:
            g = R / n;
            break;
          case a:
            g = R / e;
            break;
          default:
            g = R;
        }
        return c ? g : v.a(g);
      }, f.daysInMonth = function() {
        return this.endOf(z).$D;
      }, f.$locale = function() {
        return U[this.$L];
      }, f.locale = function(o, m) {
        if (!o)
          return this.$L;
        var c = this.clone(), g = L(o, m, !0);
        return g && (c.$L = g), c;
      }, f.clone = function() {
        return v.w(this.$d, this);
      }, f.toDate = function() {
        return new Date(this.valueOf());
      }, f.toJSON = function() {
        return this.isValid() ? this.toISOString() : null;
      }, f.toISOString = function() {
        return this.$d.toISOString();
      }, f.toString = function() {
        return this.$d.toUTCString();
      }, y;
    }(), K = Z.prototype;
    return E.prototype = K, [["$ms", i], ["$s", a], ["$m", u], ["$H", l], ["$W", w], ["$M", z], ["$y", M], ["$D", $]].forEach(function(y) {
      K[y[1]] = function(f) {
        return this.$g(f, y[0], y[1]);
      };
    }), E.extend = function(y, f) {
      return y.$i || (y(f, Z, E), y.$i = !0), E;
    }, E.locale = L, E.isDayjs = q, E.unix = function(y) {
      return E(1e3 * y);
    }, E.en = U[P], E.Ls = U, E.p = {}, E;
  });
})(At);
var ve = At.exports;
const C = /* @__PURE__ */ wt(ve);
var Yt = { exports: {} };
(function(r, t) {
  (function(e, n) {
    r.exports = n();
  })($t, function() {
    var e = "minute", n = /[+-]\d\d(?::?\d\d)?/g, s = /([+-]|\d\d)/g;
    return function(i, a, u) {
      var l = a.prototype;
      u.utc = function(h) {
        var S = { date: h, utc: !0, args: arguments };
        return new a(S);
      }, l.utc = function(h) {
        var S = u(this.toDate(), { locale: this.$L, utc: !0 });
        return h ? S.add(this.utcOffset(), e) : S;
      }, l.local = function() {
        return u(this.toDate(), { locale: this.$L, utc: !1 });
      };
      var w = l.parse;
      l.parse = function(h) {
        h.utc && (this.$u = !0), this.$utils().u(h.$offset) || (this.$offset = h.$offset), w.call(this, h);
      };
      var T = l.init;
      l.init = function() {
        if (this.$u) {
          var h = this.$d;
          this.$y = h.getUTCFullYear(), this.$M = h.getUTCMonth(), this.$D = h.getUTCDate(), this.$W = h.getUTCDay(), this.$H = h.getUTCHours(), this.$m = h.getUTCMinutes(), this.$s = h.getUTCSeconds(), this.$ms = h.getUTCMilliseconds();
        } else
          T.call(this);
      };
      var z = l.utcOffset;
      l.utcOffset = function(h, S) {
        var A = this.$utils().u;
        if (A(h))
          return this.$u ? 0 : A(this.$offset) ? z.call(this) : this.$offset;
        if (typeof h == "string" && (h = function(P) {
          P === void 0 && (P = "");
          var U = P.match(n);
          if (!U)
            return null;
          var V = ("" + U[0]).match(s) || ["-", 0, 0], q = V[0], L = 60 * +V[1] + +V[2];
          return L === 0 ? 0 : q === "+" ? L : -L;
        }(h), h === null))
          return this;
        var I = Math.abs(h) <= 16 ? 60 * h : h;
        if (I === 0)
          return this.utc(S);
        var x = this.clone();
        if (S)
          return x.$offset = I, x.$u = !1, x;
        var H = this.$u ? this.toDate().getTimezoneOffset() : -1 * this.utcOffset();
        return (x = this.local().add(I + H, e)).$offset = I, x.$x.$localOffset = H, x;
      };
      var O = l.format;
      l.format = function(h) {
        var S = h || (this.$u ? "YYYY-MM-DDTHH:mm:ss[Z]" : "");
        return O.call(this, S);
      }, l.valueOf = function() {
        var h = this.$utils().u(this.$offset) ? 0 : this.$offset + (this.$x.$localOffset || this.$d.getTimezoneOffset());
        return this.$d.valueOf() - 6e4 * h;
      }, l.isUTC = function() {
        return !!this.$u;
      }, l.toISOString = function() {
        return this.toDate().toISOString();
      }, l.toString = function() {
        return this.toDate().toUTCString();
      };
      var M = l.toDate;
      l.toDate = function(h) {
        return h === "s" && this.$offset ? u(this.format("YYYY-MM-DD HH:mm:ss:SSS")).toDate() : M.call(this);
      };
      var $ = l.diff;
      l.diff = function(h, S, A) {
        if (h && this.$u === h.$u)
          return $.call(this, h, S, A);
        var I = this.local(), x = u(h).local();
        return $.call(I, x, S, A);
      };
    };
  });
})(Yt);
var $e = Yt.exports;
const Rt = /* @__PURE__ */ wt($e);
var Ut = { exports: {} };
(function(r, t) {
  (function(e, n) {
    r.exports = n();
  })($t, function() {
    var e = { year: 0, month: 1, day: 2, hour: 3, minute: 4, second: 5 }, n = {};
    return function(s, i, a) {
      var u, l = function(O, M, $) {
        $ === void 0 && ($ = {});
        var h = new Date(O), S = function(A, I) {
          I === void 0 && (I = {});
          var x = I.timeZoneName || "short", H = A + "|" + x, P = n[H];
          return P || (P = new Intl.DateTimeFormat("en-US", { hour12: !1, timeZone: A, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", timeZoneName: x }), n[H] = P), P;
        }(M, $);
        return S.formatToParts(h);
      }, w = function(O, M) {
        for (var $ = l(O, M), h = [], S = 0; S < $.length; S += 1) {
          var A = $[S], I = A.type, x = A.value, H = e[I];
          H >= 0 && (h[H] = parseInt(x, 10));
        }
        var P = h[3], U = P === 24 ? 0 : P, V = h[0] + "-" + h[1] + "-" + h[2] + " " + U + ":" + h[4] + ":" + h[5] + ":000", q = +O;
        return (a.utc(V).valueOf() - (q -= q % 1e3)) / 6e4;
      }, T = i.prototype;
      T.tz = function(O, M) {
        if (O === void 0 && (O = u), !this.isValid())
          return this;
        var $, h = this.utcOffset(), S = this.toDate(), A = S.toLocaleString("en-US", { timeZone: O }), I = w(+S, O);
        if (!Number(I))
          $ = this.utcOffset(0, M);
        else if ($ = a(A, { locale: this.$L }).$set("millisecond", this.$ms).utcOffset(I, !0), M) {
          var x = $.utcOffset();
          $ = $.add(h - x, "minute");
        }
        return $.$x.$timezone = O, $;
      }, T.offsetName = function(O) {
        var M = this.$x.$timezone || a.tz.guess(), $ = l(this.valueOf(), M, { timeZoneName: O }).find(function(h) {
          return h.type.toLowerCase() === "timezonename";
        });
        return $ && $.value;
      };
      var z = T.startOf;
      T.startOf = function(O, M) {
        if (!this.$x || !this.$x.$timezone)
          return z.call(this, O, M);
        var $ = a(this.format("YYYY-MM-DD HH:mm:ss:SSS"), { locale: this.$L });
        return z.call($, O, M).tz(this.$x.$timezone, !0);
      }, a.tz = function(O, M, $) {
        var h = $ && M, S = $ || M || u, A = w(+a(), S);
        if (typeof O != "string")
          return a(O).tz(S);
        var I = a.utc(O, h).valueOf();
        if (Number.isNaN(I)) {
          var x = a(NaN);
          return x.$x.$timezone = S, x;
        }
        var H = function(q, L, E) {
          var v = q - 60 * L * 1e3, Z = w(v, E);
          if (L === Z)
            return [v, L];
          var K = w(v -= 60 * (Z - L) * 1e3, E);
          return Z === K ? [v, Z] : [q - 60 * Math.min(Z, K) * 1e3, Math.max(Z, K)];
        }(I, A, S), P = H[0], U = H[1], V = a(P).utcOffset(U);
        return V.$x.$timezone = S, V;
      }, a.tz.guess = function() {
        return Intl.DateTimeFormat().resolvedOptions().timeZone;
      }, a.tz.setDefault = function(O) {
        u = O;
      };
    };
  });
})(Ut);
var we = Ut.exports;
const Nt = /* @__PURE__ */ wt(we);
C.extend(Rt);
C.extend(Nt);
class Se extends Q {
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
    return this.withTime ? (F(this.after) || (n = C.tz(this.after, e).hour(0).minute(0).second(0).tz("UTC").format(this.normalizedFormat)), F(this.before) || (s = C.tz(this.before, e).hour(0).minute(0).second(0).add(1, "day").subtract(1, "second").tz("UTC").format(this.normalizedFormat)), { after: n, before: s }) : (F(this.after) || (n = C.tz(this.after, e).format(this.normalizedFormat)), F(this.before) || (s = C.tz(this.before, e).format(this.normalizedFormat)), { after: n, before: s });
  }
  async denormalize(e) {
    this.constructor.ensureTimezoneIsSet();
    const n = this.useUserTimezone && this.withTime;
    this.after = null, this.before = null, F(e.after) || (this.after = n ? C.tz(e.after, "UTC").tz(this.constructor.userTimezone) : C.tz(e.after, "UTC"), this.after = this.after.hour(0).minute(0).second(0).format("YYYY-MM-DD")), F(e.before) || (this.before = n ? C.tz(e.before, "UTC").tz(this.constructor.userTimezone) : C.tz(e.before, "UTC"), this.before = this.before.hour(0).minute(0).second(0).add(1, "day").subtract(1, "second").format("YYYY-MM-DD"));
  }
  static ensureTimezoneIsSet() {
    this.constructor.userTimezone = this.constructor.userTimezone ?? (C.tz.guess() || "UTC");
  }
}
d(Se, "userTimezone");
C.extend(Rt);
C.extend(Nt);
class Te extends Q {
  constructor({ after: e = null, before: n = null } = {}) {
    super();
    d(this, "after");
    d(this, "before");
    this.after = e, this.before = n;
  }
  normalize() {
    this.constructor.ensureTimezoneIsSet();
    let e = null, n = null;
    return F(this.after) || (e = C.tz(this.after, this.constructor.userTimezone).tz("UTC").format("YYYY-MM-DD[T]HH:mm:ss[Z]")), F(this.before) || (n = C.tz(this.before, this.constructor.userTimezone).tz("UTC").format("YYYY-MM-DD[T]HH:mm:ss[Z]")), { after: e, before: n };
  }
  async denormalize(e) {
    this.constructor.ensureTimezoneIsSet(), this.after = null, this.before = null, F(e.after) || (this.after = C.tz(e.after, "UTC").tz(this.constructor.userTimezone).format("YYYY-MM-DD[T]HH:mm:ss[Z]")), F(e.before) || (this.before = C.tz(e.before, "UTC").tz(this.constructor.userTimezone).format("YYYY-MM-DD[T]HH:mm:ss[Z]"));
  }
  static ensureTimezoneIsSet() {
    this.constructor.userTimezone = this.constructor.userTimezone ?? (C.tz.guess() || "UTC");
  }
}
d(Te, "userTimezone");
function ze(r) {
  return r == null ? !0 : typeof r == "string" ? r.trim().length === 0 : typeof r == "function" || Array.isArray(r) ? r.length === 0 : r instanceof Object ? Object.keys(r).length === 0 : !1;
}
function pt(r) {
  if (!(r instanceof Object))
    return r;
  if (Array.isArray(r))
    return r.map(pt);
  const t = { ...r };
  return Object.keys(t).forEach((e) => {
    t[e] instanceof Object && (t[e] = pt(t[e])), ze(t[e]) && delete t[e];
  }), t;
}
function Oe(r) {
  if (typeof r != "object" || r == null)
    return !1;
  const t = Object.getPrototypeOf(r);
  return t == null || Object.prototype === t;
}
function De(r) {
  return Oe(r) && Object.values(r).every((t) => typeof t != "function");
}
function Mt(r) {
  const t = {};
  return Object.keys(r).forEach((e) => {
    const n = r[e];
    Array.isArray(n) ? t[e] = [...n] : De(n) ? t[e] = { ...n } : t[e] = n;
  }), t;
}
function Ht(r, t) {
  Object.defineProperty(r, "_initialStates", {
    value: t,
    writable: !0,
    configurable: !0,
    enumerable: !1
  });
}
class yr {
  constructor(t = {}) {
    d(this, "_filters", []);
    if (!(t instanceof Object))
      throw Error("A FilterCollection expects an object.");
    Ht(this, {}), Object.keys(t).forEach((e) => {
      if (!(t[e] instanceof Q))
        throw Error(`Filter ${e} doesn't extend the Filter class.`);
      this[e] = t[e], this._filters.push(e), this._initialStates[e] = Mt(t[e]);
    });
  }
  normalize() {
    const t = {};
    return this._filters.forEach((e) => {
      const n = this[e];
      t[e] = n.normalize();
    }), pt(t);
  }
  async denormalize(t) {
    var n;
    const e = [];
    for (const s of this._filters) {
      const i = this[s];
      i instanceof Q && (typeof t[s] < "u" ? e.push(i.denormalize(t[s])) : ((n = this._initialStates) == null ? void 0 : n[s]) != null && Object.assign(i, Mt(this._initialStates[s])));
    }
    return e.length > 0 && await Promise.all(e), this;
  }
}
async function gr(r = {}, t = {
  preserveQuery: !1,
  targetRoute: void 0
}) {
  if (typeof r != "function")
    throw Error("initialState should be provided as a function.");
  const e = ne(), n = se(), s = B(r());
  async function i(w) {
    Ht(b(s), r()._initialStates), Object.assign(b(s), await b(s).denormalize(w.query));
  }
  function a() {
    s.value = W(r());
  }
  function u(w = {}) {
    const T = {};
    return t.preserveQuery === !0 && Object.assign(T, e.query), Object.assign(T, b(s).normalize(), w);
  }
  async function l(w = {}) {
    const T = b(t.targetRoute) ?? e;
    await n.push(Object.assign({ ...T }, { query: u(w) }));
  }
  return ie((w) => i(w)), await i(e), {
    filters: s,
    buildQueryParams: u,
    submit: l,
    clear: a
  };
}
const pr = async ({ state: r = {}, methods: t = {}, name: e = "store" } = {}) => {
  r = rt(r);
  const n = [], s = {
    name: e,
    state: r,
    ...Object.keys(t).reduce(function(i, a) {
      const u = t[a];
      return i[a] = function() {
        return u(r, ...arguments);
      }, i;
    }, {}),
    async use(i) {
      return n.push(i), await i.install(this), this;
    },
    async reconciliate(i = !1) {
      const a = n.filter(({ reconciliate: u }) => typeof u == "function");
      if (i === !1)
        return Promise.all(a.map((u) => u.reconciliate(this)));
      for (const u of a)
        await u.reconciliate(this);
    }
  };
  return s.install = (i) => i.provide(e, { ...s, state: mt(r) }), s;
}, Lt = (r = "store") => Ct(r);
class Me {
  constructor(t) {
    Object.keys(t).forEach((e) => {
      this[e] = new St(t[e]);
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
class St {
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
    let e = new at(this.endpoint);
    return e = e.withPath(`${e.getPath()}/${t}`), e.toString();
  }
  withQuery(t) {
    const e = new at(this.endpoint), n = new ft(e).withParams(t);
    return new St(e.withQuery(n.toString()).toString());
  }
  paginated(t, e = !1) {
    t = b(t), e = b(e);
    const n = {
      pagination: t === !1 ? 0 : 1,
      partial: e === !1 ? void 0 : 1,
      itemsPerPage: void 0
    };
    return t !== !1 && (n.itemsPerPage = t), this.withQuery(n);
  }
  synchronize(t = window.location.href) {
    return this.withQuery(new ft(new at(t)).getParams());
  }
}
const br = (r, t) => Lt(t).state.endpoints[r];
function ot(r) {
  return r = b(r), r == null ? !1 : Object.keys(r).includes("@id") && r["@id"] != null;
}
function Y(r) {
  return r = b(r), r === null ? null : typeof r == "string" ? r : (Tt(r), r["@id"]);
}
function xe(r) {
  const t = Y(r);
  return t.substring(t.lastIndexOf("/") + 1);
}
function vr(r) {
  return r.map(Y);
}
function $r(r) {
  return r.map(xe);
}
function Tt(r, t = null) {
  if (typeof r != "object" || !("@id" in r))
    throw Error("Invalid item.");
  if (t !== null) {
    if (typeof t == "string" && t !== r["@type"])
      throw Error(`Expected item of type "${t}", got "${r["@type"]}".`);
    if (Array.isArray(t) && t.includes(r["@type"]) === !1)
      throw Error(`Expected item of any "${t.join("|")}", got "${r["@type"]}".`);
  }
}
function ut(r, t) {
  return Y(r) === Y(t);
}
function Ee(r, t) {
  if (r = b(r), r = Array.from(r).map(b), t = b(t), Array.isArray(t)) {
    const e = t;
    for (const n of e)
      if (Ee(r, n))
        return !0;
    return !1;
  }
  for (const e of r)
    if (ut(e, t))
      return !0;
  return !1;
}
function wr(r, t) {
  const e = r.findIndex((n) => ut(n, t));
  return e >= 0 && r.splice(e, 1), r;
}
function Sr(r, t) {
  const e = r.find((n) => ut(n, t));
  return typeof e > "u" ? null : e;
}
function Tr(r, t) {
  return r.findIndex((e) => ut(e, t));
}
function zr(r, t) {
  return r.filter((e) => e["@type"] === t);
}
function Or(r) {
  Object.assign(r, r.map((t) => Y(t)));
}
function Dr(r, t) {
  return r = b(r), Tt(r), Object.assign({ "@id": r["@id"], "@type": r["@type"] }, t);
}
class kt extends Error {
  constructor() {
    super(...arguments);
    d(this, "statusCode");
  }
  get title() {
    return this["hydra:title"];
  }
  get description() {
    return this["hydra:description"];
  }
}
class je {
  constructor() {
    d(this, "id");
    d(this, "propertyPath");
    d(this, "message");
    d(this, "code");
    this.id = ae();
  }
}
class Ie extends kt {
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
    this._violations = e.map((n) => Object.assign(new je(), n));
  }
  getPropertyPaths() {
    return [...new Set(this.violations.map(({ propertyPath: e }) => e))];
  }
  getViolations(e) {
    const n = Array.from(arguments);
    return n.length === 0 ? this.violations : F(n[0]) ? this.violations.filter((s) => F(s.propertyPath)) : this.violations.filter((s) => e === s.propertyPath);
  }
}
class Pe {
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
function _e(r) {
  if (typeof r != "object" || r == null)
    throw Error("Invalid object.");
  return Object.keys(r).forEach((t) => delete r[t]), r;
}
function xt(r) {
  return ot(r) ? Y(r) : r;
}
function Ce(r) {
  const t = W(r), e = Object.keys(t);
  for (const n of e) {
    const s = t[n];
    Array.isArray(s) ? t[n] = s.map((i) => xt(i)) : typeof s == "object" && s != null && (t[n] = xt(s));
  }
  return t;
}
function Et(r, t) {
  return r = _e(r), Object.assign(r, t);
}
function Mr(r) {
  const t = Lt(), e = B(b(r)), n = rt(W(b(r))), s = yt(() => !ot(b(n))), i = B(!1);
  let a;
  it(r) && Xt(r, () => a = void 0, { deep: !0, flush: "sync" });
  const u = yt(() => JSON.stringify(b(n)) !== JSON.stringify(b(e)));
  return { item: n, isUnsavedDraft: u, isCreationMode: s, isSubmitting: i, reset: (T) => Et(n, W(b(T ?? a ?? r))), submit: async (T) => {
    it(T) && (T = b(T));
    try {
      i.value = !0;
      const z = await t.upsertItem(Ce(T ?? n));
      return z === void 0 ? void 0 : (e.value = z, a = z, Et(n, W(z)), z);
    } finally {
      i.value = !1;
    }
  } };
}
function xr() {
  const r = B([]), t = (i) => {
    i = b(i), i.querySelectorAll("[name]").forEach(function(a) {
      a.setCustomValidity("");
    }), r.value = [];
  }, e = (i, a = !0) => {
    i = b(i);
    const u = i.checkValidity();
    return !u && a && i.reportValidity(), u;
  }, n = (i, a) => {
    t(i), Array.from(a).forEach((u) => s(i, u)), e(i);
  }, s = (i, { propertyPath: a, message: u }) => {
    i = b(i);
    const l = i.querySelector(`[name='${a}']`);
    l == null || l.setCustomValidity(u), l || r.value.push({ propertyPath: a, message: u });
  };
  return { resetValidity: t, bindViolations: n, unmappedViolations: r, validate: e };
}
let bt;
const Ae = 1, Ye = 2;
class Re {
  constructor(t, e) {
    d(this, "readyState", Ae);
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
    this.readyState = Ye;
  }
  triggerEvent(t) {
    this.onmessage(t);
  }
  triggerError(t) {
    this.onerror(t);
  }
}
const Ue = () => {
  var r, t, e;
  return typeof process < "u" && ((r = process == null ? void 0 : process.env) == null ? void 0 : r.NODE_ENV) === "test" || ((e = (t = import.meta) == null ? void 0 : t.env) == null ? void 0 : e.NODE_ENV) === "test";
};
Ue() ? bt = Re : bt = window.EventSource;
const Ne = bt, Er = (r, t) => {
  const e = new ke(r, t);
  return Object.assign(e, {
    install(n) {
      n.provide("mercure", e);
    }
  });
}, He = () => Ct("mercure"), Le = 3e4;
function jt(r, t) {
  return r.length === t.length && r.every((e) => t.includes(e));
}
function It(r) {
  return r.includes("*") ? ["*"] : r;
}
class ke {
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
    Object.assign(this, { hub: t, options: rt(e) }), this.lastEventId = B(), this.subscribedTopics = B([]), this.endpoint = yt(() => {
      const n = new URL(this.hub), s = b(this.subscribedTopics);
      return s.includes("*") ? n.searchParams.append("topic", "*") : s.forEach((i) => n.searchParams.append("topic", i)), b(this.lastEventId) && n.searchParams.append("Last-Event-ID", b(this.lastEventId)), n.toString();
    }), this.emitter = oe();
  }
  subscribe(t = ["*"], e = !0) {
    Array.isArray(t) || (t = [t]);
    const n = Array.from(b(this.subscribedTopics)), s = [.../* @__PURE__ */ new Set([...b(this.subscribedTopics), ...t])];
    this.subscribedTopics.value = s, !jt(n, s) && (this.connection ? this._updateConnectionTopics() : e && this.listen());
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
      const t = It(this._connectedTopics);
      jt(t, It(b(this.subscribedTopics))) || this.connect();
    });
  }
  addListener(t) {
    return this.emitter.on("message", t);
  }
  removeListener(t) {
    return this.emitter.off("message", t);
  }
  listen() {
    if (b(this.subscribedTopics).length === 0) {
      this.stop();
      return;
    }
    this.connection || this.connect();
  }
  connect() {
    this.stop();
    const t = new Ne(b(this.endpoint), this.options);
    this.connection = t, this._connectedTopics = Array.from(b(this.subscribedTopics)), this.connection.onopen = () => {
      t === this.connection && (this._failedReconnections = 0), this.emitter.emit("open", { endpoint: b(this.endpoint) });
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
      Math.max(Le, t)
    );
    return this._failedReconnections++, e;
  }
  _reconnect() {
    this._reconnectTimer = void 0, 0 < b(this.subscribedTopics).length && this.connect();
  }
  stop() {
    var t;
    clearTimeout(this._reconnectTimer), this._reconnectTimer = void 0, (t = this.connection) == null || t.close(), this.connection = void 0;
  }
}
const Ft = (r, t) => Object.assign(t, r), Vt = () => {
}, ht = /* @__PURE__ */ new WeakMap();
function qt(r) {
  if (!ht.has(r)) {
    let e;
    try {
      e = { data: JSON.parse(r.data) };
    } catch (n) {
      e = { error: n };
    }
    ht.set(r, e);
  }
  const t = ht.get(r);
  if ("error" in t)
    throw t.error;
  return t.data;
}
function Fe(r, t, e = ["*"], n = Ft, s = Vt) {
  Array.isArray(e) || (e = [e]);
  const i = (a) => {
    try {
      const u = qt(a);
      if (!ot(u))
        return;
      if (Object.keys(u).length === 1) {
        s(Y(u));
        return;
      }
      let l = b(t);
      Array.isArray(l) || (l = [l]);
      for (const w of l)
        ut(Y(u), w) && n(W(u), b(w));
    } catch (u) {
      console.debug(u);
    }
  };
  return r.addListener(i), r.subscribe(e), i;
}
const Ve = (r, t, e) => {
  Array.isArray(t) || (t = [t]);
  const n = (s) => {
    let i;
    try {
      i = qt(s);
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
        if (typeof ue(a).fromUri(Y(i)) < "u") {
          e(W(i));
          break;
        }
    } catch (a) {
      console.error(a);
    }
  };
  return r.addListener(n), r.subscribe(t), n;
}, jr = (r, { removeListenersOnUnmount: t = !0 } = {}) => {
  r = r ?? He();
  const e = [];
  return t && Kt(() => {
    for (const s of e)
      r.removeListener(s);
  }), {
    synchronize: (s, i = ["*"], a = Ft, u = Vt) => {
      const l = Fe(r, s, i, a, u);
      return e.push(l), l;
    },
    on(s, i) {
      const a = Ve(r, s, i);
      return e.push(a), a;
    }
  };
}, qe = {
  "hydra:Collection": Pe,
  "hydra:Error": kt,
  ConstraintViolationList: Ie
};
class Pt {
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
const Zt = (r, t) => t in r && Object.prototype.hasOwnProperty.call(r, t), dt = (r, t) => Zt(r, t) ? r[t] : null, _t = (r, t, e) => new Promise((n, s) => {
  const i = te(), a = B();
  let u = 0, l = !1;
  i.run(() => ee(async () => {
    const w = ++u, T = r();
    if (!t(T))
      try {
        const z = await e(T);
        if (w !== u)
          return;
        a.value = z, l || (l = !0, n(a));
      } catch (z) {
        w === u && !l && (l = !0, i.stop(), s(z));
      }
  }));
}), Ze = function(r) {
  throw r;
};
class Ir {
  constructor(t, e = {}) {
    d(this, "api");
    d(this, "endpoints");
    d(this, "classmap");
    this.api = t;
    const { endpoints: n, classmap: s } = e;
    this.endpoints = new Me(n ?? {}), this.classmap = { ...qe, ...s }, this.errorHandler = e.errorHandler ?? Ze;
  }
  factory(t, e) {
    for (const n in this.classmap)
      if (n === (t["@type"] ?? t)) {
        const s = this.classmap[n];
        return t instanceof s ? t : (t = Object.assign(new s(), t), e && Object.assign(t, { statusCode: e }), rt(t));
      }
    return t;
  }
  storeItem({ state: t }, e) {
    const n = Y(e);
    return Zt(t.items, n) ? Object.assign(t.items[n], e) : t.items[n] = B(e), t.items[n];
  }
  removeItem({ state: t }, e) {
    const n = Y(e);
    delete t.items[n];
  }
  async clearItems({ state: t }) {
    t.items = rt(new Pt());
  }
  async handle(t, { errorHandler: e = this.errorHandler } = {}) {
    var n, s, i, a;
    try {
      const { data: u } = await t();
      return this.factory(u);
    } catch (u) {
      typeof ((n = u.response) == null ? void 0 : n.data) == "object" && ((s = u.response) == null ? void 0 : s.data) != null && (u = this.factory(u.response.data, (i = u.response) == null ? void 0 : i.status)), u.statusCode = u.statusCode ?? ((a = u.response) == null ? void 0 : a.status), e(u);
    }
  }
  async fetchItem({ state: t }, e, n) {
    let s = new at(Y(e));
    n != null && n.groups && (s = s.withQuery(`${new ft(s.getQuery()).withParam("groups", n.groups)}`));
    let i = await this.handle(() => this.api.get(`${s}`, n), n);
    return i === void 0 ? void 0 : (i = this.factory(i), (n == null ? void 0 : n.store) ?? !0 ? this.storeItem({ state: t }, i) : i);
  }
  async getItem({ state: t }, e, n) {
    if (e === null)
      return null;
    const s = Y(e), i = dt(t.items, s);
    return i ?? await this.fetchItem({ state: t }, s, n);
  }
  async fetchCollection({ state: t }, e, n) {
    let s = new at(`${e}`);
    n != null && n.groups && (s = s.withQuery(`${new ft(s.getQuery()).withParam("groups", n.groups)}`));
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
    return Tt(e), e = await this.handle(() => this.api.put(Y(e), e, n), n), e === void 0 ? void 0 : (n == null ? void 0 : n.store) ?? !0 ? this.storeItem({ state: t }, e) : e;
  }
  async upsertItem({ state: t }, e, n) {
    return ot(e) ? this.updateItem({ state: t }, e, n) : this.createItem({ state: t }, e, n);
  }
  async deleteItem({ state: t }, e, n) {
    const s = Y(e);
    await this.handle(() => this.api.delete(s, n), n), e = dt(t.items, s), e !== null && this.removeItem({ state: t }, e);
  }
  async getRelation({ state: t }, e, n = {}) {
    if (e === null)
      return null;
    if (typeof e == "function")
      return _t(e, (i) => i === void 0, (i) => this.getRelation({ state: t }, i, n));
    const s = (n.useExisting ?? !0) !== !1;
    if (s && (typeof b(e) == "string" || ot(e))) {
      const i = dt(t.items, Y(e));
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
    return typeof e == "function" ? _t(e, (s) => s == null, (s) => this.getRelations({ state: t }, s, n)) : Promise.all(e.map((s) => this.getRelation({ state: t }, s, n)));
  }
  async install(t) {
    t.state.items = rt(new Pt()), t.state.endpoints = mt(this.endpoints), t.state.classmap = mt(this.classmap), t.storeItem = (e) => this.storeItem(t, e), t.removeItem = (e) => this.removeItem(t, e), t.clearItems = () => this.clearItems(t), t.getItem = (e, n) => this.getItem(t, e, n), t.fetchItem = (e, n) => this.fetchItem(t, e, n), t.fetchCollection = (e, n) => this.fetchCollection(t, e, n), t.createItem = (e, n) => this.createItem(t, e, n), t.updateItem = (e, n) => this.updateItem(t, e, n), t.upsertItem = (e, n) => this.upsertItem(t, e, n), t.deleteItem = (e, n) => this.deleteItem(t, e, n), t.getRelation = (e, n) => this.getRelation(t, e, n), t.getRelations = (e, n) => this.getRelations(t, e, n), t.endpoint = (e) => t.state.endpoints[e], t.getItemsByType = (e) => t.state.items.filter((n) => e === n["@type"]), t.factory = (e, n) => (n = n ?? e, typeof e == "string" && (n["@type"] = e), this.factory(n));
  }
}
function Qt(r) {
  if (typeof r == "string")
    return r;
  try {
    return Y(r);
  } catch {
    return null;
  }
}
function Qe(r) {
  return r.map((t) => Qt(t));
}
async function Wt(r, t) {
  try {
    return await t.getItem(r);
  } catch {
    return null;
  }
}
async function We(r, t) {
  return Promise.all(r.map((e) => Wt(e, t)));
}
class Pr extends Q {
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
    return this.multiple || this.items.length > 1 ? Qe(this.items) : Qt(this.item);
  }
  async denormalize(e) {
    if (Array.isArray(e)) {
      this.items = await We(e, this.store);
      return;
    }
    this.items = [await Wt(e, this.store)];
  }
}
const Je = {
  asc: "desc",
  desc: "asc"
};
class _r extends Q {
  constructor(e = {}) {
    super();
    d(this, "order");
    this.order = e;
  }
  revert() {
    const e = {};
    for (const n in this.order) {
      const s = this.order[n];
      e[n] = Je[s] ?? s;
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
class Cr extends Q {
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
class Ar extends Q {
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
class Yr extends Q {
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
function Rr({ itemsPerPage: r, currentPage: t, totalItems: e }) {
  return e == null ? new Xe({ itemsPerPage: r, currentPage: t }) : new Ge({ itemsPerPage: r, currentPage: t, totalItems: e });
}
function Be(r) {
  return Array.from({ length: r }, (t, e) => e + 1);
}
class zt {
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
    return this._pages === void 0 && (this._pages = Be(this.lastPage)), this._pages;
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
    return new Ke(this, t, e);
  }
}
class Ge extends zt {
  constructor({ itemsPerPage: t, currentPage: e, totalItems: n }) {
    super({ itemsPerPage: t, currentPage: e }), this.totalItems = parseInt(n), this.lastPage = Math.max(1, Math.ceil(this.totalItems / Math.max(1, this.itemsPerPage))), this.nextPage = Math.min(this.lastPage, this.currentPage + 1);
  }
}
class Xe extends zt {
  constructor({ itemsPerPage: t, currentPage: e, totalItems: n }) {
    super({ itemsPerPage: t, currentPage: e, totalItems: n }), this.nextPage = this.lastPage = this.currentPage + 1;
  }
}
class Ke extends zt {
  constructor(t, e, n = !1) {
    super(t), Object.assign(this, t);
    const s = [];
    n && s.push(1);
    for (let i = 1; i <= this.lastPage; i++)
      i === this.currentPage && s.push(i), i < this.currentPage && i >= this.currentPage - e && s.push(i), i > this.currentPage && i <= this.currentPage + e && s.push(i);
    n && s.push(this.lastPage), this._pages = [...new Set(s)];
  }
}
class tr {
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
function Ur({ fields: r, preload: t } = {}) {
  return Object.assign(new tr(), { fields: r }, { preload: t }).headers;
}
export {
  fe as AbortError,
  hr as ApiClient,
  mr as ArrayFilter,
  Ie as ConstraintViolationList,
  Se as DateRangeFilter,
  Te as DatetimeRangeFilter,
  Re as FakeEventSource,
  yr as FilterCollection,
  ce as HttpError,
  Pe as HydraCollection,
  St as HydraEndpoint,
  Me as HydraEndpoints,
  kt as HydraError,
  Ir as HydraPlugin,
  Pr as ItemFilter,
  ke as Mercure,
  _r as OrderFilter,
  Cr as RangeFilter,
  Ar as TextFilter,
  Yr as TruthyFilter,
  je as Violation,
  ut as areSameIris,
  Tt as checkValidItem,
  W as clone,
  Ee as containsIri,
  Er as createMercure,
  Rr as createPager,
  pr as createStore,
  xe as getId,
  $r as getIds,
  Y as getIri,
  vr as getIris,
  Sr as getItemByIri,
  Tr as getItemIndexByIri,
  zr as getItemsByType,
  ot as hasIri,
  Fe as mercureSync,
  Or as normalizeIris,
  Ce as normalizeItemRelations,
  Ve as on,
  Dr as partialItem,
  br as useEndpoint,
  gr as useFilters,
  xr as useFormValidation,
  Mr as useItemForm,
  He as useMercure,
  jr as useMercureSync,
  Lt as useStore,
  Ur as vulcain,
  dr as withoutDuplicates,
  wr as withoutIri
};

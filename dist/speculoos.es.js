var qt = Object.defineProperty;
var Zt = (r, t, e) => t in r ? qt(r, t, { enumerable: !0, configurable: !0, writable: !0, value: e }) : r[t] = e;
var m = (r, t, e) => (Zt(r, typeof t != "symbol" ? t + "" : t, e), e);
import { whenever as Jt } from "@vueuse/core";
import { unref as b, isRef as it, ref as W, reactive as rt, readonly as dt, inject as Et, computed as mt, watch as Qt, onUnmounted as Wt, effectScope as Bt, watchEffect as Gt } from "vue";
import Ot from "clone-deep";
import Kt from "md5";
import F from "is-empty";
import { useRoute as Xt, useRouter as te, onBeforeRouteUpdate as ee } from "vue-router";
import { URI as at, QueryString as ft } from "psr7-js";
import { v4 as re } from "uuid";
import ne from "mitt";
import se from "uri-templates";
class ie extends Error {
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
class ae extends Error {
  constructor(t) {
    super(), this.name = "AbortError", this.reason = t;
  }
}
const bt = (r) => {
  if (!(r instanceof Headers))
    return r;
  const t = {};
  for (let e of r.keys())
    t[e] = r.get(e);
  return t;
}, Tt = (...r) => {
  const t = {};
  for (const e of r) {
    const n = bt(e) ?? {};
    for (const s of Object.keys(n)) {
      for (const i of Object.keys(t))
        i.toLowerCase() === s.toLowerCase() && delete t[i];
      t[s] = n[s];
    }
  }
  return t;
}, oe = {
  Accept: "application/ld+json, application/json"
}, ue = async (r) => {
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
}, lt = /* @__PURE__ */ new WeakMap(), yt = (r) => (lt.has(r) || lt.set(r, ue(r)), lt.get(r));
class ur {
  constructor({ baseUri: t = "", options: e = {}, fetcher: n } = {}) {
    m(this, "baseUri");
    m(this, "options");
    m(this, "fetch");
    var s;
    this.baseUri = t, this.options = e, n = n ?? ((s = window.fetch) == null ? void 0 : s.bind(window)), this.fetch = async (i, a) => n(i, a).then(yt);
  }
  resolve(t) {
    return new URL(t, this.baseUri).toString();
  }
  mergeOptions(t) {
    let e = { ...this.options };
    Object.keys(e).includes("headers") && (e.headers = bt(e.headers));
    for (let n of arguments) {
      let s = { ...n };
      Object.keys(s).includes("headers") && (s.headers = Tt(e.headers, s.headers)), e = { ...Ot(e), ...Ot(s) };
    }
    return e;
  }
  async request(t, e, n) {
    e = `${b(e)}`, n = this.mergeOptions({ method: t }, n), Object.keys(n).includes("headers") && (n.headers = new Headers(Tt(oe, n.headers)));
    let s = () => {
    };
    try {
      if (it(n == null ? void 0 : n.isLoading) && (n.isLoading.value = !0), it(n == null ? void 0 : n.aborted)) {
        const i = new AbortController(), { signal: a } = i;
        n.signal = a, s = Jt(n.aborted, () => i.abort(), { immediate: !0 });
      }
      try {
        const i = await this.fetch(e, n);
        return ie.guard(i);
      } catch (i) {
        throw i.name === "AbortError" ? new ae(i.reason) : i;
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
const ce = (r) => (r == null ? void 0 : r.signal) == null && ((r == null ? void 0 : r.body) == null || typeof r.body == "string"), fe = (r, t) => {
  const e = bt(t == null ? void 0 : t.headers) ?? {}, n = Object.keys(e).map((s) => [s.toLowerCase(), `${e[s]}`]).sort(([s], [i]) => s < i ? -1 : s > i ? 1 : 0);
  return Kt(JSON.stringify({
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
class le {
  constructor(t = ((e) => (e = window.fetch) == null ? void 0 : e.bind(window))()) {
    m(this, "fetch");
    m(this, "pendingRequests", []);
    return this.fetch = t, (n, s) => {
      if (!ce(s))
        return this.fetch(n, s).then(yt);
      const i = fe(n, s), a = this.pendingRequests.findIndex((l) => i === l.hash);
      if (a >= 0)
        return this.pendingRequests[a].promise;
      const u = this.fetch(n, s).then(yt);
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
function cr(r = void 0) {
  return new le(r);
}
const he = {
  Date: Date.prototype.getTime,
  RegExp: Object.getOwnPropertyDescriptor(RegExp.prototype, "source").get,
  Map: Map.prototype.has,
  Set: Set.prototype.has
};
function et(r, t) {
  if (!(r instanceof t))
    return !1;
  try {
    return he[t.name].call(r), !0;
  } catch {
    return !1;
  }
}
function de(r) {
  if (et(r, Date))
    return new Date(r.getTime());
  if (et(r, RegExp)) {
    const t = new RegExp(r.source, r.flags);
    return t.lastIndex = r.lastIndex, t;
  }
  return et(r, Map) ? /* @__PURE__ */ new Map() : et(r, Set) ? /* @__PURE__ */ new Set() : null;
}
function me(r) {
  const t = de(r);
  return t == null ? Object.create(Object.getPrototypeOf(r)) : Object.setPrototypeOf(t, Object.getPrototypeOf(r));
}
const K = (r, t = !0, e = []) => {
  if (typeof r != "object" || r == null)
    return r;
  const n = e.find((a) => a.orig === r);
  if (n != null)
    return n.cloned;
  let s = Object.assign(me(r), r);
  Array.isArray(r) && (s = Object.values(s)), e.push({ orig: r, cloned: s });
  const i = (a) => t ? K(a, t, e) : a;
  if (et(r, Map) && r.forEach((a, u) => s.set(i(u), i(a))), et(r, Set) && r.forEach((a) => s.add(i(a))), t)
    for (const a in s)
      typeof s[a] == "object" && s[a] != null && (s[a] = K(s[a], t, e));
  return "__clone" in s && typeof s.__clone == "function" && s.__clone(), s;
};
class J {
  normalize() {
    throw Error("This method is meant to be overriden.");
  }
  async denormalize(t) {
    throw Error("This method is meant to be overriden.");
  }
}
class fr extends J {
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
var vt = typeof globalThis < "u" ? globalThis : typeof window < "u" ? window : typeof global < "u" ? global : typeof self < "u" ? self : {};
function $t(r) {
  return r && r.__esModule && Object.prototype.hasOwnProperty.call(r, "default") ? r.default : r;
}
var Pt = { exports: {} };
(function(r, t) {
  (function(e, n) {
    r.exports = n();
  })(vt, function() {
    var e = 1e3, n = 6e4, s = 36e5, i = "millisecond", a = "second", u = "minute", l = "hour", S = "day", z = "week", O = "month", T = "quarter", x = "year", $ = "date", h = "Invalid Date", w = /^(\d{4})[-/]?(\d{1,2})?[-/]?(\d{0,2})[Tt\s]*(\d{1,2})?:?(\d{1,2})?:?(\d{1,2})?[.:]?(\d+)?$/, Y = /\[([^\]]+)]|YYYY|YY|M{1,4}|D{1,2}|d{1,4}|H{1,2}|h{1,2}|a|A|m{1,2}|s{1,2}|Z{1,2}|SSS/g, E = { name: "en", weekdays: "Sunday_Monday_Tuesday_Wednesday_Thursday_Friday_Saturday".split("_"), months: "January_February_March_April_May_June_July_August_September_October_November_December".split("_"), ordinal: function(y) {
      var f = ["th", "st", "nd", "rd"], o = y % 100;
      return "[" + y + (f[(o - 20) % 10] || f[o] || f[0]) + "]";
    } }, M = function(y, f, o) {
      var d = String(y);
      return !d || d.length >= f ? y : "" + Array(f + 1 - d.length).join(o) + y;
    }, H = { s: M, z: function(y) {
      var f = -y.utcOffset(), o = Math.abs(f), d = Math.floor(o / 60), c = o % 60;
      return (f <= 0 ? "+" : "-") + M(d, 2, "0") + ":" + M(c, 2, "0");
    }, m: function y(f, o) {
      if (f.date() < o.date())
        return -y(o, f);
      var d = 12 * (o.year() - f.year()) + (o.month() - f.month()), c = f.clone().add(d, O), g = o - c < 0, p = f.clone().add(d + (g ? -1 : 1), O);
      return +(-(d + (o - c) / (g ? c - p : p - c)) || 0);
    }, a: function(y) {
      return y < 0 ? Math.ceil(y) || 0 : Math.floor(y);
    }, p: function(y) {
      return { M: O, y: x, w: z, d: S, D: $, h: l, m: u, s: a, ms: i, Q: T }[y] || String(y || "").toLowerCase().replace(/s$/, "");
    }, u: function(y) {
      return y === void 0;
    } }, P = "en", R = {};
    R[P] = E;
    var V = "$isDayjsObject", q = function(y) {
      return y instanceof Z || !(!y || !y[V]);
    }, N = function y(f, o, d) {
      var c;
      if (!f)
        return P;
      if (typeof f == "string") {
        var g = f.toLowerCase();
        R[g] && (c = g), o && (R[g] = o, c = g);
        var p = f.split("-");
        if (!c && p.length > 1)
          return y(p[0]);
      } else {
        var D = f.name;
        R[D] = f, c = D;
      }
      return !d && c && (P = c), c || !d && P;
    }, j = function(y, f) {
      if (q(y))
        return y.clone();
      var o = typeof f == "object" ? f : {};
      return o.date = y, o.args = arguments, new Z(o);
    }, v = H;
    v.l = N, v.i = q, v.w = function(y, f) {
      return j(y, { locale: f.$L, utc: f.$u, x: f.$x, $offset: f.$offset });
    };
    var Z = function() {
      function y(o) {
        this.$L = N(o.locale, null, !0), this.parse(o), this.$x = this.$x || o.x || {}, this[V] = !0;
      }
      var f = y.prototype;
      return f.parse = function(o) {
        this.$d = function(d) {
          var c = d.date, g = d.utc;
          if (c === null)
            return /* @__PURE__ */ new Date(NaN);
          if (v.u(c))
            return /* @__PURE__ */ new Date();
          if (c instanceof Date)
            return new Date(c);
          if (typeof c == "string" && !/Z$/i.test(c)) {
            var p = c.match(w);
            if (p) {
              var D = p[2] - 1 || 0, I = (p[7] || "0").substring(0, 3);
              return g ? new Date(Date.UTC(p[1], D, p[3] || 1, p[4] || 0, p[5] || 0, p[6] || 0, I)) : new Date(p[1], D, p[3] || 1, p[4] || 0, p[5] || 0, p[6] || 0, I);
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
      }, f.isSame = function(o, d) {
        var c = j(o);
        return this.startOf(d) <= c && c <= this.endOf(d);
      }, f.isAfter = function(o, d) {
        return j(o) < this.startOf(d);
      }, f.isBefore = function(o, d) {
        return this.endOf(d) < j(o);
      }, f.$g = function(o, d, c) {
        return v.u(o) ? this[d] : this.set(c, o);
      }, f.unix = function() {
        return Math.floor(this.valueOf() / 1e3);
      }, f.valueOf = function() {
        return this.$d.getTime();
      }, f.startOf = function(o, d) {
        var c = this, g = !!v.u(d) || d, p = v.p(o), D = function(G, L) {
          var Q = v.w(c.$u ? Date.UTC(c.$y, L, G) : new Date(c.$y, L, G), c);
          return g ? Q : Q.endOf(S);
        }, I = function(G, L) {
          return v.w(c.toDate()[G].apply(c.toDate("s"), (g ? [0, 0, 0, 0] : [23, 59, 59, 999]).slice(L)), c);
        }, C = this.$W, U = this.$M, k = this.$D, tt = "set" + (this.$u ? "UTC" : "");
        switch (p) {
          case x:
            return g ? D(1, 0) : D(31, 11);
          case O:
            return g ? D(1, U) : D(0, U + 1);
          case z:
            var B = this.$locale().weekStart || 0, nt = (C < B ? C + 7 : C) - B;
            return D(g ? k - nt : k + (6 - nt), U);
          case S:
          case $:
            return I(tt + "Hours", 0);
          case l:
            return I(tt + "Minutes", 1);
          case u:
            return I(tt + "Seconds", 2);
          case a:
            return I(tt + "Milliseconds", 3);
          default:
            return this.clone();
        }
      }, f.endOf = function(o) {
        return this.startOf(o, !1);
      }, f.$set = function(o, d) {
        var c, g = v.p(o), p = "set" + (this.$u ? "UTC" : ""), D = (c = {}, c[S] = p + "Date", c[$] = p + "Date", c[O] = p + "Month", c[x] = p + "FullYear", c[l] = p + "Hours", c[u] = p + "Minutes", c[a] = p + "Seconds", c[i] = p + "Milliseconds", c)[g], I = g === S ? this.$D + (d - this.$W) : d;
        if (g === O || g === x) {
          var C = this.clone().set($, 1);
          C.$d[D](I), C.init(), this.$d = C.set($, Math.min(this.$D, C.daysInMonth())).$d;
        } else
          D && this.$d[D](I);
        return this.init(), this;
      }, f.set = function(o, d) {
        return this.clone().$set(o, d);
      }, f.get = function(o) {
        return this[v.p(o)]();
      }, f.add = function(o, d) {
        var c, g = this;
        o = Number(o);
        var p = v.p(d), D = function(U) {
          var k = j(g);
          return v.w(k.date(k.date() + Math.round(U * o)), g);
        };
        if (p === O)
          return this.set(O, this.$M + o);
        if (p === x)
          return this.set(x, this.$y + o);
        if (p === S)
          return D(1);
        if (p === z)
          return D(7);
        var I = (c = {}, c[u] = n, c[l] = s, c[a] = e, c)[p] || 1, C = this.$d.getTime() + o * I;
        return v.w(C, this);
      }, f.subtract = function(o, d) {
        return this.add(-1 * o, d);
      }, f.format = function(o) {
        var d = this, c = this.$locale();
        if (!this.isValid())
          return c.invalidDate || h;
        var g = o || "YYYY-MM-DDTHH:mm:ssZ", p = v.z(this), D = this.$H, I = this.$m, C = this.$M, U = c.weekdays, k = c.months, tt = c.meridiem, B = function(L, Q, st, ct) {
          return L && (L[Q] || L(d, g)) || st[Q].slice(0, ct);
        }, nt = function(L) {
          return v.s(D % 12 || 12, L, "0");
        }, G = tt || function(L, Q, st) {
          var ct = L < 12 ? "AM" : "PM";
          return st ? ct.toLowerCase() : ct;
        };
        return g.replace(Y, function(L, Q) {
          return Q || function(st) {
            switch (st) {
              case "YY":
                return String(d.$y).slice(-2);
              case "YYYY":
                return v.s(d.$y, 4, "0");
              case "M":
                return C + 1;
              case "MM":
                return v.s(C + 1, 2, "0");
              case "MMM":
                return B(c.monthsShort, C, k, 3);
              case "MMMM":
                return B(k, C);
              case "D":
                return d.$D;
              case "DD":
                return v.s(d.$D, 2, "0");
              case "d":
                return String(d.$W);
              case "dd":
                return B(c.weekdaysMin, d.$W, U, 2);
              case "ddd":
                return B(c.weekdaysShort, d.$W, U, 3);
              case "dddd":
                return U[d.$W];
              case "H":
                return String(D);
              case "HH":
                return v.s(D, 2, "0");
              case "h":
                return nt(1);
              case "hh":
                return nt(2);
              case "a":
                return G(D, I, !0);
              case "A":
                return G(D, I, !1);
              case "m":
                return String(I);
              case "mm":
                return v.s(I, 2, "0");
              case "s":
                return String(d.$s);
              case "ss":
                return v.s(d.$s, 2, "0");
              case "SSS":
                return v.s(d.$ms, 3, "0");
              case "Z":
                return p;
            }
            return null;
          }(L) || p.replace(":", "");
        });
      }, f.utcOffset = function() {
        return 15 * -Math.round(this.$d.getTimezoneOffset() / 15);
      }, f.diff = function(o, d, c) {
        var g, p = this, D = v.p(d), I = j(o), C = (I.utcOffset() - this.utcOffset()) * n, U = this - I, k = function() {
          return v.m(p, I);
        };
        switch (D) {
          case x:
            g = k() / 12;
            break;
          case O:
            g = k();
            break;
          case T:
            g = k() / 3;
            break;
          case z:
            g = (U - C) / 6048e5;
            break;
          case S:
            g = (U - C) / 864e5;
            break;
          case l:
            g = U / s;
            break;
          case u:
            g = U / n;
            break;
          case a:
            g = U / e;
            break;
          default:
            g = U;
        }
        return c ? g : v.a(g);
      }, f.daysInMonth = function() {
        return this.endOf(O).$D;
      }, f.$locale = function() {
        return R[this.$L];
      }, f.locale = function(o, d) {
        if (!o)
          return this.$L;
        var c = this.clone(), g = N(o, d, !0);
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
    }(), X = Z.prototype;
    return j.prototype = X, [["$ms", i], ["$s", a], ["$m", u], ["$H", l], ["$W", S], ["$M", O], ["$y", x], ["$D", $]].forEach(function(y) {
      X[y[1]] = function(f) {
        return this.$g(f, y[0], y[1]);
      };
    }), j.extend = function(y, f) {
      return y.$i || (y(f, Z, j), y.$i = !0), j;
    }, j.locale = N, j.isDayjs = q, j.unix = function(y) {
      return j(1e3 * y);
    }, j.en = R[P], j.Ls = R, j.p = {}, j;
  });
})(Pt);
var ye = Pt.exports;
const A = /* @__PURE__ */ $t(ye);
var Ct = { exports: {} };
(function(r, t) {
  (function(e, n) {
    r.exports = n();
  })(vt, function() {
    var e = "minute", n = /[+-]\d\d(?::?\d\d)?/g, s = /([+-]|\d\d)/g;
    return function(i, a, u) {
      var l = a.prototype;
      u.utc = function(h) {
        var w = { date: h, utc: !0, args: arguments };
        return new a(w);
      }, l.utc = function(h) {
        var w = u(this.toDate(), { locale: this.$L, utc: !0 });
        return h ? w.add(this.utcOffset(), e) : w;
      }, l.local = function() {
        return u(this.toDate(), { locale: this.$L, utc: !1 });
      };
      var S = l.parse;
      l.parse = function(h) {
        h.utc && (this.$u = !0), this.$utils().u(h.$offset) || (this.$offset = h.$offset), S.call(this, h);
      };
      var z = l.init;
      l.init = function() {
        if (this.$u) {
          var h = this.$d;
          this.$y = h.getUTCFullYear(), this.$M = h.getUTCMonth(), this.$D = h.getUTCDate(), this.$W = h.getUTCDay(), this.$H = h.getUTCHours(), this.$m = h.getUTCMinutes(), this.$s = h.getUTCSeconds(), this.$ms = h.getUTCMilliseconds();
        } else
          z.call(this);
      };
      var O = l.utcOffset;
      l.utcOffset = function(h, w) {
        var Y = this.$utils().u;
        if (Y(h))
          return this.$u ? 0 : Y(this.$offset) ? O.call(this) : this.$offset;
        if (typeof h == "string" && (h = function(P) {
          P === void 0 && (P = "");
          var R = P.match(n);
          if (!R)
            return null;
          var V = ("" + R[0]).match(s) || ["-", 0, 0], q = V[0], N = 60 * +V[1] + +V[2];
          return N === 0 ? 0 : q === "+" ? N : -N;
        }(h), h === null))
          return this;
        var E = Math.abs(h) <= 16 ? 60 * h : h;
        if (E === 0)
          return this.utc(w);
        var M = this.clone();
        if (w)
          return M.$offset = E, M.$u = !1, M;
        var H = this.$u ? this.toDate().getTimezoneOffset() : -1 * this.utcOffset();
        return (M = this.local().add(E + H, e)).$offset = E, M.$x.$localOffset = H, M;
      };
      var T = l.format;
      l.format = function(h) {
        var w = h || (this.$u ? "YYYY-MM-DDTHH:mm:ss[Z]" : "");
        return T.call(this, w);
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
      var x = l.toDate;
      l.toDate = function(h) {
        return h === "s" && this.$offset ? u(this.format("YYYY-MM-DD HH:mm:ss:SSS")).toDate() : x.call(this);
      };
      var $ = l.diff;
      l.diff = function(h, w, Y) {
        if (h && this.$u === h.$u)
          return $.call(this, h, w, Y);
        var E = this.local(), M = u(h).local();
        return $.call(E, M, w, Y);
      };
    };
  });
})(Ct);
var ge = Ct.exports;
const At = /* @__PURE__ */ $t(ge);
var Yt = { exports: {} };
(function(r, t) {
  (function(e, n) {
    r.exports = n();
  })(vt, function() {
    var e = { year: 0, month: 1, day: 2, hour: 3, minute: 4, second: 5 }, n = {};
    return function(s, i, a) {
      var u, l = function(T, x, $) {
        $ === void 0 && ($ = {});
        var h = new Date(T), w = function(Y, E) {
          E === void 0 && (E = {});
          var M = E.timeZoneName || "short", H = Y + "|" + M, P = n[H];
          return P || (P = new Intl.DateTimeFormat("en-US", { hour12: !1, timeZone: Y, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", timeZoneName: M }), n[H] = P), P;
        }(x, $);
        return w.formatToParts(h);
      }, S = function(T, x) {
        for (var $ = l(T, x), h = [], w = 0; w < $.length; w += 1) {
          var Y = $[w], E = Y.type, M = Y.value, H = e[E];
          H >= 0 && (h[H] = parseInt(M, 10));
        }
        var P = h[3], R = P === 24 ? 0 : P, V = h[0] + "-" + h[1] + "-" + h[2] + " " + R + ":" + h[4] + ":" + h[5] + ":000", q = +T;
        return (a.utc(V).valueOf() - (q -= q % 1e3)) / 6e4;
      }, z = i.prototype;
      z.tz = function(T, x) {
        if (T === void 0 && (T = u), !this.isValid())
          return this;
        var $, h = this.utcOffset(), w = this.toDate(), Y = w.toLocaleString("en-US", { timeZone: T }), E = S(+w, T);
        if (!Number(E))
          $ = this.utcOffset(0, x);
        else if ($ = a(Y, { locale: this.$L }).$set("millisecond", this.$ms).utcOffset(E, !0), x) {
          var M = $.utcOffset();
          $ = $.add(h - M, "minute");
        }
        return $.$x.$timezone = T, $;
      }, z.offsetName = function(T) {
        var x = this.$x.$timezone || a.tz.guess(), $ = l(this.valueOf(), x, { timeZoneName: T }).find(function(h) {
          return h.type.toLowerCase() === "timezonename";
        });
        return $ && $.value;
      };
      var O = z.startOf;
      z.startOf = function(T, x) {
        if (!this.$x || !this.$x.$timezone)
          return O.call(this, T, x);
        var $ = a(this.format("YYYY-MM-DD HH:mm:ss:SSS"), { locale: this.$L });
        return O.call($, T, x).tz(this.$x.$timezone, !0);
      }, a.tz = function(T, x, $) {
        var h = $ && x, w = $ || x || u, Y = S(+a(), w);
        if (typeof T != "string")
          return a(T).tz(w);
        var E = a.utc(T, h).valueOf();
        if (Number.isNaN(E)) {
          var M = a(NaN);
          return M.$x.$timezone = w, M;
        }
        var H = function(q, N, j) {
          var v = q - 60 * N * 1e3, Z = S(v, j);
          if (N === Z)
            return [v, N];
          var X = S(v -= 60 * (Z - N) * 1e3, j);
          return Z === X ? [v, Z] : [q - 60 * Math.min(Z, X) * 1e3, Math.max(Z, X)];
        }(E, Y, w), P = H[0], R = H[1], V = a(P).utcOffset(R);
        return V.$x.$timezone = w, V;
      }, a.tz.guess = function() {
        return Intl.DateTimeFormat().resolvedOptions().timeZone;
      }, a.tz.setDefault = function(T) {
        u = T;
      };
    };
  });
})(Yt);
var pe = Yt.exports;
const _t = /* @__PURE__ */ $t(pe);
A.extend(At);
A.extend(_t);
class be extends J {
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
    return this.withTime ? (F(this.after) || (n = A.tz(this.after, e).hour(0).minute(0).second(0).tz("UTC").format(this.normalizedFormat)), F(this.before) || (s = A.tz(this.before, e).hour(0).minute(0).second(0).add(1, "day").subtract(1, "second").tz("UTC").format(this.normalizedFormat)), { after: n, before: s }) : (F(this.after) || (n = A.tz(this.after, e).format(this.normalizedFormat)), F(this.before) || (s = A.tz(this.before, e).format(this.normalizedFormat)), { after: n, before: s });
  }
  async denormalize(e) {
    this.constructor.ensureTimezoneIsSet();
    const n = this.useUserTimezone && this.withTime;
    this.after = null, this.before = null, F(e.after) || (this.after = n ? A.tz(e.after, "UTC").tz(this.constructor.userTimezone) : A.tz(e.after, "UTC"), this.after = this.after.hour(0).minute(0).second(0).format("YYYY-MM-DD")), F(e.before) || (this.before = n ? A.tz(e.before, "UTC").tz(this.constructor.userTimezone) : A.tz(e.before, "UTC"), this.before = this.before.hour(0).minute(0).second(0).add(1, "day").subtract(1, "second").format("YYYY-MM-DD"));
  }
  static ensureTimezoneIsSet() {
    this.constructor.userTimezone = this.constructor.userTimezone ?? (A.tz.guess() || "UTC");
  }
}
m(be, "userTimezone");
A.extend(At);
A.extend(_t);
class ve extends J {
  constructor({ after: e = null, before: n = null } = {}) {
    super();
    m(this, "after");
    m(this, "before");
    this.after = e, this.before = n;
  }
  normalize() {
    this.constructor.ensureTimezoneIsSet();
    let e = null, n = null;
    return F(this.after) || (e = A.tz(this.after, this.constructor.userTimezone).tz("UTC").format("YYYY-MM-DD[T]HH:mm:ss[Z]")), F(this.before) || (n = A.tz(this.before, this.constructor.userTimezone).tz("UTC").format("YYYY-MM-DD[T]HH:mm:ss[Z]")), { after: e, before: n };
  }
  async denormalize(e) {
    this.constructor.ensureTimezoneIsSet(), this.after = null, this.before = null, F(e.after) || (this.after = A.tz(e.after, "UTC").tz(this.constructor.userTimezone).format("YYYY-MM-DD[T]HH:mm:ss[Z]")), F(e.before) || (this.before = A.tz(e.before, "UTC").tz(this.constructor.userTimezone).format("YYYY-MM-DD[T]HH:mm:ss[Z]"));
  }
  static ensureTimezoneIsSet() {
    this.constructor.userTimezone = this.constructor.userTimezone ?? (A.tz.guess() || "UTC");
  }
}
m(ve, "userTimezone");
function $e(r) {
  return r == null ? !0 : typeof r == "string" ? r.trim().length === 0 : typeof r == "function" || Array.isArray(r) ? r.length === 0 : r instanceof Object ? Object.keys(r).length === 0 : !1;
}
function gt(r) {
  if (!(r instanceof Object))
    return r;
  if (Array.isArray(r))
    return r.map(gt);
  const t = { ...r };
  return Object.keys(t).forEach((e) => {
    t[e] instanceof Object && (t[e] = gt(t[e])), $e(t[e]) && delete t[e];
  }), t;
}
function we(r) {
  if (typeof r != "object" || r == null)
    return !1;
  const t = Object.getPrototypeOf(r);
  return t == null || Object.prototype === t;
}
function Se(r) {
  return we(r) && Object.values(r).every((t) => typeof t != "function");
}
function Dt(r) {
  const t = {};
  return Object.keys(r).forEach((e) => {
    const n = r[e];
    Array.isArray(n) ? t[e] = [...n] : Se(n) ? t[e] = { ...n } : t[e] = n;
  }), t;
}
function Ut(r, t) {
  Object.defineProperty(r, "_initialStates", {
    value: t,
    writable: !0,
    configurable: !0,
    enumerable: !1
  });
}
class lr {
  constructor(t = {}) {
    m(this, "_filters", []);
    if (!(t instanceof Object))
      throw Error("A FilterCollection expects an object.");
    Ut(this, {}), Object.keys(t).forEach((e) => {
      if (!(t[e] instanceof J))
        throw Error(`Filter ${e} doesn't extend the Filter class.`);
      this[e] = t[e], this._filters.push(e), this._initialStates[e] = Dt(t[e]);
    });
  }
  normalize() {
    const t = {};
    return this._filters.forEach((e) => {
      const n = this[e];
      t[e] = n.normalize();
    }), gt(t);
  }
  async denormalize(t) {
    var n;
    const e = [];
    for (const s of this._filters) {
      const i = this[s];
      i instanceof J && (typeof t[s] < "u" ? e.push(i.denormalize(t[s])) : ((n = this._initialStates) == null ? void 0 : n[s]) != null && Object.assign(i, Dt(this._initialStates[s])));
    }
    return e.length > 0 && await Promise.all(e), this;
  }
}
async function hr(r = {}, t = {
  preserveQuery: !1,
  targetRoute: void 0
}) {
  if (typeof r != "function")
    throw Error("initialState should be provided as a function.");
  const e = Xt(), n = te(), s = W(r());
  async function i(S) {
    Ut(b(s), r()._initialStates), Object.assign(b(s), await b(s).denormalize(S.query));
  }
  function a() {
    s.value = K(r());
  }
  function u(S = {}) {
    const z = {};
    return t.preserveQuery === !0 && Object.assign(z, e.query), Object.assign(z, b(s).normalize(), S);
  }
  async function l(S = {}) {
    const z = b(t.targetRoute) ?? e;
    await n.push(Object.assign({ ...z }, { query: u(S) }));
  }
  return ee((S) => i(S)), await i(e), {
    filters: s,
    buildQueryParams: u,
    submit: l,
    clear: a
  };
}
const dr = async ({ state: r = {}, methods: t = {}, name: e = "store" } = {}) => {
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
  return s.install = (i) => i.provide(e, { ...s, state: dt(r) }), s;
}, Rt = (r = "store") => Et(r);
class ze {
  constructor(t) {
    Object.keys(t).forEach((e) => {
      this[e] = new wt(t[e]);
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
class wt {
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
    let e = new at(this.endpoint);
    return e = e.withPath(`${e.getPath()}/${t}`), e.toString();
  }
  withQuery(t) {
    const e = new at(this.endpoint), n = new ft(e).withParams(t);
    return new wt(e.withQuery(n.toString()).toString());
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
const mr = (r, t) => Rt(t).state.endpoints[r];
function ot(r) {
  return r = b(r), r == null ? !1 : Object.keys(r).includes("@id") && r["@id"] != null;
}
function _(r) {
  return r = b(r), r === null ? null : typeof r == "string" ? r : (St(r), r["@id"]);
}
function Oe(r) {
  const t = _(r);
  return t.substring(t.lastIndexOf("/") + 1);
}
function yr(r) {
  return r.map(_);
}
function gr(r) {
  return r.map(Oe);
}
function St(r, t = null) {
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
  return _(r) === _(t);
}
function Te(r, t) {
  if (r = b(r), r = Array.from(r).map(b), t = b(t), Array.isArray(t)) {
    const e = t;
    for (const n of e)
      if (Te(r, n))
        return !0;
    return !1;
  }
  for (const e of r)
    if (ut(e, t))
      return !0;
  return !1;
}
function pr(r, t) {
  const e = r.findIndex((n) => ut(n, t));
  return e >= 0 && r.splice(e, 1), r;
}
function br(r, t) {
  const e = r.find((n) => ut(n, t));
  return typeof e > "u" ? null : e;
}
function vr(r, t) {
  return r.findIndex((e) => ut(e, t));
}
function $r(r, t) {
  return r.filter((e) => e["@type"] === t);
}
function wr(r) {
  Object.assign(r, r.map((t) => _(t)));
}
function Sr(r, t) {
  return r = b(r), St(r), Object.assign({ "@id": r["@id"], "@type": r["@type"] }, t);
}
class Lt extends Error {
  constructor() {
    super(...arguments);
    m(this, "statusCode");
  }
  get title() {
    return this["hydra:title"];
  }
  get description() {
    return this["hydra:description"];
  }
}
class De {
  constructor() {
    m(this, "id");
    m(this, "propertyPath");
    m(this, "message");
    m(this, "code");
    this.id = re();
  }
}
class xe extends Lt {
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
    this._violations = e.map((n) => Object.assign(new De(), n));
  }
  getPropertyPaths() {
    return [...new Set(this.violations.map(({ propertyPath: e }) => e))];
  }
  getViolations(e) {
    const n = Array.from(arguments);
    return n.length === 0 ? this.violations : F(n[0]) ? this.violations.filter((s) => F(s.propertyPath)) : this.violations.filter((s) => e === s.propertyPath);
  }
}
class Me {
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
function je(r) {
  if (typeof r != "object" || r == null)
    throw Error("Invalid object.");
  return Object.keys(r).forEach((t) => delete r[t]), r;
}
function xt(r) {
  return ot(r) ? _(r) : r;
}
function Ie(r) {
  const t = K(r), e = Object.keys(t);
  for (const n of e) {
    const s = t[n];
    Array.isArray(s) ? t[n] = s.map((i) => xt(i)) : typeof s == "object" && s != null && (t[n] = xt(s));
  }
  return t;
}
function Mt(r, t) {
  return r = je(r), Object.assign(r, t);
}
function zr(r) {
  const t = Rt(), e = W(b(r)), n = rt(K(b(r))), s = mt(() => !ot(b(n))), i = W(!1);
  let a;
  it(r) && Qt(r, () => a = void 0, { deep: !0, flush: "sync" });
  const u = mt(() => JSON.stringify(b(n)) !== JSON.stringify(b(e)));
  return { item: n, isUnsavedDraft: u, isCreationMode: s, isSubmitting: i, reset: (z) => Mt(n, K(b(z ?? a ?? r))), submit: async (z) => {
    it(z) && (z = b(z));
    try {
      i.value = !0;
      const O = await t.upsertItem(Ie(z ?? n));
      return O === void 0 ? void 0 : (e.value = O, a = O, Mt(n, K(O)), O);
    } finally {
      i.value = !1;
    }
  } };
}
function Or() {
  const r = W([]), t = (i) => {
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
let pt;
const Ee = 1, Pe = 2;
class Ce {
  constructor(t, e) {
    m(this, "readyState", Ee);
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
    this.readyState = Pe;
  }
  triggerEvent(t) {
    this.onmessage(t);
  }
  triggerError(t) {
    this.onerror(t);
  }
}
const Ae = () => {
  var r, t, e;
  return typeof process < "u" && ((r = process == null ? void 0 : process.env) == null ? void 0 : r.NODE_ENV) === "test" || ((e = (t = import.meta) == null ? void 0 : t.env) == null ? void 0 : e.NODE_ENV) === "test";
};
Ae() ? pt = Ce : pt = window.EventSource;
const Ye = pt, Tr = (r, t) => {
  const e = new Re(r, t);
  return Object.assign(e, {
    install(n) {
      n.provide("mercure", e);
    }
  });
}, _e = () => Et("mercure");
function Ue(r, t) {
  return r.length === t.length && r.every((e) => t.includes(e));
}
class Re {
  constructor(t, e = {}) {
    m(this, "hub");
    m(this, "options");
    m(this, "connection");
    m(this, "subscribedTopics");
    m(this, "endpoint");
    m(this, "emitter");
    m(this, "lastEventId");
    Object.assign(this, { hub: t, options: rt(e) }), this.lastEventId = W(), this.subscribedTopics = W([]), this.endpoint = mt(() => {
      const n = new URL(this.hub), s = b(this.subscribedTopics);
      return s.includes("*") ? n.searchParams.append("topic", "*") : s.forEach((i) => n.searchParams.append("topic", i)), b(this.lastEventId) && n.searchParams.append("Last-Event-ID", b(this.lastEventId)), n.toString();
    }), this.emitter = ne();
  }
  subscribe(t = ["*"], e = !0) {
    Array.isArray(t) || (t = [t]);
    const n = Array.from(b(this.subscribedTopics)), s = [.../* @__PURE__ */ new Set([...b(this.subscribedTopics), ...t])];
    this.subscribedTopics.value = s, e && !Ue(n, s) && this.listen();
  }
  unsubscribe(t) {
    Array.isArray(t) || (t = [t]), this.subscribedTopics.value = this.subscribedTopics.value.filter((e) => !t.includes(e)), this.connection && this.listen();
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
    this.stop(), this.connection = new Ye(b(this.endpoint), this.options), this.connection.onopen = () => this.emitter.emit("open", { endpoint: b(this.endpoint) }), this.connection.onmessage = (t) => (this.lastEventId.value = t.lastEventId, this.emitter.emit("message", t)), this.connection.onerror = (t) => {
      this.emitter.emit("error", t), typeof this.options.reconnectInterval == "number" && (this.stop(), setTimeout(() => this.connect(), this.options.reconnectInterval));
    };
  }
  stop() {
    var t;
    (t = this.connection) == null || t.close(), this.connection = void 0;
  }
}
const Ht = (r, t) => Object.assign(t, r), Nt = () => {
};
function Le(r, t, e = ["*"], n = Ht, s = Nt) {
  Array.isArray(t) || (t = [t]), Array.isArray(e) || (e = [e]);
  const i = (a) => {
    try {
      const u = JSON.parse(a.data);
      if (!ot(u))
        return;
      if (Object.keys(u).length === 1) {
        s(_(u));
        return;
      }
      for (const l of t)
        ut(_(u), l) && n(u, b(l));
    } catch (u) {
      console.debug(u);
    }
  };
  return r.addListener(i), r.subscribe(e), i;
}
const He = (r, t, e) => {
  Array.isArray(t) || (t = [t]);
  const n = (s) => {
    let i;
    try {
      i = JSON.parse(s.data);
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
        if (typeof se(a).fromUri(_(i)) < "u") {
          e(i);
          break;
        }
    } catch (a) {
      console.error(a);
    }
  };
  return r.addListener(n), r.subscribe(t), n;
}, Dr = (r, t = { removeListenersOnUnmount: !0 }) => {
  r = r ?? _e();
  const e = [];
  return t.removeListenersOnUnmount && Wt(() => {
    for (const s of e)
      r.removeListener(s);
  }), {
    synchronize: (s, i = ["*"], a = Ht, u = Nt) => {
      const l = Le(r, s, i, a, u);
      return e.push(l), l;
    },
    on(s, i) {
      const a = He(r, s, i);
      return e.push(a), a;
    }
  };
}, Ne = {
  "hydra:Collection": Me,
  "hydra:Error": Lt,
  ConstraintViolationList: xe
};
class jt {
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
const kt = (r, t) => t in r && Object.prototype.hasOwnProperty.call(r, t), ht = (r, t) => kt(r, t) ? r[t] : null, It = (r, t, e) => new Promise((n, s) => {
  const i = Bt(), a = W();
  let u = 0, l = !1;
  i.run(() => Gt(async () => {
    const S = ++u, z = r();
    if (!t(z))
      try {
        const O = await e(z);
        if (S !== u)
          return;
        a.value = O, l || (l = !0, n(a));
      } catch (O) {
        S === u && !l && (l = !0, i.stop(), s(O));
      }
  }));
}), ke = function(r) {
  throw r;
};
class xr {
  constructor(t, e = {}) {
    m(this, "api");
    m(this, "endpoints");
    m(this, "classmap");
    this.api = t;
    const { endpoints: n, classmap: s } = e;
    this.endpoints = new ze(n ?? {}), this.classmap = { ...Ne, ...s }, this.errorHandler = e.errorHandler ?? ke;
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
    const n = _(e);
    return kt(t.items, n) ? Object.assign(t.items[n], e) : t.items[n] = W(e), t.items[n];
  }
  removeItem({ state: t }, e) {
    const n = _(e);
    delete t.items[n];
  }
  async clearItems({ state: t }) {
    t.items = rt(new jt());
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
    let s = new at(_(e));
    n != null && n.groups && (s = s.withQuery(`${new ft(s.getQuery()).withParam("groups", n.groups)}`));
    let i = await this.handle(() => this.api.get(`${s}`, n), n);
    return i === void 0 ? void 0 : (i = this.factory(i), (n == null ? void 0 : n.store) ?? !0 ? this.storeItem({ state: t }, i) : i);
  }
  async getItem({ state: t }, e, n) {
    if (e === null)
      return null;
    const s = _(e), i = ht(t.items, s);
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
    return St(e), e = await this.handle(() => this.api.put(_(e), e, n), n), e === void 0 ? void 0 : (n == null ? void 0 : n.store) ?? !0 ? this.storeItem({ state: t }, e) : e;
  }
  async upsertItem({ state: t }, e, n) {
    return ot(e) ? this.updateItem({ state: t }, e, n) : this.createItem({ state: t }, e, n);
  }
  async deleteItem({ state: t }, e, n) {
    const s = _(e);
    await this.handle(() => this.api.delete(s, n), n), e = ht(t.items, s), e !== null && this.removeItem({ state: t }, e);
  }
  async getRelation({ state: t }, e, n = {}) {
    if (e === null)
      return null;
    if (typeof e == "function")
      return It(e, (i) => i === void 0, (i) => this.getRelation({ state: t }, i, n));
    const s = (n.useExisting ?? !0) !== !1;
    if (s && (typeof b(e) == "string" || ot(e))) {
      const i = ht(t.items, _(e));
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
    return typeof e == "function" ? It(e, (s) => s == null, (s) => this.getRelations({ state: t }, s, n)) : Promise.all(e.map((s) => this.getRelation({ state: t }, s, n)));
  }
  async install(t) {
    t.state.items = rt(new jt()), t.state.endpoints = dt(this.endpoints), t.state.classmap = dt(this.classmap), t.storeItem = (e) => this.storeItem(t, e), t.removeItem = (e) => this.removeItem(t, e), t.clearItems = () => this.clearItems(t), t.getItem = (e, n) => this.getItem(t, e, n), t.fetchItem = (e, n) => this.fetchItem(t, e, n), t.fetchCollection = (e, n) => this.fetchCollection(t, e, n), t.createItem = (e, n) => this.createItem(t, e, n), t.updateItem = (e, n) => this.updateItem(t, e, n), t.upsertItem = (e, n) => this.upsertItem(t, e, n), t.deleteItem = (e, n) => this.deleteItem(t, e, n), t.getRelation = (e, n) => this.getRelation(t, e, n), t.getRelations = (e, n) => this.getRelations(t, e, n), t.endpoint = (e) => t.state.endpoints[e], t.getItemsByType = (e) => t.state.items.filter((n) => e === n["@type"]), t.factory = (e, n) => (n = n ?? e, typeof e == "string" && (n["@type"] = e), this.factory(n));
  }
}
function Ft(r) {
  if (typeof r == "string")
    return r;
  try {
    return _(r);
  } catch {
    return null;
  }
}
function Fe(r) {
  return r.map((t) => Ft(t));
}
async function Vt(r, t) {
  try {
    return await t.getItem(r);
  } catch {
    return null;
  }
}
async function Ve(r, t) {
  return Promise.all(r.map((e) => Vt(e, t)));
}
class Mr extends J {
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
    return this.multiple || this.items.length > 1 ? Fe(this.items) : Ft(this.item);
  }
  async denormalize(e) {
    if (Array.isArray(e)) {
      this.items = await Ve(e, this.store);
      return;
    }
    this.items = [await Vt(e, this.store)];
  }
}
const qe = {
  asc: "desc",
  desc: "asc"
};
class jr extends J {
  constructor(e = {}) {
    super();
    m(this, "order");
    this.order = e;
  }
  revert() {
    const e = {};
    for (const n in this.order) {
      const s = this.order[n];
      e[n] = qe[s] ?? s;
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
class Ir extends J {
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
class Er extends J {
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
class Pr extends J {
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
function Cr({ itemsPerPage: r, currentPage: t, totalItems: e }) {
  return e == null ? new Qe({ itemsPerPage: r, currentPage: t }) : new Je({ itemsPerPage: r, currentPage: t, totalItems: e });
}
function Ze(r) {
  return Array.from({ length: r }, (t, e) => e + 1);
}
class zt {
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
    return this._pages === void 0 && (this._pages = Ze(this.lastPage)), this._pages;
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
    return new We(this, t, e);
  }
}
class Je extends zt {
  constructor({ itemsPerPage: t, currentPage: e, totalItems: n }) {
    super({ itemsPerPage: t, currentPage: e }), this.totalItems = parseInt(n), this.lastPage = Math.max(1, Math.ceil(this.totalItems / Math.max(1, this.itemsPerPage))), this.nextPage = Math.min(this.lastPage, this.currentPage + 1);
  }
}
class Qe extends zt {
  constructor({ itemsPerPage: t, currentPage: e, totalItems: n }) {
    super({ itemsPerPage: t, currentPage: e, totalItems: n }), this.nextPage = this.lastPage = this.currentPage + 1;
  }
}
class We extends zt {
  constructor(t, e, n = !1) {
    super(t), Object.assign(this, t);
    const s = [];
    n && s.push(1);
    for (let i = 1; i <= this.lastPage; i++)
      i === this.currentPage && s.push(i), i < this.currentPage && i >= this.currentPage - e && s.push(i), i > this.currentPage && i <= this.currentPage + e && s.push(i);
    n && s.push(this.lastPage), this._pages = [...new Set(s)];
  }
}
class Be {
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
function Ar({ fields: r, preload: t } = {}) {
  return Object.assign(new Be(), { fields: r }, { preload: t }).headers;
}
export {
  ae as AbortError,
  ur as ApiClient,
  fr as ArrayFilter,
  xe as ConstraintViolationList,
  be as DateRangeFilter,
  ve as DatetimeRangeFilter,
  Ce as FakeEventSource,
  lr as FilterCollection,
  ie as HttpError,
  Me as HydraCollection,
  wt as HydraEndpoint,
  ze as HydraEndpoints,
  Lt as HydraError,
  xr as HydraPlugin,
  Mr as ItemFilter,
  Re as Mercure,
  jr as OrderFilter,
  Ir as RangeFilter,
  Er as TextFilter,
  Pr as TruthyFilter,
  De as Violation,
  ut as areSameIris,
  St as checkValidItem,
  K as clone,
  Te as containsIri,
  Tr as createMercure,
  Cr as createPager,
  dr as createStore,
  Oe as getId,
  gr as getIds,
  _ as getIri,
  yr as getIris,
  br as getItemByIri,
  vr as getItemIndexByIri,
  $r as getItemsByType,
  ot as hasIri,
  Le as mercureSync,
  wr as normalizeIris,
  Ie as normalizeItemRelations,
  He as on,
  Sr as partialItem,
  mr as useEndpoint,
  hr as useFilters,
  Or as useFormValidation,
  zr as useItemForm,
  _e as useMercure,
  Dr as useMercureSync,
  Rt as useStore,
  Ar as vulcain,
  cr as withoutDuplicates,
  pr as withoutIri
};

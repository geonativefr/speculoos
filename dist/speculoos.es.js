var Vt = Object.defineProperty;
var qt = (r, t, e) => t in r ? Vt(r, t, { enumerable: !0, configurable: !0, writable: !0, value: e }) : r[t] = e;
var d = (r, t, e) => (qt(r, typeof t != "symbol" ? t + "" : t, e), e);
import { whenever as Ft } from "@vueuse/core";
import { unref as v, isRef as ut, ref as W, reactive as et, readonly as ht, inject as jt, computed as dt, onUnmounted as Zt, effectScope as Jt, watchEffect as Qt } from "vue";
import zt from "clone-deep";
import Wt from "md5";
import Z from "is-empty";
import { useRoute as Bt, useRouter as Gt, onBeforeRouteUpdate as Kt } from "vue-router";
import { URI as st, QueryString as ct } from "psr7-js";
import { v4 as Xt } from "uuid";
import te from "mitt";
import ee from "uri-templates";
class re extends Error {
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
class ne extends Error {
  constructor(t) {
    super(), this.name = "AbortError", this.reason = t;
  }
}
const pt = (r) => {
  if (!(r instanceof Headers))
    return r;
  const t = {};
  for (let e of r.keys())
    t[e] = r.get(e);
  return t;
}, Tt = (...r) => {
  const t = {};
  for (const e of r) {
    const n = pt(e) ?? {};
    for (const s of Object.keys(n)) {
      for (const i of Object.keys(t))
        i.toLowerCase() === s.toLowerCase() && delete t[i];
      t[s] = n[s];
    }
  }
  return t;
}, se = {
  Accept: "application/ld+json, application/json"
}, ie = async (r) => {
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
}, ft = /* @__PURE__ */ new WeakMap(), mt = (r) => (ft.has(r) || ft.set(r, ie(r)), ft.get(r));
class nr {
  constructor({ baseUri: t = "", options: e = {}, fetcher: n } = {}) {
    d(this, "baseUri");
    d(this, "options");
    d(this, "fetch");
    var s;
    this.baseUri = t, this.options = e, n = n ?? ((s = window.fetch) == null ? void 0 : s.bind(window)), this.fetch = async (i, a) => n(i, a).then(mt);
  }
  resolve(t) {
    return new URL(t, this.baseUri).toString();
  }
  mergeOptions(t) {
    let e = { ...this.options };
    Object.keys(e).includes("headers") && (e.headers = pt(e.headers));
    for (let n of arguments) {
      let s = { ...n };
      Object.keys(s).includes("headers") && (s.headers = Tt(e.headers, s.headers)), e = { ...zt(e), ...zt(s) };
    }
    return e;
  }
  async request(t, e, n) {
    e = `${v(e)}`, n = this.mergeOptions({ method: t }, n), Object.keys(n).includes("headers") && (n.headers = new Headers(Tt(se, n.headers)));
    let s = () => {
    };
    try {
      if (ut(n == null ? void 0 : n.isLoading) && (n.isLoading.value = !0), ut(n == null ? void 0 : n.aborted)) {
        const i = new AbortController(), { signal: a } = i;
        n.signal = a, s = Ft(n.aborted, () => i.abort(), { immediate: !0 });
      }
      try {
        const i = await this.fetch(e, n);
        return re.guard(i);
      } catch (i) {
        throw i.name === "AbortError" ? new ne(i.reason) : i;
      }
    } finally {
      s(), ut(n == null ? void 0 : n.isLoading) && (n.isLoading.value = !1);
    }
  }
  async get(t, e = {}) {
    return await this.request("GET", this.resolve(t), this.mergeOptions(e));
  }
  async post(t, e, n = {}) {
    return await this.request("POST", this.resolve(t), this.mergeOptions(
      {
        body: JSON.stringify(v(e)),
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
        body: JSON.stringify(v(e)),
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
const ae = (r) => (r == null ? void 0 : r.signal) == null && ((r == null ? void 0 : r.body) == null || typeof r.body == "string"), oe = (r, t) => {
  const e = pt(t == null ? void 0 : t.headers) ?? {}, n = Object.keys(e).map((s) => [s.toLowerCase(), `${e[s]}`]).sort(([s], [i]) => s < i ? -1 : s > i ? 1 : 0);
  return Wt(JSON.stringify({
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
class ue {
  constructor(t = ((e) => (e = window.fetch) == null ? void 0 : e.bind(window))()) {
    d(this, "fetch");
    d(this, "pendingRequests", []);
    return this.fetch = t, (n, s) => {
      if (!ae(s))
        return this.fetch(n, s).then(mt);
      const i = oe(n, s), a = this.pendingRequests.findIndex((l) => i === l.hash);
      if (a >= 0)
        return this.pendingRequests[a].promise;
      const u = this.fetch(n, s).then(mt);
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
function sr(r = void 0) {
  return new ue(r);
}
function ce(r) {
  if (r instanceof Date)
    return new Date(r.getTime());
  if (r instanceof RegExp) {
    const t = new RegExp(r.source, r.flags);
    return t.lastIndex = r.lastIndex, t;
  }
  return r instanceof Map ? /* @__PURE__ */ new Map() : r instanceof Set ? /* @__PURE__ */ new Set() : null;
}
function fe(r) {
  const t = ce(r);
  return t == null ? Object.create(Object.getPrototypeOf(r)) : Object.setPrototypeOf(t, Object.getPrototypeOf(r));
}
const K = (r, t = !0, e = []) => {
  if (typeof r != "object" || r == null)
    return r;
  const n = e.find((a) => a.orig === r);
  if (n != null)
    return n.cloned;
  let s = Object.assign(fe(r), r);
  Array.isArray(r) && (s = Object.values(s)), e.push({ orig: r, cloned: s });
  const i = (a) => t ? K(a, t, e) : a;
  if (r instanceof Map && r.forEach((a, u) => s.set(i(u), i(a))), r instanceof Set && r.forEach((a) => s.add(i(a))), t)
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
class ir extends J {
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
var vt = typeof globalThis < "u" ? globalThis : typeof window < "u" ? window : typeof global < "u" ? global : typeof self < "u" ? self : {};
function bt(r) {
  return r && r.__esModule && Object.prototype.hasOwnProperty.call(r, "default") ? r.default : r;
}
var Et = { exports: {} };
(function(r, t) {
  (function(e, n) {
    r.exports = n();
  })(vt, function() {
    var e = 1e3, n = 6e4, s = 36e5, i = "millisecond", a = "second", u = "minute", l = "hour", S = "day", z = "week", D = "month", T = "quarter", x = "year", $ = "date", h = "Invalid Date", w = /^(\d{4})[-/]?(\d{1,2})?[-/]?(\d{0,2})[Tt\s]*(\d{1,2})?:?(\d{1,2})?:?(\d{1,2})?[.:]?(\d+)?$/, A = /\[([^\]]+)]|YYYY|YY|M{1,4}|D{1,2}|d{1,4}|H{1,2}|h{1,2}|a|A|m{1,2}|s{1,2}|Z{1,2}|SSS/g, E = { name: "en", weekdays: "Sunday_Monday_Tuesday_Wednesday_Thursday_Friday_Saturday".split("_"), months: "January_February_March_April_May_June_July_August_September_October_November_December".split("_"), ordinal: function(y) {
      var f = ["th", "st", "nd", "rd"], o = y % 100;
      return "[" + y + (f[(o - 20) % 10] || f[o] || f[0]) + "]";
    } }, M = function(y, f, o) {
      var m = String(y);
      return !m || m.length >= f ? y : "" + Array(f + 1 - m.length).join(o) + y;
    }, H = { s: M, z: function(y) {
      var f = -y.utcOffset(), o = Math.abs(f), m = Math.floor(o / 60), c = o % 60;
      return (f <= 0 ? "+" : "-") + M(m, 2, "0") + ":" + M(c, 2, "0");
    }, m: function y(f, o) {
      if (f.date() < o.date())
        return -y(o, f);
      var m = 12 * (o.year() - f.year()) + (o.month() - f.month()), c = f.clone().add(m, D), g = o - c < 0, p = f.clone().add(m + (g ? -1 : 1), D);
      return +(-(m + (o - c) / (g ? c - p : p - c)) || 0);
    }, a: function(y) {
      return y < 0 ? Math.ceil(y) || 0 : Math.floor(y);
    }, p: function(y) {
      return { M: D, y: x, w: z, d: S, D: $, h: l, m: u, s: a, ms: i, Q: T }[y] || String(y || "").toLowerCase().replace(/s$/, "");
    }, u: function(y) {
      return y === void 0;
    } }, P = "en", R = {};
    R[P] = E;
    var V = "$isDayjsObject", q = function(y) {
      return y instanceof F || !(!y || !y[V]);
    }, N = function y(f, o, m) {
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
        var O = f.name;
        R[O] = f, c = O;
      }
      return !m && c && (P = c), c || !m && P;
    }, I = function(y, f) {
      if (q(y))
        return y.clone();
      var o = typeof f == "object" ? f : {};
      return o.date = y, o.args = arguments, new F(o);
    }, b = H;
    b.l = N, b.i = q, b.w = function(y, f) {
      return I(y, { locale: f.$L, utc: f.$u, x: f.$x, $offset: f.$offset });
    };
    var F = function() {
      function y(o) {
        this.$L = N(o.locale, null, !0), this.parse(o), this.$x = this.$x || o.x || {}, this[V] = !0;
      }
      var f = y.prototype;
      return f.parse = function(o) {
        this.$d = function(m) {
          var c = m.date, g = m.utc;
          if (c === null)
            return /* @__PURE__ */ new Date(NaN);
          if (b.u(c))
            return /* @__PURE__ */ new Date();
          if (c instanceof Date)
            return new Date(c);
          if (typeof c == "string" && !/Z$/i.test(c)) {
            var p = c.match(w);
            if (p) {
              var O = p[2] - 1 || 0, j = (p[7] || "0").substring(0, 3);
              return g ? new Date(Date.UTC(p[1], O, p[3] || 1, p[4] || 0, p[5] || 0, p[6] || 0, j)) : new Date(p[1], O, p[3] || 1, p[4] || 0, p[5] || 0, p[6] || 0, j);
            }
          }
          return new Date(c);
        }(o), this.init();
      }, f.init = function() {
        var o = this.$d;
        this.$y = o.getFullYear(), this.$M = o.getMonth(), this.$D = o.getDate(), this.$W = o.getDay(), this.$H = o.getHours(), this.$m = o.getMinutes(), this.$s = o.getSeconds(), this.$ms = o.getMilliseconds();
      }, f.$utils = function() {
        return b;
      }, f.isValid = function() {
        return this.$d.toString() !== h;
      }, f.isSame = function(o, m) {
        var c = I(o);
        return this.startOf(m) <= c && c <= this.endOf(m);
      }, f.isAfter = function(o, m) {
        return I(o) < this.startOf(m);
      }, f.isBefore = function(o, m) {
        return this.endOf(m) < I(o);
      }, f.$g = function(o, m, c) {
        return b.u(o) ? this[m] : this.set(c, o);
      }, f.unix = function() {
        return Math.floor(this.valueOf() / 1e3);
      }, f.valueOf = function() {
        return this.$d.getTime();
      }, f.startOf = function(o, m) {
        var c = this, g = !!b.u(m) || m, p = b.p(o), O = function(G, L) {
          var Q = b.w(c.$u ? Date.UTC(c.$y, L, G) : new Date(c.$y, L, G), c);
          return g ? Q : Q.endOf(S);
        }, j = function(G, L) {
          return b.w(c.toDate()[G].apply(c.toDate("s"), (g ? [0, 0, 0, 0] : [23, 59, 59, 999]).slice(L)), c);
        }, C = this.$W, _ = this.$M, k = this.$D, tt = "set" + (this.$u ? "UTC" : "");
        switch (p) {
          case x:
            return g ? O(1, 0) : O(31, 11);
          case D:
            return g ? O(1, _) : O(0, _ + 1);
          case z:
            var B = this.$locale().weekStart || 0, rt = (C < B ? C + 7 : C) - B;
            return O(g ? k - rt : k + (6 - rt), _);
          case S:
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
        var c, g = b.p(o), p = "set" + (this.$u ? "UTC" : ""), O = (c = {}, c[S] = p + "Date", c[$] = p + "Date", c[D] = p + "Month", c[x] = p + "FullYear", c[l] = p + "Hours", c[u] = p + "Minutes", c[a] = p + "Seconds", c[i] = p + "Milliseconds", c)[g], j = g === S ? this.$D + (m - this.$W) : m;
        if (g === D || g === x) {
          var C = this.clone().set($, 1);
          C.$d[O](j), C.init(), this.$d = C.set($, Math.min(this.$D, C.daysInMonth())).$d;
        } else
          O && this.$d[O](j);
        return this.init(), this;
      }, f.set = function(o, m) {
        return this.clone().$set(o, m);
      }, f.get = function(o) {
        return this[b.p(o)]();
      }, f.add = function(o, m) {
        var c, g = this;
        o = Number(o);
        var p = b.p(m), O = function(_) {
          var k = I(g);
          return b.w(k.date(k.date() + Math.round(_ * o)), g);
        };
        if (p === D)
          return this.set(D, this.$M + o);
        if (p === x)
          return this.set(x, this.$y + o);
        if (p === S)
          return O(1);
        if (p === z)
          return O(7);
        var j = (c = {}, c[u] = n, c[l] = s, c[a] = e, c)[p] || 1, C = this.$d.getTime() + o * j;
        return b.w(C, this);
      }, f.subtract = function(o, m) {
        return this.add(-1 * o, m);
      }, f.format = function(o) {
        var m = this, c = this.$locale();
        if (!this.isValid())
          return c.invalidDate || h;
        var g = o || "YYYY-MM-DDTHH:mm:ssZ", p = b.z(this), O = this.$H, j = this.$m, C = this.$M, _ = c.weekdays, k = c.months, tt = c.meridiem, B = function(L, Q, nt, ot) {
          return L && (L[Q] || L(m, g)) || nt[Q].slice(0, ot);
        }, rt = function(L) {
          return b.s(O % 12 || 12, L, "0");
        }, G = tt || function(L, Q, nt) {
          var ot = L < 12 ? "AM" : "PM";
          return nt ? ot.toLowerCase() : ot;
        };
        return g.replace(A, function(L, Q) {
          return Q || function(nt) {
            switch (nt) {
              case "YY":
                return String(m.$y).slice(-2);
              case "YYYY":
                return b.s(m.$y, 4, "0");
              case "M":
                return C + 1;
              case "MM":
                return b.s(C + 1, 2, "0");
              case "MMM":
                return B(c.monthsShort, C, k, 3);
              case "MMMM":
                return B(k, C);
              case "D":
                return m.$D;
              case "DD":
                return b.s(m.$D, 2, "0");
              case "d":
                return String(m.$W);
              case "dd":
                return B(c.weekdaysMin, m.$W, _, 2);
              case "ddd":
                return B(c.weekdaysShort, m.$W, _, 3);
              case "dddd":
                return _[m.$W];
              case "H":
                return String(O);
              case "HH":
                return b.s(O, 2, "0");
              case "h":
                return rt(1);
              case "hh":
                return rt(2);
              case "a":
                return G(O, j, !0);
              case "A":
                return G(O, j, !1);
              case "m":
                return String(j);
              case "mm":
                return b.s(j, 2, "0");
              case "s":
                return String(m.$s);
              case "ss":
                return b.s(m.$s, 2, "0");
              case "SSS":
                return b.s(m.$ms, 3, "0");
              case "Z":
                return p;
            }
            return null;
          }(L) || p.replace(":", "");
        });
      }, f.utcOffset = function() {
        return 15 * -Math.round(this.$d.getTimezoneOffset() / 15);
      }, f.diff = function(o, m, c) {
        var g, p = this, O = b.p(m), j = I(o), C = (j.utcOffset() - this.utcOffset()) * n, _ = this - j, k = function() {
          return b.m(p, j);
        };
        switch (O) {
          case x:
            g = k() / 12;
            break;
          case D:
            g = k();
            break;
          case T:
            g = k() / 3;
            break;
          case z:
            g = (_ - C) / 6048e5;
            break;
          case S:
            g = (_ - C) / 864e5;
            break;
          case l:
            g = _ / s;
            break;
          case u:
            g = _ / n;
            break;
          case a:
            g = _ / e;
            break;
          default:
            g = _;
        }
        return c ? g : b.a(g);
      }, f.daysInMonth = function() {
        return this.endOf(D).$D;
      }, f.$locale = function() {
        return R[this.$L];
      }, f.locale = function(o, m) {
        if (!o)
          return this.$L;
        var c = this.clone(), g = N(o, m, !0);
        return g && (c.$L = g), c;
      }, f.clone = function() {
        return b.w(this.$d, this);
      }, f.toDate = function() {
        return new Date(this.valueOf());
      }, f.toJSON = function() {
        return this.isValid() ? this.toISOString() : null;
      }, f.toISOString = function() {
        return this.$d.toISOString();
      }, f.toString = function() {
        return this.$d.toUTCString();
      }, y;
    }(), X = F.prototype;
    return I.prototype = X, [["$ms", i], ["$s", a], ["$m", u], ["$H", l], ["$W", S], ["$M", D], ["$y", x], ["$D", $]].forEach(function(y) {
      X[y[1]] = function(f) {
        return this.$g(f, y[0], y[1]);
      };
    }), I.extend = function(y, f) {
      return y.$i || (y(f, F, I), y.$i = !0), I;
    }, I.locale = N, I.isDayjs = q, I.unix = function(y) {
      return I(1e3 * y);
    }, I.en = R[P], I.Ls = R, I.p = {}, I;
  });
})(Et);
var le = Et.exports;
const U = /* @__PURE__ */ bt(le);
var Pt = { exports: {} };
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
      var D = l.utcOffset;
      l.utcOffset = function(h, w) {
        var A = this.$utils().u;
        if (A(h))
          return this.$u ? 0 : A(this.$offset) ? D.call(this) : this.$offset;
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
      l.diff = function(h, w, A) {
        if (h && this.$u === h.$u)
          return $.call(this, h, w, A);
        var E = this.local(), M = u(h).local();
        return $.call(E, M, w, A);
      };
    };
  });
})(Pt);
var he = Pt.exports;
const Ct = /* @__PURE__ */ bt(he);
var At = { exports: {} };
(function(r, t) {
  (function(e, n) {
    r.exports = n();
  })(vt, function() {
    var e = { year: 0, month: 1, day: 2, hour: 3, minute: 4, second: 5 }, n = {};
    return function(s, i, a) {
      var u, l = function(T, x, $) {
        $ === void 0 && ($ = {});
        var h = new Date(T), w = function(A, E) {
          E === void 0 && (E = {});
          var M = E.timeZoneName || "short", H = A + "|" + M, P = n[H];
          return P || (P = new Intl.DateTimeFormat("en-US", { hour12: !1, timeZone: A, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", timeZoneName: M }), n[H] = P), P;
        }(x, $);
        return w.formatToParts(h);
      }, S = function(T, x) {
        for (var $ = l(T, x), h = [], w = 0; w < $.length; w += 1) {
          var A = $[w], E = A.type, M = A.value, H = e[E];
          H >= 0 && (h[H] = parseInt(M, 10));
        }
        var P = h[3], R = P === 24 ? 0 : P, V = h[0] + "-" + h[1] + "-" + h[2] + " " + R + ":" + h[4] + ":" + h[5] + ":000", q = +T;
        return (a.utc(V).valueOf() - (q -= q % 1e3)) / 6e4;
      }, z = i.prototype;
      z.tz = function(T, x) {
        if (T === void 0 && (T = u), !this.isValid())
          return this;
        var $, h = this.utcOffset(), w = this.toDate(), A = w.toLocaleString("en-US", { timeZone: T }), E = S(+w, T);
        if (!Number(E))
          $ = this.utcOffset(0, x);
        else if ($ = a(A, { locale: this.$L }).$set("millisecond", this.$ms).utcOffset(E, !0), x) {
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
      var D = z.startOf;
      z.startOf = function(T, x) {
        if (!this.$x || !this.$x.$timezone)
          return D.call(this, T, x);
        var $ = a(this.format("YYYY-MM-DD HH:mm:ss:SSS"), { locale: this.$L });
        return D.call($, T, x).tz(this.$x.$timezone, !0);
      }, a.tz = function(T, x, $) {
        var h = $ && x, w = $ || x || u, A = S(+a(), w);
        if (typeof T != "string")
          return a(T).tz(w);
        var E = a.utc(T, h).valueOf();
        if (Number.isNaN(E)) {
          var M = a(NaN);
          return M.$x.$timezone = w, M;
        }
        var H = function(q, N, I) {
          var b = q - 60 * N * 1e3, F = S(b, I);
          if (N === F)
            return [b, N];
          var X = S(b -= 60 * (F - N) * 1e3, I);
          return F === X ? [b, F] : [q - 60 * Math.min(F, X) * 1e3, Math.max(F, X)];
        }(E, A, w), P = H[0], R = H[1], V = a(P).utcOffset(R);
        return V.$x.$timezone = w, V;
      }, a.tz.guess = function() {
        return Intl.DateTimeFormat().resolvedOptions().timeZone;
      }, a.tz.setDefault = function(T) {
        u = T;
      };
    };
  });
})(At);
var de = At.exports;
const Yt = /* @__PURE__ */ bt(de);
U.extend(Ct);
U.extend(Yt);
class me extends J {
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
    const e = this.useUserTimezone ? this.constructor.userTimezone : "UTC", n = this.withTime ? "UTC" : e;
    let s = null, i = null;
    return Z(this.after) || (s = U.tz(this.after, e).hour(0).minute(0).second(0).tz(n).format(this.normalizedFormat)), Z(this.before) || (i = U.tz(this.before, e).hour(0).minute(0).second(0).add(1, "day").subtract(1, "second").tz(n).format(this.normalizedFormat)), { after: s, before: i };
  }
  async denormalize(e) {
    this.constructor.ensureTimezoneIsSet();
    const n = this.useUserTimezone && this.withTime;
    this.after = null, this.before = null, Z(e.after) || (this.after = n ? U.tz(e.after, "UTC").tz(this.constructor.userTimezone) : U.tz(e.after, "UTC"), this.after = this.after.hour(0).minute(0).second(0).format("YYYY-MM-DD")), Z(e.before) || (this.before = n ? U.tz(e.before, "UTC").tz(this.constructor.userTimezone) : U.tz(e.before, "UTC"), this.before = this.before.hour(0).minute(0).second(0).add(1, "day").subtract(1, "second").format("YYYY-MM-DD"));
  }
  static ensureTimezoneIsSet() {
    this.constructor.userTimezone = this.constructor.userTimezone ?? (U.tz.guess() || "UTC");
  }
}
d(me, "userTimezone");
U.extend(Ct);
U.extend(Yt);
class ye extends J {
  constructor({ after: e = null, before: n = null } = {}) {
    super();
    d(this, "after");
    d(this, "before");
    this.after = e, this.before = n;
  }
  normalize() {
    this.constructor.ensureTimezoneIsSet();
    let e = null, n = null;
    return Z(this.after) || (e = U.tz(this.after, this.constructor.userTimezone).tz("UTC").format("YYYY-MM-DD[T]HH:mm:ss[Z]")), Z(this.before) || (n = U.tz(this.before, this.constructor.userTimezone).tz("UTC").format("YYYY-MM-DD[T]HH:mm:ss[Z]")), { after: e, before: n };
  }
  async denormalize(e) {
    this.constructor.ensureTimezoneIsSet(), this.after = null, this.before = null, Z(e.after) || (this.after = U.tz(e.after, "UTC").tz(this.constructor.userTimezone).format("YYYY-MM-DD[T]HH:mm:ss[Z]")), Z(e.before) || (this.before = U.tz(e.before, "UTC").tz(this.constructor.userTimezone).format("YYYY-MM-DD[T]HH:mm:ss[Z]"));
  }
  static ensureTimezoneIsSet() {
    this.constructor.userTimezone = this.constructor.userTimezone ?? (U.tz.guess() || "UTC");
  }
}
d(ye, "userTimezone");
function ge(r) {
  return r == null ? !0 : typeof r == "string" ? r.trim().length === 0 : typeof r == "function" || Array.isArray(r) ? r.length === 0 : r instanceof Object ? Object.keys(r).length === 0 : !1;
}
function yt(r) {
  if (!(r instanceof Object))
    return r;
  if (Array.isArray(r))
    return r.map(yt);
  const t = { ...r };
  return Object.keys(t).forEach((e) => {
    t[e] instanceof Object && (t[e] = yt(t[e])), ge(t[e]) && delete t[e];
  }), t;
}
function pe(r) {
  if (typeof r != "object" || r == null)
    return !1;
  const t = Object.getPrototypeOf(r);
  return t == null || Object.prototype === t;
}
function Ot(r) {
  const t = {};
  return Object.keys(r).forEach((e) => {
    const n = r[e];
    Array.isArray(n) ? t[e] = [...n] : pe(n) ? t[e] = { ...n } : t[e] = n;
  }), t;
}
class ar {
  constructor(t = {}) {
    d(this, "_filters", []);
    d(this, "_initialStates", {});
    if (!(t instanceof Object))
      throw Error("A FilterCollection expects an object.");
    Object.keys(t).forEach((e) => {
      if (!(t[e] instanceof J))
        throw Error(`Filter ${e} doesn't extend the Filter class.`);
      this[e] = t[e], this._filters.push(e), this._initialStates[e] = Ot(t[e]);
    });
  }
  normalize() {
    const t = {};
    return this._filters.forEach((e) => {
      const n = this[e];
      t[e] = n.normalize();
    }), yt(t);
  }
  async denormalize(t) {
    const e = [];
    for (const n of this._filters) {
      const s = this[n];
      s instanceof J && (typeof t[n] < "u" ? e.push(s.denormalize(t[n])) : this._initialStates[n] != null && Object.assign(s, Ot(this._initialStates[n])));
    }
    return e.length > 0 && await Promise.all(e), this;
  }
}
async function or(r = {}, t = {
  preserveQuery: !1,
  targetRoute: void 0
}) {
  if (typeof r != "function")
    throw Error("initialState should be provided as a function.");
  const e = Bt(), n = Gt(), s = W(r());
  async function i(S) {
    v(s)._initialStates = r()._initialStates, Object.assign(v(s), await v(s).denormalize(S.query));
  }
  function a() {
    s.value = K(r());
  }
  function u(S = {}) {
    const z = {};
    return t.preserveQuery === !0 && Object.assign(z, e.query), Object.assign(z, v(s).normalize(), S);
  }
  async function l(S = {}) {
    const z = v(t.targetRoute) ?? e;
    await n.push(Object.assign({ ...z }, { query: u(S) }));
  }
  return Kt((S) => i(S)), await i(e), {
    filters: s,
    buildQueryParams: u,
    submit: l,
    clear: a
  };
}
const ur = async ({ state: r = {}, methods: t = {}, name: e = "store" } = {}) => {
  r = et(r);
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
  return s.install = (i) => i.provide(e, { ...s, state: ht(r) }), s;
}, _t = (r = "store") => jt(r);
class ve {
  constructor(t) {
    Object.keys(t).forEach((e) => {
      this[e] = new $t(t[e]);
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
class $t {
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
    let e = new st(this.endpoint);
    return e = e.withPath(`${e.getPath()}/${t}`), e.toString();
  }
  withQuery(t) {
    const e = new st(this.endpoint), n = new ct(e).withParams(t);
    return new $t(e.withQuery(n.toString()).toString());
  }
  paginated(t, e = !1) {
    t = v(t), e = v(e);
    const n = {
      pagination: t === !1 ? 0 : 1,
      partial: e === !1 ? void 0 : 1,
      itemsPerPage: void 0
    };
    return t !== !1 && (n.itemsPerPage = t), this.withQuery(n);
  }
  synchronize(t = window.location.href) {
    return this.withQuery(new ct(new st(t)).getParams());
  }
}
const cr = (r, t) => _t(t).state.endpoints[r];
function it(r) {
  return r = v(r), r == null ? !1 : Object.keys(r).includes("@id") && r["@id"] != null;
}
function Y(r) {
  return r = v(r), r === null ? null : typeof r == "string" ? r : (wt(r), r["@id"]);
}
function be(r) {
  const t = Y(r);
  return t.substring(t.lastIndexOf("/") + 1);
}
function fr(r) {
  return r.map(Y);
}
function lr(r) {
  return r.map(be);
}
function wt(r, t = null) {
  if (typeof r != "object" || !("@id" in r))
    throw Error("Invalid item.");
  if (t !== null) {
    if (typeof t == "string" && t !== r["@type"])
      throw Error(`Expected item of type "${t}", got "${r["@type"]}".`);
    if (Array.isArray(t) && t.includes(r["@type"]) === !1)
      throw Error(`Expected item of any "${t.join("|")}", got "${r["@type"]}".`);
  }
}
function at(r, t) {
  return Y(r) === Y(t);
}
function $e(r, t) {
  if (r = v(r), r = Array.from(r).map(v), t = v(t), Array.isArray(t)) {
    const e = t;
    for (const n of e)
      if ($e(r, n))
        return !0;
    return !1;
  }
  for (const e of r)
    if (at(e, t))
      return !0;
  return !1;
}
function hr(r, t) {
  const e = r.findIndex((n) => at(n, t));
  return e >= 0 && r.splice(e, 1), r;
}
function dr(r, t) {
  const e = r.find((n) => at(n, t));
  return typeof e > "u" ? null : e;
}
function mr(r, t) {
  return r.findIndex((e) => at(e, t));
}
function yr(r, t) {
  return r.filter((e) => e["@type"] === t);
}
function gr(r) {
  Object.assign(r, r.map((t) => Y(t)));
}
function pr(r, t) {
  return r = v(r), wt(r), Object.assign({ "@id": r["@id"], "@type": r["@type"] }, t);
}
class Ut extends Error {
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
class we {
  constructor() {
    d(this, "id");
    d(this, "propertyPath");
    d(this, "message");
    d(this, "code");
    this.id = Xt();
  }
}
class Se extends Ut {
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
    this._violations = e.map((n) => Object.assign(new we(), n));
  }
  getPropertyPaths() {
    return [...new Set(this.violations.map(({ propertyPath: e }) => e))];
  }
  getViolations(e) {
    const n = Array.from(arguments);
    return n.length === 0 ? this.violations : Z(n[0]) ? this.violations.filter((s) => Z(s.propertyPath)) : this.violations.filter((s) => e === s.propertyPath);
  }
}
class ze {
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
function Te(r) {
  if (typeof r != "object" || r == null)
    throw Error("Invalid object.");
  return Object.keys(r).forEach((t) => delete r[t]), r;
}
function Dt(r) {
  return it(r) ? Y(r) : r;
}
function Oe(r) {
  const t = K(r), e = Object.keys(t);
  for (const n of e) {
    const s = t[n];
    Array.isArray(s) ? t[n] = s.map((i) => Dt(i)) : typeof s == "object" && s != null && (t[n] = Dt(s));
  }
  return t;
}
function xt(r, t) {
  return r = Te(r), Object.assign(r, t);
}
function vr(r) {
  const t = _t(), e = W(v(r)), n = et(K(v(r))), s = dt(() => !it(v(n))), i = W(!1);
  let a;
  const u = dt(() => JSON.stringify(v(n)) !== JSON.stringify(v(e)));
  return { item: n, isUnsavedDraft: u, isCreationMode: s, isSubmitting: i, reset: (z) => xt(n, K(v(z ?? a ?? r))), submit: async (z) => {
    ut(z) && (z = v(z));
    try {
      i.value = !0;
      const D = await t.upsertItem(Oe(z ?? n));
      return e.value = D, a = D, xt(n, K(D)), D;
    } finally {
      i.value = !1;
    }
  } };
}
function br() {
  const r = W([]), t = (i) => {
    i = v(i), i.querySelectorAll("[name]").forEach(function(a) {
      a.setCustomValidity("");
    }), r.value = [];
  }, e = (i, a = !0) => {
    i = v(i);
    const u = i.checkValidity();
    return !u && a && i.reportValidity(), u;
  }, n = (i, a) => {
    t(i), Array.from(a).forEach((u) => s(i, u)), e(i);
  }, s = (i, { propertyPath: a, message: u }) => {
    i = v(i);
    const l = i.querySelector(`[name='${a}']`);
    l == null || l.setCustomValidity(u), l || r.value.push({ propertyPath: a, message: u });
  };
  return { resetValidity: t, bindViolations: n, unmappedViolations: r, validate: e };
}
let gt;
const De = 1, xe = 2;
class Me {
  constructor(t, e) {
    d(this, "readyState", De);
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
    this.readyState = xe;
  }
  triggerEvent(t) {
    this.onmessage(t);
  }
  triggerError(t) {
    this.onerror(t);
  }
}
const Ie = () => {
  var r, t, e;
  return typeof process < "u" && ((r = process == null ? void 0 : process.env) == null ? void 0 : r.NODE_ENV) === "test" || ((e = (t = import.meta) == null ? void 0 : t.env) == null ? void 0 : e.NODE_ENV) === "test";
};
Ie() ? gt = Me : gt = window.EventSource;
const je = gt, $r = (r, t) => {
  const e = new Ce(r, t);
  return Object.assign(e, {
    install(n) {
      n.provide("mercure", e);
    }
  });
}, Ee = () => jt("mercure");
function Pe(r, t) {
  return r.length === t.length && r.every((e) => t.includes(e));
}
class Ce {
  constructor(t, e = {}) {
    d(this, "hub");
    d(this, "options");
    d(this, "connection");
    d(this, "subscribedTopics");
    d(this, "endpoint");
    d(this, "emitter");
    d(this, "lastEventId");
    Object.assign(this, { hub: t, options: et(e) }), this.lastEventId = W(), this.subscribedTopics = W([]), this.endpoint = dt(() => {
      const n = new URL(this.hub), s = v(this.subscribedTopics);
      return s.includes("*") ? n.searchParams.append("topic", "*") : s.forEach((i) => n.searchParams.append("topic", i)), v(this.lastEventId) && n.searchParams.append("Last-Event-ID", v(this.lastEventId)), n.toString();
    }), this.emitter = te();
  }
  subscribe(t = ["*"], e = !0) {
    Array.isArray(t) || (t = [t]);
    const n = Array.from(v(this.subscribedTopics)), s = [.../* @__PURE__ */ new Set([...v(this.subscribedTopics), ...t])];
    this.subscribedTopics.value = s, e && !Pe(n, s) && this.listen();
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
    if (v(this.subscribedTopics).length === 0) {
      this.stop();
      return;
    }
    this.connection || this.connect();
  }
  connect() {
    this.stop(), this.connection = new je(v(this.endpoint), this.options), this.connection.onopen = () => this.emitter.emit("open", { endpoint: v(this.endpoint) }), this.connection.onmessage = (t) => (this.lastEventId.value = t.lastEventId, this.emitter.emit("message", t)), this.connection.onerror = (t) => {
      this.emitter.emit("error", t), typeof this.options.reconnectInterval == "number" && (this.stop(), setTimeout(() => this.connect(), this.options.reconnectInterval));
    };
  }
  stop() {
    var t;
    (t = this.connection) == null || t.close(), this.connection = void 0;
  }
}
const Rt = (r, t) => Object.assign(t, r), Lt = () => {
};
function Ae(r, t, e = ["*"], n = Rt, s = Lt) {
  Array.isArray(t) || (t = [t]), Array.isArray(e) || (e = [e]);
  const i = (a) => {
    try {
      const u = JSON.parse(a.data);
      if (!it(u))
        return;
      if (Object.keys(u).length === 1) {
        s(Y(u));
        return;
      }
      for (const l of t)
        at(Y(u), l) && n(u, v(l));
    } catch (u) {
      console.debug(u);
    }
  };
  return r.addListener(i), r.subscribe(e), i;
}
const Ye = (r, t, e) => {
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
        if (typeof ee(a).fromUri(Y(i)) < "u") {
          e(i);
          break;
        }
    } catch (a) {
      console.error(a);
    }
  };
  return r.addListener(n), r.subscribe(t), n;
}, wr = (r, t = { removeListenersOnUnmount: !0 }) => {
  r = r ?? Ee();
  const e = [];
  return t.removeListenersOnUnmount && Zt(() => {
    for (const s of e)
      r.removeListener(s);
  }), {
    synchronize: (s, i = ["*"], a = Rt, u = Lt) => {
      const l = Ae(r, s, i, a, u);
      return e.push(l), l;
    },
    on(s, i) {
      const a = Ye(r, s, i);
      return e.push(a), a;
    }
  };
}, _e = {
  "hydra:Collection": ze,
  "hydra:Error": Ut,
  ConstraintViolationList: Se
};
class Mt {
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
const Ht = (r, t) => t in r && Object.prototype.hasOwnProperty.call(r, t), lt = (r, t) => Ht(r, t) ? r[t] : null, It = (r, t, e) => new Promise((n, s) => {
  const i = Jt(), a = W();
  let u = 0, l = !1;
  i.run(() => Qt(async () => {
    const S = ++u, z = r();
    if (!t(z))
      try {
        const D = await e(z);
        if (S !== u)
          return;
        a.value = D, l || (l = !0, n(a));
      } catch (D) {
        S === u && !l && (l = !0, i.stop(), s(D));
      }
  }));
}), Ue = function(r) {
  throw r;
};
class Sr {
  constructor(t, e = {}) {
    d(this, "api");
    d(this, "endpoints");
    d(this, "classmap");
    this.api = t;
    const { endpoints: n, classmap: s } = e;
    this.endpoints = new ve(n ?? {}), this.classmap = { ..._e, ...s }, this.errorHandler = e.errorHandler ?? Ue;
  }
  factory(t, e) {
    for (const n in this.classmap)
      if (n === (t["@type"] ?? t)) {
        const s = this.classmap[n];
        return t instanceof s ? t : (t = Object.assign(new s(), t), e && Object.assign(t, { statusCode: e }), et(t));
      }
    return t;
  }
  storeItem({ state: t }, e) {
    const n = Y(e);
    return Ht(t.items, n) ? Object.assign(t.items[n], e) : t.items[n] = W(e), t.items[n];
  }
  removeItem({ state: t }, e) {
    const n = Y(e);
    delete t.items[n];
  }
  async clearItems({ state: t }) {
    t.items = et(new Mt());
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
    let s = new st(Y(e));
    n != null && n.groups && (s = s.withQuery(`${new ct(s.getQuery()).withParam("groups", n.groups)}`));
    let i = await this.handle(() => this.api.get(`${s}`, n), n);
    return i === void 0 ? void 0 : (i = this.factory(i), (n == null ? void 0 : n.store) ?? !0 ? this.storeItem({ state: t }, i) : i);
  }
  async getItem({ state: t }, e, n) {
    if (e === null)
      return null;
    const s = Y(e), i = lt(t.items, s);
    return i ?? await this.fetchItem({ state: t }, s, n);
  }
  async fetchCollection({ state: t }, e, n) {
    let s = new st(`${e}`);
    n != null && n.groups && (s = s.withQuery(`${new ct(s.getQuery()).withParam("groups", n.groups)}`));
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
    return wt(e), e = await this.handle(() => this.api.put(Y(e), e, n), n), e === void 0 ? void 0 : (n == null ? void 0 : n.store) ?? !0 ? this.storeItem({ state: t }, e) : e;
  }
  async upsertItem({ state: t }, e, n) {
    return it(e) ? this.updateItem({ state: t }, e, n) : this.createItem({ state: t }, e, n);
  }
  async deleteItem({ state: t }, e, n) {
    const s = Y(e);
    await this.handle(() => this.api.delete(s, n), n), e = lt(t.items, s), e !== null && this.removeItem({ state: t }, e);
  }
  async getRelation({ state: t }, e, n = {}) {
    if (e === null)
      return null;
    if (typeof e == "function")
      return It(e, (i) => i === void 0, (i) => this.getRelation({ state: t }, i, n));
    const s = (n.useExisting ?? !0) !== !1;
    if (s && (typeof v(e) == "string" || it(e))) {
      const i = lt(t.items, Y(e));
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
    t.state.items = et(new Mt()), t.state.endpoints = ht(this.endpoints), t.state.classmap = ht(this.classmap), t.storeItem = (e) => this.storeItem(t, e), t.removeItem = (e) => this.removeItem(t, e), t.clearItems = () => this.clearItems(t), t.getItem = (e, n) => this.getItem(t, e, n), t.fetchItem = (e, n) => this.fetchItem(t, e, n), t.fetchCollection = (e, n) => this.fetchCollection(t, e, n), t.createItem = (e, n) => this.createItem(t, e, n), t.updateItem = (e, n) => this.updateItem(t, e, n), t.upsertItem = (e, n) => this.upsertItem(t, e, n), t.deleteItem = (e, n) => this.deleteItem(t, e, n), t.getRelation = (e, n) => this.getRelation(t, e, n), t.getRelations = (e, n) => this.getRelations(t, e, n), t.endpoint = (e) => t.state.endpoints[e], t.getItemsByType = (e) => t.state.items.filter((n) => e === n["@type"]), t.factory = (e, n) => (n = n ?? e, typeof e == "string" && (n["@type"] = e), this.factory(n));
  }
}
function Nt(r) {
  if (typeof r == "string")
    return r;
  try {
    return Y(r);
  } catch {
    return null;
  }
}
function Re(r) {
  return r.map((t) => Nt(t));
}
async function kt(r, t) {
  try {
    return await t.getItem(r);
  } catch {
    return null;
  }
}
async function Le(r, t) {
  return Promise.all(r.map((e) => kt(e, t)));
}
class zr extends J {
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
    return this.multiple || this.items.length > 1 ? Re(this.items) : Nt(this.item);
  }
  async denormalize(e) {
    if (Array.isArray(e)) {
      this.items = await Le(e, this.store);
      return;
    }
    this.items = [await kt(e, this.store)];
  }
}
const He = {
  asc: "desc",
  desc: "asc"
};
class Tr extends J {
  constructor(e = {}) {
    super();
    d(this, "order");
    this.order = e;
  }
  revert() {
    const e = {};
    for (const n in this.order) {
      const s = this.order[n];
      e[n] = He[s] ?? s;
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
class Or extends J {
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
class Dr extends J {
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
class xr extends J {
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
function Mr({ itemsPerPage: r, currentPage: t, totalItems: e }) {
  return e == null ? new Ve({ itemsPerPage: r, currentPage: t }) : new ke({ itemsPerPage: r, currentPage: t, totalItems: e });
}
function Ne(r) {
  return Array.from({ length: r }, (t, e) => e + 1);
}
class St {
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
    return this._pages === void 0 && (this._pages = Ne(this.lastPage)), this._pages;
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
    return new qe(this, t, e);
  }
}
class ke extends St {
  constructor({ itemsPerPage: t, currentPage: e, totalItems: n }) {
    super({ itemsPerPage: t, currentPage: e }), this.totalItems = parseInt(n), this.lastPage = Math.max(1, Math.ceil(this.totalItems / Math.max(1, this.itemsPerPage))), this.nextPage = Math.min(this.lastPage, this.currentPage + 1);
  }
}
class Ve extends St {
  constructor({ itemsPerPage: t, currentPage: e, totalItems: n }) {
    super({ itemsPerPage: t, currentPage: e, totalItems: n }), this.nextPage = this.lastPage = this.currentPage + 1;
  }
}
class qe extends St {
  constructor(t, e, n = !1) {
    super(t), Object.assign(this, t);
    const s = [];
    n && s.push(1);
    for (let i = 1; i <= this.lastPage; i++)
      i === this.currentPage && s.push(i), i < this.currentPage && i >= this.currentPage - e && s.push(i), i > this.currentPage && i <= this.currentPage + e && s.push(i);
    n && s.push(this.lastPage), this._pages = [...new Set(s)];
  }
}
class Fe {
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
function Ir({ fields: r, preload: t } = {}) {
  return Object.assign(new Fe(), { fields: r }, { preload: t }).headers;
}
export {
  ne as AbortError,
  nr as ApiClient,
  ir as ArrayFilter,
  Se as ConstraintViolationList,
  me as DateRangeFilter,
  ye as DatetimeRangeFilter,
  Me as FakeEventSource,
  ar as FilterCollection,
  re as HttpError,
  ze as HydraCollection,
  $t as HydraEndpoint,
  ve as HydraEndpoints,
  Ut as HydraError,
  Sr as HydraPlugin,
  zr as ItemFilter,
  Ce as Mercure,
  Tr as OrderFilter,
  Or as RangeFilter,
  Dr as TextFilter,
  xr as TruthyFilter,
  we as Violation,
  at as areSameIris,
  wt as checkValidItem,
  K as clone,
  $e as containsIri,
  $r as createMercure,
  Mr as createPager,
  ur as createStore,
  be as getId,
  lr as getIds,
  Y as getIri,
  fr as getIris,
  dr as getItemByIri,
  mr as getItemIndexByIri,
  yr as getItemsByType,
  it as hasIri,
  Ae as mercureSync,
  gr as normalizeIris,
  Oe as normalizeItemRelations,
  Ye as on,
  pr as partialItem,
  cr as useEndpoint,
  or as useFilters,
  br as useFormValidation,
  vr as useItemForm,
  Ee as useMercure,
  wr as useMercureSync,
  _t as useStore,
  Ir as vulcain,
  sr as withoutDuplicates,
  hr as withoutIri
};

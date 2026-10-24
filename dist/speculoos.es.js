var Vt = Object.defineProperty;
var Ft = (r, t, e) => t in r ? Vt(r, t, { enumerable: !0, configurable: !0, writable: !0, value: e }) : r[t] = e;
var m = (r, t, e) => (Ft(r, typeof t != "symbol" ? t + "" : t, e), e);
import { whenever as qt, asyncComputed as Zt, until as zt } from "@vueuse/core";
import { unref as v, isRef as ut, ref as W, reactive as tt, readonly as ht, inject as jt, computed as dt, onUnmounted as Jt, effectScope as Qt } from "vue";
import Tt from "clone-deep";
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
}, Ot = (...r) => {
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
}, lt = /* @__PURE__ */ new WeakMap(), mt = (r) => (lt.has(r) || lt.set(r, ie(r)), lt.get(r));
class tr {
  constructor({ baseUri: t = "", options: e = {}, fetcher: n } = {}) {
    m(this, "baseUri");
    m(this, "options");
    m(this, "fetch");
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
      Object.keys(s).includes("headers") && (s.headers = Ot(e.headers, s.headers)), e = { ...Tt(e), ...Tt(s) };
    }
    return e;
  }
  async request(t, e, n) {
    e = `${v(e)}`, n = this.mergeOptions({ method: t }, n), Object.keys(n).includes("headers") && (n.headers = new Headers(Ot(se, n.headers)));
    let s = () => {
    };
    try {
      if (ut(n == null ? void 0 : n.isLoading) && (n.isLoading.value = !0), ut(n == null ? void 0 : n.aborted)) {
        const i = new AbortController(), { signal: a } = i;
        n.signal = a, s = qt(n.aborted, () => i.abort(), { immediate: !0 });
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
  return Wt(JSON.stringify({ method: t == null ? void 0 : t.method, url: `${r}`, body: t == null ? void 0 : t.body, headers: n }));
};
class ue {
  constructor(t = ((e) => (e = window.fetch) == null ? void 0 : e.bind(window))()) {
    m(this, "fetch");
    m(this, "pendingRequests", []);
    return this.fetch = t, (n, s) => {
      if (!ae(s))
        return this.fetch(n, s).then(mt);
      const i = oe(n, s), a = this.pendingRequests.findIndex((d) => i === d.hash);
      if (a >= 0)
        return this.pendingRequests[a].promise;
      const l = this.fetch(n, s).then(mt);
      return this.pendingRequests.push({ hash: i, promise: l }), l.then(
        (d) => (this.removePendingRequest(i), d),
        (d) => {
          throw this.removePendingRequest(i), d;
        }
      );
    };
  }
  removePendingRequest(t) {
    const e = this.pendingRequests.findIndex((n) => t === n.hash);
    e >= 0 && this.pendingRequests.splice(e, 1);
  }
}
function er(r = void 0) {
  return new ue(r);
}
const et = (r, t = !0, e = []) => {
  if (typeof r != "object" || r == null)
    return r;
  const n = e.find((i) => i.orig === r);
  if (n != null)
    return n.cloned;
  let s = Object.assign(Object.create(Object.getPrototypeOf(r)), r);
  if (Array.isArray(r) && (s = Object.values(s)), e.push({ orig: r, cloned: s }), t)
    for (const i in s)
      typeof s[i] == "object" && s[i] != null && (s[i] = et(s[i], t, e));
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
class rr extends J {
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
function bt(r) {
  return r && r.__esModule && Object.prototype.hasOwnProperty.call(r, "default") ? r.default : r;
}
var Et = { exports: {} };
(function(r, t) {
  (function(e, n) {
    r.exports = n();
  })(vt, function() {
    var e = 1e3, n = 6e4, s = 36e5, i = "millisecond", a = "second", l = "minute", d = "hour", w = "day", I = "week", A = "month", z = "quarter", O = "year", $ = "date", f = "Invalid Date", S = /^(\d{4})[-/]?(\d{1,2})?[-/]?(\d{0,2})[Tt\s]*(\d{1,2})?:?(\d{1,2})?:?(\d{1,2})?[.:]?(\d+)?$/, C = /\[([^\]]+)]|YYYY|YY|M{1,4}|D{1,2}|d{1,4}|H{1,2}|h{1,2}|a|A|m{1,2}|s{1,2}|Z{1,2}|SSS/g, j = { name: "en", weekdays: "Sunday_Monday_Tuesday_Wednesday_Thursday_Friday_Saturday".split("_"), months: "January_February_March_April_May_June_July_August_September_October_November_December".split("_"), ordinal: function(y) {
      var c = ["th", "st", "nd", "rd"], o = y % 100;
      return "[" + y + (c[(o - 20) % 10] || c[o] || c[0]) + "]";
    } }, D = function(y, c, o) {
      var h = String(y);
      return !h || h.length >= c ? y : "" + Array(c + 1 - h.length).join(o) + y;
    }, L = { s: D, z: function(y) {
      var c = -y.utcOffset(), o = Math.abs(c), h = Math.floor(o / 60), u = o % 60;
      return (c <= 0 ? "+" : "-") + D(h, 2, "0") + ":" + D(u, 2, "0");
    }, m: function y(c, o) {
      if (c.date() < o.date())
        return -y(o, c);
      var h = 12 * (o.year() - c.year()) + (o.month() - c.month()), u = c.clone().add(h, A), g = o - u < 0, p = c.clone().add(h + (g ? -1 : 1), A);
      return +(-(h + (o - u) / (g ? u - p : p - u)) || 0);
    }, a: function(y) {
      return y < 0 ? Math.ceil(y) || 0 : Math.floor(y);
    }, p: function(y) {
      return { M: A, y: O, w: I, d: w, D: $, h: d, m: l, s: a, ms: i, Q: z }[y] || String(y || "").toLowerCase().replace(/s$/, "");
    }, u: function(y) {
      return y === void 0;
    } }, E = "en", R = {};
    R[E] = j;
    var V = "$isDayjsObject", F = function(y) {
      return y instanceof q || !(!y || !y[V]);
    }, H = function y(c, o, h) {
      var u;
      if (!c)
        return E;
      if (typeof c == "string") {
        var g = c.toLowerCase();
        R[g] && (u = g), o && (R[g] = o, u = g);
        var p = c.split("-");
        if (!u && p.length > 1)
          return y(p[0]);
      } else {
        var T = c.name;
        R[T] = c, u = T;
      }
      return !h && u && (E = u), u || !h && E;
    }, x = function(y, c) {
      if (F(y))
        return y.clone();
      var o = typeof c == "object" ? c : {};
      return o.date = y, o.args = arguments, new q(o);
    }, b = L;
    b.l = H, b.i = F, b.w = function(y, c) {
      return x(y, { locale: c.$L, utc: c.$u, x: c.$x, $offset: c.$offset });
    };
    var q = function() {
      function y(o) {
        this.$L = H(o.locale, null, !0), this.parse(o), this.$x = this.$x || o.x || {}, this[V] = !0;
      }
      var c = y.prototype;
      return c.parse = function(o) {
        this.$d = function(h) {
          var u = h.date, g = h.utc;
          if (u === null)
            return /* @__PURE__ */ new Date(NaN);
          if (b.u(u))
            return /* @__PURE__ */ new Date();
          if (u instanceof Date)
            return new Date(u);
          if (typeof u == "string" && !/Z$/i.test(u)) {
            var p = u.match(S);
            if (p) {
              var T = p[2] - 1 || 0, M = (p[7] || "0").substring(0, 3);
              return g ? new Date(Date.UTC(p[1], T, p[3] || 1, p[4] || 0, p[5] || 0, p[6] || 0, M)) : new Date(p[1], T, p[3] || 1, p[4] || 0, p[5] || 0, p[6] || 0, M);
            }
          }
          return new Date(u);
        }(o), this.init();
      }, c.init = function() {
        var o = this.$d;
        this.$y = o.getFullYear(), this.$M = o.getMonth(), this.$D = o.getDate(), this.$W = o.getDay(), this.$H = o.getHours(), this.$m = o.getMinutes(), this.$s = o.getSeconds(), this.$ms = o.getMilliseconds();
      }, c.$utils = function() {
        return b;
      }, c.isValid = function() {
        return this.$d.toString() !== f;
      }, c.isSame = function(o, h) {
        var u = x(o);
        return this.startOf(h) <= u && u <= this.endOf(h);
      }, c.isAfter = function(o, h) {
        return x(o) < this.startOf(h);
      }, c.isBefore = function(o, h) {
        return this.endOf(h) < x(o);
      }, c.$g = function(o, h, u) {
        return b.u(o) ? this[h] : this.set(u, o);
      }, c.unix = function() {
        return Math.floor(this.valueOf() / 1e3);
      }, c.valueOf = function() {
        return this.$d.getTime();
      }, c.startOf = function(o, h) {
        var u = this, g = !!b.u(h) || h, p = b.p(o), T = function(G, k) {
          var Q = b.w(u.$u ? Date.UTC(u.$y, k, G) : new Date(u.$y, k, G), u);
          return g ? Q : Q.endOf(w);
        }, M = function(G, k) {
          return b.w(u.toDate()[G].apply(u.toDate("s"), (g ? [0, 0, 0, 0] : [23, 59, 59, 999]).slice(k)), u);
        }, P = this.$W, _ = this.$M, N = this.$D, X = "set" + (this.$u ? "UTC" : "");
        switch (p) {
          case O:
            return g ? T(1, 0) : T(31, 11);
          case A:
            return g ? T(1, _) : T(0, _ + 1);
          case I:
            var B = this.$locale().weekStart || 0, rt = (P < B ? P + 7 : P) - B;
            return T(g ? N - rt : N + (6 - rt), _);
          case w:
          case $:
            return M(X + "Hours", 0);
          case d:
            return M(X + "Minutes", 1);
          case l:
            return M(X + "Seconds", 2);
          case a:
            return M(X + "Milliseconds", 3);
          default:
            return this.clone();
        }
      }, c.endOf = function(o) {
        return this.startOf(o, !1);
      }, c.$set = function(o, h) {
        var u, g = b.p(o), p = "set" + (this.$u ? "UTC" : ""), T = (u = {}, u[w] = p + "Date", u[$] = p + "Date", u[A] = p + "Month", u[O] = p + "FullYear", u[d] = p + "Hours", u[l] = p + "Minutes", u[a] = p + "Seconds", u[i] = p + "Milliseconds", u)[g], M = g === w ? this.$D + (h - this.$W) : h;
        if (g === A || g === O) {
          var P = this.clone().set($, 1);
          P.$d[T](M), P.init(), this.$d = P.set($, Math.min(this.$D, P.daysInMonth())).$d;
        } else
          T && this.$d[T](M);
        return this.init(), this;
      }, c.set = function(o, h) {
        return this.clone().$set(o, h);
      }, c.get = function(o) {
        return this[b.p(o)]();
      }, c.add = function(o, h) {
        var u, g = this;
        o = Number(o);
        var p = b.p(h), T = function(_) {
          var N = x(g);
          return b.w(N.date(N.date() + Math.round(_ * o)), g);
        };
        if (p === A)
          return this.set(A, this.$M + o);
        if (p === O)
          return this.set(O, this.$y + o);
        if (p === w)
          return T(1);
        if (p === I)
          return T(7);
        var M = (u = {}, u[l] = n, u[d] = s, u[a] = e, u)[p] || 1, P = this.$d.getTime() + o * M;
        return b.w(P, this);
      }, c.subtract = function(o, h) {
        return this.add(-1 * o, h);
      }, c.format = function(o) {
        var h = this, u = this.$locale();
        if (!this.isValid())
          return u.invalidDate || f;
        var g = o || "YYYY-MM-DDTHH:mm:ssZ", p = b.z(this), T = this.$H, M = this.$m, P = this.$M, _ = u.weekdays, N = u.months, X = u.meridiem, B = function(k, Q, nt, ot) {
          return k && (k[Q] || k(h, g)) || nt[Q].slice(0, ot);
        }, rt = function(k) {
          return b.s(T % 12 || 12, k, "0");
        }, G = X || function(k, Q, nt) {
          var ot = k < 12 ? "AM" : "PM";
          return nt ? ot.toLowerCase() : ot;
        };
        return g.replace(C, function(k, Q) {
          return Q || function(nt) {
            switch (nt) {
              case "YY":
                return String(h.$y).slice(-2);
              case "YYYY":
                return b.s(h.$y, 4, "0");
              case "M":
                return P + 1;
              case "MM":
                return b.s(P + 1, 2, "0");
              case "MMM":
                return B(u.monthsShort, P, N, 3);
              case "MMMM":
                return B(N, P);
              case "D":
                return h.$D;
              case "DD":
                return b.s(h.$D, 2, "0");
              case "d":
                return String(h.$W);
              case "dd":
                return B(u.weekdaysMin, h.$W, _, 2);
              case "ddd":
                return B(u.weekdaysShort, h.$W, _, 3);
              case "dddd":
                return _[h.$W];
              case "H":
                return String(T);
              case "HH":
                return b.s(T, 2, "0");
              case "h":
                return rt(1);
              case "hh":
                return rt(2);
              case "a":
                return G(T, M, !0);
              case "A":
                return G(T, M, !1);
              case "m":
                return String(M);
              case "mm":
                return b.s(M, 2, "0");
              case "s":
                return String(h.$s);
              case "ss":
                return b.s(h.$s, 2, "0");
              case "SSS":
                return b.s(h.$ms, 3, "0");
              case "Z":
                return p;
            }
            return null;
          }(k) || p.replace(":", "");
        });
      }, c.utcOffset = function() {
        return 15 * -Math.round(this.$d.getTimezoneOffset() / 15);
      }, c.diff = function(o, h, u) {
        var g, p = this, T = b.p(h), M = x(o), P = (M.utcOffset() - this.utcOffset()) * n, _ = this - M, N = function() {
          return b.m(p, M);
        };
        switch (T) {
          case O:
            g = N() / 12;
            break;
          case A:
            g = N();
            break;
          case z:
            g = N() / 3;
            break;
          case I:
            g = (_ - P) / 6048e5;
            break;
          case w:
            g = (_ - P) / 864e5;
            break;
          case d:
            g = _ / s;
            break;
          case l:
            g = _ / n;
            break;
          case a:
            g = _ / e;
            break;
          default:
            g = _;
        }
        return u ? g : b.a(g);
      }, c.daysInMonth = function() {
        return this.endOf(A).$D;
      }, c.$locale = function() {
        return R[this.$L];
      }, c.locale = function(o, h) {
        if (!o)
          return this.$L;
        var u = this.clone(), g = H(o, h, !0);
        return g && (u.$L = g), u;
      }, c.clone = function() {
        return b.w(this.$d, this);
      }, c.toDate = function() {
        return new Date(this.valueOf());
      }, c.toJSON = function() {
        return this.isValid() ? this.toISOString() : null;
      }, c.toISOString = function() {
        return this.$d.toISOString();
      }, c.toString = function() {
        return this.$d.toUTCString();
      }, y;
    }(), K = q.prototype;
    return x.prototype = K, [["$ms", i], ["$s", a], ["$m", l], ["$H", d], ["$W", w], ["$M", A], ["$y", O], ["$D", $]].forEach(function(y) {
      K[y[1]] = function(c) {
        return this.$g(c, y[0], y[1]);
      };
    }), x.extend = function(y, c) {
      return y.$i || (y(c, q, x), y.$i = !0), x;
    }, x.locale = H, x.isDayjs = F, x.unix = function(y) {
      return x(1e3 * y);
    }, x.en = R[E], x.Ls = R, x.p = {}, x;
  });
})(Et);
var ce = Et.exports;
const U = /* @__PURE__ */ bt(ce);
var Pt = { exports: {} };
(function(r, t) {
  (function(e, n) {
    r.exports = n();
  })(vt, function() {
    var e = "minute", n = /[+-]\d\d(?::?\d\d)?/g, s = /([+-]|\d\d)/g;
    return function(i, a, l) {
      var d = a.prototype;
      l.utc = function(f) {
        var S = { date: f, utc: !0, args: arguments };
        return new a(S);
      }, d.utc = function(f) {
        var S = l(this.toDate(), { locale: this.$L, utc: !0 });
        return f ? S.add(this.utcOffset(), e) : S;
      }, d.local = function() {
        return l(this.toDate(), { locale: this.$L, utc: !1 });
      };
      var w = d.parse;
      d.parse = function(f) {
        f.utc && (this.$u = !0), this.$utils().u(f.$offset) || (this.$offset = f.$offset), w.call(this, f);
      };
      var I = d.init;
      d.init = function() {
        if (this.$u) {
          var f = this.$d;
          this.$y = f.getUTCFullYear(), this.$M = f.getUTCMonth(), this.$D = f.getUTCDate(), this.$W = f.getUTCDay(), this.$H = f.getUTCHours(), this.$m = f.getUTCMinutes(), this.$s = f.getUTCSeconds(), this.$ms = f.getUTCMilliseconds();
        } else
          I.call(this);
      };
      var A = d.utcOffset;
      d.utcOffset = function(f, S) {
        var C = this.$utils().u;
        if (C(f))
          return this.$u ? 0 : C(this.$offset) ? A.call(this) : this.$offset;
        if (typeof f == "string" && (f = function(E) {
          E === void 0 && (E = "");
          var R = E.match(n);
          if (!R)
            return null;
          var V = ("" + R[0]).match(s) || ["-", 0, 0], F = V[0], H = 60 * +V[1] + +V[2];
          return H === 0 ? 0 : F === "+" ? H : -H;
        }(f), f === null))
          return this;
        var j = Math.abs(f) <= 16 ? 60 * f : f;
        if (j === 0)
          return this.utc(S);
        var D = this.clone();
        if (S)
          return D.$offset = j, D.$u = !1, D;
        var L = this.$u ? this.toDate().getTimezoneOffset() : -1 * this.utcOffset();
        return (D = this.local().add(j + L, e)).$offset = j, D.$x.$localOffset = L, D;
      };
      var z = d.format;
      d.format = function(f) {
        var S = f || (this.$u ? "YYYY-MM-DDTHH:mm:ss[Z]" : "");
        return z.call(this, S);
      }, d.valueOf = function() {
        var f = this.$utils().u(this.$offset) ? 0 : this.$offset + (this.$x.$localOffset || this.$d.getTimezoneOffset());
        return this.$d.valueOf() - 6e4 * f;
      }, d.isUTC = function() {
        return !!this.$u;
      }, d.toISOString = function() {
        return this.toDate().toISOString();
      }, d.toString = function() {
        return this.toDate().toUTCString();
      };
      var O = d.toDate;
      d.toDate = function(f) {
        return f === "s" && this.$offset ? l(this.format("YYYY-MM-DD HH:mm:ss:SSS")).toDate() : O.call(this);
      };
      var $ = d.diff;
      d.diff = function(f, S, C) {
        if (f && this.$u === f.$u)
          return $.call(this, f, S, C);
        var j = this.local(), D = l(f).local();
        return $.call(j, D, S, C);
      };
    };
  });
})(Pt);
var le = Pt.exports;
const Ct = /* @__PURE__ */ bt(le);
var Yt = { exports: {} };
(function(r, t) {
  (function(e, n) {
    r.exports = n();
  })(vt, function() {
    var e = { year: 0, month: 1, day: 2, hour: 3, minute: 4, second: 5 }, n = {};
    return function(s, i, a) {
      var l, d = function(z, O, $) {
        $ === void 0 && ($ = {});
        var f = new Date(z), S = function(C, j) {
          j === void 0 && (j = {});
          var D = j.timeZoneName || "short", L = C + "|" + D, E = n[L];
          return E || (E = new Intl.DateTimeFormat("en-US", { hour12: !1, timeZone: C, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", timeZoneName: D }), n[L] = E), E;
        }(O, $);
        return S.formatToParts(f);
      }, w = function(z, O) {
        for (var $ = d(z, O), f = [], S = 0; S < $.length; S += 1) {
          var C = $[S], j = C.type, D = C.value, L = e[j];
          L >= 0 && (f[L] = parseInt(D, 10));
        }
        var E = f[3], R = E === 24 ? 0 : E, V = f[0] + "-" + f[1] + "-" + f[2] + " " + R + ":" + f[4] + ":" + f[5] + ":000", F = +z;
        return (a.utc(V).valueOf() - (F -= F % 1e3)) / 6e4;
      }, I = i.prototype;
      I.tz = function(z, O) {
        if (z === void 0 && (z = l), !this.isValid())
          return this;
        var $, f = this.utcOffset(), S = this.toDate(), C = S.toLocaleString("en-US", { timeZone: z }), j = w(+S, z);
        if (!Number(j))
          $ = this.utcOffset(0, O);
        else if ($ = a(C, { locale: this.$L }).$set("millisecond", this.$ms).utcOffset(j, !0), O) {
          var D = $.utcOffset();
          $ = $.add(f - D, "minute");
        }
        return $.$x.$timezone = z, $;
      }, I.offsetName = function(z) {
        var O = this.$x.$timezone || a.tz.guess(), $ = d(this.valueOf(), O, { timeZoneName: z }).find(function(f) {
          return f.type.toLowerCase() === "timezonename";
        });
        return $ && $.value;
      };
      var A = I.startOf;
      I.startOf = function(z, O) {
        if (!this.$x || !this.$x.$timezone)
          return A.call(this, z, O);
        var $ = a(this.format("YYYY-MM-DD HH:mm:ss:SSS"), { locale: this.$L });
        return A.call($, z, O).tz(this.$x.$timezone, !0);
      }, a.tz = function(z, O, $) {
        var f = $ && O, S = $ || O || l, C = w(+a(), S);
        if (typeof z != "string")
          return a(z).tz(S);
        var j = a.utc(z, f).valueOf();
        if (Number.isNaN(j)) {
          var D = a(NaN);
          return D.$x.$timezone = S, D;
        }
        var L = function(F, H, x) {
          var b = F - 60 * H * 1e3, q = w(b, x);
          if (H === q)
            return [b, H];
          var K = w(b -= 60 * (q - H) * 1e3, x);
          return q === K ? [b, q] : [F - 60 * Math.min(q, K) * 1e3, Math.max(q, K)];
        }(j, C, S), E = L[0], R = L[1], V = a(E).utcOffset(R);
        return V.$x.$timezone = S, V;
      }, a.tz.guess = function() {
        return Intl.DateTimeFormat().resolvedOptions().timeZone;
      }, a.tz.setDefault = function(z) {
        l = z;
      };
    };
  });
})(Yt);
var fe = Yt.exports;
const At = /* @__PURE__ */ bt(fe);
U.extend(Ct);
U.extend(At);
class he extends J {
  constructor({ after: e = null, before: n = null } = {}, { withTime: s = !0, useUserTimezone: i = !0 } = {}) {
    super();
    m(this, "after");
    m(this, "before");
    m(this, "normalizedFormat");
    m(this, "useUserTimezone");
    this.after = e, this.before = n, this.normalizedFormat = s ? "YYYY-MM-DD[T]HH:mm:ss[Z]" : "YYYY-MM-DD", this.useUserTimezone = i;
  }
  normalize() {
    this.constructor.ensureTimezoneIsSet();
    const e = this.useUserTimezone ? this.constructor.userTimezone : "UTC";
    let n = null, s = null;
    return Z(this.after) || (n = U.tz(this.after, e).hour(0).minute(0).second(0).tz("UTC").format(this.normalizedFormat)), Z(this.before) || (s = U.tz(this.before, e).hour(0).minute(0).second(0).add(1, "day").subtract(1, "second").tz("UTC").format(this.normalizedFormat)), { after: n, before: s };
  }
  async denormalize(e) {
    this.constructor.ensureTimezoneIsSet(), this.after = null, this.before = null, Z(e.after) || (this.after = this.useUserTimezone ? U.tz(e.after, "UTC").tz(this.constructor.userTimezone) : U.tz(e.after, "UTC"), this.after = this.after.hour(0).minute(0).second(0).format("YYYY-MM-DD")), Z(e.before) || (this.before = this.useUserTimezone ? U.tz(e.before, "UTC").tz(this.constructor.userTimezone) : U.tz(e.before, "UTC"), this.before = this.before.hour(0).minute(0).second(0).add(1, "day").subtract(1, "second").format("YYYY-MM-DD"));
  }
  static ensureTimezoneIsSet() {
    this.constructor.userTimezone = this.constructor.userTimezone ?? (U.tz.guess() || "UTC");
  }
}
m(he, "userTimezone");
U.extend(Ct);
U.extend(At);
class de extends J {
  constructor({ after: e = null, before: n = null } = {}) {
    super();
    m(this, "after");
    m(this, "before");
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
m(de, "userTimezone");
function me(r) {
  return r == null ? !0 : typeof r == "string" ? r.trim().length === 0 : typeof r == "function" || Array.isArray(r) ? r.length === 0 : r instanceof Object ? Object.keys(r).length === 0 : !1;
}
function yt(r) {
  if (!(r instanceof Object))
    return r;
  if (Array.isArray(r))
    return r.map(yt);
  const t = { ...r };
  return Object.keys(t).forEach((e) => {
    t[e] instanceof Object && (t[e] = yt(t[e])), me(t[e]) && delete t[e];
  }), t;
}
class nr {
  constructor(t = {}) {
    m(this, "_filters", []);
    if (!(t instanceof Object))
      throw Error("A FilterCollection expects an object.");
    Object.keys(t).forEach((e) => {
      if (!(t[e] instanceof J))
        throw Error(`Filter ${e} doesn't extend the Filter class.`);
      this[e] = t[e], this._filters.push(e);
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
      s instanceof J && typeof t[n] < "u" && e.push(s.denormalize(t[n]));
    }
    return e.length > 0 && await Promise.all(e), this;
  }
}
async function sr(r = {}, t = {
  preserveQuery: !1,
  targetRoute: void 0
}) {
  if (typeof r != "function")
    throw Error("initialState should be provided as a function.");
  const e = Bt(), n = Gt(), s = W(r());
  async function i(w) {
    Object.assign(v(s), await v(s).denormalize(w.query));
  }
  function a() {
    s.value = et(r());
  }
  function l(w = {}) {
    const I = {};
    return t.preserveQuery === !0 && Object.assign(I, e.query), Object.assign(I, v(s).normalize(), w);
  }
  async function d(w = {}) {
    const I = v(t.targetRoute) ?? e;
    await n.push(Object.assign({ ...I }, { query: l(w) }));
  }
  return Kt((w) => i(w)), await i(e), {
    filters: s,
    buildQueryParams: l,
    submit: d,
    clear: a
  };
}
const ir = async ({ state: r = {}, methods: t = {}, name: e = "store" } = {}) => {
  r = tt(r);
  const n = [], s = {
    name: e,
    state: r,
    ...Object.keys(t).reduce(function(i, a) {
      const l = t[a];
      return i[a] = function() {
        return l(r, ...arguments);
      }, i;
    }, {}),
    async use(i) {
      return n.push(i), await i.install(this), this;
    },
    async reconciliate(i = !1) {
      const a = n.filter(({ reconciliate: l }) => typeof l == "function");
      if (i === !1)
        return Promise.all(a.map((l) => l.reconciliate(this)));
      for (const l of a)
        await l.reconciliate(this);
    }
  };
  return s.install = (i) => i.provide(e, { ...s, state: ht(r) }), s;
}, _t = (r = "store") => jt(r);
class ye {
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
const ar = (r, t) => _t(t).state.endpoints[r];
function it(r) {
  return r = v(r), r == null ? !1 : Object.keys(r).includes("@id") && r["@id"] != null;
}
function Y(r) {
  return r = v(r), r === null ? null : typeof r == "string" ? r : (wt(r), r["@id"]);
}
function ge(r) {
  const t = Y(r);
  return t.substring(t.lastIndexOf("/") + 1);
}
function or(r) {
  return r.map(Y);
}
function ur(r) {
  return r.map(ge);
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
function pe(r, t) {
  if (r = v(r), r = Array.from(r).map(v), t = v(t), Array.isArray(t)) {
    const e = t;
    for (const n of e)
      if (pe(r, n))
        return !0;
    return !1;
  }
  for (const e of r)
    if (at(e, t))
      return !0;
  return !1;
}
function cr(r, t) {
  const e = r.findIndex((n) => at(n, t));
  return e >= 0 && r.splice(e, 1), r;
}
function lr(r, t) {
  const e = r.find((n) => at(n, t));
  return typeof e > "u" ? null : e;
}
function fr(r, t) {
  return r.findIndex((e) => at(e, t));
}
function hr(r, t) {
  return r.filter((e) => e["@type"] === t);
}
function dr(r) {
  Object.assign(r, r.map((t) => Y(t)));
}
function mr(r, t) {
  return r = v(r), wt(r), Object.assign({ "@id": r["@id"], "@type": r["@type"] }, t);
}
class Ut extends Error {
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
class ve {
  constructor() {
    m(this, "id");
    m(this, "propertyPath");
    m(this, "message");
    m(this, "code");
    this.id = Xt();
  }
}
class be extends Ut {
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
    this._violations = e.map((n) => Object.assign(new ve(), n));
  }
  getPropertyPaths() {
    return [...new Set(this.violations.map(({ propertyPath: e }) => e))];
  }
  getViolations(e) {
    const n = Array.from(arguments);
    return n.length === 0 ? this.violations : Z(n[0]) ? this.violations.filter((s) => Z(s.propertyPath)) : this.violations.filter((s) => e === s.propertyPath);
  }
}
class $e {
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
function we(r) {
  if (typeof r != "object" || r == null)
    throw Error("Invalid object.");
  return Object.keys(r).forEach((t) => delete r[t]), r;
}
function Dt(r) {
  return it(r) ? Y(r) : r;
}
function Se(r) {
  const t = et(r), e = Object.keys(t);
  for (const n of e) {
    const s = t[n];
    Array.isArray(s) ? t[n] = s.map((i) => Dt(i)) : typeof s == "object" && s != null && (t[n] = Dt(s));
  }
  return t;
}
function xt(r, t) {
  return r = we(r), Object.assign(r, t);
}
function yr(r) {
  const t = _t(), e = W(v(r)), n = tt(et(v(r))), s = dt(() => !it(v(n))), i = W(!1), a = dt(() => JSON.stringify(v(n)) !== JSON.stringify(v(e)));
  return { item: n, isUnsavedDraft: a, isCreationMode: s, isSubmitting: i, reset: (w) => xt(n, et(v(w ?? r))), submit: async (w) => {
    ut(w) && (w = v(w));
    try {
      i.value = !0;
      const I = await t.upsertItem(Se(w ?? n));
      return e.value = I, xt(n, et(I)), I;
    } finally {
      i.value = !1;
    }
  } };
}
function gr() {
  const r = W([]), t = (i) => {
    i = v(i), i.querySelectorAll("[name]").forEach(function(a) {
      a.setCustomValidity("");
    }), r.value = [];
  }, e = (i, a = !0) => {
    i = v(i);
    const l = i.checkValidity();
    return !l && a && i.reportValidity(), l;
  }, n = (i, a) => {
    t(i), Array.from(a).forEach((l) => s(i, l)), e(i);
  }, s = (i, { propertyPath: a, message: l }) => {
    i = v(i);
    const d = i.querySelector(`[name='${a}']`);
    d == null || d.setCustomValidity(l), d || r.value.push({ propertyPath: a, message: l });
  };
  return { resetValidity: t, bindViolations: n, unmappedViolations: r, validate: e };
}
let gt;
const ze = 1, Te = 2;
class Oe {
  constructor(t, e) {
    m(this, "readyState", ze);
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
    this.readyState = Te;
  }
  triggerEvent(t) {
    this.onmessage(t);
  }
  triggerError(t) {
    this.onerror(t);
  }
}
const De = () => {
  var r, t, e;
  return typeof process < "u" && ((r = process == null ? void 0 : process.env) == null ? void 0 : r.NODE_ENV) === "test" || ((e = (t = import.meta) == null ? void 0 : t.env) == null ? void 0 : e.NODE_ENV) === "test";
};
De() ? gt = Oe : gt = window.EventSource;
const xe = gt, pr = (r, t) => {
  const e = new je(r, t);
  return Object.assign(e, {
    install(n) {
      n.provide("mercure", e);
    }
  });
}, Me = () => jt("mercure");
function Ie(r, t) {
  return r.length === t.length && r.every((e) => t.includes(e));
}
class je {
  constructor(t, e = {}) {
    m(this, "hub");
    m(this, "options");
    m(this, "connection");
    m(this, "subscribedTopics");
    m(this, "endpoint");
    m(this, "emitter");
    m(this, "lastEventId");
    Object.assign(this, { hub: t, options: tt(e) }), this.lastEventId = W(), this.subscribedTopics = W([]), this.endpoint = dt(() => {
      const n = new URL(this.hub), s = v(this.subscribedTopics);
      return s.includes("*") ? n.searchParams.append("topic", "*") : s.forEach((i) => n.searchParams.append("topic", i)), v(this.lastEventId) && n.searchParams.append("Last-Event-ID", v(this.lastEventId)), n.toString();
    }), this.emitter = te();
  }
  subscribe(t = ["*"], e = !0) {
    Array.isArray(t) || (t = [t]);
    const n = Array.from(v(this.subscribedTopics)), s = [.../* @__PURE__ */ new Set([...v(this.subscribedTopics), ...t])];
    this.subscribedTopics.value = s, e && !Ie(n, s) && this.listen();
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
    this.stop(), this.connection = new xe(v(this.endpoint), this.options), this.connection.onopen = () => this.emitter.emit("open", { endpoint: v(this.endpoint) }), this.connection.onmessage = (t) => (this.lastEventId.value = t.lastEventId, this.emitter.emit("message", t)), this.connection.onerror = (t) => {
      this.emitter.emit("error", t), typeof this.options.reconnectInterval == "number" && (this.stop(), setTimeout(() => this.connect(), this.options.reconnectInterval));
    };
  }
  stop() {
    var t;
    (t = this.connection) == null || t.close(), this.connection = void 0;
  }
}
const Rt = (r, t) => Object.assign(t, r), kt = () => {
};
function Ee(r, t, e = ["*"], n = Rt, s = kt) {
  Array.isArray(t) || (t = [t]), Array.isArray(e) || (e = [e]);
  const i = (a) => {
    try {
      const l = JSON.parse(a.data);
      if (!it(l))
        return;
      if (Object.keys(l).length === 1) {
        s(Y(l));
        return;
      }
      for (const d of t)
        at(Y(l), d) && n(l, v(d));
    } catch (l) {
      console.debug(l);
    }
  };
  return r.addListener(i), r.subscribe(e), i;
}
const Pe = (r, t, e) => {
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
}, vr = (r, t = { removeListenersOnUnmount: !0 }) => {
  r = r ?? Me();
  const e = [];
  return t.removeListenersOnUnmount && Jt(() => {
    for (const s of e)
      r.removeListener(s);
  }), {
    synchronize: (s, i = ["*"], a = Rt, l = kt) => {
      const d = Ee(r, s, i, a, l);
      return e.push(d), d;
    },
    on(s, i) {
      const a = Pe(r, s, i);
      return e.push(a), a;
    }
  };
}, Ce = {
  "hydra:Collection": $e,
  "hydra:Error": Ut,
  ConstraintViolationList: be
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
const Lt = (r, t) => t in r && Object.prototype.hasOwnProperty.call(r, t), ft = (r, t) => Lt(r, t) ? r[t] : null, It = async (r) => {
  const t = Qt(), e = W(!1);
  let n = !1, s;
  const i = t.run(() => Zt(
    async () => (n = !1, r()),
    void 0,
    {
      evaluating: e,
      onError: (a) => {
        n = !0, s = a;
      }
    }
  ));
  if (await zt(e).toBe(!0), await zt(e).toBe(!1), n)
    throw t.stop(), s;
  return i;
}, Ye = function(r) {
  throw r;
};
class br {
  constructor(t, e = {}) {
    m(this, "api");
    m(this, "endpoints");
    m(this, "classmap");
    this.api = t;
    const { endpoints: n, classmap: s } = e;
    this.endpoints = new ye(n ?? {}), this.classmap = { ...Ce, ...s }, this.errorHandler = e.errorHandler ?? Ye;
  }
  factory(t, e) {
    for (const n in this.classmap)
      if (n === (t["@type"] ?? t)) {
        const s = this.classmap[n];
        return t instanceof s ? t : (t = Object.assign(new s(), t), e && Object.assign(t, { statusCode: e }), tt(t));
      }
    return t;
  }
  storeItem({ state: t }, e) {
    const n = Y(e);
    return Lt(t.items, n) ? Object.assign(t.items[n], e) : t.items[n] = W(e), t.items[n];
  }
  removeItem({ state: t }, e) {
    const n = Y(e);
    delete t.items[n];
  }
  async clearItems({ state: t }) {
    t.items = tt(new Mt());
  }
  async handle(t, { errorHandler: e = this.errorHandler } = {}) {
    var n, s, i, a;
    try {
      const { data: l } = await t();
      return this.factory(l);
    } catch (l) {
      typeof ((n = l.response) == null ? void 0 : n.data) == "object" && ((s = l.response) == null ? void 0 : s.data) != null && (l = this.factory(l.response.data, (i = l.response) == null ? void 0 : i.status)), l.statusCode = l.statusCode ?? ((a = l.response) == null ? void 0 : a.status), e(l);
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
    const s = Y(e), i = ft(t.items, s);
    return i ?? await this.fetchItem({ state: t }, s, n);
  }
  async fetchCollection({ state: t }, e, n) {
    let s = new st(`${e}`);
    n != null && n.groups && (s = s.withQuery(`${new ct(s.getQuery()).withParam("groups", n.groups)}`));
    const i = await this.handle(() => this.api.get(`${s}`, n), n);
    if (i === void 0)
      return;
    i["hydra:member"] = i["hydra:member"].map((d) => this.factory(d));
    const a = this.factory(i);
    if ((n == null ? void 0 : n.store) ?? !1)
      for (const d of a["hydra:member"])
        this.storeItem({ state: t }, d);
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
    await this.handle(() => this.api.delete(s, n), n), e = ft(t.items, s), e !== null && this.removeItem({ state: t }, e);
  }
  async getRelation({ state: t }, e, n = {}) {
    if (e === null)
      return null;
    if (typeof e == "function")
      return It(() => this.getRelation({ state: t }, e(), n));
    const s = (n.useExisting ?? !0) !== !1;
    if (s && (typeof v(e) == "string" || it(e))) {
      const i = ft(t.items, Y(e));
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
    return typeof e == "function" ? It(() => this.getRelations({ state: t }, e(), n)) : Promise.all(e.map((s) => this.getRelation({ state: t }, s, n)));
  }
  async install(t) {
    t.state.items = tt(new Mt()), t.state.endpoints = ht(this.endpoints), t.state.classmap = ht(this.classmap), t.storeItem = (e) => this.storeItem(t, e), t.removeItem = (e) => this.removeItem(t, e), t.clearItems = () => this.clearItems(t), t.getItem = (e, n) => this.getItem(t, e, n), t.fetchItem = (e, n) => this.fetchItem(t, e, n), t.fetchCollection = (e, n) => this.fetchCollection(t, e, n), t.createItem = (e, n) => this.createItem(t, e, n), t.updateItem = (e, n) => this.updateItem(t, e, n), t.upsertItem = (e, n) => this.upsertItem(t, e, n), t.deleteItem = (e, n) => this.deleteItem(t, e, n), t.getRelation = (e, n) => this.getRelation(t, e, n), t.getRelations = (e, n) => this.getRelations(t, e, n), t.endpoint = (e) => t.state.endpoints[e], t.getItemsByType = (e) => t.state.items.filter((n) => e === n["@type"]), t.factory = (e, n) => (n = n ?? e, typeof e == "string" && (n["@type"] = e), this.factory(n));
  }
}
function Ht(r) {
  if (typeof r == "string")
    return r;
  try {
    return Y(r);
  } catch {
    return null;
  }
}
function Ae(r) {
  return r.map((t) => Ht(t));
}
async function Nt(r, t) {
  try {
    return await t.getItem(r);
  } catch {
    return null;
  }
}
async function _e(r, t) {
  return Promise.all(r.map((e) => Nt(e, t)));
}
class $r extends J {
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
    return this.multiple || this.items.length > 1 ? Ae(this.items) : Ht(this.item);
  }
  async denormalize(e) {
    if (Array.isArray(e)) {
      this.items = await _e(e, this.store);
      return;
    }
    this.items = [await Nt(e, this.store)];
  }
}
const Ue = {
  asc: "desc",
  desc: "asc"
};
class wr extends J {
  constructor(e = {}) {
    super();
    m(this, "order");
    this.order = e;
  }
  revert() {
    const e = {};
    for (const n in this.order) {
      const s = this.order[n];
      e[n] = Ue[s] ?? s;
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
class Sr extends J {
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
class zr extends J {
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
class Tr extends J {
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
function Or({ itemsPerPage: r, currentPage: t, totalItems: e }) {
  return e == null ? new Le({ itemsPerPage: r, currentPage: t }) : new ke({ itemsPerPage: r, currentPage: t, totalItems: e });
}
function Re(r) {
  return Array.from({ length: r }, (t, e) => e + 1);
}
class St {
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
    return this._pages === void 0 && (this._pages = Re(this.lastPage)), this._pages;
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
    return new He(this, t, e);
  }
}
class ke extends St {
  constructor({ itemsPerPage: t, currentPage: e, totalItems: n }) {
    super({ itemsPerPage: t, currentPage: e }), this.totalItems = parseInt(n), this.lastPage = Math.max(1, Math.ceil(this.totalItems / Math.max(1, this.itemsPerPage))), this.nextPage = Math.min(this.lastPage, this.currentPage + 1);
  }
}
class Le extends St {
  constructor({ itemsPerPage: t, currentPage: e, totalItems: n }) {
    super({ itemsPerPage: t, currentPage: e, totalItems: n }), this.nextPage = this.lastPage = this.currentPage + 1;
  }
}
class He extends St {
  constructor(t, e, n = !1) {
    super(t), Object.assign(this, t);
    const s = [];
    n && s.push(1);
    for (let i = 1; i <= this.lastPage; i++)
      i === this.currentPage && s.push(i), i < this.currentPage && i >= this.currentPage - e && s.push(i), i > this.currentPage && i <= this.currentPage + e && s.push(i);
    n && s.push(this.lastPage), this._pages = [...new Set(s)];
  }
}
class Ne {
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
function Dr({ fields: r, preload: t } = {}) {
  return Object.assign(new Ne(), { fields: r }, { preload: t }).headers;
}
export {
  ne as AbortError,
  tr as ApiClient,
  rr as ArrayFilter,
  be as ConstraintViolationList,
  he as DateRangeFilter,
  de as DatetimeRangeFilter,
  Oe as FakeEventSource,
  nr as FilterCollection,
  re as HttpError,
  $e as HydraCollection,
  $t as HydraEndpoint,
  ye as HydraEndpoints,
  Ut as HydraError,
  br as HydraPlugin,
  $r as ItemFilter,
  je as Mercure,
  wr as OrderFilter,
  Sr as RangeFilter,
  zr as TextFilter,
  Tr as TruthyFilter,
  ve as Violation,
  at as areSameIris,
  wt as checkValidItem,
  et as clone,
  pe as containsIri,
  pr as createMercure,
  Or as createPager,
  ir as createStore,
  ge as getId,
  ur as getIds,
  Y as getIri,
  or as getIris,
  lr as getItemByIri,
  fr as getItemIndexByIri,
  hr as getItemsByType,
  it as hasIri,
  Ee as mercureSync,
  dr as normalizeIris,
  Se as normalizeItemRelations,
  Pe as on,
  mr as partialItem,
  ar as useEndpoint,
  sr as useFilters,
  gr as useFormValidation,
  yr as useItemForm,
  Me as useMercure,
  vr as useMercureSync,
  _t as useStore,
  Dr as vulcain,
  er as withoutDuplicates,
  cr as withoutIri
};

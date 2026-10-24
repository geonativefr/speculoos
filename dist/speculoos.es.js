var Nt = Object.defineProperty;
var Vt = (r, t, e) => t in r ? Nt(r, t, { enumerable: !0, configurable: !0, writable: !0, value: e }) : r[t] = e;
var m = (r, t, e) => (Vt(r, typeof t != "symbol" ? t + "" : t, e), e);
import { whenever as Ft } from "@vueuse/core";
import { unref as v, isRef as ut, ref as W, reactive as tt, readonly as ht, inject as It, computed as dt, onUnmounted as qt, effectScope as Zt, watchEffect as Jt } from "vue";
import zt from "clone-deep";
import Qt from "md5";
import Z from "is-empty";
import { useRoute as Wt, useRouter as Bt, onBeforeRouteUpdate as Gt } from "vue-router";
import { URI as st, QueryString as ct } from "psr7-js";
import { v4 as Kt } from "uuid";
import Xt from "mitt";
import te from "uri-templates";
class ee extends Error {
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
class re extends Error {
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
}, ne = {
  Accept: "application/ld+json, application/json"
}, se = async (r) => {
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
}, lt = /* @__PURE__ */ new WeakMap(), mt = (r) => (lt.has(r) || lt.set(r, se(r)), lt.get(r));
class Xe {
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
      Object.keys(s).includes("headers") && (s.headers = Tt(e.headers, s.headers)), e = { ...zt(e), ...zt(s) };
    }
    return e;
  }
  async request(t, e, n) {
    e = `${v(e)}`, n = this.mergeOptions({ method: t }, n), Object.keys(n).includes("headers") && (n.headers = new Headers(Tt(ne, n.headers)));
    let s = () => {
    };
    try {
      if (ut(n == null ? void 0 : n.isLoading) && (n.isLoading.value = !0), ut(n == null ? void 0 : n.aborted)) {
        const i = new AbortController(), { signal: a } = i;
        n.signal = a, s = Ft(n.aborted, () => i.abort(), { immediate: !0 });
      }
      try {
        const i = await this.fetch(e, n);
        return ee.guard(i);
      } catch (i) {
        throw i.name === "AbortError" ? new re(i.reason) : i;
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
const ie = (r) => (r == null ? void 0 : r.signal) == null && ((r == null ? void 0 : r.body) == null || typeof r.body == "string"), ae = (r, t) => {
  const e = pt(t == null ? void 0 : t.headers) ?? {}, n = Object.keys(e).map((s) => [s.toLowerCase(), `${e[s]}`]).sort(([s], [i]) => s < i ? -1 : s > i ? 1 : 0);
  return Qt(JSON.stringify({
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
class oe {
  constructor(t = ((e) => (e = window.fetch) == null ? void 0 : e.bind(window))()) {
    m(this, "fetch");
    m(this, "pendingRequests", []);
    return this.fetch = t, (n, s) => {
      if (!ie(s))
        return this.fetch(n, s).then(mt);
      const i = ae(n, s), a = this.pendingRequests.findIndex((f) => i === f.hash);
      if (a >= 0)
        return this.pendingRequests[a].promise;
      const u = this.fetch(n, s).then(mt);
      return this.pendingRequests.push({ hash: i, promise: u }), u.then(
        (f) => (this.removePendingRequest(i), f),
        (f) => {
          throw this.removePendingRequest(i), f;
        }
      );
    };
  }
  removePendingRequest(t) {
    const e = this.pendingRequests.findIndex((n) => t === n.hash);
    e >= 0 && this.pendingRequests.splice(e, 1);
  }
}
function tr(r = void 0) {
  return new oe(r);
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
class er extends J {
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
var jt = { exports: {} };
(function(r, t) {
  (function(e, n) {
    r.exports = n();
  })(vt, function() {
    var e = 1e3, n = 6e4, s = 36e5, i = "millisecond", a = "second", u = "minute", f = "hour", b = "day", D = "week", j = "month", z = "quarter", O = "year", w = "date", h = "Invalid Date", S = /^(\d{4})[-/]?(\d{1,2})?[-/]?(\d{0,2})[Tt\s]*(\d{1,2})?:?(\d{1,2})?:?(\d{1,2})?[.:]?(\d+)?$/, Y = /\[([^\]]+)]|YYYY|YY|M{1,4}|D{1,2}|d{1,4}|H{1,2}|h{1,2}|a|A|m{1,2}|s{1,2}|Z{1,2}|SSS/g, E = { name: "en", weekdays: "Sunday_Monday_Tuesday_Wednesday_Thursday_Friday_Saturday".split("_"), months: "January_February_March_April_May_June_July_August_September_October_November_December".split("_"), ordinal: function(y) {
      var l = ["th", "st", "nd", "rd"], o = y % 100;
      return "[" + y + (l[(o - 20) % 10] || l[o] || l[0]) + "]";
    } }, x = function(y, l, o) {
      var d = String(y);
      return !d || d.length >= l ? y : "" + Array(l + 1 - d.length).join(o) + y;
    }, L = { s: x, z: function(y) {
      var l = -y.utcOffset(), o = Math.abs(l), d = Math.floor(o / 60), c = o % 60;
      return (l <= 0 ? "+" : "-") + x(d, 2, "0") + ":" + x(c, 2, "0");
    }, m: function y(l, o) {
      if (l.date() < o.date())
        return -y(o, l);
      var d = 12 * (o.year() - l.year()) + (o.month() - l.month()), c = l.clone().add(d, j), g = o - c < 0, p = l.clone().add(d + (g ? -1 : 1), j);
      return +(-(d + (o - c) / (g ? c - p : p - c)) || 0);
    }, a: function(y) {
      return y < 0 ? Math.ceil(y) || 0 : Math.floor(y);
    }, p: function(y) {
      return { M: j, y: O, w: D, d: b, D: w, h: f, m: u, s: a, ms: i, Q: z }[y] || String(y || "").toLowerCase().replace(/s$/, "");
    }, u: function(y) {
      return y === void 0;
    } }, P = "en", R = {};
    R[P] = E;
    var V = "$isDayjsObject", F = function(y) {
      return y instanceof q || !(!y || !y[V]);
    }, H = function y(l, o, d) {
      var c;
      if (!l)
        return P;
      if (typeof l == "string") {
        var g = l.toLowerCase();
        R[g] && (c = g), o && (R[g] = o, c = g);
        var p = l.split("-");
        if (!c && p.length > 1)
          return y(p[0]);
      } else {
        var T = l.name;
        R[T] = l, c = T;
      }
      return !d && c && (P = c), c || !d && P;
    }, M = function(y, l) {
      if (F(y))
        return y.clone();
      var o = typeof l == "object" ? l : {};
      return o.date = y, o.args = arguments, new q(o);
    }, $ = L;
    $.l = H, $.i = F, $.w = function(y, l) {
      return M(y, { locale: l.$L, utc: l.$u, x: l.$x, $offset: l.$offset });
    };
    var q = function() {
      function y(o) {
        this.$L = H(o.locale, null, !0), this.parse(o), this.$x = this.$x || o.x || {}, this[V] = !0;
      }
      var l = y.prototype;
      return l.parse = function(o) {
        this.$d = function(d) {
          var c = d.date, g = d.utc;
          if (c === null)
            return /* @__PURE__ */ new Date(NaN);
          if ($.u(c))
            return /* @__PURE__ */ new Date();
          if (c instanceof Date)
            return new Date(c);
          if (typeof c == "string" && !/Z$/i.test(c)) {
            var p = c.match(S);
            if (p) {
              var T = p[2] - 1 || 0, I = (p[7] || "0").substring(0, 3);
              return g ? new Date(Date.UTC(p[1], T, p[3] || 1, p[4] || 0, p[5] || 0, p[6] || 0, I)) : new Date(p[1], T, p[3] || 1, p[4] || 0, p[5] || 0, p[6] || 0, I);
            }
          }
          return new Date(c);
        }(o), this.init();
      }, l.init = function() {
        var o = this.$d;
        this.$y = o.getFullYear(), this.$M = o.getMonth(), this.$D = o.getDate(), this.$W = o.getDay(), this.$H = o.getHours(), this.$m = o.getMinutes(), this.$s = o.getSeconds(), this.$ms = o.getMilliseconds();
      }, l.$utils = function() {
        return $;
      }, l.isValid = function() {
        return this.$d.toString() !== h;
      }, l.isSame = function(o, d) {
        var c = M(o);
        return this.startOf(d) <= c && c <= this.endOf(d);
      }, l.isAfter = function(o, d) {
        return M(o) < this.startOf(d);
      }, l.isBefore = function(o, d) {
        return this.endOf(d) < M(o);
      }, l.$g = function(o, d, c) {
        return $.u(o) ? this[d] : this.set(c, o);
      }, l.unix = function() {
        return Math.floor(this.valueOf() / 1e3);
      }, l.valueOf = function() {
        return this.$d.getTime();
      }, l.startOf = function(o, d) {
        var c = this, g = !!$.u(d) || d, p = $.p(o), T = function(G, k) {
          var Q = $.w(c.$u ? Date.UTC(c.$y, k, G) : new Date(c.$y, k, G), c);
          return g ? Q : Q.endOf(b);
        }, I = function(G, k) {
          return $.w(c.toDate()[G].apply(c.toDate("s"), (g ? [0, 0, 0, 0] : [23, 59, 59, 999]).slice(k)), c);
        }, C = this.$W, _ = this.$M, N = this.$D, X = "set" + (this.$u ? "UTC" : "");
        switch (p) {
          case O:
            return g ? T(1, 0) : T(31, 11);
          case j:
            return g ? T(1, _) : T(0, _ + 1);
          case D:
            var B = this.$locale().weekStart || 0, rt = (C < B ? C + 7 : C) - B;
            return T(g ? N - rt : N + (6 - rt), _);
          case b:
          case w:
            return I(X + "Hours", 0);
          case f:
            return I(X + "Minutes", 1);
          case u:
            return I(X + "Seconds", 2);
          case a:
            return I(X + "Milliseconds", 3);
          default:
            return this.clone();
        }
      }, l.endOf = function(o) {
        return this.startOf(o, !1);
      }, l.$set = function(o, d) {
        var c, g = $.p(o), p = "set" + (this.$u ? "UTC" : ""), T = (c = {}, c[b] = p + "Date", c[w] = p + "Date", c[j] = p + "Month", c[O] = p + "FullYear", c[f] = p + "Hours", c[u] = p + "Minutes", c[a] = p + "Seconds", c[i] = p + "Milliseconds", c)[g], I = g === b ? this.$D + (d - this.$W) : d;
        if (g === j || g === O) {
          var C = this.clone().set(w, 1);
          C.$d[T](I), C.init(), this.$d = C.set(w, Math.min(this.$D, C.daysInMonth())).$d;
        } else
          T && this.$d[T](I);
        return this.init(), this;
      }, l.set = function(o, d) {
        return this.clone().$set(o, d);
      }, l.get = function(o) {
        return this[$.p(o)]();
      }, l.add = function(o, d) {
        var c, g = this;
        o = Number(o);
        var p = $.p(d), T = function(_) {
          var N = M(g);
          return $.w(N.date(N.date() + Math.round(_ * o)), g);
        };
        if (p === j)
          return this.set(j, this.$M + o);
        if (p === O)
          return this.set(O, this.$y + o);
        if (p === b)
          return T(1);
        if (p === D)
          return T(7);
        var I = (c = {}, c[u] = n, c[f] = s, c[a] = e, c)[p] || 1, C = this.$d.getTime() + o * I;
        return $.w(C, this);
      }, l.subtract = function(o, d) {
        return this.add(-1 * o, d);
      }, l.format = function(o) {
        var d = this, c = this.$locale();
        if (!this.isValid())
          return c.invalidDate || h;
        var g = o || "YYYY-MM-DDTHH:mm:ssZ", p = $.z(this), T = this.$H, I = this.$m, C = this.$M, _ = c.weekdays, N = c.months, X = c.meridiem, B = function(k, Q, nt, ot) {
          return k && (k[Q] || k(d, g)) || nt[Q].slice(0, ot);
        }, rt = function(k) {
          return $.s(T % 12 || 12, k, "0");
        }, G = X || function(k, Q, nt) {
          var ot = k < 12 ? "AM" : "PM";
          return nt ? ot.toLowerCase() : ot;
        };
        return g.replace(Y, function(k, Q) {
          return Q || function(nt) {
            switch (nt) {
              case "YY":
                return String(d.$y).slice(-2);
              case "YYYY":
                return $.s(d.$y, 4, "0");
              case "M":
                return C + 1;
              case "MM":
                return $.s(C + 1, 2, "0");
              case "MMM":
                return B(c.monthsShort, C, N, 3);
              case "MMMM":
                return B(N, C);
              case "D":
                return d.$D;
              case "DD":
                return $.s(d.$D, 2, "0");
              case "d":
                return String(d.$W);
              case "dd":
                return B(c.weekdaysMin, d.$W, _, 2);
              case "ddd":
                return B(c.weekdaysShort, d.$W, _, 3);
              case "dddd":
                return _[d.$W];
              case "H":
                return String(T);
              case "HH":
                return $.s(T, 2, "0");
              case "h":
                return rt(1);
              case "hh":
                return rt(2);
              case "a":
                return G(T, I, !0);
              case "A":
                return G(T, I, !1);
              case "m":
                return String(I);
              case "mm":
                return $.s(I, 2, "0");
              case "s":
                return String(d.$s);
              case "ss":
                return $.s(d.$s, 2, "0");
              case "SSS":
                return $.s(d.$ms, 3, "0");
              case "Z":
                return p;
            }
            return null;
          }(k) || p.replace(":", "");
        });
      }, l.utcOffset = function() {
        return 15 * -Math.round(this.$d.getTimezoneOffset() / 15);
      }, l.diff = function(o, d, c) {
        var g, p = this, T = $.p(d), I = M(o), C = (I.utcOffset() - this.utcOffset()) * n, _ = this - I, N = function() {
          return $.m(p, I);
        };
        switch (T) {
          case O:
            g = N() / 12;
            break;
          case j:
            g = N();
            break;
          case z:
            g = N() / 3;
            break;
          case D:
            g = (_ - C) / 6048e5;
            break;
          case b:
            g = (_ - C) / 864e5;
            break;
          case f:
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
        return c ? g : $.a(g);
      }, l.daysInMonth = function() {
        return this.endOf(j).$D;
      }, l.$locale = function() {
        return R[this.$L];
      }, l.locale = function(o, d) {
        if (!o)
          return this.$L;
        var c = this.clone(), g = H(o, d, !0);
        return g && (c.$L = g), c;
      }, l.clone = function() {
        return $.w(this.$d, this);
      }, l.toDate = function() {
        return new Date(this.valueOf());
      }, l.toJSON = function() {
        return this.isValid() ? this.toISOString() : null;
      }, l.toISOString = function() {
        return this.$d.toISOString();
      }, l.toString = function() {
        return this.$d.toUTCString();
      }, y;
    }(), K = q.prototype;
    return M.prototype = K, [["$ms", i], ["$s", a], ["$m", u], ["$H", f], ["$W", b], ["$M", j], ["$y", O], ["$D", w]].forEach(function(y) {
      K[y[1]] = function(l) {
        return this.$g(l, y[0], y[1]);
      };
    }), M.extend = function(y, l) {
      return y.$i || (y(l, q, M), y.$i = !0), M;
    }, M.locale = H, M.isDayjs = F, M.unix = function(y) {
      return M(1e3 * y);
    }, M.en = R[P], M.Ls = R, M.p = {}, M;
  });
})(jt);
var ue = jt.exports;
const U = /* @__PURE__ */ bt(ue);
var Et = { exports: {} };
(function(r, t) {
  (function(e, n) {
    r.exports = n();
  })(vt, function() {
    var e = "minute", n = /[+-]\d\d(?::?\d\d)?/g, s = /([+-]|\d\d)/g;
    return function(i, a, u) {
      var f = a.prototype;
      u.utc = function(h) {
        var S = { date: h, utc: !0, args: arguments };
        return new a(S);
      }, f.utc = function(h) {
        var S = u(this.toDate(), { locale: this.$L, utc: !0 });
        return h ? S.add(this.utcOffset(), e) : S;
      }, f.local = function() {
        return u(this.toDate(), { locale: this.$L, utc: !1 });
      };
      var b = f.parse;
      f.parse = function(h) {
        h.utc && (this.$u = !0), this.$utils().u(h.$offset) || (this.$offset = h.$offset), b.call(this, h);
      };
      var D = f.init;
      f.init = function() {
        if (this.$u) {
          var h = this.$d;
          this.$y = h.getUTCFullYear(), this.$M = h.getUTCMonth(), this.$D = h.getUTCDate(), this.$W = h.getUTCDay(), this.$H = h.getUTCHours(), this.$m = h.getUTCMinutes(), this.$s = h.getUTCSeconds(), this.$ms = h.getUTCMilliseconds();
        } else
          D.call(this);
      };
      var j = f.utcOffset;
      f.utcOffset = function(h, S) {
        var Y = this.$utils().u;
        if (Y(h))
          return this.$u ? 0 : Y(this.$offset) ? j.call(this) : this.$offset;
        if (typeof h == "string" && (h = function(P) {
          P === void 0 && (P = "");
          var R = P.match(n);
          if (!R)
            return null;
          var V = ("" + R[0]).match(s) || ["-", 0, 0], F = V[0], H = 60 * +V[1] + +V[2];
          return H === 0 ? 0 : F === "+" ? H : -H;
        }(h), h === null))
          return this;
        var E = Math.abs(h) <= 16 ? 60 * h : h;
        if (E === 0)
          return this.utc(S);
        var x = this.clone();
        if (S)
          return x.$offset = E, x.$u = !1, x;
        var L = this.$u ? this.toDate().getTimezoneOffset() : -1 * this.utcOffset();
        return (x = this.local().add(E + L, e)).$offset = E, x.$x.$localOffset = L, x;
      };
      var z = f.format;
      f.format = function(h) {
        var S = h || (this.$u ? "YYYY-MM-DDTHH:mm:ss[Z]" : "");
        return z.call(this, S);
      }, f.valueOf = function() {
        var h = this.$utils().u(this.$offset) ? 0 : this.$offset + (this.$x.$localOffset || this.$d.getTimezoneOffset());
        return this.$d.valueOf() - 6e4 * h;
      }, f.isUTC = function() {
        return !!this.$u;
      }, f.toISOString = function() {
        return this.toDate().toISOString();
      }, f.toString = function() {
        return this.toDate().toUTCString();
      };
      var O = f.toDate;
      f.toDate = function(h) {
        return h === "s" && this.$offset ? u(this.format("YYYY-MM-DD HH:mm:ss:SSS")).toDate() : O.call(this);
      };
      var w = f.diff;
      f.diff = function(h, S, Y) {
        if (h && this.$u === h.$u)
          return w.call(this, h, S, Y);
        var E = this.local(), x = u(h).local();
        return w.call(E, x, S, Y);
      };
    };
  });
})(Et);
var ce = Et.exports;
const Pt = /* @__PURE__ */ bt(ce);
var Ct = { exports: {} };
(function(r, t) {
  (function(e, n) {
    r.exports = n();
  })(vt, function() {
    var e = { year: 0, month: 1, day: 2, hour: 3, minute: 4, second: 5 }, n = {};
    return function(s, i, a) {
      var u, f = function(z, O, w) {
        w === void 0 && (w = {});
        var h = new Date(z), S = function(Y, E) {
          E === void 0 && (E = {});
          var x = E.timeZoneName || "short", L = Y + "|" + x, P = n[L];
          return P || (P = new Intl.DateTimeFormat("en-US", { hour12: !1, timeZone: Y, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", timeZoneName: x }), n[L] = P), P;
        }(O, w);
        return S.formatToParts(h);
      }, b = function(z, O) {
        for (var w = f(z, O), h = [], S = 0; S < w.length; S += 1) {
          var Y = w[S], E = Y.type, x = Y.value, L = e[E];
          L >= 0 && (h[L] = parseInt(x, 10));
        }
        var P = h[3], R = P === 24 ? 0 : P, V = h[0] + "-" + h[1] + "-" + h[2] + " " + R + ":" + h[4] + ":" + h[5] + ":000", F = +z;
        return (a.utc(V).valueOf() - (F -= F % 1e3)) / 6e4;
      }, D = i.prototype;
      D.tz = function(z, O) {
        if (z === void 0 && (z = u), !this.isValid())
          return this;
        var w, h = this.utcOffset(), S = this.toDate(), Y = S.toLocaleString("en-US", { timeZone: z }), E = b(+S, z);
        if (!Number(E))
          w = this.utcOffset(0, O);
        else if (w = a(Y, { locale: this.$L }).$set("millisecond", this.$ms).utcOffset(E, !0), O) {
          var x = w.utcOffset();
          w = w.add(h - x, "minute");
        }
        return w.$x.$timezone = z, w;
      }, D.offsetName = function(z) {
        var O = this.$x.$timezone || a.tz.guess(), w = f(this.valueOf(), O, { timeZoneName: z }).find(function(h) {
          return h.type.toLowerCase() === "timezonename";
        });
        return w && w.value;
      };
      var j = D.startOf;
      D.startOf = function(z, O) {
        if (!this.$x || !this.$x.$timezone)
          return j.call(this, z, O);
        var w = a(this.format("YYYY-MM-DD HH:mm:ss:SSS"), { locale: this.$L });
        return j.call(w, z, O).tz(this.$x.$timezone, !0);
      }, a.tz = function(z, O, w) {
        var h = w && O, S = w || O || u, Y = b(+a(), S);
        if (typeof z != "string")
          return a(z).tz(S);
        var E = a.utc(z, h).valueOf();
        if (Number.isNaN(E)) {
          var x = a(NaN);
          return x.$x.$timezone = S, x;
        }
        var L = function(F, H, M) {
          var $ = F - 60 * H * 1e3, q = b($, M);
          if (H === q)
            return [$, H];
          var K = b($ -= 60 * (q - H) * 1e3, M);
          return q === K ? [$, q] : [F - 60 * Math.min(q, K) * 1e3, Math.max(q, K)];
        }(E, Y, S), P = L[0], R = L[1], V = a(P).utcOffset(R);
        return V.$x.$timezone = S, V;
      }, a.tz.guess = function() {
        return Intl.DateTimeFormat().resolvedOptions().timeZone;
      }, a.tz.setDefault = function(z) {
        u = z;
      };
    };
  });
})(Ct);
var le = Ct.exports;
const Yt = /* @__PURE__ */ bt(le);
U.extend(Pt);
U.extend(Yt);
class fe extends J {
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
m(fe, "userTimezone");
U.extend(Pt);
U.extend(Yt);
class he extends J {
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
m(he, "userTimezone");
function de(r) {
  return r == null ? !0 : typeof r == "string" ? r.trim().length === 0 : typeof r == "function" || Array.isArray(r) ? r.length === 0 : r instanceof Object ? Object.keys(r).length === 0 : !1;
}
function yt(r) {
  if (!(r instanceof Object))
    return r;
  if (Array.isArray(r))
    return r.map(yt);
  const t = { ...r };
  return Object.keys(t).forEach((e) => {
    t[e] instanceof Object && (t[e] = yt(t[e])), de(t[e]) && delete t[e];
  }), t;
}
class rr {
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
async function nr(r = {}, t = {
  preserveQuery: !1,
  targetRoute: void 0
}) {
  if (typeof r != "function")
    throw Error("initialState should be provided as a function.");
  const e = Wt(), n = Bt(), s = W(r());
  async function i(b) {
    Object.assign(v(s), await v(s).denormalize(b.query));
  }
  function a() {
    s.value = et(r());
  }
  function u(b = {}) {
    const D = {};
    return t.preserveQuery === !0 && Object.assign(D, e.query), Object.assign(D, v(s).normalize(), b);
  }
  async function f(b = {}) {
    const D = v(t.targetRoute) ?? e;
    await n.push(Object.assign({ ...D }, { query: u(b) }));
  }
  return Gt((b) => i(b)), await i(e), {
    filters: s,
    buildQueryParams: u,
    submit: f,
    clear: a
  };
}
const sr = async ({ state: r = {}, methods: t = {}, name: e = "store" } = {}) => {
  r = tt(r);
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
}, At = (r = "store") => It(r);
class me {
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
const ir = (r, t) => At(t).state.endpoints[r];
function it(r) {
  return r = v(r), r == null ? !1 : Object.keys(r).includes("@id") && r["@id"] != null;
}
function A(r) {
  return r = v(r), r === null ? null : typeof r == "string" ? r : (wt(r), r["@id"]);
}
function ye(r) {
  const t = A(r);
  return t.substring(t.lastIndexOf("/") + 1);
}
function ar(r) {
  return r.map(A);
}
function or(r) {
  return r.map(ye);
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
  return A(r) === A(t);
}
function ge(r, t) {
  if (r = v(r), r = Array.from(r).map(v), t = v(t), Array.isArray(t)) {
    const e = t;
    for (const n of e)
      if (ge(r, n))
        return !0;
    return !1;
  }
  for (const e of r)
    if (at(e, t))
      return !0;
  return !1;
}
function ur(r, t) {
  const e = r.findIndex((n) => at(n, t));
  return e >= 0 && r.splice(e, 1), r;
}
function cr(r, t) {
  const e = r.find((n) => at(n, t));
  return typeof e > "u" ? null : e;
}
function lr(r, t) {
  return r.findIndex((e) => at(e, t));
}
function fr(r, t) {
  return r.filter((e) => e["@type"] === t);
}
function hr(r) {
  Object.assign(r, r.map((t) => A(t)));
}
function dr(r, t) {
  return r = v(r), wt(r), Object.assign({ "@id": r["@id"], "@type": r["@type"] }, t);
}
class _t extends Error {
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
class pe {
  constructor() {
    m(this, "id");
    m(this, "propertyPath");
    m(this, "message");
    m(this, "code");
    this.id = Kt();
  }
}
class ve extends _t {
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
    this._violations = e.map((n) => Object.assign(new pe(), n));
  }
  getPropertyPaths() {
    return [...new Set(this.violations.map(({ propertyPath: e }) => e))];
  }
  getViolations(e) {
    const n = Array.from(arguments);
    return n.length === 0 ? this.violations : Z(n[0]) ? this.violations.filter((s) => Z(s.propertyPath)) : this.violations.filter((s) => e === s.propertyPath);
  }
}
class be {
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
function $e(r) {
  if (typeof r != "object" || r == null)
    throw Error("Invalid object.");
  return Object.keys(r).forEach((t) => delete r[t]), r;
}
function Ot(r) {
  return it(r) ? A(r) : r;
}
function we(r) {
  const t = et(r), e = Object.keys(t);
  for (const n of e) {
    const s = t[n];
    Array.isArray(s) ? t[n] = s.map((i) => Ot(i)) : typeof s == "object" && s != null && (t[n] = Ot(s));
  }
  return t;
}
function Dt(r, t) {
  return r = $e(r), Object.assign(r, t);
}
function mr(r) {
  const t = At(), e = W(v(r)), n = tt(et(v(r))), s = dt(() => !it(v(n))), i = W(!1), a = dt(() => JSON.stringify(v(n)) !== JSON.stringify(v(e)));
  return { item: n, isUnsavedDraft: a, isCreationMode: s, isSubmitting: i, reset: (b) => Dt(n, et(v(b ?? r))), submit: async (b) => {
    ut(b) && (b = v(b));
    try {
      i.value = !0;
      const D = await t.upsertItem(we(b ?? n));
      return e.value = D, Dt(n, et(D)), D;
    } finally {
      i.value = !1;
    }
  } };
}
function yr() {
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
    const f = i.querySelector(`[name='${a}']`);
    f == null || f.setCustomValidity(u), f || r.value.push({ propertyPath: a, message: u });
  };
  return { resetValidity: t, bindViolations: n, unmappedViolations: r, validate: e };
}
let gt;
const Se = 1, ze = 2;
class Te {
  constructor(t, e) {
    m(this, "readyState", Se);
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
    this.readyState = ze;
  }
  triggerEvent(t) {
    this.onmessage(t);
  }
  triggerError(t) {
    this.onerror(t);
  }
}
const Oe = () => {
  var r, t, e;
  return typeof process < "u" && ((r = process == null ? void 0 : process.env) == null ? void 0 : r.NODE_ENV) === "test" || ((e = (t = import.meta) == null ? void 0 : t.env) == null ? void 0 : e.NODE_ENV) === "test";
};
Oe() ? gt = Te : gt = window.EventSource;
const De = gt, gr = (r, t) => {
  const e = new Ie(r, t);
  return Object.assign(e, {
    install(n) {
      n.provide("mercure", e);
    }
  });
}, xe = () => It("mercure");
function Me(r, t) {
  return r.length === t.length && r.every((e) => t.includes(e));
}
class Ie {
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
    }), this.emitter = Xt();
  }
  subscribe(t = ["*"], e = !0) {
    Array.isArray(t) || (t = [t]);
    const n = Array.from(v(this.subscribedTopics)), s = [.../* @__PURE__ */ new Set([...v(this.subscribedTopics), ...t])];
    this.subscribedTopics.value = s, e && !Me(n, s) && this.listen();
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
    this.stop(), this.connection = new De(v(this.endpoint), this.options), this.connection.onopen = () => this.emitter.emit("open", { endpoint: v(this.endpoint) }), this.connection.onmessage = (t) => (this.lastEventId.value = t.lastEventId, this.emitter.emit("message", t)), this.connection.onerror = (t) => {
      this.emitter.emit("error", t), typeof this.options.reconnectInterval == "number" && (this.stop(), setTimeout(() => this.connect(), this.options.reconnectInterval));
    };
  }
  stop() {
    var t;
    (t = this.connection) == null || t.close(), this.connection = void 0;
  }
}
const Ut = (r, t) => Object.assign(t, r), Rt = () => {
};
function je(r, t, e = ["*"], n = Ut, s = Rt) {
  Array.isArray(t) || (t = [t]), Array.isArray(e) || (e = [e]);
  const i = (a) => {
    try {
      const u = JSON.parse(a.data);
      if (!it(u))
        return;
      if (Object.keys(u).length === 1) {
        s(A(u));
        return;
      }
      for (const f of t)
        at(A(u), f) && n(u, v(f));
    } catch (u) {
      console.debug(u);
    }
  };
  return r.addListener(i), r.subscribe(e), i;
}
const Ee = (r, t, e) => {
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
        if (typeof te(a).fromUri(A(i)) < "u") {
          e(i);
          break;
        }
    } catch (a) {
      console.error(a);
    }
  };
  return r.addListener(n), r.subscribe(t), n;
}, pr = (r, t = { removeListenersOnUnmount: !0 }) => {
  r = r ?? xe();
  const e = [];
  return t.removeListenersOnUnmount && qt(() => {
    for (const s of e)
      r.removeListener(s);
  }), {
    synchronize: (s, i = ["*"], a = Ut, u = Rt) => {
      const f = je(r, s, i, a, u);
      return e.push(f), f;
    },
    on(s, i) {
      const a = Ee(r, s, i);
      return e.push(a), a;
    }
  };
}, Pe = {
  "hydra:Collection": be,
  "hydra:Error": _t,
  ConstraintViolationList: ve
};
class xt {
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
const kt = (r, t) => t in r && Object.prototype.hasOwnProperty.call(r, t), ft = (r, t) => kt(r, t) ? r[t] : null, Mt = (r, t, e) => new Promise((n, s) => {
  const i = Zt(), a = W();
  let u = 0, f = !1;
  i.run(() => Jt(async () => {
    const b = ++u, D = r();
    if (!t(D))
      try {
        const j = await e(D);
        if (b !== u)
          return;
        a.value = j, f || (f = !0, n(a));
      } catch (j) {
        b === u && !f && (f = !0, i.stop(), s(j));
      }
  }));
}), Ce = function(r) {
  throw r;
};
class vr {
  constructor(t, e = {}) {
    m(this, "api");
    m(this, "endpoints");
    m(this, "classmap");
    this.api = t;
    const { endpoints: n, classmap: s } = e;
    this.endpoints = new me(n ?? {}), this.classmap = { ...Pe, ...s }, this.errorHandler = e.errorHandler ?? Ce;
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
    const n = A(e);
    return kt(t.items, n) ? Object.assign(t.items[n], e) : t.items[n] = W(e), t.items[n];
  }
  removeItem({ state: t }, e) {
    const n = A(e);
    delete t.items[n];
  }
  async clearItems({ state: t }) {
    t.items = tt(new xt());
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
    let s = new st(A(e));
    n != null && n.groups && (s = s.withQuery(`${new ct(s.getQuery()).withParam("groups", n.groups)}`));
    let i = await this.handle(() => this.api.get(`${s}`, n), n);
    return i === void 0 ? void 0 : (i = this.factory(i), (n == null ? void 0 : n.store) ?? !0 ? this.storeItem({ state: t }, i) : i);
  }
  async getItem({ state: t }, e, n) {
    if (e === null)
      return null;
    const s = A(e), i = ft(t.items, s);
    return i ?? await this.fetchItem({ state: t }, s, n);
  }
  async fetchCollection({ state: t }, e, n) {
    let s = new st(`${e}`);
    n != null && n.groups && (s = s.withQuery(`${new ct(s.getQuery()).withParam("groups", n.groups)}`));
    const i = await this.handle(() => this.api.get(`${s}`, n), n);
    if (i === void 0)
      return;
    i["hydra:member"] = i["hydra:member"].map((f) => this.factory(f));
    const a = this.factory(i);
    if ((n == null ? void 0 : n.store) ?? !1)
      for (const f of a["hydra:member"])
        this.storeItem({ state: t }, f);
    return a;
  }
  async createItem({ state: t }, e, n) {
    const s = this.endpoints.for(e);
    return e = await this.handle(() => this.api.post(s, e, n), n), e === void 0 ? void 0 : (n == null ? void 0 : n.store) ?? !0 ? this.storeItem({ state: t }, e) : e;
  }
  async updateItem({ state: t }, e, n) {
    return wt(e), e = await this.handle(() => this.api.put(A(e), e, n), n), e === void 0 ? void 0 : (n == null ? void 0 : n.store) ?? !0 ? this.storeItem({ state: t }, e) : e;
  }
  async upsertItem({ state: t }, e, n) {
    return it(e) ? this.updateItem({ state: t }, e, n) : this.createItem({ state: t }, e, n);
  }
  async deleteItem({ state: t }, e, n) {
    const s = A(e);
    await this.handle(() => this.api.delete(s, n), n), e = ft(t.items, s), e !== null && this.removeItem({ state: t }, e);
  }
  async getRelation({ state: t }, e, n = {}) {
    if (e === null)
      return null;
    if (typeof e == "function")
      return Mt(e, (i) => i === void 0, (i) => this.getRelation({ state: t }, i, n));
    const s = (n.useExisting ?? !0) !== !1;
    if (s && (typeof v(e) == "string" || it(e))) {
      const i = ft(t.items, A(e));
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
    return typeof e == "function" ? Mt(e, (s) => s == null, (s) => this.getRelations({ state: t }, s, n)) : Promise.all(e.map((s) => this.getRelation({ state: t }, s, n)));
  }
  async install(t) {
    t.state.items = tt(new xt()), t.state.endpoints = ht(this.endpoints), t.state.classmap = ht(this.classmap), t.storeItem = (e) => this.storeItem(t, e), t.removeItem = (e) => this.removeItem(t, e), t.clearItems = () => this.clearItems(t), t.getItem = (e, n) => this.getItem(t, e, n), t.fetchItem = (e, n) => this.fetchItem(t, e, n), t.fetchCollection = (e, n) => this.fetchCollection(t, e, n), t.createItem = (e, n) => this.createItem(t, e, n), t.updateItem = (e, n) => this.updateItem(t, e, n), t.upsertItem = (e, n) => this.upsertItem(t, e, n), t.deleteItem = (e, n) => this.deleteItem(t, e, n), t.getRelation = (e, n) => this.getRelation(t, e, n), t.getRelations = (e, n) => this.getRelations(t, e, n), t.endpoint = (e) => t.state.endpoints[e], t.getItemsByType = (e) => t.state.items.filter((n) => e === n["@type"]), t.factory = (e, n) => (n = n ?? e, typeof e == "string" && (n["@type"] = e), this.factory(n));
  }
}
function Lt(r) {
  if (typeof r == "string")
    return r;
  try {
    return A(r);
  } catch {
    return null;
  }
}
function Ye(r) {
  return r.map((t) => Lt(t));
}
async function Ht(r, t) {
  try {
    return await t.getItem(r);
  } catch {
    return null;
  }
}
async function Ae(r, t) {
  return Promise.all(r.map((e) => Ht(e, t)));
}
class br extends J {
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
    return this.multiple || this.items.length > 1 ? Ye(this.items) : Lt(this.item);
  }
  async denormalize(e) {
    if (Array.isArray(e)) {
      this.items = await Ae(e, this.store);
      return;
    }
    this.items = [await Ht(e, this.store)];
  }
}
const _e = {
  asc: "desc",
  desc: "asc"
};
class $r extends J {
  constructor(e = {}) {
    super();
    m(this, "order");
    this.order = e;
  }
  revert() {
    const e = {};
    for (const n in this.order) {
      const s = this.order[n];
      e[n] = _e[s] ?? s;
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
class wr extends J {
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
class Sr extends J {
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
class zr extends J {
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
function Tr({ itemsPerPage: r, currentPage: t, totalItems: e }) {
  return e == null ? new ke({ itemsPerPage: r, currentPage: t }) : new Re({ itemsPerPage: r, currentPage: t, totalItems: e });
}
function Ue(r) {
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
    return this._pages === void 0 && (this._pages = Ue(this.lastPage)), this._pages;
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
    return new Le(this, t, e);
  }
}
class Re extends St {
  constructor({ itemsPerPage: t, currentPage: e, totalItems: n }) {
    super({ itemsPerPage: t, currentPage: e }), this.totalItems = parseInt(n), this.lastPage = Math.max(1, Math.ceil(this.totalItems / Math.max(1, this.itemsPerPage))), this.nextPage = Math.min(this.lastPage, this.currentPage + 1);
  }
}
class ke extends St {
  constructor({ itemsPerPage: t, currentPage: e, totalItems: n }) {
    super({ itemsPerPage: t, currentPage: e, totalItems: n }), this.nextPage = this.lastPage = this.currentPage + 1;
  }
}
class Le extends St {
  constructor(t, e, n = !1) {
    super(t), Object.assign(this, t);
    const s = [];
    n && s.push(1);
    for (let i = 1; i <= this.lastPage; i++)
      i === this.currentPage && s.push(i), i < this.currentPage && i >= this.currentPage - e && s.push(i), i > this.currentPage && i <= this.currentPage + e && s.push(i);
    n && s.push(this.lastPage), this._pages = [...new Set(s)];
  }
}
class He {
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
function Or({ fields: r, preload: t } = {}) {
  return Object.assign(new He(), { fields: r }, { preload: t }).headers;
}
export {
  re as AbortError,
  Xe as ApiClient,
  er as ArrayFilter,
  ve as ConstraintViolationList,
  fe as DateRangeFilter,
  he as DatetimeRangeFilter,
  Te as FakeEventSource,
  rr as FilterCollection,
  ee as HttpError,
  be as HydraCollection,
  $t as HydraEndpoint,
  me as HydraEndpoints,
  _t as HydraError,
  vr as HydraPlugin,
  br as ItemFilter,
  Ie as Mercure,
  $r as OrderFilter,
  wr as RangeFilter,
  Sr as TextFilter,
  zr as TruthyFilter,
  pe as Violation,
  at as areSameIris,
  wt as checkValidItem,
  et as clone,
  ge as containsIri,
  gr as createMercure,
  Tr as createPager,
  sr as createStore,
  ye as getId,
  or as getIds,
  A as getIri,
  ar as getIris,
  cr as getItemByIri,
  lr as getItemIndexByIri,
  fr as getItemsByType,
  it as hasIri,
  je as mercureSync,
  hr as normalizeIris,
  we as normalizeItemRelations,
  Ee as on,
  dr as partialItem,
  ir as useEndpoint,
  nr as useFilters,
  yr as useFormValidation,
  mr as useItemForm,
  xe as useMercure,
  pr as useMercureSync,
  At as useStore,
  Or as vulcain,
  tr as withoutDuplicates,
  ur as withoutIri
};

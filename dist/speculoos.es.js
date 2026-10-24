var Kt = Object.defineProperty;
var Xt = (r, t, e) => t in r ? Kt(r, t, { enumerable: !0, configurable: !0, writable: !0, value: e }) : r[t] = e;
var d = (r, t, e) => (Xt(r, typeof t != "symbol" ? t + "" : t, e), e);
import { whenever as te } from "@vueuse/core";
import { unref as b, isRef as at, ref as B, reactive as nt, readonly as yt, inject as Ut, computed as gt, watch as ee, onScopeDispose as re, effectScope as ne, watchEffect as se } from "vue";
import xt from "clone-deep";
import ie from "md5";
import V from "is-empty";
import { useRoute as ae, useRouter as oe, onBeforeRouteUpdate as ue } from "vue-router";
import { URI as ot, QueryString as ht } from "psr7-js";
import { v4 as ce } from "uuid";
import fe from "mitt";
import he from "uri-templates";
class le extends Error {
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
class de extends Error {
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
}, Mt = (...r) => {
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
}, me = {
  Accept: "application/ld+json, application/json"
}, ye = async (r) => {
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
}, lt = /* @__PURE__ */ new WeakMap(), pt = (r) => (lt.has(r) || lt.set(r, ye(r)), lt.get(r));
class dr {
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
      Object.keys(s).includes("headers") && (s.headers = Mt(e.headers, s.headers)), e = { ...xt(e), ...xt(s) };
    }
    return e;
  }
  async request(t, e, n) {
    e = `${b(e)}`, n = this.mergeOptions({ method: t }, n), Object.keys(n).includes("headers") && (n.headers = new Headers(Mt(me, n.headers)));
    let s = () => {
    };
    try {
      if (at(n == null ? void 0 : n.isLoading) && (n.isLoading.value = !0), at(n == null ? void 0 : n.aborted)) {
        const i = new AbortController(), { signal: a } = i;
        n.signal = a, s = te(n.aborted, () => i.abort(), { immediate: !0 });
      }
      try {
        const i = await this.fetch(e, n);
        return le.guard(i);
      } catch (i) {
        throw i.name === "AbortError" ? new de(i.reason) : i;
      }
    } finally {
      s(), at(n == null ? void 0 : n.isLoading) && (n.isLoading.value = !1);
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
const ge = (r) => (r == null ? void 0 : r.signal) == null && ((r == null ? void 0 : r.body) == null || typeof r.body == "string"), pe = (r, t) => {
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
class be {
  constructor(t = ((e) => (e = window.fetch) == null ? void 0 : e.bind(window))()) {
    d(this, "fetch");
    d(this, "pendingRequests", []);
    return this.fetch = t, (n, s) => {
      if (!ge(s))
        return this.fetch(n, s).then(pt);
      const i = pe(n, s), a = this.pendingRequests.findIndex((h) => i === h.hash);
      if (a >= 0)
        return this.pendingRequests[a].promise;
      const u = this.fetch(n, s).then(pt);
      return this.pendingRequests.push({ hash: i, promise: u }), u.then(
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
function mr(r = void 0) {
  return new be(r);
}
const ve = {
  Date: Date.prototype.getTime,
  RegExp: Object.getOwnPropertyDescriptor(RegExp.prototype, "source").get,
  Map: Map.prototype.has,
  Set: Set.prototype.has
};
function et(r, t) {
  if (!(r instanceof t))
    return !1;
  try {
    return ve[t.name].call(r), !0;
  } catch {
    return !1;
  }
}
function $e(r) {
  if (et(r, Date))
    return new Date(r.getTime());
  if (et(r, RegExp)) {
    const t = new RegExp(r.source, r.flags);
    return t.lastIndex = r.lastIndex, t;
  }
  return et(r, Map) ? /* @__PURE__ */ new Map() : et(r, Set) ? /* @__PURE__ */ new Set() : null;
}
function we(r) {
  const t = $e(r);
  return t == null ? Object.create(Object.getPrototypeOf(r)) : Object.setPrototypeOf(t, Object.getPrototypeOf(r));
}
const W = (r, t = !0, e = []) => {
  if (typeof r != "object" || r == null)
    return r;
  const n = e.find((a) => a.orig === r);
  if (n != null)
    return n.cloned;
  let s = Object.assign(we(r), r);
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
class yr extends Q {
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
var Nt = { exports: {} };
(function(r, t) {
  (function(e, n) {
    r.exports = n();
  })(St, function() {
    var e = 1e3, n = 6e4, s = 36e5, i = "millisecond", a = "second", u = "minute", h = "hour", w = "day", T = "week", z = "month", O = "quarter", x = "year", $ = "date", l = "Invalid Date", S = /^(\d{4})[-/]?(\d{1,2})?[-/]?(\d{0,2})[Tt\s]*(\d{1,2})?:?(\d{1,2})?:?(\d{1,2})?[.:]?(\d+)?$/, A = /\[([^\]]+)]|YYYY|YY|M{1,4}|D{1,2}|d{1,4}|H{1,2}|h{1,2}|a|A|m{1,2}|s{1,2}|Z{1,2}|SSS/g, I = { name: "en", weekdays: "Sunday_Monday_Tuesday_Wednesday_Thursday_Friday_Saturday".split("_"), months: "January_February_March_April_May_June_July_August_September_October_November_December".split("_"), ordinal: function(y) {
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
      var m = 12 * (o.year() - f.year()) + (o.month() - f.month()), c = f.clone().add(m, z), g = o - c < 0, p = f.clone().add(m + (g ? -1 : 1), z);
      return +(-(m + (o - c) / (g ? c - p : p - c)) || 0);
    }, a: function(y) {
      return y < 0 ? Math.ceil(y) || 0 : Math.floor(y);
    }, p: function(y) {
      return { M: z, y: x, w: T, d: w, D: $, h, m: u, s: a, ms: i, Q: O }[y] || String(y || "").toLowerCase().replace(/s$/, "");
    }, u: function(y) {
      return y === void 0;
    } }, P = "en", U = {};
    U[P] = I;
    var F = "$isDayjsObject", q = function(y) {
      return y instanceof Z || !(!y || !y[F]);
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
        this.$L = L(o.locale, null, !0), this.parse(o), this.$x = this.$x || o.x || {}, this[F] = !0;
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
        return this.$d.toString() !== l;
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
        var c = this, g = !!v.u(m) || m, p = v.p(o), D = function(K, N) {
          var J = v.w(c.$u ? Date.UTC(c.$y, N, K) : new Date(c.$y, N, K), c);
          return g ? J : J.endOf(w);
        }, j = function(K, N) {
          return v.w(c.toDate()[K].apply(c.toDate("s"), (g ? [0, 0, 0, 0] : [23, 59, 59, 999]).slice(N)), c);
        }, _ = this.$W, R = this.$M, k = this.$D, tt = "set" + (this.$u ? "UTC" : "");
        switch (p) {
          case x:
            return g ? D(1, 0) : D(31, 11);
          case z:
            return g ? D(1, R) : D(0, R + 1);
          case T:
            var G = this.$locale().weekStart || 0, st = (_ < G ? _ + 7 : _) - G;
            return D(g ? k - st : k + (6 - st), R);
          case w:
          case $:
            return j(tt + "Hours", 0);
          case h:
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
        var c, g = v.p(o), p = "set" + (this.$u ? "UTC" : ""), D = (c = {}, c[w] = p + "Date", c[$] = p + "Date", c[z] = p + "Month", c[x] = p + "FullYear", c[h] = p + "Hours", c[u] = p + "Minutes", c[a] = p + "Seconds", c[i] = p + "Milliseconds", c)[g], j = g === w ? this.$D + (m - this.$W) : m;
        if (g === z || g === x) {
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
        if (p === x)
          return this.set(x, this.$y + o);
        if (p === w)
          return D(1);
        if (p === T)
          return D(7);
        var j = (c = {}, c[u] = n, c[h] = s, c[a] = e, c)[p] || 1, _ = this.$d.getTime() + o * j;
        return v.w(_, this);
      }, f.subtract = function(o, m) {
        return this.add(-1 * o, m);
      }, f.format = function(o) {
        var m = this, c = this.$locale();
        if (!this.isValid())
          return c.invalidDate || l;
        var g = o || "YYYY-MM-DDTHH:mm:ssZ", p = v.z(this), D = this.$H, j = this.$m, _ = this.$M, R = c.weekdays, k = c.months, tt = c.meridiem, G = function(N, J, it, ft) {
          return N && (N[J] || N(m, g)) || it[J].slice(0, ft);
        }, st = function(N) {
          return v.s(D % 12 || 12, N, "0");
        }, K = tt || function(N, J, it) {
          var ft = N < 12 ? "AM" : "PM";
          return it ? ft.toLowerCase() : ft;
        };
        return g.replace(A, function(N, J) {
          return J || function(it) {
            switch (it) {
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
                return st(1);
              case "hh":
                return st(2);
              case "a":
                return K(D, j, !0);
              case "A":
                return K(D, j, !1);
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
          case x:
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
          case h:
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
    }(), X = Z.prototype;
    return E.prototype = X, [["$ms", i], ["$s", a], ["$m", u], ["$H", h], ["$W", w], ["$M", z], ["$y", x], ["$D", $]].forEach(function(y) {
      X[y[1]] = function(f) {
        return this.$g(f, y[0], y[1]);
      };
    }), E.extend = function(y, f) {
      return y.$i || (y(f, Z, E), y.$i = !0), E;
    }, E.locale = L, E.isDayjs = q, E.unix = function(y) {
      return E(1e3 * y);
    }, E.en = U[P], E.Ls = U, E.p = {}, E;
  });
})(Nt);
var Se = Nt.exports;
const C = /* @__PURE__ */ Tt(Se);
var Ht = { exports: {} };
(function(r, t) {
  (function(e, n) {
    r.exports = n();
  })(St, function() {
    var e = "minute", n = /[+-]\d\d(?::?\d\d)?/g, s = /([+-]|\d\d)/g;
    return function(i, a, u) {
      var h = a.prototype;
      u.utc = function(l) {
        var S = { date: l, utc: !0, args: arguments };
        return new a(S);
      }, h.utc = function(l) {
        var S = u(this.toDate(), { locale: this.$L, utc: !0 });
        return l ? S.add(this.utcOffset(), e) : S;
      }, h.local = function() {
        return u(this.toDate(), { locale: this.$L, utc: !1 });
      };
      var w = h.parse;
      h.parse = function(l) {
        l.utc && (this.$u = !0), this.$utils().u(l.$offset) || (this.$offset = l.$offset), w.call(this, l);
      };
      var T = h.init;
      h.init = function() {
        if (this.$u) {
          var l = this.$d;
          this.$y = l.getUTCFullYear(), this.$M = l.getUTCMonth(), this.$D = l.getUTCDate(), this.$W = l.getUTCDay(), this.$H = l.getUTCHours(), this.$m = l.getUTCMinutes(), this.$s = l.getUTCSeconds(), this.$ms = l.getUTCMilliseconds();
        } else
          T.call(this);
      };
      var z = h.utcOffset;
      h.utcOffset = function(l, S) {
        var A = this.$utils().u;
        if (A(l))
          return this.$u ? 0 : A(this.$offset) ? z.call(this) : this.$offset;
        if (typeof l == "string" && (l = function(P) {
          P === void 0 && (P = "");
          var U = P.match(n);
          if (!U)
            return null;
          var F = ("" + U[0]).match(s) || ["-", 0, 0], q = F[0], L = 60 * +F[1] + +F[2];
          return L === 0 ? 0 : q === "+" ? L : -L;
        }(l), l === null))
          return this;
        var I = Math.abs(l) <= 16 ? 60 * l : l;
        if (I === 0)
          return this.utc(S);
        var M = this.clone();
        if (S)
          return M.$offset = I, M.$u = !1, M;
        var H = this.$u ? this.toDate().getTimezoneOffset() : -1 * this.utcOffset();
        return (M = this.local().add(I + H, e)).$offset = I, M.$x.$localOffset = H, M;
      };
      var O = h.format;
      h.format = function(l) {
        var S = l || (this.$u ? "YYYY-MM-DDTHH:mm:ss[Z]" : "");
        return O.call(this, S);
      }, h.valueOf = function() {
        var l = this.$utils().u(this.$offset) ? 0 : this.$offset + (this.$x.$localOffset || this.$d.getTimezoneOffset());
        return this.$d.valueOf() - 6e4 * l;
      }, h.isUTC = function() {
        return !!this.$u;
      }, h.toISOString = function() {
        return this.toDate().toISOString();
      }, h.toString = function() {
        return this.toDate().toUTCString();
      };
      var x = h.toDate;
      h.toDate = function(l) {
        return l === "s" && this.$offset ? u(this.format("YYYY-MM-DD HH:mm:ss:SSS")).toDate() : x.call(this);
      };
      var $ = h.diff;
      h.diff = function(l, S, A) {
        if (l && this.$u === l.$u)
          return $.call(this, l, S, A);
        var I = this.local(), M = u(l).local();
        return $.call(I, M, S, A);
      };
    };
  });
})(Ht);
var Te = Ht.exports;
const Lt = /* @__PURE__ */ Tt(Te);
var kt = { exports: {} };
(function(r, t) {
  (function(e, n) {
    r.exports = n();
  })(St, function() {
    var e = { year: 0, month: 1, day: 2, hour: 3, minute: 4, second: 5 }, n = {};
    return function(s, i, a) {
      var u, h = function(O, x, $) {
        $ === void 0 && ($ = {});
        var l = new Date(O), S = function(A, I) {
          I === void 0 && (I = {});
          var M = I.timeZoneName || "short", H = A + "|" + M, P = n[H];
          return P || (P = new Intl.DateTimeFormat("en-US", { hour12: !1, timeZone: A, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", timeZoneName: M }), n[H] = P), P;
        }(x, $);
        return S.formatToParts(l);
      }, w = function(O, x) {
        for (var $ = h(O, x), l = [], S = 0; S < $.length; S += 1) {
          var A = $[S], I = A.type, M = A.value, H = e[I];
          H >= 0 && (l[H] = parseInt(M, 10));
        }
        var P = l[3], U = P === 24 ? 0 : P, F = l[0] + "-" + l[1] + "-" + l[2] + " " + U + ":" + l[4] + ":" + l[5] + ":000", q = +O;
        return (a.utc(F).valueOf() - (q -= q % 1e3)) / 6e4;
      }, T = i.prototype;
      T.tz = function(O, x) {
        if (O === void 0 && (O = u), !this.isValid())
          return this;
        var $, l = this.utcOffset(), S = this.toDate(), A = S.toLocaleString("en-US", { timeZone: O }), I = w(+S, O);
        if (!Number(I))
          $ = this.utcOffset(0, x);
        else if ($ = a(A, { locale: this.$L }).$set("millisecond", this.$ms).utcOffset(I, !0), x) {
          var M = $.utcOffset();
          $ = $.add(l - M, "minute");
        }
        return $.$x.$timezone = O, $;
      }, T.offsetName = function(O) {
        var x = this.$x.$timezone || a.tz.guess(), $ = h(this.valueOf(), x, { timeZoneName: O }).find(function(l) {
          return l.type.toLowerCase() === "timezonename";
        });
        return $ && $.value;
      };
      var z = T.startOf;
      T.startOf = function(O, x) {
        if (!this.$x || !this.$x.$timezone)
          return z.call(this, O, x);
        var $ = a(this.format("YYYY-MM-DD HH:mm:ss:SSS"), { locale: this.$L });
        return z.call($, O, x).tz(this.$x.$timezone, !0);
      }, a.tz = function(O, x, $) {
        var l = $ && x, S = $ || x || u, A = w(+a(), S);
        if (typeof O != "string")
          return a(O).tz(S);
        var I = a.utc(O, l).valueOf();
        if (Number.isNaN(I)) {
          var M = a(NaN);
          return M.$x.$timezone = S, M;
        }
        var H = function(q, L, E) {
          var v = q - 60 * L * 1e3, Z = w(v, E);
          if (L === Z)
            return [v, L];
          var X = w(v -= 60 * (Z - L) * 1e3, E);
          return Z === X ? [v, Z] : [q - 60 * Math.min(Z, X) * 1e3, Math.max(Z, X)];
        }(I, A, S), P = H[0], U = H[1], F = a(P).utcOffset(U);
        return F.$x.$timezone = S, F;
      }, a.tz.guess = function() {
        return Intl.DateTimeFormat().resolvedOptions().timeZone;
      }, a.tz.setDefault = function(O) {
        u = O;
      };
    };
  });
})(kt);
var ze = kt.exports;
const Vt = /* @__PURE__ */ Tt(ze);
C.extend(Lt);
C.extend(Vt);
class Oe extends Q {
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
    return this.withTime ? (V(this.after) || (n = C.tz(this.after, e).hour(0).minute(0).second(0).tz("UTC").format(this.normalizedFormat)), V(this.before) || (s = C.tz(this.before, e).hour(0).minute(0).second(0).add(1, "day").subtract(1, "second").tz("UTC").format(this.normalizedFormat)), { after: n, before: s }) : (V(this.after) || (n = C.tz(this.after, e).format(this.normalizedFormat)), V(this.before) || (s = C.tz(this.before, e).format(this.normalizedFormat)), { after: n, before: s });
  }
  async denormalize(e) {
    this.constructor.ensureTimezoneIsSet();
    const n = this.useUserTimezone && this.withTime;
    this.after = null, this.before = null, V(e.after) || (this.after = n ? C.tz(e.after, "UTC").tz(this.constructor.userTimezone) : C.tz(e.after, "UTC"), this.after = this.after.hour(0).minute(0).second(0).format("YYYY-MM-DD")), V(e.before) || (this.before = n ? C.tz(e.before, "UTC").tz(this.constructor.userTimezone) : C.tz(e.before, "UTC"), this.before = this.before.hour(0).minute(0).second(0).add(1, "day").subtract(1, "second").format("YYYY-MM-DD"));
  }
  static ensureTimezoneIsSet() {
    this.constructor.userTimezone = this.constructor.userTimezone ?? (C.tz.guess() || "UTC");
  }
}
d(Oe, "userTimezone");
C.extend(Lt);
C.extend(Vt);
class De extends Q {
  constructor({ after: e = null, before: n = null } = {}) {
    super();
    d(this, "after");
    d(this, "before");
    this.after = e, this.before = n;
  }
  normalize() {
    this.constructor.ensureTimezoneIsSet();
    let e = null, n = null;
    return V(this.after) || (e = C.tz(this.after, this.constructor.userTimezone).tz("UTC").format("YYYY-MM-DD[T]HH:mm:ss[Z]")), V(this.before) || (n = C.tz(this.before, this.constructor.userTimezone).tz("UTC").format("YYYY-MM-DD[T]HH:mm:ss[Z]")), { after: e, before: n };
  }
  async denormalize(e) {
    this.constructor.ensureTimezoneIsSet(), this.after = null, this.before = null, V(e.after) || (this.after = C.tz(e.after, "UTC").tz(this.constructor.userTimezone).format("YYYY-MM-DD[T]HH:mm:ss[Z]")), V(e.before) || (this.before = C.tz(e.before, "UTC").tz(this.constructor.userTimezone).format("YYYY-MM-DD[T]HH:mm:ss[Z]"));
  }
  static ensureTimezoneIsSet() {
    this.constructor.userTimezone = this.constructor.userTimezone ?? (C.tz.guess() || "UTC");
  }
}
d(De, "userTimezone");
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
function Ee(r) {
  return Me(r) && Object.values(r).every((t) => typeof t != "function");
}
function Et(r) {
  const t = {};
  return Object.keys(r).forEach((e) => {
    const n = r[e];
    Array.isArray(n) ? t[e] = [...n] : Ee(n) ? t[e] = { ...n } : t[e] = n;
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
class gr {
  constructor(t = {}) {
    d(this, "_filters", []);
    if (!(t instanceof Object))
      throw Error("A FilterCollection expects an object.");
    Ft(this, {}), Object.keys(t).forEach((e) => {
      if (!(t[e] instanceof Q))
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
      i instanceof Q && (typeof t[s] < "u" ? e.push(i.denormalize(t[s])) : ((n = this._initialStates) == null ? void 0 : n[s]) != null && Object.assign(i, Et(this._initialStates[s])));
    }
    return e.length > 0 && await Promise.all(e), this;
  }
}
async function pr(r = {}, t = {
  preserveQuery: !1,
  targetRoute: void 0
}) {
  if (typeof r != "function")
    throw Error("initialState should be provided as a function.");
  const e = ae(), n = oe(), s = B(r());
  async function i(w) {
    Ft(b(s), r()._initialStates), Object.assign(b(s), await b(s).denormalize(w.query));
  }
  function a() {
    s.value = W(r());
  }
  function u(w = {}) {
    const T = {};
    return t.preserveQuery === !0 && Object.assign(T, e.query), Object.assign(T, b(s).normalize(), w);
  }
  async function h(w = {}) {
    const T = b(t.targetRoute) ?? e;
    await n.push(Object.assign({ ...T }, { query: u(w) }));
  }
  return ue((w) => i(w)), await i(e), {
    filters: s,
    buildQueryParams: u,
    submit: h,
    clear: a
  };
}
const br = async ({ state: r = {}, methods: t = {}, name: e = "store" } = {}) => {
  r = nt(r);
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
  return s.install = (i) => i.provide(e, { ...s, state: yt(r) }), s;
}, qt = (r = "store") => Ut(r);
class je {
  constructor(t) {
    Object.keys(t).forEach((e) => {
      this[e] = new zt(t[e]);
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
class zt {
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
    const e = new ot(this.endpoint), n = new ht(e).withParams(t);
    return new zt(e.withQuery(n.toString()).toString());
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
    return this.withQuery(new ht(new ot(t)).getParams());
  }
}
const vr = (r, t) => qt(t).state.endpoints[r];
function ut(r) {
  return r = b(r), r == null ? !1 : Object.keys(r).includes("@id") && r["@id"] != null;
}
function Y(r) {
  return r = b(r), r === null ? null : typeof r == "string" ? r : (Ot(r), r["@id"]);
}
function Ie(r) {
  const t = Y(r);
  return t.substring(t.lastIndexOf("/") + 1);
}
function $r(r) {
  return r.map(Y);
}
function wr(r) {
  return r.map(Ie);
}
function Ot(r, t = null) {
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
function Pe(r, t) {
  if (r = b(r), r = Array.from(r).map(b), t = b(t), Array.isArray(t)) {
    const e = t;
    for (const n of e)
      if (Pe(r, n))
        return !0;
    return !1;
  }
  for (const e of r)
    if (ct(e, t))
      return !0;
  return !1;
}
function Sr(r, t) {
  const e = r.findIndex((n) => ct(n, t));
  return e >= 0 && r.splice(e, 1), r;
}
function Tr(r, t) {
  const e = r.find((n) => ct(n, t));
  return typeof e > "u" ? null : e;
}
function zr(r, t) {
  return r.findIndex((e) => ct(e, t));
}
function Or(r, t) {
  return r.filter((e) => e["@type"] === t);
}
function Dr(r) {
  Object.assign(r, r.map((t) => Y(t)));
}
function xr(r, t) {
  return r = b(r), Ot(r), Object.assign({ "@id": r["@id"], "@type": r["@type"] }, t);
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
class _e {
  constructor() {
    d(this, "id");
    d(this, "propertyPath");
    d(this, "message");
    d(this, "code");
    this.id = ce();
  }
}
class jt extends vt {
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
    this._violations = e.map((n) => Object.assign(new _e(), n));
  }
  getPropertyPaths() {
    return [...new Set(this.violations.map(({ propertyPath: e }) => e))];
  }
  getViolations(e) {
    const n = Array.from(arguments);
    return n.length === 0 ? this.violations : V(n[0]) ? this.violations.filter((s) => V(s.propertyPath)) : this.violations.filter((s) => e === s.propertyPath);
  }
}
class It {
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
function Ce(r) {
  if (typeof r != "object" || r == null)
    throw Error("Invalid object.");
  return Object.keys(r).forEach((t) => delete r[t]), r;
}
function Pt(r) {
  return ut(r) ? Y(r) : r;
}
function Ae(r) {
  const t = W(r), e = Object.keys(t);
  for (const n of e) {
    const s = t[n];
    Array.isArray(s) ? t[n] = s.map((i) => Pt(i)) : typeof s == "object" && s != null && (t[n] = Pt(s));
  }
  return t;
}
function _t(r, t) {
  return r = Ce(r), Object.assign(r, t);
}
function Mr(r) {
  const t = qt(), e = B(b(r)), n = nt(W(b(r))), s = gt(() => !ut(b(n))), i = B(!1);
  let a;
  at(r) && ee(r, () => a = void 0, { deep: !0, flush: "sync" });
  const u = gt(() => JSON.stringify(b(n)) !== JSON.stringify(b(e)));
  return { item: n, isUnsavedDraft: u, isCreationMode: s, isSubmitting: i, reset: (T) => _t(n, W(b(T ?? a ?? r))), submit: async (T) => {
    at(T) && (T = b(T));
    try {
      i.value = !0;
      const z = await t.upsertItem(Ae(T ?? n));
      return z === void 0 ? void 0 : (e.value = z, a = z, _t(n, W(z)), z);
    } finally {
      i.value = !1;
    }
  } };
}
function Er() {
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
    const h = i.querySelector(`[name='${a}']`);
    h == null || h.setCustomValidity(u), h || r.value.push({ propertyPath: a, message: u });
  };
  return { resetValidity: t, bindViolations: n, unmappedViolations: r, validate: e };
}
let $t;
const Ye = 1, Re = 2;
class Ue {
  constructor(t, e) {
    d(this, "readyState", Ye);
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
    this.readyState = Re;
  }
  triggerEvent(t) {
    this.onmessage(t);
  }
  triggerError(t) {
    this.onerror(t);
  }
}
const Ne = () => {
  var r, t, e;
  return typeof process < "u" && ((r = process == null ? void 0 : process.env) == null ? void 0 : r.NODE_ENV) === "test" || ((e = (t = import.meta) == null ? void 0 : t.env) == null ? void 0 : e.NODE_ENV) === "test";
};
Ne() ? $t = Ue : $t = window.EventSource;
const He = $t, jr = (r, t) => {
  const e = new Ve(r, t);
  return Object.assign(e, {
    install(n) {
      n.provide("mercure", e);
    }
  });
}, Le = () => Ut("mercure"), ke = 3e4;
function Ct(r, t) {
  return r.length === t.length && r.every((e) => t.includes(e));
}
function At(r) {
  return r.includes("*") ? ["*"] : r;
}
class Ve {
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
    Object.assign(this, { hub: t, options: nt(e) }), this.lastEventId = B(), this.subscribedTopics = B([]), this.endpoint = gt(() => {
      const n = new URL(this.hub), s = b(this.subscribedTopics);
      return s.includes("*") ? n.searchParams.append("topic", "*") : s.forEach((i) => n.searchParams.append("topic", i)), b(this.lastEventId) && n.searchParams.append("Last-Event-ID", b(this.lastEventId)), n.toString();
    }), this.emitter = fe();
  }
  subscribe(t = ["*"], e = !0) {
    Array.isArray(t) || (t = [t]);
    const n = Array.from(b(this.subscribedTopics)), s = [.../* @__PURE__ */ new Set([...b(this.subscribedTopics), ...t])];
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
      Ct(t, At(b(this.subscribedTopics))) || this.connect();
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
    const t = new He(b(this.endpoint), this.options);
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
      Math.max(ke, t)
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
const Zt = (r, t) => Object.assign(t, r), Qt = () => {
}, dt = /* @__PURE__ */ new WeakMap();
function Wt(r) {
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
function Fe(r, t, e = ["*"], n = Zt, s = Qt) {
  Array.isArray(e) || (e = [e]);
  const i = (a) => {
    try {
      const u = Wt(a);
      if (!ut(u))
        return;
      if (Object.keys(u).length === 1) {
        s(Y(u));
        return;
      }
      let h = b(t);
      Array.isArray(h) || (h = [h]);
      for (const w of h)
        ct(Y(u), w) && n(W(u), b(w));
    } catch (u) {
      console.debug(u);
    }
  };
  return r.addListener(i), r.subscribe(e), i;
}
const qe = (r, t, e) => {
  Array.isArray(t) || (t = [t]);
  const n = (s) => {
    let i;
    try {
      i = Wt(s);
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
        if (typeof he(a).fromUri(Y(i)) < "u") {
          e(W(i));
          break;
        }
    } catch (a) {
      console.error(a);
    }
  };
  return r.addListener(n), r.subscribe(t), n;
}, Ir = (r, { removeListenersOnUnmount: t = !0 } = {}) => {
  r = r ?? Le();
  const e = [];
  return t && re(() => {
    for (const s of e)
      r.removeListener(s);
  }), {
    synchronize: (s, i = ["*"], a = Zt, u = Qt) => {
      const h = Fe(r, s, i, a, u);
      return e.push(h), h;
    },
    on(s, i) {
      const a = qe(r, s, i);
      return e.push(a), a;
    }
  };
}, Ze = {
  "hydra:Collection": It,
  "hydra:Error": vt,
  ConstraintViolationList: jt,
  // The types API Platform 4 sends by default
  Collection: It,
  Error: vt,
  ConstraintViolation: jt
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
  let u = 0, h = !1;
  i.run(() => se(async () => {
    const w = ++u, T = r();
    if (!t(T))
      try {
        const z = await e(T);
        if (w !== u)
          return;
        a.value = z, h || (h = !0, n(a));
      } catch (z) {
        w === u && !h && (h = !0, i.stop(), s(z));
      }
  }));
}), Qe = function(r) {
  throw r;
};
class Pr {
  constructor(t, e = {}) {
    d(this, "api");
    d(this, "endpoints");
    d(this, "classmap");
    this.api = t;
    const { endpoints: n, classmap: s } = e;
    this.endpoints = new je(n ?? {}), this.classmap = { ...Ze, ...s }, this.errorHandler = e.errorHandler ?? Qe;
  }
  factory(t, e) {
    for (const n in this.classmap)
      if (n === (t["@type"] ?? t)) {
        const s = this.classmap[n];
        return t instanceof s ? t : (t = Object.assign(new s(), t), e && Object.assign(t, { statusCode: e }), nt(t));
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
    t.items = nt(new Yt());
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
    let s = new ot(Y(e));
    n != null && n.groups && (s = s.withQuery(`${new ht(s.getQuery()).withParam("groups", n.groups)}`));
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
    n != null && n.groups && (s = s.withQuery(`${new ht(s.getQuery()).withParam("groups", n.groups)}`));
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
    return Ot(e), e = await this.handle(() => this.api.put(Y(e), e, n), n), e === void 0 ? void 0 : (n == null ? void 0 : n.store) ?? !0 ? this.storeItem({ state: t }, e) : e;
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
    if (s && (typeof b(e) == "string" || ut(e))) {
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
    t.state.items = nt(new Yt()), t.state.endpoints = yt(this.endpoints), t.state.classmap = yt(this.classmap), t.storeItem = (e) => this.storeItem(t, e), t.removeItem = (e) => this.removeItem(t, e), t.clearItems = () => this.clearItems(t), t.getItem = (e, n) => this.getItem(t, e, n), t.fetchItem = (e, n) => this.fetchItem(t, e, n), t.fetchCollection = (e, n) => this.fetchCollection(t, e, n), t.createItem = (e, n) => this.createItem(t, e, n), t.updateItem = (e, n) => this.updateItem(t, e, n), t.upsertItem = (e, n) => this.upsertItem(t, e, n), t.deleteItem = (e, n) => this.deleteItem(t, e, n), t.getRelation = (e, n) => this.getRelation(t, e, n), t.getRelations = (e, n) => this.getRelations(t, e, n), t.endpoint = (e) => t.state.endpoints[e], t.getItemsByType = (e) => t.state.items.filter((n) => e === n["@type"]), t.factory = (e, n) => (n = n ?? e, typeof e == "string" && (n["@type"] = e), this.factory(n));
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
function We(r) {
  return r.map((t) => Bt(t));
}
async function Gt(r, t) {
  try {
    return await t.getItem(r);
  } catch {
    return null;
  }
}
async function Je(r, t) {
  return Promise.all(r.map((e) => Gt(e, t)));
}
class _r extends Q {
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
    return this.multiple || this.items.length > 1 ? We(this.items) : Bt(this.item);
  }
  async denormalize(e) {
    if (Array.isArray(e)) {
      this.items = await Je(e, this.store);
      return;
    }
    this.items = [await Gt(e, this.store)];
  }
}
const Be = {
  asc: "desc",
  desc: "asc"
};
class Cr extends Q {
  constructor(e = {}) {
    super();
    d(this, "order");
    this.order = e;
  }
  revert() {
    const e = {};
    for (const n in this.order) {
      const s = this.order[n];
      e[n] = Be[s] ?? s;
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
class Ar extends Q {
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
class Yr extends Q {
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
class Rr extends Q {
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
function Ur({ itemsPerPage: r, currentPage: t, totalItems: e }) {
  return e == null ? new Xe({ itemsPerPage: r, currentPage: t }) : new Ke({ itemsPerPage: r, currentPage: t, totalItems: e });
}
function Ge(r) {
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
    return this._pages === void 0 && (this._pages = Ge(this.lastPage)), this._pages;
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
    return new tr(this, t, e);
  }
}
class Ke extends Dt {
  constructor({ itemsPerPage: t, currentPage: e, totalItems: n }) {
    super({ itemsPerPage: t, currentPage: e }), this.totalItems = parseInt(n), this.lastPage = Math.max(1, Math.ceil(this.totalItems / Math.max(1, this.itemsPerPage))), this.nextPage = Math.min(this.lastPage, this.currentPage + 1);
  }
}
class Xe extends Dt {
  constructor({ itemsPerPage: t, currentPage: e, totalItems: n }) {
    super({ itemsPerPage: t, currentPage: e, totalItems: n }), this.nextPage = this.lastPage = this.currentPage + 1;
  }
}
class tr extends Dt {
  constructor(t, e, n = !1) {
    super(t), Object.assign(this, t);
    const s = [];
    n && s.push(1);
    for (let i = 1; i <= this.lastPage; i++)
      i === this.currentPage && s.push(i), i < this.currentPage && i >= this.currentPage - e && s.push(i), i > this.currentPage && i <= this.currentPage + e && s.push(i);
    n && s.push(this.lastPage), this._pages = [...new Set(s)];
  }
}
class er {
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
function Nr({ fields: r, preload: t } = {}) {
  return Object.assign(new er(), { fields: r }, { preload: t }).headers;
}
export {
  de as AbortError,
  dr as ApiClient,
  yr as ArrayFilter,
  jt as ConstraintViolationList,
  Oe as DateRangeFilter,
  De as DatetimeRangeFilter,
  Ue as FakeEventSource,
  gr as FilterCollection,
  le as HttpError,
  It as HydraCollection,
  zt as HydraEndpoint,
  je as HydraEndpoints,
  vt as HydraError,
  Pr as HydraPlugin,
  _r as ItemFilter,
  Ve as Mercure,
  Cr as OrderFilter,
  Ar as RangeFilter,
  Yr as TextFilter,
  Rr as TruthyFilter,
  _e as Violation,
  ct as areSameIris,
  Ot as checkValidItem,
  W as clone,
  Pe as containsIri,
  jr as createMercure,
  Ur as createPager,
  br as createStore,
  Ie as getId,
  wr as getIds,
  Y as getIri,
  $r as getIris,
  Tr as getItemByIri,
  zr as getItemIndexByIri,
  Or as getItemsByType,
  ut as hasIri,
  Fe as mercureSync,
  Dr as normalizeIris,
  Ae as normalizeItemRelations,
  qe as on,
  xr as partialItem,
  vr as useEndpoint,
  pr as useFilters,
  Er as useFormValidation,
  Mr as useItemForm,
  Le as useMercure,
  Ir as useMercureSync,
  qt as useStore,
  Nr as vulcain,
  mr as withoutDuplicates,
  Sr as withoutIri
};

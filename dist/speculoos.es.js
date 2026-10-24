var Kt = Object.defineProperty;
var Xt = (r, t, e) => t in r ? Kt(r, t, { enumerable: !0, configurable: !0, writable: !0, value: e }) : r[t] = e;
var h = (r, t, e) => (Xt(r, typeof t != "symbol" ? t + "" : t, e), e);
import { whenever as te } from "@vueuse/core";
import { unref as b, isRef as at, ref as B, reactive as nt, readonly as yt, inject as Ut, computed as pt, watch as ee, onScopeDispose as re, effectScope as ne, watchEffect as se } from "vue";
import xt from "clone-deep";
import ie from "md5";
import F from "is-empty";
import { useRoute as ae, useRouter as oe, onBeforeRouteUpdate as ue } from "vue-router";
import { URI as ot, QueryString as ht } from "psr7-js";
import { v4 as ce } from "uuid";
import fe from "mitt";
import he from "uri-templates";
class le extends Error {
  constructor(e) {
    super(e.statusText);
    h(this, "response");
    h(this, "statusCode");
    this.response = e, this.statusCode = parseInt(`${this.response.status}`);
  }
  isStatusCode(...e) {
    const n = (s) => parseInt(`${s}`) === this.statusCode;
    for (const s of e)
      if (n(s))
        return !0;
    return !1;
  }
  isClientError() {
    return this.statusCode >= 400 && this.statusCode < 500;
  }
  isServerError() {
    return this.statusCode >= 500;
  }
  static guard(e) {
    if (e.status >= 400)
      throw new this(e);
    return e;
  }
}
class de extends Error {
  constructor(e) {
    super();
    h(this, "reason");
    this.name = "AbortError", this.reason = e;
  }
}
const wt = (r) => {
  if (!(r instanceof Headers))
    return r;
  const t = {};
  for (const e of r.keys())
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
  const t = r;
  try {
    const e = await r.text();
    try {
      t.data = JSON.parse(e), t.json = () => new Promise((n) => n(t.data));
    } catch {
      t.data = e, t.json = () => new Promise((s) => s(t.data));
    }
  } catch {
  }
  return t;
}, lt = /* @__PURE__ */ new WeakMap(), gt = (r) => (lt.has(r) || lt.set(r, ye(r)), lt.get(r));
class dr {
  constructor({ baseUri: t = "", options: e = {}, fetcher: n } = {}) {
    h(this, "baseUri");
    h(this, "options");
    h(this, "fetch");
    var i;
    this.baseUri = t, this.options = e;
    const s = n ?? ((i = window.fetch) == null ? void 0 : i.bind(window));
    this.fetch = async (a, o) => s(a, o).then(gt);
  }
  resolve(t) {
    return new URL(t, this.baseUri).toString();
  }
  mergeOptions(...t) {
    let e = { ...this.options };
    Object.keys(e).includes("headers") && (e.headers = wt(e.headers));
    for (const n of t) {
      const s = { ...n };
      Object.keys(s).includes("headers") && (s.headers = Mt(e.headers, s.headers)), e = { ...xt(e), ...xt(s) };
    }
    return e;
  }
  async request(t, e, n) {
    const s = `${b(e)}`, i = this.mergeOptions({ method: t }, n ?? {});
    Object.keys(i).includes("headers") && (i.headers = new Headers(Mt(me, i.headers)));
    let a = () => {
    };
    try {
      if (at(i == null ? void 0 : i.isLoading) && (i.isLoading.value = !0), at(i == null ? void 0 : i.aborted)) {
        const o = new AbortController(), { signal: l } = o;
        i.signal = l, a = te(i.aborted, () => o.abort(), { immediate: !0 });
      }
      try {
        const o = await this.fetch(s, i);
        return le.guard(o);
      } catch (o) {
        throw o.name === "AbortError" ? new de(o.reason) : o;
      }
    } finally {
      a(), at(i == null ? void 0 : i.isLoading) && (i.isLoading.value = !1);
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
const pe = (r) => (r == null ? void 0 : r.signal) == null && ((r == null ? void 0 : r.body) == null || typeof r.body == "string"), ge = (r, t) => {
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
    h(this, "fetch");
    h(this, "pendingRequests", []);
    return this.fetch = t, (s, i) => {
      if (!pe(i))
        return this.fetch(s, i).then(gt);
      const a = ge(s, i), o = this.pendingRequests.findIndex((v) => a === v.hash);
      if (o >= 0)
        return this.pendingRequests[o].promise;
      const l = this.fetch(s, i).then(gt);
      return this.pendingRequests.push({ hash: a, promise: l }), l.then(
        (v) => (this.removePendingRequest(a), v),
        (v) => {
          throw this.removePendingRequest(a), v;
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
const Q = (r, t = !0, e = []) => {
  if (typeof r != "object" || r == null)
    return r;
  const n = e.find((a) => a.orig === r);
  if (n != null)
    return n.cloned;
  let s = Object.assign(we(r), r);
  Array.isArray(r) && (s = Object.values(s)), e.push({ orig: r, cloned: s });
  const i = (a) => t ? Q(a, t, e) : a;
  if (et(r, Map) && r.forEach((a, o) => s.set(i(o), i(a))), et(r, Set) && r.forEach((a) => s.add(i(a))), t)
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
class yr extends W {
  constructor(e = []) {
    super();
    h(this, "values");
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
    var e = 1e3, n = 6e4, s = 36e5, i = "millisecond", a = "second", o = "minute", l = "hour", v = "day", T = "week", z = "month", O = "quarter", x = "year", w = "date", d = "Invalid Date", S = /^(\d{4})[-/]?(\d{1,2})?[-/]?(\d{0,2})[Tt\s]*(\d{1,2})?:?(\d{1,2})?:?(\d{1,2})?[.:]?(\d+)?$/, A = /\[([^\]]+)]|YYYY|YY|M{1,4}|D{1,2}|d{1,4}|H{1,2}|h{1,2}|a|A|m{1,2}|s{1,2}|Z{1,2}|SSS/g, I = { name: "en", weekdays: "Sunday_Monday_Tuesday_Wednesday_Thursday_Friday_Saturday".split("_"), months: "January_February_March_April_May_June_July_August_September_October_November_December".split("_"), ordinal: function(y) {
      var f = ["th", "st", "nd", "rd"], u = y % 100;
      return "[" + y + (f[(u - 20) % 10] || f[u] || f[0]) + "]";
    } }, M = function(y, f, u) {
      var m = String(y);
      return !m || m.length >= f ? y : "" + Array(f + 1 - m.length).join(u) + y;
    }, H = { s: M, z: function(y) {
      var f = -y.utcOffset(), u = Math.abs(f), m = Math.floor(u / 60), c = u % 60;
      return (f <= 0 ? "+" : "-") + M(m, 2, "0") + ":" + M(c, 2, "0");
    }, m: function y(f, u) {
      if (f.date() < u.date())
        return -y(u, f);
      var m = 12 * (u.year() - f.year()) + (u.month() - f.month()), c = f.clone().add(m, z), p = u - c < 0, g = f.clone().add(m + (p ? -1 : 1), z);
      return +(-(m + (u - c) / (p ? c - g : g - c)) || 0);
    }, a: function(y) {
      return y < 0 ? Math.ceil(y) || 0 : Math.floor(y);
    }, p: function(y) {
      return { M: z, y: x, w: T, d: v, D: w, h: l, m: o, s: a, ms: i, Q: O }[y] || String(y || "").toLowerCase().replace(/s$/, "");
    }, u: function(y) {
      return y === void 0;
    } }, P = "en", U = {};
    U[P] = I;
    var V = "$isDayjsObject", q = function(y) {
      return y instanceof Z || !(!y || !y[V]);
    }, L = function y(f, u, m) {
      var c;
      if (!f)
        return P;
      if (typeof f == "string") {
        var p = f.toLowerCase();
        U[p] && (c = p), u && (U[p] = u, c = p);
        var g = f.split("-");
        if (!c && g.length > 1)
          return y(g[0]);
      } else {
        var D = f.name;
        U[D] = f, c = D;
      }
      return !m && c && (P = c), c || !m && P;
    }, E = function(y, f) {
      if (q(y))
        return y.clone();
      var u = typeof f == "object" ? f : {};
      return u.date = y, u.args = arguments, new Z(u);
    }, $ = H;
    $.l = L, $.i = q, $.w = function(y, f) {
      return E(y, { locale: f.$L, utc: f.$u, x: f.$x, $offset: f.$offset });
    };
    var Z = function() {
      function y(u) {
        this.$L = L(u.locale, null, !0), this.parse(u), this.$x = this.$x || u.x || {}, this[V] = !0;
      }
      var f = y.prototype;
      return f.parse = function(u) {
        this.$d = function(m) {
          var c = m.date, p = m.utc;
          if (c === null)
            return /* @__PURE__ */ new Date(NaN);
          if ($.u(c))
            return /* @__PURE__ */ new Date();
          if (c instanceof Date)
            return new Date(c);
          if (typeof c == "string" && !/Z$/i.test(c)) {
            var g = c.match(S);
            if (g) {
              var D = g[2] - 1 || 0, j = (g[7] || "0").substring(0, 3);
              return p ? new Date(Date.UTC(g[1], D, g[3] || 1, g[4] || 0, g[5] || 0, g[6] || 0, j)) : new Date(g[1], D, g[3] || 1, g[4] || 0, g[5] || 0, g[6] || 0, j);
            }
          }
          return new Date(c);
        }(u), this.init();
      }, f.init = function() {
        var u = this.$d;
        this.$y = u.getFullYear(), this.$M = u.getMonth(), this.$D = u.getDate(), this.$W = u.getDay(), this.$H = u.getHours(), this.$m = u.getMinutes(), this.$s = u.getSeconds(), this.$ms = u.getMilliseconds();
      }, f.$utils = function() {
        return $;
      }, f.isValid = function() {
        return this.$d.toString() !== d;
      }, f.isSame = function(u, m) {
        var c = E(u);
        return this.startOf(m) <= c && c <= this.endOf(m);
      }, f.isAfter = function(u, m) {
        return E(u) < this.startOf(m);
      }, f.isBefore = function(u, m) {
        return this.endOf(m) < E(u);
      }, f.$g = function(u, m, c) {
        return $.u(u) ? this[m] : this.set(c, u);
      }, f.unix = function() {
        return Math.floor(this.valueOf() / 1e3);
      }, f.valueOf = function() {
        return this.$d.getTime();
      }, f.startOf = function(u, m) {
        var c = this, p = !!$.u(m) || m, g = $.p(u), D = function(K, N) {
          var J = $.w(c.$u ? Date.UTC(c.$y, N, K) : new Date(c.$y, N, K), c);
          return p ? J : J.endOf(v);
        }, j = function(K, N) {
          return $.w(c.toDate()[K].apply(c.toDate("s"), (p ? [0, 0, 0, 0] : [23, 59, 59, 999]).slice(N)), c);
        }, _ = this.$W, R = this.$M, k = this.$D, tt = "set" + (this.$u ? "UTC" : "");
        switch (g) {
          case x:
            return p ? D(1, 0) : D(31, 11);
          case z:
            return p ? D(1, R) : D(0, R + 1);
          case T:
            var G = this.$locale().weekStart || 0, st = (_ < G ? _ + 7 : _) - G;
            return D(p ? k - st : k + (6 - st), R);
          case v:
          case w:
            return j(tt + "Hours", 0);
          case l:
            return j(tt + "Minutes", 1);
          case o:
            return j(tt + "Seconds", 2);
          case a:
            return j(tt + "Milliseconds", 3);
          default:
            return this.clone();
        }
      }, f.endOf = function(u) {
        return this.startOf(u, !1);
      }, f.$set = function(u, m) {
        var c, p = $.p(u), g = "set" + (this.$u ? "UTC" : ""), D = (c = {}, c[v] = g + "Date", c[w] = g + "Date", c[z] = g + "Month", c[x] = g + "FullYear", c[l] = g + "Hours", c[o] = g + "Minutes", c[a] = g + "Seconds", c[i] = g + "Milliseconds", c)[p], j = p === v ? this.$D + (m - this.$W) : m;
        if (p === z || p === x) {
          var _ = this.clone().set(w, 1);
          _.$d[D](j), _.init(), this.$d = _.set(w, Math.min(this.$D, _.daysInMonth())).$d;
        } else
          D && this.$d[D](j);
        return this.init(), this;
      }, f.set = function(u, m) {
        return this.clone().$set(u, m);
      }, f.get = function(u) {
        return this[$.p(u)]();
      }, f.add = function(u, m) {
        var c, p = this;
        u = Number(u);
        var g = $.p(m), D = function(R) {
          var k = E(p);
          return $.w(k.date(k.date() + Math.round(R * u)), p);
        };
        if (g === z)
          return this.set(z, this.$M + u);
        if (g === x)
          return this.set(x, this.$y + u);
        if (g === v)
          return D(1);
        if (g === T)
          return D(7);
        var j = (c = {}, c[o] = n, c[l] = s, c[a] = e, c)[g] || 1, _ = this.$d.getTime() + u * j;
        return $.w(_, this);
      }, f.subtract = function(u, m) {
        return this.add(-1 * u, m);
      }, f.format = function(u) {
        var m = this, c = this.$locale();
        if (!this.isValid())
          return c.invalidDate || d;
        var p = u || "YYYY-MM-DDTHH:mm:ssZ", g = $.z(this), D = this.$H, j = this.$m, _ = this.$M, R = c.weekdays, k = c.months, tt = c.meridiem, G = function(N, J, it, ft) {
          return N && (N[J] || N(m, p)) || it[J].slice(0, ft);
        }, st = function(N) {
          return $.s(D % 12 || 12, N, "0");
        }, K = tt || function(N, J, it) {
          var ft = N < 12 ? "AM" : "PM";
          return it ? ft.toLowerCase() : ft;
        };
        return p.replace(A, function(N, J) {
          return J || function(it) {
            switch (it) {
              case "YY":
                return String(m.$y).slice(-2);
              case "YYYY":
                return $.s(m.$y, 4, "0");
              case "M":
                return _ + 1;
              case "MM":
                return $.s(_ + 1, 2, "0");
              case "MMM":
                return G(c.monthsShort, _, k, 3);
              case "MMMM":
                return G(k, _);
              case "D":
                return m.$D;
              case "DD":
                return $.s(m.$D, 2, "0");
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
                return $.s(D, 2, "0");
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
                return $.s(j, 2, "0");
              case "s":
                return String(m.$s);
              case "ss":
                return $.s(m.$s, 2, "0");
              case "SSS":
                return $.s(m.$ms, 3, "0");
              case "Z":
                return g;
            }
            return null;
          }(N) || g.replace(":", "");
        });
      }, f.utcOffset = function() {
        return 15 * -Math.round(this.$d.getTimezoneOffset() / 15);
      }, f.diff = function(u, m, c) {
        var p, g = this, D = $.p(m), j = E(u), _ = (j.utcOffset() - this.utcOffset()) * n, R = this - j, k = function() {
          return $.m(g, j);
        };
        switch (D) {
          case x:
            p = k() / 12;
            break;
          case z:
            p = k();
            break;
          case O:
            p = k() / 3;
            break;
          case T:
            p = (R - _) / 6048e5;
            break;
          case v:
            p = (R - _) / 864e5;
            break;
          case l:
            p = R / s;
            break;
          case o:
            p = R / n;
            break;
          case a:
            p = R / e;
            break;
          default:
            p = R;
        }
        return c ? p : $.a(p);
      }, f.daysInMonth = function() {
        return this.endOf(z).$D;
      }, f.$locale = function() {
        return U[this.$L];
      }, f.locale = function(u, m) {
        if (!u)
          return this.$L;
        var c = this.clone(), p = L(u, m, !0);
        return p && (c.$L = p), c;
      }, f.clone = function() {
        return $.w(this.$d, this);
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
    return E.prototype = X, [["$ms", i], ["$s", a], ["$m", o], ["$H", l], ["$W", v], ["$M", z], ["$y", x], ["$D", w]].forEach(function(y) {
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
    return function(i, a, o) {
      var l = a.prototype;
      o.utc = function(d) {
        var S = { date: d, utc: !0, args: arguments };
        return new a(S);
      }, l.utc = function(d) {
        var S = o(this.toDate(), { locale: this.$L, utc: !0 });
        return d ? S.add(this.utcOffset(), e) : S;
      }, l.local = function() {
        return o(this.toDate(), { locale: this.$L, utc: !1 });
      };
      var v = l.parse;
      l.parse = function(d) {
        d.utc && (this.$u = !0), this.$utils().u(d.$offset) || (this.$offset = d.$offset), v.call(this, d);
      };
      var T = l.init;
      l.init = function() {
        if (this.$u) {
          var d = this.$d;
          this.$y = d.getUTCFullYear(), this.$M = d.getUTCMonth(), this.$D = d.getUTCDate(), this.$W = d.getUTCDay(), this.$H = d.getUTCHours(), this.$m = d.getUTCMinutes(), this.$s = d.getUTCSeconds(), this.$ms = d.getUTCMilliseconds();
        } else
          T.call(this);
      };
      var z = l.utcOffset;
      l.utcOffset = function(d, S) {
        var A = this.$utils().u;
        if (A(d))
          return this.$u ? 0 : A(this.$offset) ? z.call(this) : this.$offset;
        if (typeof d == "string" && (d = function(P) {
          P === void 0 && (P = "");
          var U = P.match(n);
          if (!U)
            return null;
          var V = ("" + U[0]).match(s) || ["-", 0, 0], q = V[0], L = 60 * +V[1] + +V[2];
          return L === 0 ? 0 : q === "+" ? L : -L;
        }(d), d === null))
          return this;
        var I = Math.abs(d) <= 16 ? 60 * d : d;
        if (I === 0)
          return this.utc(S);
        var M = this.clone();
        if (S)
          return M.$offset = I, M.$u = !1, M;
        var H = this.$u ? this.toDate().getTimezoneOffset() : -1 * this.utcOffset();
        return (M = this.local().add(I + H, e)).$offset = I, M.$x.$localOffset = H, M;
      };
      var O = l.format;
      l.format = function(d) {
        var S = d || (this.$u ? "YYYY-MM-DDTHH:mm:ss[Z]" : "");
        return O.call(this, S);
      }, l.valueOf = function() {
        var d = this.$utils().u(this.$offset) ? 0 : this.$offset + (this.$x.$localOffset || this.$d.getTimezoneOffset());
        return this.$d.valueOf() - 6e4 * d;
      }, l.isUTC = function() {
        return !!this.$u;
      }, l.toISOString = function() {
        return this.toDate().toISOString();
      }, l.toString = function() {
        return this.toDate().toUTCString();
      };
      var x = l.toDate;
      l.toDate = function(d) {
        return d === "s" && this.$offset ? o(this.format("YYYY-MM-DD HH:mm:ss:SSS")).toDate() : x.call(this);
      };
      var w = l.diff;
      l.diff = function(d, S, A) {
        if (d && this.$u === d.$u)
          return w.call(this, d, S, A);
        var I = this.local(), M = o(d).local();
        return w.call(I, M, S, A);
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
      var o, l = function(O, x, w) {
        w === void 0 && (w = {});
        var d = new Date(O), S = function(A, I) {
          I === void 0 && (I = {});
          var M = I.timeZoneName || "short", H = A + "|" + M, P = n[H];
          return P || (P = new Intl.DateTimeFormat("en-US", { hour12: !1, timeZone: A, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", timeZoneName: M }), n[H] = P), P;
        }(x, w);
        return S.formatToParts(d);
      }, v = function(O, x) {
        for (var w = l(O, x), d = [], S = 0; S < w.length; S += 1) {
          var A = w[S], I = A.type, M = A.value, H = e[I];
          H >= 0 && (d[H] = parseInt(M, 10));
        }
        var P = d[3], U = P === 24 ? 0 : P, V = d[0] + "-" + d[1] + "-" + d[2] + " " + U + ":" + d[4] + ":" + d[5] + ":000", q = +O;
        return (a.utc(V).valueOf() - (q -= q % 1e3)) / 6e4;
      }, T = i.prototype;
      T.tz = function(O, x) {
        if (O === void 0 && (O = o), !this.isValid())
          return this;
        var w, d = this.utcOffset(), S = this.toDate(), A = S.toLocaleString("en-US", { timeZone: O }), I = v(+S, O);
        if (!Number(I))
          w = this.utcOffset(0, x);
        else if (w = a(A, { locale: this.$L }).$set("millisecond", this.$ms).utcOffset(I, !0), x) {
          var M = w.utcOffset();
          w = w.add(d - M, "minute");
        }
        return w.$x.$timezone = O, w;
      }, T.offsetName = function(O) {
        var x = this.$x.$timezone || a.tz.guess(), w = l(this.valueOf(), x, { timeZoneName: O }).find(function(d) {
          return d.type.toLowerCase() === "timezonename";
        });
        return w && w.value;
      };
      var z = T.startOf;
      T.startOf = function(O, x) {
        if (!this.$x || !this.$x.$timezone)
          return z.call(this, O, x);
        var w = a(this.format("YYYY-MM-DD HH:mm:ss:SSS"), { locale: this.$L });
        return z.call(w, O, x).tz(this.$x.$timezone, !0);
      }, a.tz = function(O, x, w) {
        var d = w && x, S = w || x || o, A = v(+a(), S);
        if (typeof O != "string")
          return a(O).tz(S);
        var I = a.utc(O, d).valueOf();
        if (Number.isNaN(I)) {
          var M = a(NaN);
          return M.$x.$timezone = S, M;
        }
        var H = function(q, L, E) {
          var $ = q - 60 * L * 1e3, Z = v($, E);
          if (L === Z)
            return [$, L];
          var X = v($ -= 60 * (Z - L) * 1e3, E);
          return Z === X ? [$, Z] : [q - 60 * Math.min(Z, X) * 1e3, Math.max(Z, X)];
        }(I, A, S), P = H[0], U = H[1], V = a(P).utcOffset(U);
        return V.$x.$timezone = S, V;
      }, a.tz.guess = function() {
        return Intl.DateTimeFormat().resolvedOptions().timeZone;
      }, a.tz.setDefault = function(O) {
        o = O;
      };
    };
  });
})(kt);
var ze = kt.exports;
const Ft = /* @__PURE__ */ Tt(ze);
C.extend(Lt);
C.extend(Ft);
class Oe extends W {
  constructor({ after: e = null, before: n = null } = {}, { withTime: s = !0, useUserTimezone: i = !0 } = {}) {
    super();
    h(this, "after");
    h(this, "before");
    h(this, "normalizedFormat");
    h(this, "useUserTimezone");
    h(this, "withTime");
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
h(Oe, "userTimezone");
C.extend(Lt);
C.extend(Ft);
class De extends W {
  constructor({ after: e = null, before: n = null } = {}) {
    super();
    h(this, "after");
    h(this, "before");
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
h(De, "userTimezone");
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
function Vt(r, t) {
  Object.defineProperty(r, "_initialStates", {
    value: t,
    writable: !0,
    configurable: !0,
    enumerable: !1
  });
}
class pr {
  constructor(t = {}) {
    h(this, "_filters", []);
    if (!(t instanceof Object))
      throw Error("A FilterCollection expects an object.");
    Vt(this, {}), Object.keys(t).forEach((e) => {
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
async function gr(r = {}, t = {
  preserveQuery: !1,
  targetRoute: void 0
}) {
  if (typeof r != "function")
    throw Error("initialState should be provided as a function.");
  const e = ae(), n = oe(), s = B(r());
  async function i(v) {
    Vt(b(s), r()._initialStates), Object.assign(b(s), await b(s).denormalize(v.query));
  }
  function a() {
    s.value = Q(r());
  }
  function o(v = {}) {
    const T = {};
    return t.preserveQuery === !0 && Object.assign(T, e.query), Object.assign(T, b(s).normalize(), v);
  }
  async function l(v = {}) {
    const T = b(t.targetRoute) ?? e;
    await n.push(Object.assign({ ...T }, { query: o(v) }));
  }
  return ue((v) => i(v)), await i(e), {
    filters: s,
    buildQueryParams: o,
    submit: l,
    clear: a
  };
}
const br = async ({ state: r = {}, methods: t = {}, name: e = "store" } = {}) => {
  r = nt(r);
  const n = [], s = {
    name: e,
    state: r,
    ...Object.keys(t).reduce(function(i, a) {
      const o = t[a];
      return i[a] = function() {
        return o(r, ...arguments);
      }, i;
    }, {}),
    async use(i) {
      return n.push(i), await i.install(this), this;
    },
    async reconciliate(i = !1) {
      const a = n.filter(({ reconciliate: o }) => typeof o == "function");
      if (i === !1)
        return Promise.all(a.map((o) => o.reconciliate(this)));
      for (const o of a)
        await o.reconciliate(this);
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
    h(this, "endpoint");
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
    h(this, "statusCode");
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
    h(this, "id");
    h(this, "propertyPath");
    h(this, "message");
    h(this, "code");
    this.id = ce();
  }
}
class jt extends vt {
  constructor(e) {
    super();
    h(this, "_violations", []);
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
    return n.length === 0 ? this.violations : F(n[0]) ? this.violations.filter((s) => F(s.propertyPath)) : this.violations.filter((s) => e === s.propertyPath);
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
  const t = Q(r), e = Object.keys(t);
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
  const t = qt(), e = B(b(r)), n = nt(Q(b(r))), s = pt(() => !ut(b(n))), i = B(!1);
  let a;
  at(r) && ee(r, () => a = void 0, { deep: !0, flush: "sync" });
  const o = pt(() => JSON.stringify(b(n)) !== JSON.stringify(b(e)));
  return { item: n, isUnsavedDraft: o, isCreationMode: s, isSubmitting: i, reset: (T) => _t(n, Q(b(T ?? a ?? r))), submit: async (T) => {
    at(T) && (T = b(T));
    try {
      i.value = !0;
      const z = await t.upsertItem(Ae(T ?? n));
      return z === void 0 ? void 0 : (e.value = z, a = z, _t(n, Q(z)), z);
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
    const o = i.checkValidity();
    return !o && a && i.reportValidity(), o;
  }, n = (i, a) => {
    t(i), Array.from(a).forEach((o) => s(i, o)), e(i);
  }, s = (i, { propertyPath: a, message: o }) => {
    i = b(i);
    const l = i.querySelector(`[name='${a}']`);
    l == null || l.setCustomValidity(o), l || r.value.push({ propertyPath: a, message: o });
  };
  return { resetValidity: t, bindViolations: n, unmappedViolations: r, validate: e };
}
let $t;
const Ye = 1, Re = 2;
class Ue {
  constructor(t, e) {
    h(this, "readyState", Ye);
    h(this, "url");
    h(this, "withCredentials");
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
  const e = new Fe(r, t);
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
class Fe {
  constructor(t, e = {}) {
    h(this, "hub");
    h(this, "options");
    h(this, "connection");
    h(this, "subscribedTopics");
    h(this, "endpoint");
    h(this, "emitter");
    h(this, "lastEventId");
    h(this, "_reconnectTimer");
    h(this, "_connectedTopics");
    h(this, "_failedReconnections", 0);
    Object.assign(this, { hub: t, options: nt(e) }), this.lastEventId = B(), this.subscribedTopics = B([]), this.endpoint = pt(() => {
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
function Ve(r, t, e = ["*"], n = Zt, s = Wt) {
  Array.isArray(e) || (e = [e]);
  const i = (a) => {
    try {
      const o = Qt(a);
      if (!ut(o))
        return;
      if (Object.keys(o).length === 1) {
        s(Y(o));
        return;
      }
      let l = b(t);
      Array.isArray(l) || (l = [l]);
      for (const v of l)
        ct(Y(o), v) && n(Q(o), b(v));
    } catch (o) {
      console.debug(o);
    }
  };
  return r.addListener(i), r.subscribe(e), i;
}
const qe = (r, t, e) => {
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
        if (typeof he(a).fromUri(Y(i)) < "u") {
          e(Q(i));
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
    synchronize: (s, i = ["*"], a = Zt, o = Wt) => {
      const l = Ve(r, s, i, a, o);
      return e.push(l), l;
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
  let o = 0, l = !1;
  i.run(() => se(async () => {
    const v = ++o, T = r();
    if (!t(T))
      try {
        const z = await e(T);
        if (v !== o)
          return;
        a.value = z, l || (l = !0, n(a));
      } catch (z) {
        v === o && !l && (l = !0, i.stop(), s(z));
      }
  }));
}), We = function(r) {
  throw r;
};
class Pr {
  constructor(t, e = {}) {
    h(this, "api");
    h(this, "endpoints");
    h(this, "classmap");
    this.api = t;
    const { endpoints: n, classmap: s } = e;
    this.endpoints = new je(n ?? {}), this.classmap = { ...Ze, ...s }, this.errorHandler = e.errorHandler ?? We;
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
      const { data: o } = await t();
      return this.factory(o);
    } catch (o) {
      typeof ((n = o.response) == null ? void 0 : n.data) == "object" && ((s = o.response) == null ? void 0 : s.data) != null && (o = this.factory(o.response.data, (i = o.response) == null ? void 0 : i.status)), o.statusCode = o.statusCode ?? ((a = o.response) == null ? void 0 : a.status), e(o);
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
function Qe(r) {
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
class _r extends W {
  constructor(e, { store: n, multiple: s = !1 }) {
    super();
    h(this, "items", []);
    h(this, "multiple");
    h(this, "store");
    this.items = Array.isArray(e) ? e : [e], this.store = n, this.multiple = s;
  }
  get item() {
    return this.items[0] ?? null;
  }
  set item(e) {
    this.items = [e], this.multiple = !1;
  }
  normalize() {
    return this.multiple || this.items.length > 1 ? Qe(this.items) : Bt(this.item);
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
class Cr extends W {
  constructor(e = {}) {
    super();
    h(this, "order");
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
class Ar extends W {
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
class Yr extends W {
  constructor(e = null) {
    super();
    h(this, "_value");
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
class Rr extends W {
  constructor(e = null) {
    super();
    h(this, "value");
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
    h(this, "itemsPerPage");
    h(this, "totalItems");
    h(this, "currentPage");
    h(this, "previousPage");
    h(this, "nextPage");
    h(this, "lastPage");
    h(this, "offset");
    h(this, "_pages");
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
    h(this, "fields");
    h(this, "preload");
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
  pr as FilterCollection,
  le as HttpError,
  It as HydraCollection,
  zt as HydraEndpoint,
  je as HydraEndpoints,
  vt as HydraError,
  Pr as HydraPlugin,
  _r as ItemFilter,
  Fe as Mercure,
  Cr as OrderFilter,
  Ar as RangeFilter,
  Yr as TextFilter,
  Rr as TruthyFilter,
  _e as Violation,
  ct as areSameIris,
  Ot as checkValidItem,
  Q as clone,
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
  Ve as mercureSync,
  Dr as normalizeIris,
  Ae as normalizeItemRelations,
  qe as on,
  xr as partialItem,
  vr as useEndpoint,
  gr as useFilters,
  Er as useFormValidation,
  Mr as useItemForm,
  Le as useMercure,
  Ir as useMercureSync,
  qt as useStore,
  Nr as vulcain,
  mr as withoutDuplicates,
  Sr as withoutIri
};

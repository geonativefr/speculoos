var Kt = Object.defineProperty;
var Xt = (r, t, e) => t in r ? Kt(r, t, { enumerable: !0, configurable: !0, writable: !0, value: e }) : r[t] = e;
var l = (r, t, e) => (Xt(r, typeof t != "symbol" ? t + "" : t, e), e);
import { whenever as te } from "@vueuse/core";
import { unref as v, isRef as at, ref as B, reactive as nt, readonly as gt, inject as Ut, computed as pt, watch as ee, onScopeDispose as re, effectScope as ne, watchEffect as se } from "vue";
import Mt from "clone-deep";
import ie from "md5";
import F from "is-empty";
import { useRoute as ae, useRouter as oe, onBeforeRouteUpdate as ue } from "vue-router";
import { URI as ot, QueryString as lt } from "psr7-js";
import { v4 as ce } from "uuid";
import he from "mitt";
import le from "uri-templates";
class fe extends Error {
  constructor(e) {
    super(e.statusText);
    l(this, "response");
    l(this, "statusCode");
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
    l(this, "reason");
    this.name = "AbortError", this.reason = e;
  }
}
const St = (r) => {
  if (!(r instanceof Headers))
    return r;
  const t = {};
  for (const e of r.keys())
    t[e] = r.get(e);
  return t;
}, It = (...r) => {
  const t = {};
  for (const e of r) {
    const n = St(e) ?? {};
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
}, ft = /* @__PURE__ */ new WeakMap(), vt = (r) => (ft.has(r) || ft.set(r, ye(r)), ft.get(r));
class mr {
  constructor({ baseUri: t = "", options: e = {}, fetcher: n } = {}) {
    l(this, "baseUri");
    l(this, "options");
    l(this, "fetch");
    var i;
    this.baseUri = t, this.options = e;
    const s = n ?? ((i = window.fetch) == null ? void 0 : i.bind(window));
    this.fetch = async (a, o) => s(a, o).then(vt);
  }
  resolve(t) {
    return new URL(t, this.baseUri).toString();
  }
  mergeOptions(...t) {
    let e = { ...this.options };
    Object.keys(e).includes("headers") && (e.headers = St(e.headers));
    for (const n of t) {
      const s = { ...n };
      Object.keys(s).includes("headers") && (s.headers = It(e.headers, s.headers)), e = { ...Mt(e), ...Mt(s) };
    }
    return e;
  }
  async request(t, e, n) {
    const s = `${v(e)}`, i = this.mergeOptions({ method: t }, n ?? {});
    Object.keys(i).includes("headers") && (i.headers = new Headers(It(me, i.headers)));
    let a = () => {
    };
    try {
      if (at(i == null ? void 0 : i.isLoading) && (i.isLoading.value = !0), at(i == null ? void 0 : i.aborted)) {
        const o = new AbortController(), { signal: f } = o;
        i.signal = f, a = te(i.aborted, () => o.abort(), { immediate: !0 });
      }
      try {
        const o = await this.fetch(s, i);
        return fe.guard(o);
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
const ge = (r) => (r == null ? void 0 : r.signal) == null && ((r == null ? void 0 : r.body) == null || typeof r.body == "string"), pe = (r, t) => {
  const e = St(t == null ? void 0 : t.headers) ?? {}, n = Object.keys(e).map((s) => [s.toLowerCase(), `${e[s]}`]).sort(([s], [i]) => s < i ? -1 : s > i ? 1 : 0);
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
class ve {
  constructor(t = ((e) => (e = window.fetch) == null ? void 0 : e.bind(window))()) {
    l(this, "fetch");
    l(this, "pendingRequests", []);
    return this.fetch = t, (s, i) => {
      if (!ge(i))
        return this.fetch(s, i).then(vt);
      const a = pe(s, i), o = this.pendingRequests.findIndex((b) => a === b.hash);
      if (o >= 0)
        return this.pendingRequests[o].promise;
      const f = this.fetch(s, i).then(vt);
      return this.pendingRequests.push({ hash: a, promise: f }), f.then(
        (b) => (this.removePendingRequest(a), b),
        (b) => {
          throw this.removePendingRequest(a), b;
        }
      );
    };
  }
  removePendingRequest(t) {
    const e = this.pendingRequests.findIndex((n) => t === n.hash);
    e >= 0 && this.pendingRequests.splice(e, 1);
  }
}
function yr(r = void 0) {
  return new ve(r);
}
const be = {
  Date: Date.prototype.getTime,
  RegExp: Object.getOwnPropertyDescriptor(RegExp.prototype, "source").get,
  Map: Map.prototype.has,
  Set: Set.prototype.has
};
function et(r, t) {
  if (!(r instanceof t))
    return !1;
  try {
    return be[t.name].call(r), !0;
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
class Z {
  normalize() {
    throw Error("This method is meant to be overriden.");
  }
  async denormalize(t) {
    throw Error("This method is meant to be overriden.");
  }
}
class gr extends Z {
  constructor(e = []) {
    super();
    l(this, "values");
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
var Tt = typeof globalThis < "u" ? globalThis : typeof window < "u" ? window : typeof global < "u" ? global : typeof self < "u" ? self : {};
function zt(r) {
  return r && r.__esModule && Object.prototype.hasOwnProperty.call(r, "default") ? r.default : r;
}
var Lt = { exports: {} };
(function(r, t) {
  (function(e, n) {
    r.exports = n();
  })(Tt, function() {
    var e = 1e3, n = 6e4, s = 36e5, i = "millisecond", a = "second", o = "minute", f = "hour", b = "day", T = "week", z = "month", O = "quarter", x = "year", w = "date", d = "Invalid Date", S = /^(\d{4})[-/]?(\d{1,2})?[-/]?(\d{0,2})[Tt\s]*(\d{1,2})?:?(\d{1,2})?:?(\d{1,2})?[.:]?(\d+)?$/, Y = /\[([^\]]+)]|YYYY|YY|M{1,4}|D{1,2}|d{1,4}|H{1,2}|h{1,2}|a|A|m{1,2}|s{1,2}|Z{1,2}|SSS/g, C = { name: "en", weekdays: "Sunday_Monday_Tuesday_Wednesday_Thursday_Friday_Saturday".split("_"), months: "January_February_March_April_May_June_July_August_September_October_November_December".split("_"), ordinal: function(y) {
      var h = ["th", "st", "nd", "rd"], u = y % 100;
      return "[" + y + (h[(u - 20) % 10] || h[u] || h[0]) + "]";
    } }, M = function(y, h, u) {
      var m = String(y);
      return !m || m.length >= h ? y : "" + Array(h + 1 - m.length).join(u) + y;
    }, N = { s: M, z: function(y) {
      var h = -y.utcOffset(), u = Math.abs(h), m = Math.floor(u / 60), c = u % 60;
      return (h <= 0 ? "+" : "-") + M(m, 2, "0") + ":" + M(c, 2, "0");
    }, m: function y(h, u) {
      if (h.date() < u.date())
        return -y(u, h);
      var m = 12 * (u.year() - h.year()) + (u.month() - h.month()), c = h.clone().add(m, z), g = u - c < 0, p = h.clone().add(m + (g ? -1 : 1), z);
      return +(-(m + (u - c) / (g ? c - p : p - c)) || 0);
    }, a: function(y) {
      return y < 0 ? Math.ceil(y) || 0 : Math.floor(y);
    }, p: function(y) {
      return { M: z, y: x, w: T, d: b, D: w, h: f, m: o, s: a, ms: i, Q: O }[y] || String(y || "").toLowerCase().replace(/s$/, "");
    }, u: function(y) {
      return y === void 0;
    } }, E = "en", U = {};
    U[E] = C;
    var V = "$isDayjsObject", q = function(y) {
      return y instanceof W || !(!y || !y[V]);
    }, H = function y(h, u, m) {
      var c;
      if (!h)
        return E;
      if (typeof h == "string") {
        var g = h.toLowerCase();
        U[g] && (c = g), u && (U[g] = u, c = g);
        var p = h.split("-");
        if (!c && p.length > 1)
          return y(p[0]);
      } else {
        var D = h.name;
        U[D] = h, c = D;
      }
      return !m && c && (E = c), c || !m && E;
    }, I = function(y, h) {
      if (q(y))
        return y.clone();
      var u = typeof h == "object" ? h : {};
      return u.date = y, u.args = arguments, new W(u);
    }, $ = N;
    $.l = H, $.i = q, $.w = function(y, h) {
      return I(y, { locale: h.$L, utc: h.$u, x: h.$x, $offset: h.$offset });
    };
    var W = function() {
      function y(u) {
        this.$L = H(u.locale, null, !0), this.parse(u), this.$x = this.$x || u.x || {}, this[V] = !0;
      }
      var h = y.prototype;
      return h.parse = function(u) {
        this.$d = function(m) {
          var c = m.date, g = m.utc;
          if (c === null)
            return /* @__PURE__ */ new Date(NaN);
          if ($.u(c))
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
        }(u), this.init();
      }, h.init = function() {
        var u = this.$d;
        this.$y = u.getFullYear(), this.$M = u.getMonth(), this.$D = u.getDate(), this.$W = u.getDay(), this.$H = u.getHours(), this.$m = u.getMinutes(), this.$s = u.getSeconds(), this.$ms = u.getMilliseconds();
      }, h.$utils = function() {
        return $;
      }, h.isValid = function() {
        return this.$d.toString() !== d;
      }, h.isSame = function(u, m) {
        var c = I(u);
        return this.startOf(m) <= c && c <= this.endOf(m);
      }, h.isAfter = function(u, m) {
        return I(u) < this.startOf(m);
      }, h.isBefore = function(u, m) {
        return this.endOf(m) < I(u);
      }, h.$g = function(u, m, c) {
        return $.u(u) ? this[m] : this.set(c, u);
      }, h.unix = function() {
        return Math.floor(this.valueOf() / 1e3);
      }, h.valueOf = function() {
        return this.$d.getTime();
      }, h.startOf = function(u, m) {
        var c = this, g = !!$.u(m) || m, p = $.p(u), D = function(K, L) {
          var J = $.w(c.$u ? Date.UTC(c.$y, L, K) : new Date(c.$y, L, K), c);
          return g ? J : J.endOf(b);
        }, j = function(K, L) {
          return $.w(c.toDate()[K].apply(c.toDate("s"), (g ? [0, 0, 0, 0] : [23, 59, 59, 999]).slice(L)), c);
        }, P = this.$W, R = this.$M, k = this.$D, tt = "set" + (this.$u ? "UTC" : "");
        switch (p) {
          case x:
            return g ? D(1, 0) : D(31, 11);
          case z:
            return g ? D(1, R) : D(0, R + 1);
          case T:
            var G = this.$locale().weekStart || 0, st = (P < G ? P + 7 : P) - G;
            return D(g ? k - st : k + (6 - st), R);
          case b:
          case w:
            return j(tt + "Hours", 0);
          case f:
            return j(tt + "Minutes", 1);
          case o:
            return j(tt + "Seconds", 2);
          case a:
            return j(tt + "Milliseconds", 3);
          default:
            return this.clone();
        }
      }, h.endOf = function(u) {
        return this.startOf(u, !1);
      }, h.$set = function(u, m) {
        var c, g = $.p(u), p = "set" + (this.$u ? "UTC" : ""), D = (c = {}, c[b] = p + "Date", c[w] = p + "Date", c[z] = p + "Month", c[x] = p + "FullYear", c[f] = p + "Hours", c[o] = p + "Minutes", c[a] = p + "Seconds", c[i] = p + "Milliseconds", c)[g], j = g === b ? this.$D + (m - this.$W) : m;
        if (g === z || g === x) {
          var P = this.clone().set(w, 1);
          P.$d[D](j), P.init(), this.$d = P.set(w, Math.min(this.$D, P.daysInMonth())).$d;
        } else
          D && this.$d[D](j);
        return this.init(), this;
      }, h.set = function(u, m) {
        return this.clone().$set(u, m);
      }, h.get = function(u) {
        return this[$.p(u)]();
      }, h.add = function(u, m) {
        var c, g = this;
        u = Number(u);
        var p = $.p(m), D = function(R) {
          var k = I(g);
          return $.w(k.date(k.date() + Math.round(R * u)), g);
        };
        if (p === z)
          return this.set(z, this.$M + u);
        if (p === x)
          return this.set(x, this.$y + u);
        if (p === b)
          return D(1);
        if (p === T)
          return D(7);
        var j = (c = {}, c[o] = n, c[f] = s, c[a] = e, c)[p] || 1, P = this.$d.getTime() + u * j;
        return $.w(P, this);
      }, h.subtract = function(u, m) {
        return this.add(-1 * u, m);
      }, h.format = function(u) {
        var m = this, c = this.$locale();
        if (!this.isValid())
          return c.invalidDate || d;
        var g = u || "YYYY-MM-DDTHH:mm:ssZ", p = $.z(this), D = this.$H, j = this.$m, P = this.$M, R = c.weekdays, k = c.months, tt = c.meridiem, G = function(L, J, it, ht) {
          return L && (L[J] || L(m, g)) || it[J].slice(0, ht);
        }, st = function(L) {
          return $.s(D % 12 || 12, L, "0");
        }, K = tt || function(L, J, it) {
          var ht = L < 12 ? "AM" : "PM";
          return it ? ht.toLowerCase() : ht;
        };
        return g.replace(Y, function(L, J) {
          return J || function(it) {
            switch (it) {
              case "YY":
                return String(m.$y).slice(-2);
              case "YYYY":
                return $.s(m.$y, 4, "0");
              case "M":
                return P + 1;
              case "MM":
                return $.s(P + 1, 2, "0");
              case "MMM":
                return G(c.monthsShort, P, k, 3);
              case "MMMM":
                return G(k, P);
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
                return p;
            }
            return null;
          }(L) || p.replace(":", "");
        });
      }, h.utcOffset = function() {
        return 15 * -Math.round(this.$d.getTimezoneOffset() / 15);
      }, h.diff = function(u, m, c) {
        var g, p = this, D = $.p(m), j = I(u), P = (j.utcOffset() - this.utcOffset()) * n, R = this - j, k = function() {
          return $.m(p, j);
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
            g = (R - P) / 6048e5;
            break;
          case b:
            g = (R - P) / 864e5;
            break;
          case f:
            g = R / s;
            break;
          case o:
            g = R / n;
            break;
          case a:
            g = R / e;
            break;
          default:
            g = R;
        }
        return c ? g : $.a(g);
      }, h.daysInMonth = function() {
        return this.endOf(z).$D;
      }, h.$locale = function() {
        return U[this.$L];
      }, h.locale = function(u, m) {
        if (!u)
          return this.$L;
        var c = this.clone(), g = H(u, m, !0);
        return g && (c.$L = g), c;
      }, h.clone = function() {
        return $.w(this.$d, this);
      }, h.toDate = function() {
        return new Date(this.valueOf());
      }, h.toJSON = function() {
        return this.isValid() ? this.toISOString() : null;
      }, h.toISOString = function() {
        return this.$d.toISOString();
      }, h.toString = function() {
        return this.$d.toUTCString();
      }, y;
    }(), X = W.prototype;
    return I.prototype = X, [["$ms", i], ["$s", a], ["$m", o], ["$H", f], ["$W", b], ["$M", z], ["$y", x], ["$D", w]].forEach(function(y) {
      X[y[1]] = function(h) {
        return this.$g(h, y[0], y[1]);
      };
    }), I.extend = function(y, h) {
      return y.$i || (y(h, W, I), y.$i = !0), I;
    }, I.locale = H, I.isDayjs = q, I.unix = function(y) {
      return I(1e3 * y);
    }, I.en = U[E], I.Ls = U, I.p = {}, I;
  });
})(Lt);
var Se = Lt.exports;
const A = /* @__PURE__ */ zt(Se);
var Nt = { exports: {} };
(function(r, t) {
  (function(e, n) {
    r.exports = n();
  })(Tt, function() {
    var e = "minute", n = /[+-]\d\d(?::?\d\d)?/g, s = /([+-]|\d\d)/g;
    return function(i, a, o) {
      var f = a.prototype;
      o.utc = function(d) {
        var S = { date: d, utc: !0, args: arguments };
        return new a(S);
      }, f.utc = function(d) {
        var S = o(this.toDate(), { locale: this.$L, utc: !0 });
        return d ? S.add(this.utcOffset(), e) : S;
      }, f.local = function() {
        return o(this.toDate(), { locale: this.$L, utc: !1 });
      };
      var b = f.parse;
      f.parse = function(d) {
        d.utc && (this.$u = !0), this.$utils().u(d.$offset) || (this.$offset = d.$offset), b.call(this, d);
      };
      var T = f.init;
      f.init = function() {
        if (this.$u) {
          var d = this.$d;
          this.$y = d.getUTCFullYear(), this.$M = d.getUTCMonth(), this.$D = d.getUTCDate(), this.$W = d.getUTCDay(), this.$H = d.getUTCHours(), this.$m = d.getUTCMinutes(), this.$s = d.getUTCSeconds(), this.$ms = d.getUTCMilliseconds();
        } else
          T.call(this);
      };
      var z = f.utcOffset;
      f.utcOffset = function(d, S) {
        var Y = this.$utils().u;
        if (Y(d))
          return this.$u ? 0 : Y(this.$offset) ? z.call(this) : this.$offset;
        if (typeof d == "string" && (d = function(E) {
          E === void 0 && (E = "");
          var U = E.match(n);
          if (!U)
            return null;
          var V = ("" + U[0]).match(s) || ["-", 0, 0], q = V[0], H = 60 * +V[1] + +V[2];
          return H === 0 ? 0 : q === "+" ? H : -H;
        }(d), d === null))
          return this;
        var C = Math.abs(d) <= 16 ? 60 * d : d;
        if (C === 0)
          return this.utc(S);
        var M = this.clone();
        if (S)
          return M.$offset = C, M.$u = !1, M;
        var N = this.$u ? this.toDate().getTimezoneOffset() : -1 * this.utcOffset();
        return (M = this.local().add(C + N, e)).$offset = C, M.$x.$localOffset = N, M;
      };
      var O = f.format;
      f.format = function(d) {
        var S = d || (this.$u ? "YYYY-MM-DDTHH:mm:ss[Z]" : "");
        return O.call(this, S);
      }, f.valueOf = function() {
        var d = this.$utils().u(this.$offset) ? 0 : this.$offset + (this.$x.$localOffset || this.$d.getTimezoneOffset());
        return this.$d.valueOf() - 6e4 * d;
      }, f.isUTC = function() {
        return !!this.$u;
      }, f.toISOString = function() {
        return this.toDate().toISOString();
      }, f.toString = function() {
        return this.toDate().toUTCString();
      };
      var x = f.toDate;
      f.toDate = function(d) {
        return d === "s" && this.$offset ? o(this.format("YYYY-MM-DD HH:mm:ss:SSS")).toDate() : x.call(this);
      };
      var w = f.diff;
      f.diff = function(d, S, Y) {
        if (d && this.$u === d.$u)
          return w.call(this, d, S, Y);
        var C = this.local(), M = o(d).local();
        return w.call(C, M, S, Y);
      };
    };
  });
})(Nt);
var Te = Nt.exports;
const Ht = /* @__PURE__ */ zt(Te);
var kt = { exports: {} };
(function(r, t) {
  (function(e, n) {
    r.exports = n();
  })(Tt, function() {
    var e = { year: 0, month: 1, day: 2, hour: 3, minute: 4, second: 5 }, n = {};
    return function(s, i, a) {
      var o, f = function(O, x, w) {
        w === void 0 && (w = {});
        var d = new Date(O), S = function(Y, C) {
          C === void 0 && (C = {});
          var M = C.timeZoneName || "short", N = Y + "|" + M, E = n[N];
          return E || (E = new Intl.DateTimeFormat("en-US", { hour12: !1, timeZone: Y, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", timeZoneName: M }), n[N] = E), E;
        }(x, w);
        return S.formatToParts(d);
      }, b = function(O, x) {
        for (var w = f(O, x), d = [], S = 0; S < w.length; S += 1) {
          var Y = w[S], C = Y.type, M = Y.value, N = e[C];
          N >= 0 && (d[N] = parseInt(M, 10));
        }
        var E = d[3], U = E === 24 ? 0 : E, V = d[0] + "-" + d[1] + "-" + d[2] + " " + U + ":" + d[4] + ":" + d[5] + ":000", q = +O;
        return (a.utc(V).valueOf() - (q -= q % 1e3)) / 6e4;
      }, T = i.prototype;
      T.tz = function(O, x) {
        if (O === void 0 && (O = o), !this.isValid())
          return this;
        var w, d = this.utcOffset(), S = this.toDate(), Y = S.toLocaleString("en-US", { timeZone: O }), C = b(+S, O);
        if (!Number(C))
          w = this.utcOffset(0, x);
        else if (w = a(Y, { locale: this.$L }).$set("millisecond", this.$ms).utcOffset(C, !0), x) {
          var M = w.utcOffset();
          w = w.add(d - M, "minute");
        }
        return w.$x.$timezone = O, w;
      }, T.offsetName = function(O) {
        var x = this.$x.$timezone || a.tz.guess(), w = f(this.valueOf(), x, { timeZoneName: O }).find(function(d) {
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
        var d = w && x, S = w || x || o, Y = b(+a(), S);
        if (typeof O != "string")
          return a(O).tz(S);
        var C = a.utc(O, d).valueOf();
        if (Number.isNaN(C)) {
          var M = a(NaN);
          return M.$x.$timezone = S, M;
        }
        var N = function(q, H, I) {
          var $ = q - 60 * H * 1e3, W = b($, I);
          if (H === W)
            return [$, H];
          var X = b($ -= 60 * (W - H) * 1e3, I);
          return W === X ? [$, W] : [q - 60 * Math.min(W, X) * 1e3, Math.max(W, X)];
        }(C, Y, S), E = N[0], U = N[1], V = a(E).utcOffset(U);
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
const Ft = /* @__PURE__ */ zt(ze);
A.extend(Ht);
A.extend(Ft);
class Oe extends Z {
  constructor({ after: e = null, before: n = null } = {}, { withTime: s = !0, useUserTimezone: i = !0 } = {}) {
    super();
    l(this, "after");
    l(this, "before");
    l(this, "normalizedFormat");
    l(this, "useUserTimezone");
    l(this, "withTime");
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
l(Oe, "userTimezone");
A.extend(Ht);
A.extend(Ft);
class De extends Z {
  constructor({ after: e = null, before: n = null } = {}) {
    super();
    l(this, "after");
    l(this, "before");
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
l(De, "userTimezone");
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
function Ie(r) {
  return Me(r) && Object.values(r).every((t) => typeof t != "function");
}
function jt(r) {
  const t = {};
  return Object.keys(r).forEach((e) => {
    const n = r[e];
    Array.isArray(n) ? t[e] = [...n] : Ie(n) ? t[e] = { ...n } : t[e] = n;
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
    l(this, "_filters", []);
    if (!(t instanceof Object))
      throw Error("A FilterCollection expects an object.");
    Vt(this, {}), Object.keys(t).forEach((e) => {
      if (!(t[e] instanceof Z))
        throw Error(`Filter ${e} doesn't extend the Filter class.`);
      this[e] = t[e], this._filters.push(e), this._initialStates[e] = jt(t[e]);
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
      i instanceof Z && (typeof t[s] < "u" ? e.push(i.denormalize(t[s])) : ((n = this._initialStates) == null ? void 0 : n[s]) != null && Object.assign(i, jt(this._initialStates[s])));
    }
    return e.length > 0 && await Promise.all(e), this;
  }
}
async function vr(r = {}, t = {
  preserveQuery: !1,
  targetRoute: void 0
}) {
  if (typeof r != "function")
    throw Error("initialState should be provided as a function.");
  const e = ae(), n = oe(), s = B(r());
  async function i(b) {
    Vt(v(s), r()._initialStates), Object.assign(v(s), await v(s).denormalize(b.query));
  }
  function a() {
    s.value = Q(r());
  }
  function o(b = {}) {
    const T = {};
    return t.preserveQuery === !0 && Object.assign(T, e.query), Object.assign(T, v(s).normalize(), b);
  }
  async function f(b = {}) {
    const T = v(t.targetRoute) ?? e;
    await n.push(Object.assign({ ...T }, { query: o(b) }));
  }
  return ue((b) => i(b)), await i(e), {
    filters: s,
    buildQueryParams: o,
    submit: f,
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
  return s.install = (i) => i.provide(e, { ...s, state: gt(r) }), s;
}, qt = (r = "store") => Ut(r);
class je {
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
    l(this, "endpoint");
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
    t = v(t), e = v(e);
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
const $r = (r, t) => qt(t).state.endpoints[r];
function ut(r) {
  return r = v(r), r == null ? !1 : Object.keys(r).includes("@id") && r["@id"] != null;
}
function _(r) {
  return r = v(r), r === null ? null : typeof r == "string" ? r : (Dt(r), r["@id"]);
}
function Ce(r) {
  const t = _(r);
  return t.substring(t.lastIndexOf("/") + 1);
}
function wr(r) {
  return r.map(_);
}
function Sr(r) {
  return r.map(Ce);
}
function Dt(r, t = null) {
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
  return _(r) === _(t);
}
function Ee(r, t) {
  if (r = v(r), r = Array.from(r).map(v), t = v(t), Array.isArray(t)) {
    const e = t;
    for (const n of e)
      if (Ee(r, n))
        return !0;
    return !1;
  }
  for (const e of r)
    if (ct(e, t))
      return !0;
  return !1;
}
function Tr(r, t) {
  const e = r.findIndex((n) => ct(n, t));
  return e >= 0 && r.splice(e, 1), r;
}
function zr(r, t) {
  const e = r.find((n) => ct(n, t));
  return typeof e > "u" ? null : e;
}
function Or(r, t) {
  return r.findIndex((e) => ct(e, t));
}
function Dr(r, t) {
  return r.filter((e) => e["@type"] === t);
}
function xr(r) {
  Object.assign(r, r.map((t) => _(t)));
}
function Mr(r, t) {
  return r = v(r), Dt(r), Object.assign({ "@id": r["@id"], "@type": r["@type"] }, t);
}
const rt = (r, t, e) => {
  const n = `hydra:${t}`;
  Object.prototype.hasOwnProperty.call(r, n) || (r[n] = e);
};
class $t extends Error {
  constructor() {
    super(...arguments);
    l(this, "statusCode");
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
class Pe {
  constructor() {
    l(this, "id");
    l(this, "propertyPath");
    l(this, "message");
    l(this, "code");
    this.id = ce();
  }
}
class Ct extends $t {
  constructor(e) {
    super();
    l(this, "_violations", []);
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
    this._violations = e.map((n) => Object.assign(new Pe(), n));
  }
  getPropertyPaths() {
    return [...new Set(this.violations.map(({ propertyPath: e }) => e))];
  }
  getViolations(e) {
    const n = Array.from(arguments);
    return n.length === 0 ? this.violations : F(n[0]) ? this.violations.filter((s) => F(s.propertyPath)) : this.violations.filter((s) => e === s.propertyPath);
  }
}
class Et {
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
function Ae(r) {
  if (typeof r != "object" || r == null)
    throw Error("Invalid object.");
  return Object.keys(r).forEach((t) => delete r[t]), r;
}
function Pt(r) {
  return ut(r) ? _(r) : r;
}
function Ye(r) {
  const t = Q(r), e = Object.keys(t);
  for (const n of e) {
    const s = t[n];
    Array.isArray(s) ? t[n] = s.map((i) => Pt(i)) : typeof s == "object" && s != null && (t[n] = Pt(s));
  }
  return t;
}
function At(r, t) {
  return r = Ae(r), Object.assign(r, t);
}
function Ir(r) {
  const t = qt(), e = B(v(r)), n = nt(Q(v(r))), s = pt(() => !ut(v(n))), i = B(!1);
  let a;
  at(r) && ee(r, () => a = void 0, { deep: !0, flush: "sync" });
  const o = pt(() => JSON.stringify(v(n)) !== JSON.stringify(v(e)));
  return { item: n, isUnsavedDraft: o, isCreationMode: s, isSubmitting: i, reset: (T) => At(n, Q(v(T ?? a ?? r))), submit: async (T) => {
    at(T) && (T = v(T));
    try {
      i.value = !0;
      const z = await t.upsertItem(Ye(T ?? n));
      return z === void 0 ? void 0 : (e.value = z, a = z, At(n, Q(z)), z);
    } finally {
      i.value = !1;
    }
  } };
}
function jr() {
  const r = B([]), t = (i) => {
    i = v(i), i.querySelectorAll("[name]").forEach(function(a) {
      a.setCustomValidity("");
    }), r.value = [];
  }, e = (i, a = !0) => {
    i = v(i);
    const o = i.checkValidity();
    return !o && a && i.reportValidity(), o;
  }, n = (i, a) => {
    t(i), Array.from(a).forEach((o) => s(i, o)), e(i);
  }, s = (i, { propertyPath: a, message: o }) => {
    i = v(i);
    const f = i.querySelector(`[name='${a}']`);
    f == null || f.setCustomValidity(o), f || r.value.push({ propertyPath: a, message: o });
  };
  return { resetValidity: t, bindViolations: n, unmappedViolations: r, validate: e };
}
const _e = 1, Re = 2;
class Ue {
  constructor(t, e) {
    l(this, "readyState", _e);
    l(this, "url");
    l(this, "withCredentials");
    l(this, "onopen", () => {
    });
    l(this, "onmessage", () => {
    });
    l(this, "onerror", () => {
    });
    this.url = t, this.withCredentials = (e == null ? void 0 : e.withCredentials) ?? !1, setTimeout(() => {
      var n;
      return (n = this.onopen) == null ? void 0 : n.call(this);
    }, 10);
  }
  close() {
    this.readyState = Re;
  }
  triggerEvent(t) {
    var e;
    (e = this.onmessage) == null || e.call(this, t);
  }
  triggerError(t) {
    var e;
    (e = this.onerror) == null || e.call(this, t);
  }
}
const Le = () => {
  var t, e;
  if (typeof process < "u" && ((t = process == null ? void 0 : process.env) == null ? void 0 : t.NODE_ENV) === "test")
    return !0;
  const r = import.meta;
  return ((e = r == null ? void 0 : r.env) == null ? void 0 : e.NODE_ENV) === "test";
}, Ne = Le() ? Ue : window.EventSource, Cr = (r, t) => {
  const e = new Ve(r, t);
  return Object.assign(e, {
    install(n) {
      n.provide("mercure", e);
    }
  });
}, He = () => Ut("mercure"), wt = "*", ke = 3e4, Yt = (r) => Array.isArray(r) ? r : [r], dt = (r) => r.includes(wt) ? [wt] : [...r], Fe = (r, t) => r.length === t.length && r.every((e) => t.includes(e));
class Ve {
  constructor(t, e = {}) {
    l(this, "hub");
    l(this, "options");
    l(this, "connection");
    l(this, "subscribedTopics");
    l(this, "endpoint");
    l(this, "emitter");
    l(this, "lastEventId");
    l(this, "reconnectionTimer");
    l(this, "failedReconnections", 0);
    l(this, "connectedTopics", []);
    l(this, "topicChangeScheduled", !1);
    this.hub = t, this.options = nt(e), this.subscribedTopics = B([]), this.lastEventId = B(), this.emitter = he(), this.endpoint = pt(() => {
      const n = new URL(this.hub);
      for (const i of dt(v(this.subscribedTopics)))
        n.searchParams.append("topic", i);
      const s = v(this.lastEventId);
      return s && n.searchParams.append("Last-Event-ID", s), n.toString();
    });
  }
  subscribe(t = [wt], e = !0) {
    const n = v(this.subscribedTopics), s = Yt(t).filter((i) => !n.includes(i));
    if (s.length !== 0) {
      if (this.subscribedTopics.value = [.../* @__PURE__ */ new Set([...n, ...s])], this.connection !== void 0) {
        this.scheduleTopicChange();
        return;
      }
      e && this.listen();
    }
  }
  unsubscribe(t) {
    const e = Yt(t);
    if (this.subscribedTopics.value = v(this.subscribedTopics).filter((n) => !e.includes(n)), this.connection !== void 0) {
      if (v(this.subscribedTopics).length === 0) {
        this.stop();
        return;
      }
      this.scheduleTopicChange();
    }
  }
  addListener(t) {
    this.emitter.on("message", t);
  }
  removeListener(t) {
    this.emitter.off("message", t);
  }
  listen() {
    if (v(this.subscribedTopics).length === 0) {
      this.stop();
      return;
    }
    this.connection === void 0 && this.connect();
  }
  connect() {
    this.stop();
    const t = new Ne(v(this.endpoint), { withCredentials: this.options.withCredentials });
    this.connection = t, this.connectedTopics = [...v(this.subscribedTopics)], t.onopen = () => {
      t === this.connection && (this.failedReconnections = 0), this.emitter.emit("open", { endpoint: v(this.endpoint) });
    }, t.onmessage = (e) => {
      this.lastEventId.value = e.lastEventId, this.emitter.emit("message", e);
    }, t.onerror = (e) => {
      typeof this.options.reconnectInterval == "number" && (this.stop(), this.scheduleReconnection(this.options.reconnectInterval)), this.emitter.emit("error", e);
    };
  }
  stop() {
    var t;
    this.reconnectionTimer !== void 0 && (clearTimeout(this.reconnectionTimer), this.reconnectionTimer = void 0), (t = this.connection) == null || t.close(), this.connection = void 0;
  }
  // The topic changes made in one synchronous run reconnect once, when it ends
  scheduleTopicChange() {
    this.topicChangeScheduled || (this.topicChangeScheduled = !0, Promise.resolve().then(() => {
      this.topicChangeScheduled = !1, this.connection !== void 0 && (Fe(dt(this.connectedTopics), dt(v(this.subscribedTopics))) || this.connect());
    }));
  }
  // Each consecutive failure doubles the delay, up to 30 seconds or the interval itself if it is longer
  scheduleReconnection(t) {
    const e = Math.min(t * 2 ** this.failedReconnections, Math.max(ke, t));
    this.failedReconnections++, this.reconnectionTimer = setTimeout(() => {
      this.reconnectionTimer = void 0, 0 < v(this.subscribedTopics).length && this.connect();
    }, e);
  }
}
const Wt = (r, t) => Object.assign(t, r), Zt = () => {
}, mt = /* @__PURE__ */ new WeakMap();
function Qt(r) {
  if (!mt.has(r)) {
    let e;
    try {
      e = { data: JSON.parse(r.data) };
    } catch (n) {
      e = { error: n };
    }
    mt.set(r, e);
  }
  const t = mt.get(r);
  if ("error" in t)
    throw t.error;
  return t.data;
}
function qe(r, t, e = ["*"], n = Wt, s = Zt) {
  Array.isArray(e) || (e = [e]);
  const i = (a) => {
    try {
      const o = Qt(a);
      if (!ut(o))
        return;
      if (Object.keys(o).length === 1) {
        s(_(o));
        return;
      }
      let f = v(t);
      Array.isArray(f) || (f = [f]);
      for (const b of f)
        ct(_(o), b) && n(Q(o), v(b));
    } catch (o) {
      console.debug(o);
    }
  };
  return r.addListener(i), r.subscribe(e), i;
}
const We = (r, t, e) => {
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
        if (typeof le(a).fromUri(_(i)) < "u") {
          e(Q(i));
          break;
        }
    } catch (a) {
      console.error(a);
    }
  };
  return r.addListener(n), r.subscribe(t), n;
}, Er = (r, { removeListenersOnUnmount: t = !0 } = {}) => {
  r = r ?? He();
  const e = [];
  return t && re(() => {
    for (const s of e)
      r.removeListener(s);
  }), {
    synchronize: (s, i = ["*"], a = Wt, o = Zt) => {
      const f = qe(r, s, i, a, o);
      return e.push(f), f;
    },
    on(s, i) {
      const a = We(r, s, i);
      return e.push(a), a;
    }
  };
}, Ze = {
  "hydra:Collection": Et,
  "hydra:Error": $t,
  ConstraintViolationList: Ct,
  // The types API Platform 4 sends by default
  Collection: Et,
  Error: $t,
  ConstraintViolation: Ct
};
class _t {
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
const Jt = (r, t) => t in r && Object.prototype.hasOwnProperty.call(r, t), yt = (r, t) => Jt(r, t) ? r[t] : null, Rt = (r, t, e) => new Promise((n, s) => {
  const i = ne(), a = B();
  let o = 0, f = !1;
  i.run(() => se(async () => {
    const b = ++o, T = r();
    if (!t(T))
      try {
        const z = await e(T);
        if (b !== o)
          return;
        a.value = z, f || (f = !0, n(a));
      } catch (z) {
        b === o && !f && (f = !0, i.stop(), s(z));
      }
  }));
}), Qe = function(r) {
  throw r;
};
class Pr {
  constructor(t, e = {}) {
    l(this, "api");
    l(this, "endpoints");
    l(this, "classmap");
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
    const n = _(e);
    return Jt(t.items, n) ? Object.assign(t.items[n], e) : t.items[n] = B(e), t.items[n];
  }
  removeItem({ state: t }, e) {
    const n = _(e);
    delete t.items[n];
  }
  async clearItems({ state: t }) {
    t.items = nt(new _t());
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
    let s = new ot(_(e));
    n != null && n.groups && (s = s.withQuery(`${new lt(s.getQuery()).withParam("groups", n.groups)}`));
    let i = await this.handle(() => this.api.get(`${s}`, n), n);
    return i === void 0 ? void 0 : (i = this.factory(i), (n == null ? void 0 : n.store) ?? !0 ? this.storeItem({ state: t }, i) : i);
  }
  async getItem({ state: t }, e, n) {
    if (e === null)
      return null;
    const s = _(e), i = yt(t.items, s);
    return i ?? await this.fetchItem({ state: t }, s, n);
  }
  async fetchCollection({ state: t }, e, n) {
    let s = new ot(`${e}`);
    n != null && n.groups && (s = s.withQuery(`${new lt(s.getQuery()).withParam("groups", n.groups)}`));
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
    return Dt(e), e = await this.handle(() => this.api.put(_(e), e, n), n), e === void 0 ? void 0 : (n == null ? void 0 : n.store) ?? !0 ? this.storeItem({ state: t }, e) : e;
  }
  async upsertItem({ state: t }, e, n) {
    return ut(e) ? this.updateItem({ state: t }, e, n) : this.createItem({ state: t }, e, n);
  }
  async deleteItem({ state: t }, e, n) {
    const s = _(e);
    await this.handle(() => this.api.delete(s, n), n), e = yt(t.items, s), e !== null && this.removeItem({ state: t }, e);
  }
  async getRelation({ state: t }, e, n = {}) {
    if (e === null)
      return null;
    if (typeof e == "function")
      return Rt(e, (i) => i === void 0, (i) => this.getRelation({ state: t }, i, n));
    const s = (n.useExisting ?? !0) !== !1;
    if (s && (typeof v(e) == "string" || ut(e))) {
      const i = yt(t.items, _(e));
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
    t.state.items = nt(new _t()), t.state.endpoints = gt(this.endpoints), t.state.classmap = gt(this.classmap), t.storeItem = (e) => this.storeItem(t, e), t.removeItem = (e) => this.removeItem(t, e), t.clearItems = () => this.clearItems(t), t.getItem = (e, n) => this.getItem(t, e, n), t.fetchItem = (e, n) => this.fetchItem(t, e, n), t.fetchCollection = (e, n) => this.fetchCollection(t, e, n), t.createItem = (e, n) => this.createItem(t, e, n), t.updateItem = (e, n) => this.updateItem(t, e, n), t.upsertItem = (e, n) => this.upsertItem(t, e, n), t.deleteItem = (e, n) => this.deleteItem(t, e, n), t.getRelation = (e, n) => this.getRelation(t, e, n), t.getRelations = (e, n) => this.getRelations(t, e, n), t.endpoint = (e) => t.state.endpoints[e], t.getItemsByType = (e) => t.state.items.filter((n) => e === n["@type"]), t.factory = (e, n) => (n = n ?? e, typeof e == "string" && (n["@type"] = e), this.factory(n));
  }
}
function Bt(r) {
  if (typeof r == "string")
    return r;
  try {
    return _(r);
  } catch {
    return null;
  }
}
function Je(r) {
  return r.map((t) => Bt(t));
}
async function Gt(r, t) {
  try {
    return await t.getItem(r);
  } catch {
    return null;
  }
}
async function Be(r, t) {
  return Promise.all(r.map((e) => Gt(e, t)));
}
class Ar extends Z {
  constructor(e, { store: n, multiple: s = !1 }) {
    super();
    l(this, "items", []);
    l(this, "multiple");
    l(this, "store");
    this.items = Array.isArray(e) ? e : [e], this.store = n, this.multiple = s;
  }
  get item() {
    return this.items[0] ?? null;
  }
  set item(e) {
    this.items = [e], this.multiple = !1;
  }
  normalize() {
    return this.multiple || this.items.length > 1 ? Je(this.items) : Bt(this.item);
  }
  async denormalize(e) {
    if (Array.isArray(e)) {
      this.items = await Be(e, this.store);
      return;
    }
    this.items = [await Gt(e, this.store)];
  }
}
const Ge = {
  asc: "desc",
  desc: "asc"
};
class Yr extends Z {
  constructor(e = {}) {
    super();
    l(this, "order");
    this.order = e;
  }
  revert() {
    const e = {};
    for (const n in this.order) {
      const s = this.order[n];
      e[n] = Ge[s] ?? s;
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
class _r extends Z {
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
class Rr extends Z {
  constructor(e = null) {
    super();
    l(this, "_value");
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
class Ur extends Z {
  constructor(e = null) {
    super();
    l(this, "value");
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
function Lr({ itemsPerPage: r, currentPage: t, totalItems: e }) {
  return e == null ? new tr({ itemsPerPage: r, currentPage: t }) : new Xe({ itemsPerPage: r, currentPage: t, totalItems: e });
}
function Ke(r) {
  return Array.from({ length: r }, (t, e) => e + 1);
}
class xt {
  constructor({ itemsPerPage: t, currentPage: e }) {
    l(this, "itemsPerPage");
    l(this, "totalItems");
    l(this, "currentPage");
    l(this, "previousPage");
    l(this, "nextPage");
    l(this, "lastPage");
    l(this, "offset");
    l(this, "_pages");
    this.itemsPerPage = parseInt(t), this.currentPage = parseInt(e), this.offset = Math.max(0, e * t - t), this.previousPage = Math.max(1, this.currentPage - 1);
  }
  get pages() {
    return this._pages === void 0 && (this._pages = Ke(this.lastPage)), this._pages;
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
    return new er(this, t, e);
  }
}
class Xe extends xt {
  constructor({ itemsPerPage: t, currentPage: e, totalItems: n }) {
    super({ itemsPerPage: t, currentPage: e }), this.totalItems = parseInt(n), this.lastPage = Math.max(1, Math.ceil(this.totalItems / Math.max(1, this.itemsPerPage))), this.nextPage = Math.min(this.lastPage, this.currentPage + 1);
  }
}
class tr extends xt {
  constructor({ itemsPerPage: t, currentPage: e, totalItems: n }) {
    super({ itemsPerPage: t, currentPage: e, totalItems: n }), this.nextPage = this.lastPage = this.currentPage + 1;
  }
}
class er extends xt {
  constructor(t, e, n = !1) {
    super(t), Object.assign(this, t);
    const s = [];
    n && s.push(1);
    for (let i = 1; i <= this.lastPage; i++)
      i === this.currentPage && s.push(i), i < this.currentPage && i >= this.currentPage - e && s.push(i), i > this.currentPage && i <= this.currentPage + e && s.push(i);
    n && s.push(this.lastPage), this._pages = [...new Set(s)];
  }
}
class rr {
  constructor() {
    l(this, "fields");
    l(this, "preload");
  }
  get headers() {
    var e, n;
    const t = {};
    return (((e = this.preload) == null ? void 0 : e.length) ?? 0) !== 0 && (t.preload = [...new Set(this.preload)].map((s) => `"${s}"`).join(", ")), (((n = this.fields) == null ? void 0 : n.length) ?? 0) !== 0 && (t.fields = [.../* @__PURE__ */ new Set([...this.fields, ...this.preload ?? []])].map((s) => `"${s}"`).join(", ")), t;
  }
}
function Nr({ fields: r, preload: t } = {}) {
  return Object.assign(new rr(), { fields: r }, { preload: t }).headers;
}
export {
  de as AbortError,
  mr as ApiClient,
  gr as ArrayFilter,
  Ct as ConstraintViolationList,
  Oe as DateRangeFilter,
  De as DatetimeRangeFilter,
  Ue as FakeEventSource,
  pr as FilterCollection,
  fe as HttpError,
  Et as HydraCollection,
  Ot as HydraEndpoint,
  je as HydraEndpoints,
  $t as HydraError,
  Pr as HydraPlugin,
  Ar as ItemFilter,
  Ve as Mercure,
  Yr as OrderFilter,
  _r as RangeFilter,
  Rr as TextFilter,
  Ur as TruthyFilter,
  Pe as Violation,
  ct as areSameIris,
  Dt as checkValidItem,
  Q as clone,
  Ee as containsIri,
  Cr as createMercure,
  Lr as createPager,
  br as createStore,
  Ce as getId,
  Sr as getIds,
  _ as getIri,
  wr as getIris,
  zr as getItemByIri,
  Or as getItemIndexByIri,
  Dr as getItemsByType,
  ut as hasIri,
  qe as mercureSync,
  xr as normalizeIris,
  Ye as normalizeItemRelations,
  We as on,
  Mr as partialItem,
  $r as useEndpoint,
  vr as useFilters,
  jr as useFormValidation,
  Ir as useItemForm,
  He as useMercure,
  Er as useMercureSync,
  qt as useStore,
  Nr as vulcain,
  yr as withoutDuplicates,
  Tr as withoutIri
};

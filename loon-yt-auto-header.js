// Loon compatibility shim (added by Muse): maps QX APIs to Loon APIs.
var $prefs = {
  valueForKey: function (k) { return $persistentStore.read(k); },
  setValueForKey: function (v, k) { return $persistentStore.write(v, k); }
};
var $notify = function (t, s, b) { $notification.post(t || "", s || "", b || ""); };
var $task = {
  fetch: function (opts) {
    return new Promise(function (resolve, reject) {
      var method = (opts.method || "GET").toLowerCase();
      $httpClient[method]({ url: opts.url, headers: opts.headers || {}, body: opts.body }, function (error, response, data) {
        if (error) reject(error);
        else resolve({ statusCode: response.status, status: response.status, headers: response.headers, body: data });
      });
    });
  }
};
try { if (typeof $request !== "undefined" && $request && $request.body instanceof Uint8Array) $request.bodyBytes = $request.body; } catch (e) {}
try {
  if (typeof $response !== "undefined" && $response) {
    if ($response.body instanceof Uint8Array) $response.bodyBytes = $response.body;
    if ($response.statusCode === undefined) $response.statusCode = $response.status;
  }
} catch (e) {}
var __loonDone = $done;
$done = function (result) {
  result = result || {};
  if (result.bodyBytes !== undefined) {
    var b = result.bodyBytes;
    result = Object.assign({}, result);
    delete result.bodyBytes;
    result.body = b instanceof Uint8Array ? b : new Uint8Array(b);
  }
  __loonDone(result);
};
// ---- original QX script below ----
var headers = $request.headers || {};
var hasClientKey = false;
try {
  var config = JSON.parse($prefs.valueForKey("YouTubeConfig") || "{}");
  var platform = Object.keys(headers).some(function (name) {
    return name.toLowerCase() === "user-agent" && /music/i.test(headers[name]);
  }) ? "youtubeMusic" : "youtube";
  hasClientKey = !!(config[platform] && config[platform].clientKey);
} catch (e) {}
if (!hasClientKey) {
  Object.keys(headers).forEach(function (name) {
    if (name.toLowerCase() === "x-youtube-hot-hash-data") delete headers[name];
  });
  $done({ headers: headers });
} else {
  $done({});
}

import 'dart:convert';
import 'safe_to_string.dart';
/// Robust payload extractor that accepts Maps, JSON strings, or SDK objects.
Map<String, dynamic> extractPayload(dynamic dyn) {
  if (dyn == null) return {};

  // If dyn is already a Map, prefer nested payload keys then use the map itself.
  if (dyn is Map) {
    try {
      for (final k in ['payload', 'params', 'data', 'arguments']) {
        if (dyn.containsKey(k)) {
          final p = dyn[k];
          if (p is Map) return Map<String, dynamic>.from(p);
          if (p is String) {
            try {
              final decoded = json.decode(p);
              if (decoded is Map) return Map<String, dynamic>.from(decoded);
              return {'value': decoded};
            } catch (_) {
              return {'value': p};
            }
          }
        }
      }
    } catch (_) {}
    // If no nested payload, return map minus common metadata fields
    final copy = Map<String, dynamic>.from(dyn);
    copy.removeWhere(
      (k, v) =>
          ['log_id', 'logId', 'name', 'action', 'type', 'url'].contains(k),
    );
    if (copy.isNotEmpty) return copy;
    return {};
  }

  // If dyn is an SDK object / JS-backed object, try reading common properties safely.
  try {
    dynamic payload;
    try {
      payload = dyn.payload ?? dyn.params ?? dyn.data ?? dyn.arguments;
    } catch (_) {
      payload = null;
    }

    if (payload is String) {
      try {
        final decoded = json.decode(payload);
        if (decoded is Map) return Map<String, dynamic>.from(decoded);
        return {'value': decoded};
      } catch (_) {
        return {'value': payload};
      }
    }
    if (payload is Map) return Map<String, dynamic>.from(payload);

    // last-resort: attempt to read a few named fields directly
    final fallback = <String, dynamic>{};
    try {
      final maybeName =
          safeToString(dyn.variableName) ??
          safeToString(dyn.name) ??
          safeToString(dyn.variable) ??
          safeToString(dyn.payloadName) ??
          safeToString(dyn.logId) ??
          safeToString(dyn.log_id);
      if (maybeName != null) fallback['name'] = maybeName;
    } catch (_) {}
    try {
      final maybeValue =
          dyn.value ?? dyn.variableValue ?? dyn.payloadValue ?? dyn.v;
      if (maybeValue != null) fallback['value'] = maybeValue;
    } catch (_) {}
    return fallback;
  } catch (_) {
    return {};
  }
}
